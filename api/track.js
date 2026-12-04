// 접속 기록 저장: 방문 1건 = Firestore visits 문서 1개. IP는 서버에서 붙여요.
// Firestore 보안 규칙에 visits 항목이 있어야 저장됩니다. (_build/firestore-visits.rules.txt)
const PROJECT = 'gato-mobile';
const API_KEY = 'AIzaSyDXed9i1ju0Nr8DXqGJZ4WMW8dcnIMP4i8';
const DB = `projects/${PROJECT}/databases/(default)/documents`;
const BOT = /bot|crawl|spider|slurp|yeti|daumoa|headless|lighthouse|facebookexternalhit|kakaotalk-scrap|preview|curl|wget|python-/i;
const recent = new Map(); // 같은 인스턴스 안에서의 간단한 도배 방지

const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, max);
const str = (s, max) => ({ stringValue: clean(s, max) });
const time = (ms, now) => ({ timestampValue: new Date(Number.isFinite(ms) && Math.abs(now - ms) < 12 * 3600 * 1000 ? ms : now).toISOString() });

const num = (n, max) => ({ integerValue: String(Math.max(0, Math.min(max, Math.round(Number(n) || 0)))) });
const kind = k => k === 'click' || k === 'leave' ? k : 'view';

// IP로 추정한 접속 지역 (Vercel이 알려줘요). 도시 이름은 주소 형식으로 인코딩돼 와요.
function geoOf(headers) {
  let city = headers['x-vercel-ip-city'] || ''; try { city = decodeURIComponent(city); } catch (e) {}
  return { co: clean(headers['x-vercel-ip-country'], 2), rg: clean(headers['x-vercel-ip-country-region'], 3), ct: clean(city, 40) };
}

// 지역·방문 횟수·머문 시간은 events 안에 담아요. 그래서 Firebase 보안 규칙은 그대로예요.
function buildWrite(sid, event, meta, ip, now, geo) {
  const k = kind(event.k);
  const e = { k: str(k, 5), t: time(event.t, now), p: str(event.p, 200) };
  if (k === 'view') {
    if (event.n) e.n = num(event.n, 9999);
    if (geo && geo.co) Object.assign(e, { co: str(geo.co, 2), rg: str(geo.rg, 3), ct: str(geo.ct, 40) });
  }
  if (k === 'leave') Object.assign(e, { id: str(event.id, 12), s: num(event.s, 86400), d: num(event.d, 100) });
  if (k === 'click') Object.assign(e, { l: str(event.l, 80), a: str(event.a, 20), h: str(event.h, 300) });
  const fields = meta ? {
    startedAt: time(meta.t0, now), source: str(meta.source, 30), detail: str(meta.detail, 120),
    ref: str(meta.ref, 200), landing: str(meta.landing, 200), device: str(meta.device, 10), ip: str(ip, 45)
  } : {};
  return {
    update: { name: `${DB}/visits/${sid}`, fields },
    updateMask: { fieldPaths: Object.keys(fields) },
    updateTransforms: [
      { fieldPath: 'events', appendMissingElements: { values: [{ mapValue: { fields: e } }] } },
      { fieldPath: 'lastAt', setToServerValue: 'REQUEST_TIME' }
    ]
  };
}

async function commit(write) {
  return fetch(`https://firestore.googleapis.com/v1/${DB}:commit?key=${API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [write] })
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  if (BOT.test(req.headers['user-agent'] || '')) return res.status(200).json({ ok: true, skipped: 'bot' });

  // 우리 사이트 화면에서 보낸 것만 받아요
  let originHost = ''; try { originHost = new URL(req.headers.origin).host; } catch (e) {}
  if (!originHost || originHost !== req.headers.host) return res.status(403).json({ ok: false, error: 'origin' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const { sid, event, meta } = body || {};
  if (!/^[a-z0-9]{20,32}$/.test(sid || '') || !event || typeof event !== 'object') return res.status(400).json({ ok: false, error: 'bad' });

  const ip = clean(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0], 45) || 'unknown';
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter(t => now - t < 60 * 1000);
  if (hits.length >= 60) return res.status(429).json({ ok: false, error: 'too_many' });
  hits.push(now); if (recent.size > 5000) recent.clear(); recent.set(ip, hits);

  const m = meta && typeof meta === 'object' ? meta : null;
  const geo = geoOf(req.headers);
  try {
    let r = await commit(buildWrite(sid, event, m, ip, now, geo));
    // 이미 저장된 방문의 첫 정보는 바꿀 수 없게 막혀 있어서, 그럴 땐 클릭만 덧붙여요
    if (r.status === 403 && m) r = await commit(buildWrite(sid, event, null, ip, now, geo));
    if (!r.ok) { console.error('track', r.status, (await r.text()).slice(0, 300)); return res.status(502).json({ ok: false, error: 'store ' + r.status }); }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('track', e);
    return res.status(502).json({ ok: false, error: 'store' });
  }
};
module.exports.buildWrite = buildWrite;
module.exports.geoOf = geoOf;
