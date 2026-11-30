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

/* 눌렀을 때 의미 있는 목적지 이름 */
export function goalOf(h) {
  h = h || '';
  if (/n-telecom\.co\.kr\/.*\/open\/kt\//i.test(h)) return 'KT 개통 신청';
  if (/n-telecom\.co\.kr\/.*\/open\/lg\//i.test(h)) return 'LG 개통 신청';
  if (/change_can/i.test(h)) return '';
  if (/^https:\/\/xn--h49a23sumlf7l\.kr/.test(h)) return '선불폰 사이트 이동';
  if (/pf\.kakao\.com/.test(h)) return '카카오톡 상담';
  if (h === 'tel:') return '전화';
  if (h === 'form:sent') return '연락 요청 접수';
  return '';
}
const PAGES = { '/': '메인', '/open/self': '셀프개통', '/plans': 'KT 요금제', '/plans/kt': 'KT 요금제', '/plans/lg': 'LG 요금제', '/plans/prepaid': '선불요금제', '/usim': '유심구매', '/esim': 'eSIM', '/faq': '자주 묻는 질문', '/blog': '블로그 목록', '/support/contact': '1:1 문의', '/support/center': '센터 안내', '/privacy': '개인정보처리방침' };
const PREPAID = 'prepaid:', PRE_PAGES = { '/': '메인', '/index': '메인', '/blog': '블로그 목록', '/blog/index': '블로그 목록', '/blog/post': '블로그 글', '/faq': '자주 묻는 질문', '/faq/index': '자주 묻는 질문' };
export const pageName = (p, site) => {
  p = p || '/';
  if (p.startsWith(PREPAID)) { site = '가토선불폰'; p = p.slice(PREPAID.length) || '/'; }
  if (site === '가토선불폰') {
    p = p.replace(/\.html$/, '').replace(/(.)\/$/, '$1');
    return '선불폰 · ' + (PRE_PAGES[p] || (p.startsWith('/blog/post/') ? '블로그 · ' + p.slice(11).replace(/-/g, ' ') : p));
  }
  p = p.replace(/\.html$/, '').replace(/^\/index$/, '/') || '/'; if (p === '/open-self') p = '/open/self'; if (p.startsWith('/plans-')) p = p.replace('-', '/'); return PAGES[p] || (p.startsWith('/blog/') ? '블로그 · ' + p.slice(6).replace(/-/g, ' ') : p);
};

const dayKST = d => d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const timeKST = d => d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const toDate = v => v && v.toDate ? v.toDate() : new Date(v);

export function summarize(id, d) {
  const events = (d.events || []).slice().sort((a, b) => toDate(a.t) - toDate(b.t));
  const clicks = events.filter(e => e.k === 'click');
  const goals = [...new Set(clicks.map(e => goalOf(e.h)).filter(Boolean))];
  const last = clicks[clicks.length - 1];
  const raw = d.landing || '/', site = raw.startsWith(PREPAID) ? '가토선불폰' : '가토통신', landing = raw.replace(PREPAID, '') || '/';
  return { id, site, at: toDate(d.startedAt), ip: d.ip || '', source: d.source || SOURCES_DIRECT, detail: d.detail || '', ref: d.ref || '', landing, device: d.device || '', events, clicks, goals,
    last: last ? last.l + (last.a ? ` (${last.a})` : '') : '', lastPage: events.length ? events[events.length - 1].p : landing };
}

export function csv(rows) {
  const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const head = ['접속 시각(한국)', '사이트', 'IP 주소', '유입', '상세(키워드·사이트)', '첫 페이지', '기기', '클릭 수', '마지막으로 누른 버튼', '신청·상담 버튼', '이동 순서'];
  return '﻿' + [head, ...rows.map(r => [timeKST(r.at), r.site, r.ip, r.source, r.detail, pageName(r.landing, r.site), r.device, r.clicks.length, r.last, r.goals.join(', '),
    r.events.map(e => e.k === 'view' ? `[${pageName(e.p, r.site)}]` : e.l).join(' > ')])].map(l => l.map(cell).join(',')).join('\r\n');
}

export function initVisits({ db, auth, fs, esc, toast }) {
  const $ = id => document.getElementById(id);
  const { collection, query, where, orderBy, limit, getDocs, deleteDoc, doc, Timestamp } = fs;
  let all = [], page = 0, open = new Set(), loading = 0;

  const since = () => { const n = Number($('vDays').value); const start = new Date(dayKST(new Date()) + 'T00:00:00+09:00'); return new Date(start.getTime() - (n - 1) * 864e5); };
  const filtered = () => { const site = $('vSite').value, s = $('vSrc').value, ip = $('vIp').value.trim(); return all.filter(r => (!site || r.site === site) && (!s || r.source === s) && (!ip || r.ip.includes(ip))); };

  function draw() {
    const rows = filtered(), n = rows.length;
    const count = f => rows.filter(f).length;
    const pct = v => n ? Math.round(v / n * 100) + '%' : '-';
    const tiles = [['방문', n], ['버튼을 하나라도 누름', count(r => r.clicks.length)], $('vSite').value === '가토선불폰' ? ['연락 요청 접수', count(r => r.goals.includes('연락 요청 접수'))] : ['셀프개통 페이지를 봄', count(r => r.events.some(e => e.k === 'view' && pageName(e.p, r.site) === '셀프개통'))],
      ['개통 신청 버튼 누름', count(r => r.goals.some(g => g.endsWith('개통 신청')))], ['카카오톡·전화 누름', count(r => r.goals.includes('카카오톡 상담') || r.goals.includes('전화'))]];
    $('vTiles').innerHTML = tiles.map(([k, v], i) => `<div class="card vtile"><span>${k}</span><b>${v}</b><em>${i ? '방문의 ' + pct(v) : '같은 IP ' + new Set(rows.map(r => r.ip)).size + '개'}</em></div>`).join('');

    const tally = (list) => { const m = new Map(); list.forEach(k => m.set(k, (m.get(k) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
    const bars = (list, empty) => { const max = list.length ? list[0][1] : 1; return list.length ? list.slice(0, 10).map(([k, v]) => `<div class="vbar"><span title="${esc(k)}">${esc(k)}</span><i><u style="width:${v / max * 100}%"></u></i><b>${v}</b></div>`).join('') : `<p class="note">${empty}</p>`; };
    $('vBySrc').innerHTML = bars(tally(rows.map(r => r.source)), '기록이 없어요.');
    $('vByBtn').innerHTML = bars(tally(rows.flatMap(r => [...new Set(r.clicks.map(e => e.l + (e.a ? ` (${e.a})` : '')))])), '아직 누른 버튼이 없어요.');
    $('vByLast').innerHTML = bars(tally(rows.map(r => r.last || '아무것도 안 누름 · ' + pageName(r.landing, r.site))), '기록이 없어요.');

    const ipDays = new Map(); all.forEach(r => { if (!ipDays.has(r.ip)) ipDays.set(r.ip, new Set()); ipDays.get(r.ip).add(dayKST(r.at)); });
    const pages = Math.max(1, Math.ceil(n / PER)); page = Math.min(page, pages - 1);
    $('vRows').innerHTML = rows.slice(page * PER, page * PER + PER).map(r => {
      const on = open.has(r.id);
      const main = `<tr class="vr${on ? ' on' : ''}" data-id="${esc(r.id)}"><td><button type="button" class="vtg" aria-expanded="${on}">${on ? '▾' : '▸'} ${esc(timeKST(r.at))}</button></td><td><button type="button" class="vip" data-ip="${esc(r.ip)}">${esc(r.ip)}</button></td><td>${ipDays.get(r.ip).size}</td><td>${esc(r.source)}</td><td class="dim">${esc(r.detail)}</td><td>${esc(pageName(r.landing, r.site))}</td><td>${esc(r.device)}</td><td>${r.last ? esc(r.last) : '<span class="dim">안 누름</span>'}${r.goals.map(g => ` <span class="chip">${esc(g)}</span>`).join('')}</td><td>${r.clicks.length}</td></tr>`;
      if (!on) return main;
      const steps = r.events.map(e => `<li><time>${esc(toDate(e.t).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul' }))}</time>${e.k === 'view' ? `<span><b>${esc(pageName(e.p, r.site))}</b> 페이지를 열었어요</span>` : `<span>${e.h === 'form:sent' ? esc(e.l) : `「${esc(e.l)}」 누름`} <small>${esc([pageName(e.p, r.site), e.a].filter(Boolean).join(' · '))}${e.h && e.h !== 'form:sent' ? ' → ' + esc(e.h) : ''}</small>${goalOf(e.h) ? ` <span class="chip">${goalOf(e.h)}</span>` : ''}</span>`}</li>`).join('');
      return main + `<tr class="vd"><td colspan="9">${r.ref ? `<p class="note">들어오기 전 주소: ${esc(r.ref)}</p>` : ''}<ol>${steps}</ol></td></tr>`;
    }).join('') || '<tr><td colspan="9" class="dim" style="padding:20px">조건에 맞는 기록이 없어요.</td></tr>';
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
      const snap = await getDocs(query(collection(db, 'visits'), where('startedAt', '>=', Timestamp.fromDate(since())), orderBy('startedAt', 'desc'), limit(LIMIT)));
      if (me !== loading) return;
      all = snap.docs.map(d => summarize(d.id, d.data()));
      const cur = $('vSrc').value, srcs = [...new Set(all.map(r => r.source).concat(cur || []))].sort();
      $('vSrc').innerHTML = '<option value="">전체 유입</option>' + srcs.map(s => `<option>${esc(s)}</option>`).join('');
      $('vSrc').value = cur; page = 0;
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

  $('vDays').onchange = load; $('vReload').onclick = load;
  $('vSrc').onchange = $('vSite').onchange = () => { page = 0; draw(); };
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
  return { load };
}
