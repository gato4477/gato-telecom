/* 관리자 > 접속 기록 */
const SOURCES_DIRECT = '직접 방문 / 정보 없음';
const KEEP_DAYS = 90, LIMIT = 2000, PER = 50;

export const RULES = email => `    match /visits/{id} {
      allow create: if id.size() >= 20 && id.size() <= 32
        && request.resource.data.keys().hasOnly(['startedAt','lastAt','source','detail','ref','landing','device','ip','events'])
        && request.resource.data.events.size() <= 80;
      allow update: if request.resource.data.keys().hasOnly(['startedAt','lastAt','source','detail','ref','landing','device','ip','events'])
        && request.resource.data.events.size() <= 80
        && (!('startedAt' in resource.data)
            || request.resource.data.diff(resource.data).affectedKeys().hasOnly(['events','lastAt']));
      allow read, delete: if request.auth != null && request.auth.token.email == '${email}';
    }`;

const KR = { 11: '서울', 26: '부산', 27: '대구', 28: '인천', 29: '광주', 30: '대전', 31: '울산', 50: '세종', 41: '경기', 42: '강원', 51: '강원', 43: '충북', 44: '충남', 45: '전북', 52: '전북', 46: '전남', 47: '경북', 48: '경남', 49: '제주' };
const CITY = { Seoul: '서울', Busan: '부산', Daegu: '대구', Incheon: '인천', Gwangju: '광주', Daejeon: '대전', Ulsan: '울산', 'Sejong': '세종', 'Bucheon-si': '부천', Bucheon: '부천', 'Suwon': '수원', 'Suwon-si': '수원', 'Seongnam-si': '성남', 'Goyang-si': '고양', 'Yongin-si': '용인', 'Ansan-si': '안산', 'Anyang-si': '안양', 'Changwon': '창원', 'Cheongju-si': '청주', 'Jeonju': '전주', 'Cheonan': '천안', 'Pohang': '포항', 'Jeju City': '제주시' };
function regionOf(events) {
  const g = events.find(e => e.co); if (!g) return { area: '', full: '' };
  let country = g.co; try { country = new Intl.DisplayNames(['ko'], { type: 'region' }).of(g.co); } catch (e) {}
  const area = g.co === 'KR' ? KR[g.rg] || '한국' : country, city = CITY[g.ct] || g.ct || '';
  return { area, full: city && city !== area ? area + ' ' + city : area };
}
/* 같은 화면에서 여러 번 보낸 값은 가장 큰 값만 써요 */
function stayOf(events) {
  const m = new Map();
  events.filter(e => e.k === 'leave').forEach(e => { const o = m.get(e.id) || { p: e.p, s: 0, d: 0 }; o.s = Math.max(o.s, Number(e.s) || 0); o.d = Math.max(o.d, Number(e.d) || 0); m.set(e.id, o); });
  const list = [...m.values()];
  return { list, sec: list.length ? list.reduce((a, o) => a + o.s, 0) : null, depth: list.length ? Math.max(...list.map(o => o.d)) : null };
}
const dur = s => s == null ? '-' : s < 60 ? s + '초' : Math.floor(s / 60) + '분 ' + (s % 60) + '초';
const nth = n => !n ? '-' : n === 1 ? '처음' : n + '번째';
const median = a => { if (!a.length) return null; a = [...a].sort((x, y) => x - y); const i = a.length >> 1; return a.length % 2 ? a[i] : Math.round((a[i - 1] + a[i]) / 2); };

