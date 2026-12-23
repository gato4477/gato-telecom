/* 가토통신 접속 기록: 유입 경로와 우리 사이트 안에서 누른 버튼만 /api/track 으로 보냅니다.
   입력한 글자는 보내지 않고, 외부 사이트로 넘어간 뒤의 행동은 알 수 없어요. */
(function () {
  var KEY = 'gato_visit', IDLE = 30 * 60 * 1000, MAX = 60;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (get('gato_notrack') === '1') return;

  function cut(s, n) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); }
  function dec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function newId() {
    var a = new Uint8Array(12), c = window.crypto || window.msCrypto, s = Date.now().toString(36);
    if (c && c.getRandomValues) c.getRandomValues(a); else for (var j = 0; j < a.length; j++) a[j] = Math.random() * 256;
    for (var i = 0; i < a.length; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16);
    return s.slice(0, 32);
  }

  /* ---------- 유입 경로 판별 ---------- */
  function source() {
    var q = new URLSearchParams(location.search), ua = navigator.userAgent;
    var r = null; try { if (document.referrer) r = new URL(document.referrer); } catch (e) {}
    var host = r ? r.hostname.replace(/^www\./, '') : '';
    var internal = host === location.hostname.replace(/^www\./, '');
    var term = function () { for (var i = 0; i < arguments.length; i++) { var v = r && r.searchParams.get(arguments[i]); if (v) return v; } return ''; };
    var out = function (src, detail) {
      var ad = ['n_media', 'n_query', 'n_keyword', 'n_ad', 'NaPm', 'gclid', 'utm_source', 'utm_campaign', 'utm_content', 'from']
        .map(function (k) { return q.get(k) || ''; }).join('|');
      return { src: src, detail: cut(detail, 120), ref: internal || !r ? '' : cut(r.origin + r.pathname, 200), key: src + '|' + ad + '|' + host, external: !internal && (!!r || ad.replace(/\|/g, '') !== '') };
    };
    if (q.get('n_media') || q.get('n_ad') || q.get('n_keyword') || q.get('n_query') || q.get('NaPm')) return out('네이버 광고', q.get('n_query') || q.get('n_keyword'));
    if (q.get('gclid')) return out('구글 광고', q.get('utm_term'));
    if (q.get('from')) return out('홍보 링크', q.get('from'));
    if (q.get('utm_source')) return out('홍보 링크', [q.get('utm_source'), q.get('utm_campaign'), q.get('utm_content')].filter(Boolean).join(' / '));
    if (!internal) {
      if (/(^|\.)blog\.naver\.com$/.test(host)) return out('네이버 블로그', dec(r.pathname === '/' ? '' : r.pathname));
      if (/(^|\.)cafe\.naver\.com$/.test(host)) return out('네이버 카페', '');
      if (/(^|\.)search\.naver\.com$/.test(host)) return out('네이버 검색', term('query'));
      if (/(^|\.)naver\.(com|me)$/.test(host)) return out('네이버 기타', host);
      if (/(^|\.)google\.[a-z.]+$/.test(host)) return out('구글 검색', term('q'));
      if (/(^|\.)search\.daum\.net$/.test(host)) return out('다음 검색', term('q'));
      if (/(^|\.)bing\.com$/.test(host)) return out('빙 검색', term('q'));
      if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return out('유튜브', '');
      if (/(^|\.)instagram\.com$/.test(host)) return out('인스타그램', '');
      if (/(^|\.)threads\.(net|com)$/.test(host)) return out('스레드', '');
      if (/(^|\.)kakao(\.com|talk)?$/.test(host)) return out('카카오', host);
      if (host === 'xn--h49a23sumlf7l.kr') return out('가토선불폰 사이트', '');
      if (host) return out('다른 사이트', host);
      if (/KAKAOTALK/i.test(ua)) return out('카카오톡', '');
      if (/Instagram/i.test(ua)) return out('인스타그램', '');
    }
    return out('직접 방문 / 정보 없음', '');
  }

  /* 이벤트 상세(/event?id=…)는 어떤 이벤트인지 구분해서 남겨요 */
  function page() {
    var p = dec(location.pathname), id = new URLSearchParams(location.search).get('id');
    if (id && /^\/event(\.html)?$/.test(p)) p = '/event/' + id;
    return cut(p, 200);
  }

  var now = Date.now(), s = source(), v = null;
  try { v = JSON.parse(get(KEY) || 'null'); } catch (e) {}
  /* 이 브라우저에서 몇 번째 방문인지 (마지막 방문 뒤 90일이 지나면 처음부터) */
  function countVisit(had) {
    var c = null; try { c = JSON.parse(get('gato_seen') || 'null'); } catch (e) {}
    if (!c || !c.n || now - c.at > 90 * 864e5) c = { n: had ? 1 : 0 };
    c.n++; c.at = now; set('gato_seen', JSON.stringify(c));
    return c.n;
  }
  /* 30분 넘게 쉬었거나, 다른 경로(광고·검색 등)로 새로 들어오면 새 방문 */
  if (!v || !v.id || now - v.last > IDLE || (s.external && s.key !== v.key)) {
    var had = !!(v && v.id);
    v = { id: newId(), nv: countVisit(had), last: now, n: 0, ok: false, key: s.key, meta: {
      t0: now, source: s.src, detail: s.detail, ref: s.ref, landing: page(),
      device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? '모바일' : 'PC' } };
  }
  function save() { set(KEY, JSON.stringify(v)); }

  function send(ev) {
    try { var latest = JSON.parse(get(KEY) || 'null'); if (latest && latest.id === v.id) v = latest; } catch (e) {}
    if (v.n >= (ev.k === 'leave' ? MAX + 15 : MAX)) return;
    v.n++; v.last = Date.now(); save();
    var id = v.id, body = { sid: id, event: ev };
    if (!v.ok) body.meta = v.meta;
    /* 화면을 떠나는 순간의 기록은 sendBeacon 이 더 잘 도착해요 */
    if (ev.k === 'leave' && navigator.sendBeacon) {
      try { if (navigator.sendBeacon('/api/track', new Blob([JSON.stringify(body)], { type: 'application/json' }))) return; } catch (e) {}
    }
    try {
      fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
        .then(function (r) { if (r.ok && v.id === id) { v.ok = true; save(); } }).catch(function () {});
    } catch (e) {}
  }

  send({ k: 'view', p: page(), t: now, n: v.nv || 0 });

  /* ---------- 머문 시간·스크롤 ---------- */
  /* 화면을 실제로 보고 있던 시간과 가장 많이 내려본 위치를, 화면을 벗어날 때 보내요 */
  var pv = newId().slice(-10), seen = 0, from = document.visibilityState === 'hidden' ? 0 : Date.now(), deep = 0, sent = { s: -9, d: -99 }, leaves = 0;
  function measure() {
    var d = document.documentElement, h = Math.max(d.scrollHeight, document.body ? document.body.scrollHeight : 0);
    if (h) deep = Math.max(deep, Math.min(100, Math.round(((window.pageYOffset || d.scrollTop) + window.innerHeight) / h * 100)));
  }
  function pause() {
    if (from) { seen += Math.min(Date.now() - from, IDLE); from = 0; }
    measure();
    var s = Math.round(seen / 1000);
    if (leaves >= 5 || (s - sent.s < 3 && deep - sent.d < 10)) return;
    sent = { s: s, d: deep }; leaves++;
    send({ k: 'leave', p: page(), t: Date.now(), id: pv, s: s, d: deep });
  }
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('load', measure);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pause(); else if (!from) from = Date.now(); });
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', function (e) { if (e.persisted && !from) from = Date.now(); });

  /* ---------- 버튼·링크 클릭 ---------- */
  function area(el) {
    var map = [['#pop', '팝업'], ['#mnav', '모바일 메뉴'], ['.hd', '상단 메뉴'], ['.ft', '하단'], ['#slider', '움직이는 배너'], ['#heroFix', '왼쪽 배너']];
    for (var i = 0; i < map.length; i++) if (el.closest(map[i][0])) return map[i][1];
    return '';
  }
  function label(el) {
    var t = el.getAttribute('data-track');
    if (!t && el.classList.contains('mbtn')) t = '모바일 메뉴 열기';
    if (!t && el.classList.contains('sl')) { var h = el.querySelector('h2,img'); t = h ? (h.alt || h.textContent) : '배너'; }
    if (!t) {
      /* 여러 줄짜리 큰 버튼·카드는 제목만 남겨요 */
      var title = el.querySelector('strong,b,h2,h3'), lines = String(el.innerText || el.textContent || '').split('\n').filter(function (x) { return x.trim(); });
      t = (lines.length > 1 || cut(el.textContent, 200).length > 30) && title ? title.textContent : lines[0] || '';
    }
    if (!t) { var img = el.querySelector('img'); t = (img && img.alt) || el.getAttribute('aria-label') || el.id || el.tagName.toLowerCase(); }
    t = cut(t, 60);
    var card = el.closest('.pc,.pr');
    if (card && card !== el) { var name = card.querySelector('h3'); if (name) t = cut(t + ' · ' + name.textContent, 80); }
    return t;
  }
  function onClick(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var el = e.target && e.target.closest && e.target.closest('a[href],button,[role="button"],summary,[data-track],div.sl.txt');
    if (!el) return;
    /* 배너·팝업 넘기기 화살표는 기록하지 않아요 */
    if (el.matches('.dt,.pop-ar,#slPrev,#slNext') || el.closest('.pop-dots,#slCtrl')) return;
    var href = '';
    if (el.tagName === 'A') {
      try { var u = new URL(el.href, location.href); href = /^https?:$/.test(u.protocol) ? (u.origin === location.origin ? dec(u.pathname) : u.origin + u.pathname) : u.protocol; } catch (x) {}
    }
    send({ k: 'click', p: page(), l: label(el), a: area(el), h: cut(href, 300), t: Date.now() });
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
})();