/* 눌렀을 때 의미 있는 목적지 이름 */
export function goalOf(h) {
  h = h || '';
  if (/n-telecom\.co\.kr\/.*\/open\/kt\//i.test(h)) return 'KT 개통 신청';
  if (/n-telecom\.co\.kr\/.*\/open\/lg\//i.test(h)) return 'LG 개통 신청';
  if (/change_can/i.test(h)) return '';
  if (/^https:\/\/xn--h49a23sumlf7l\.kr/.test(h)) return '선불폰 사이트 이동';
  if (/pf\.kakao\.com/.test(h)) return '카카오톡 상담';
  if (h === 'tel:') return '전화';
  return '';
}
const PAGES = { '/': '메인', '/open/self': '셀프개통', '/open/prepaid': '선불폰 개통', '/plans': 'KT 요금제', '/plans/kt': 'KT 요금제', '/plans/lg': 'LG 요금제', '/plans/prepaid': '선불요금제', '/usim': '유심구매', '/esim': 'eSIM', '/faq': '자주 묻는 질문', '/blog': '블로그 목록', '/support/contact': '1:1 문의', '/support/center': '센터 안내', '/privacy': '개인정보처리방침', '/event': '이벤트 목록' };
export const pageName = p => { p = (p || '/').replace(/\.html$/, '').replace(/^\/index$/, '/') || '/'; if (p === '/open-self') p = '/open/self'; if (p === '/open-prepaid') p = '/open/prepaid'; if (p.startsWith('/plans-')) p = p.replace('-', '/'); return PAGES[p] || (p.startsWith('/event/') ? '이벤트 상세' : p.startsWith('/blog/') ? '블로그 · ' + p.slice(6).replace(/-/g, ' ') : p); };

const dayKST = d => d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const timeKST = d => d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const toDate = v => v && v.toDate ? v.toDate() : new Date(v);

export function summarize(id, d) {
  const raw = (d.events || []).slice().sort((a, b) => toDate(a.t) - toDate(b.t));
  const stay = stayOf(raw), events = raw.filter(e => e.k !== 'leave'), region = regionOf(events), visit = Math.max(0, ...events.map(e => Number(e.n) || 0));
  const clicks = events.filter(e => e.k === 'click');
  const goals = [...new Set(clicks.map(e => goalOf(e.h)).filter(Boolean))];
  const last = clicks[clicks.length - 1];
  return { stay, region, visit, id, at: toDate(d.startedAt), ip: d.ip || '', source: d.source || SOURCES_DIRECT, detail: d.detail || '', ref: d.ref || '', landing: d.landing || '/', device: d.device || '', events, clicks, goals,
    last: last ? last.l + (last.a ? ` (${last.a})` : '') : '', lastPage: events.length ? events[events.length - 1].p : d.landing };
}

export function csv(rows) {
  const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const head = ['접속 시각(한국)', 'IP 주소', '지역(추정)', '방문', '머문 시간(초)', '최대 스크롤(%)', '유입', '상세(키워드·사이트)', '첫 페이지', '기기', '클릭 수', '마지막으로 누른 버튼', '신청·상담 버튼', '이동 순서'];
  return '﻿' + [head, ...rows.map(r => [timeKST(r.at), r.ip, r.region.full, nth(r.visit), r.stay.sec ?? '', r.stay.depth ?? '', r.source, r.detail, pageName(r.landing), r.device, r.clicks.length, r.last, r.goals.join(', '),
    r.events.map(e => e.k === 'view' ? `[${pageName(e.p)}]` : e.l).join(' > ')])].map(l => l.map(cell).join(',')).join('\r\n');
}

export function initVisits({ db, auth, fs, esc, toast }) {
  const $ = id => document.getElementById(id);
  const { collection, query, where, orderBy, limit, getDocs, deleteDoc, doc, Timestamp } = fs;
  let all = [], page = 0, open = new Set(), loading = 0;

  /* 한국 시각 0시 기준. '어제'는 어제 0시부터 오늘 0시 전까지예요. */
  const range = () => {
    const v = $('vDays').value, start = new Date(dayKST(new Date()) + 'T00:00:00+09:00').getTime();
    const at = ms => Timestamp.fromDate(new Date(ms));
    if (v === 'yesterday') return [where('startedAt', '>=', at(start - 864e5)), where('startedAt', '<', at(start))];
    return [where('startedAt', '>=', at(start - (Number(v) - 1) * 864e5))];
  };
  const filtered = () => { const s = $('vSrc').value, ip = $('vIp').value.trim(); const a = $('vArea').value; return all.filter(r => (!s || r.source === s) && (!a || r.region.area === a) && (!ip || r.ip.includes(ip))); };

  function draw() {
    const rows = filtered(), n = rows.length;
    const count = f => rows.filter(f).length;
    const pct = v => n ? Math.round(v / n * 100) + '%' : '-';
    const tiles = [['방문', n], ['버튼을 하나라도 누름', count(r => r.clicks.length)], ['셀프개통 페이지를 봄', count(r => r.events.some(e => e.k === 'view' && pageName(e.p) === '셀프개통'))],
      ['개통 신청 버튼 누름', count(r => r.goals.some(g => g.endsWith('개통 신청')))], ['카카오톡·전화 누름', count(r => r.goals.includes('카카오톡 상담') || r.goals.includes('전화'))]];
    $('vTiles').innerHTML = tiles.map(([k, v], i) => `<div class="card vtile"><span>${k}</span><b>${v}</b><em>${i ? '방문의 ' + pct(v) : '같은 IP ' + new Set(rows.map(r => r.ip)).size + '개'}</em></div>`).join('');

    const tally = (list) => { const m = new Map(); list.forEach(k => m.set(k, (m.get(k) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
    const bars = (list, empty) => { const max = list.length ? list[0][1] : 1; return list.length ? list.slice(0, 10).map(([k, v]) => `<div class="vbar"><span title="${esc(k)}">${esc(k)}</span><i><u style="width:${v / max * 100}%"></u></i><b>${v}</b></div>`).join('') : `<p class="note">${empty}</p>`; };
    $('vBySrc').innerHTML = bars(tally(rows.map(r => r.source)), '기록이 없어요.');
    $('vByBtn').innerHTML = bars(tally(rows.flatMap(r => [...new Set(r.clicks.map(e => e.l + (e.a ? ` (${e.a})` : '')))])), '아직 누른 버튼이 없어요.');
    $('vByArea').innerHTML = bars(tally(rows.map(r => r.region.area).filter(Boolean)), '아직 지역이 기록된 방문이 없어요.');
    const secs = rows.map(r => r.stay.sec).filter(v => v != null), deeps = rows.map(r => r.stay.depth).filter(v => v != null), known = rows.filter(r => r.visit);
    const line = (k, v) => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:13px"><span>${k}</span><b>${v}</b></div>`;
    const share = (list, f) => list.length ? Math.round(list.filter(f).length / list.length * 100) + '%' : '-';
    $('vStay').innerHTML = !secs.length && !known.length ? '<p class="note">아직 기록이 없어요.</p>' :
      line('머문 시간 (중간값)', dur(median(secs))) + line('10초 안에 나감', share(secs, v => v < 10)) + line('절반 이상 내려봄', share(deeps, v => v >= 50)) + line('끝까지 내려봄', share(deeps, v => v >= 90)) + line('다시 온 방문', share(known, r => r.visit > 1));
    $('vByLast').innerHTML = bars(tally(rows.map(r => r.last || '아무것도 안 누름 · ' + pageName(r.landing))), '기록이 없어요.');

    const ipDays = new Map(); all.forEach(r => { if (!ipDays.has(r.ip)) ipDays.set(r.ip, new Set()); ipDays.get(r.ip).add(dayKST(r.at)); });
    const pages = Math.max(1, Math.ceil(n / PER)); page = Math.min(page, pages - 1);
    $('vRows').innerHTML = rows.slice(page * PER, page * PER + PER).map(r => {
      const on = open.has(r.id);
      const main = `<tr class="vr${on ? ' on' : ''}" data-id="${esc(r.id)}"><td><button type="button" class="vtg" aria-expanded="${on}">${on ? '▾' : '▸'} ${esc(timeKST(r.at))}</button></td><td><button type="button" class="vip" data-ip="${esc(r.ip)}">${esc(r.ip)}</button></td><td>${ipDays.get(r.ip).size}</td><td>${esc(r.region.full || '-')}</td><td>${nth(r.visit)}</td><td>${esc(r.source)}</td><td class="dim">${esc(r.detail)}</td><td>${esc(pageName(r.landing))}</td><td>${esc(r.device)}</td><td>${r.last ? esc(r.last) : '<span class="dim">안 누름</span>'}${r.goals.map(g => ` <span class="chip">${esc(g)}</span>`).join('')}</td><td>${r.clicks.length}</td><td>${dur(r.stay.sec)}</td><td>${r.stay.depth == null ? '-' : r.stay.depth + '%'}</td></tr>`;
      if (!on) return main;
      const steps = r.events.map(e => `<li><time>${esc(toDate(e.t).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul' }))}</time>${e.k === 'view' ? `<span><b>${esc(pageName(e.p))}</b> 페이지를 열었어요</span>` : `<span>「${esc(e.l)}」 누름 <small>${esc([pageName(e.p), e.a].filter(Boolean).join(' · '))}${e.h ? ' → ' + esc(e.h) : ''}</small>${goalOf(e.h) ? ` <span class="chip">${goalOf(e.h)}</span>` : ''}</span>`}</li>`).join('');
      const stays = r.stay.list.map(o => `${esc(pageName(o.p))} ${dur(o.s)} · ${o.d}%까지`).join(' / ');
      return main + `<tr class="vd"><td colspan="13">${r.ref ? `<p class="note">들어오기 전 주소: ${/^https?:\/\//i.test(r.ref) ? `<a href="${esc(r.ref)}" target="_blank" rel="noopener noreferrer">${esc(r.ref)}</a>` : esc(r.ref)}</p>` : ''}${stays ? `<p class="note">화면별 머문 시간·스크롤: ${stays}</p>` : ''}<ol>${steps}</ol></td></tr>`;
    }).join('') || '<tr><td colspan="13" class="dim" style="padding:20px">조건에 맞는 기록이 없어요.</td></tr>';
    $('vPage').textContent = `${page + 1} / ${pages} 페이지`;
    $('vPrev').disabled = page === 0; $('vNext').disabled = page >= pages - 1;
    $('vCount').textContent = `조회 결과 ${n}건` + (all.length >= LIMIT ? ` · 최근 ${LIMIT}건까지만 불러왔어요` : '');
  }

  function showSetup(open_) {
    $('vSetup').style.display = ''; $('vBody').style.display = 'none';
    $('vSetupMsg').textContent = open_ ? '지금은 로그인하지 않은 사람도 접속 기록(IP 포함)을 읽을 수 있어요. 아래 내용을 추가하는 것만으로는 안 막혀요. 기존 규칙에서 모두에게 읽기를 열어 둔 줄(match /{document=**} 등)을 좁혀야 해요.' : '접속 기록을 읽을 권한이 아직 없어요. Firebase 보안 규칙에 아래 내용을 추가해 주세요.';
    $('vRules').textContent = RULES(auth.currentUser?.email || '관리자이메일');
  }

  /* 로그인 없이 읽히면 안 돼요 */
  async function publiclyReadable() {
    try {
      const o = auth.app.options;
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${o.projectId}/databases/(default)/documents/visits?pageSize=1&key=${o.apiKey}`);
      return r.ok;
    } catch (e) { return false; }
  }

  async function cleanup() {
    const cut = Timestamp.fromDate(new Date(Date.now() - KEEP_DAYS * 864e5));
    const old = await getDocs(query(collection(db, 'visits'), where('startedAt', '<', cut), limit(200)));
    await Promise.all(old.docs.map(d => deleteDoc(doc(db, 'visits', d.id))));
  }

  async function load() {
    const me = ++loading;
    $('vCount').textContent = '불러오는 중…';
    try {
      const snap = await getDocs(query(collection(db, 'visits'), ...range(), orderBy('startedAt', 'desc'), limit(LIMIT)));
      if (me !== loading) return;
      // 가토선불폰은 따로 관리해요. 분리하기 전에 여기에 저장된 선불폰 기록은 보여주지 않아요.
      all = snap.docs.filter(d => !String(d.data().landing || '').startsWith('prepaid:')).map(d => summarize(d.id, d.data()));
      const cur = $('vSrc').value, srcs = [...new Set(all.map(r => r.source).concat(cur || []))].sort();
      $('vSrc').innerHTML = '<option value="">전체 유입</option>' + srcs.map(s => `<option>${esc(s)}</option>`).join('');
      $('vSrc').value = cur;
      const picked = $('vArea').value, areas = [...new Set(all.map(r => r.region.area).filter(Boolean).concat(picked || []))].sort();
      $('vArea').innerHTML = '<option value="">전체 지역</option>' + areas.map(s => `<option>${esc(s)}</option>`).join('');
      $('vArea').value = picked; page = 0;
      $('vSetup').style.display = 'none'; $('vBody').style.display = 'flex';
      draw();
      if (await publiclyReadable()) return showSetup(true);
      cleanup().catch(e => console.error(e));
    } catch (e) {
      console.error(e);
      if (e.code === 'permission-denied') { $('vCount').textContent = ''; showSetup(false); }
      else { $('vCount').textContent = '접속 기록을 불러오지 못했어요.'; toast('접속 기록을 불러오지 못했어요.'); }
    }
  }

  /* 글·이벤트별 조회수: 최근 90일, 같은 방문에서 여러 번 열어도 1번 */
  let viewing = null;
  const views = () => viewing || (viewing = getDocs(query(collection(db, 'visits'), where('startedAt', '>=', Timestamp.fromDate(new Date(Date.now() - KEEP_DAYS * 864e5))), orderBy('startedAt', 'desc'), limit(5000))).then(snap => {
    const m = new Map();
    snap.docs.forEach(d => new Set((d.data().events || []).filter(e => e.k === 'view').map(e => String(e.p).normalize())).forEach(p => m.set(p, (m.get(p) || 0) + 1)));
    return m;
  }).catch(e => { viewing = null; throw e; }));

  $('vDays').onchange = load; $('vReload').onclick = load;
  $('vSrc').onchange = $('vArea').onchange = () => { page = 0; draw(); };
  $('vIp').oninput = () => { page = 0; draw(); };
  $('vPrev').onclick = () => { page--; draw(); }; $('vNext').onclick = () => { page++; draw(); };
  $('vRows').onclick = e => {
    const ip = e.target.closest('.vip'); if (ip) { $('vIp').value = ip.dataset.ip; page = 0; return draw(); }
    const tr = e.target.closest('tr.vr'); if (!tr) return; const id = tr.dataset.id; open.has(id) ? open.delete(id) : open.add(id); draw();
  };
  $('vCsv').onclick = () => {
    const rows = filtered(); if (!rows.length) return toast('내려받을 기록이 없어요.');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
    a.download = `가토통신_접속기록_${dayKST(new Date())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('vCopy').onclick = () => navigator.clipboard.writeText($('vRules').textContent).then(() => toast('복사했어요.'), () => toast('복사하지 못했어요. 직접 선택해 주세요.'));
  const skip = $('vSkip');
  try { if (localStorage.getItem('gato_notrack') === null) localStorage.setItem('gato_notrack', '1'); skip.checked = localStorage.getItem('gato_notrack') === '1'; } catch (e) {}
  skip.onchange = () => { try { localStorage.setItem('gato_notrack', skip.checked ? '1' : '0'); toast(skip.checked ? '이 브라우저 방문은 기록하지 않아요.' : '이 브라우저 방문도 기록해요.'); } catch (e) {} };
  return { load, views };
}
