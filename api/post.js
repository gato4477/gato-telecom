// /blog/글주소 요청을 받아 크롤러가 읽을 수 있는 완전한 HTML을 만들어 보냅니다.
const PROJECT = 'gato-mobile';
const API_KEY = 'AIzaSyDXed9i1ju0Nr8DXqGJZ4WMW8dcnIMP4i8';
const SITE = 'https://gatomobile.kr';

// 제목 -> 주소 (blog.html 과 동일한 규칙)
function slugify(t) {
  return (t || '')
    .trim()
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase()
    .slice(0, 80);
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Firestore REST 응답을 평범한 객체로
function unwrap(fields) {
  const o = {};
  for (const k in fields) {
    const v = fields[k];
    if ('stringValue' in v) o[k] = v.stringValue;
    else if ('booleanValue' in v) o[k] = v.booleanValue;
    else if ('timestampValue' in v) o[k] = v.timestampValue;
    else if ('integerValue' in v) o[k] = Number(v.integerValue);
  }
  return o;
}

async function fetchPosts() {
  // Firestore는 글이 크면 한 번에 일부만 주므로, 다음 페이지가 없을 때까지 이어서 받습니다.
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/blog?pageSize=300&key=${API_KEY}`;
  const docs = [];
  let token = '';
  do {
    const r = await fetch(token ? `${base}&pageToken=${encodeURIComponent(token)}` : base);
    if (!r.ok) throw new Error('firestore ' + r.status);
    const j = await r.json();
    docs.push(...(j.documents || []));
    token = j.nextPageToken || '';
  } while (token);
  return docs.map(d => ({
    id: d.name.split('/').pop(),
    ...unwrap(d.fields)
  }));
}

// 본문에서 스타일과 body만 뽑아냅니다 (관리자가 통째 HTML을 붙여넣는 경우 대응)
// 글에 들어있는 스타일이 페이지 전체(메뉴/푸터)로 새지 않게 본문 안에만 가둡니다.
function scopeStyles(css) {
  if (!css) return '';
  return css.replace(/(^|\}|\{)\s*([^@{}]+)\{/g, (m, brace, sel) => {
    const scoped = sel.split(',').map(one => {
      const t = one.trim();
      if (!t) return t;
      if (/^(html|body)$/i.test(t)) return '.post-body';
      if (/^(html|body)\b/i.test(t)) return '.post-body ' + t.replace(/^(html|body)\s*/i, '');
      if (/^(from|to|\d+%)$/i.test(t)) return t;
      if (t.startsWith('.post-body')) return t;
      return '.post-body ' + t;
    }).join(', ');
    return brace + '\n' + scoped + '{';
  });
}

function splitContent(raw) {
  let s = (raw || '').trim();

  // 통째 HTML 문서면 body 안쪽만 사용
  if (/^<!doctype/i.test(s) || /^<html/i.test(s)) {
    const m = s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (m) {
      const head = s.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
      s = (head ? head[1] : '') + m[1];
    }
  }

  // 문서 형태와 무관하게 style 태그를 모두 뽑아냅니다
  const styles = (s.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || [])
    .map(x => x.replace(/<\/?style[^>]*>/gi, '')).join('\n');

  let body = s
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?(html|head|body|meta|title|link)[^>]*>/gi, '');

  return { styles: scopeStyles(styles), body };
}

// 첫 문단을 요약으로 (meta description + 스키마용)
function makeSummary(body) {
  const text = (body || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, 155);
}

// 제목이 닮은 정도로 '함께 읽으면 좋은 글' 3개를 고릅니다. 글이 늘어나면 자동으로 반영됩니다.
function titlePairs(t) {
  // 거의 모든 제목에 들어가는 말은 빼야 주제가 비교됩니다.
  const words = String(t || '').replace(/알뜰폰|선불폰|휴대폰|핸드폰|방법|정리/g, ' ')
    .split(/[^\uAC00-\uD7A3a-zA-Z0-9]+/);
  const set = new Set();
  for (const w of words) for (let i = 0; i + 2 <= w.length; i++) set.add(w.slice(i, i + 2).toLowerCase());
  return set;
}

// 글이 다루는 상품. 표시(line)가 없는 예전 글은 카테고리, 그다음 제목으로 짐작합니다.
function linesOf(p) {
  for (const s of [p.line, p.category, p.title]) {
    const found = ['알뜰폰', '선불폰'].filter(x => String(s || '').includes(x));
    if (found.length) return found;
  }
  return [];
}

function relatedPosts(post, live, count = 3) {
  const mine = titlePairs(post.title);
  const myLines = linesOf(post);
  return live
    .filter(p => p.id !== post.id && p.title && slugify(p.title) !== slugify(post.title))
    .map(p => {
      const other = titlePairs(p.title);
      let same = 0;
      for (const x of other) if (mine.has(x)) same++;
      const score = same / Math.sqrt((mine.size || 1) * (other.size || 1))
        + (post.category && p.category === post.category ? 0.15 : 0)
        + (linesOf(p).some(x => myLines.includes(x)) ? 0.3 : 0); // 같은 상품(알뜰폰·선불폰) 글을 먼저
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || String(b.p.createdAt || '').localeCompare(String(a.p.createdAt || '')))
    .slice(0, count)
    .map(x => x.p);
}

// 알뜰폰·선불폰 표시. 표시가 없는 예전 글은 그대로 보여요.
function lineChips(post) {
  return String(post.line || '').split(',')
    .filter(x => (x === '알뜰폰' || x === '선불폰') && x !== post.category)
    .map(x => `<span class="chip" style="${x === '선불폰' ? 'color:#B45309;background:#FEF3E2' : 'color:#17704D;background:#E3F6EC'}">${x}</span>`)
    .join('');
}

// 아직 발행되지 않은(또는 주소가 바뀐) 블로그 글로 가는 링크는 글자만 보여요. 그 글이 발행되면 링크가 저절로 살아나요.
function unlinkUnpublished(body, isLive) {
  return body.replace(/<a\b[^>]*\bhref=(["'])(?:https?:\/\/(?:www\.)?gatomobile\.kr)?\/blog\/([^"'?#\/]+)[^"']*\1[^>]*>([\s\S]*?)<\/a>/gi, (all, q, raw, inner) => {
    let slug = raw; try { slug = decodeURIComponent(raw); } catch (e) {}
    return isLive(slug) ? all : inner;
  });
}

module.exports = async (req, res) => {
  const slug = decodeURIComponent(req.query.slug || '');

  let posts;
  try {
    posts = await fetchPosts();
  } catch (e) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(500).send('<!doctype html><meta charset="utf-8"><p>일시적으로 글을 불러오지 못했어요.</p>');
  }

  const now = Date.now();
  const live = posts.filter(p => p.draft !== true && !(p.createdAt && new Date(p.createdAt).getTime() > now));
  const post = live.find(p => slugify(p.title) === slug) || live.find(p => p.id === slug);

  // 제목을 바꿔 주소가 달라진 글은 새 주소로 보냄
  const MOVED = {
    '알뜰폰-장점과-단점-바꾸기-전-꼭-알아둘-차이-총정리': '알뜰폰-장점-단점-통신사에서-옮기면-진짜-이득일까',
    '알뜰폰-장점과-단점-바꾸기-전-꼭-알아둘-차이': '알뜰폰-장점-단점-통신사에서-옮기면-진짜-이득일까',
    '선불폰이란-뜻과-후불폰-차이-어떤-사람에게-맞을까': '선불폰이란-뜻과-알뜰폰-차이-어떤-사람에게-맞을까'
  };
  if (!post && MOVED[slug] && live.some(p => slugify(p.title) === MOVED[slug])) {
    res.setHeader('Location', '/blog/' + encodeURIComponent(MOVED[slug]));
    return res.status(301).end();
  }

  // 내려간 글 중 같은 내용을 다루는 사이트 페이지가 있으면 그 페이지로 보냄
  const MOVED_PAGE = {
    '선불폰-요금제-가격표와-고르는-기준-ktlg-한눈에-보기': '/plans/prepaid'
  };
  if (!post && MOVED_PAGE[slug]) {
    res.setHeader('Location', MOVED_PAGE[slug]);
    return res.status(301).end();
  }

  if (!post) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send(
      `<!doctype html><html lang="ko"><meta charset="utf-8"><title>글을 찾을 수 없어요 - 가토통신</title>
       <meta name="robots" content="noindex">
       <body style="font-family:sans-serif;text-align:center;padding:80px 20px">
       <p>글을 찾을 수 없어요.</p><a href="/blog">블로그 목록으로</a></body></html>`
    );
  }

  const { styles, body: rawBody } = splitContent(post.content);
  const slugs = new Set(live.flatMap(p => [slugify(p.title), p.id]));
  const body = unlinkUnpublished(rawBody, s => slugs.has(s) || slugs.has(MOVED[s]));
  const related = relatedPosts(post, live);
  const summary = (post.description || '').trim().slice(0, 155) || makeSummary(body);
  const url = `${SITE}/blog/${encodeURIComponent(slugify(post.title))}`;
  const published = post.createdAt || new Date().toISOString();
  const dateText = new Date(published).toLocaleDateString('ko-KR');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: summary,
    datePublished: published,
    dateModified: published,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: '가토통신' },
    publisher: {
      '@type': 'Organization',
      name: '가토통신',
      url: SITE
    },
    inLanguage: 'ko-KR'
  };

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(post.title)} - 가토통신</title>
<meta name="description" content="${esc(summary)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(post.title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(post.thumbnail && /^https?:/.test(post.thumbnail) ? post.thumbnail : 'https://gatomobile.kr/img/og-gatomobile.jpg')}">
<link rel="canonical" href="${esc(url)}">
<meta name="google-site-verification" content="yLwtQOQErWNIXvJmKw1kyLiD2Ziu1ZuJN_QYxwgAYUA">
<meta name="naver-site-verification" content="f23fe941fa9c2d49aa4082228a56eeedf35ce1ce">
<link rel="icon" href="/favicon.ico">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=3">
<script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-LEJJMRTQBC"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LEJJMRTQBC');</script>
<style>
.pw{max-width:800px;margin:0 auto;padding:32px 20px 80px}
.back{display:inline-block;margin-bottom:20px;font-weight:700;font-size:14px}
.post-head{margin-bottom:26px;padding-bottom:20px;border-bottom:1.5px solid #D7ECF9;display:flex;flex-direction:column;gap:10px}
.post-head h1{margin:0;font-size:30px;font-weight:900;letter-spacing:-.5px;line-height:1.4}
.post-meta{font-size:13px;color:#4F6577;display:flex;gap:8px;align-items:center}
.post-thumb{width:100%;border-radius:16px;margin-bottom:24px;display:block}
.post-body{line-height:1.85;font-size:16px;background:#fff;border:1px solid #D7ECF9;border-radius:20px;padding:32px}
.post-body img{max-width:100%;height:auto}
.post-body h2{font-size:22px;font-weight:800;margin:36px 0 12px;letter-spacing:-.3px}
.post-body h3{font-size:18px;font-weight:700;margin:26px 0 10px}
.post-body p{margin:0 0 16px}
.post-body ul,.post-body ol{margin:0 0 16px 20px}
.post-body table{width:100%;border-collapse:collapse;margin:18px 0;font-size:15px;display:block;overflow-x:auto}
.post-body th,.post-body td{border:1px solid #D7ECF9;padding:10px 12px;text-align:left}
.post-body th{background:#EEF8FE;font-weight:700}
.rel{margin-top:36px}
.rel h2{font-size:18px;font-weight:800;margin:0 0 12px}
.rel a{display:block;padding:14px 18px;margin-bottom:8px;background:#fff;border:1px solid #D7ECF9;border-radius:14px;font-size:15px;font-weight:700;line-height:1.5}
.cta{margin-top:36px;padding:26px;background:#E6F4FC;border-radius:18px;text-align:center}
.cta p{margin:6px 0 14px;font-size:14px;color:#4F6577}
@media(max-width:700px){.post-head h1{font-size:23px}.post-body{padding:20px 16px;border-radius:16px}}

/* 아래는 글마다 들어있는 스타일 (본문 안으로 한정됨) */
${styles}

/* 안전장치 - 글 스타일이 새더라도 메뉴/푸터는 지킵니다 */
html,body{max-width:none !important;width:auto !important;margin:0 !important;padding:0 !important;}
.hd,.ft{max-width:none !important;width:auto !important;}
</style>
</head>
<body>
<header class="hd">
<div class="hd-in">
<a href="/" class="logo" aria-label="가토통신 홈"><b>가토통신</b><span>× 앤텔레콤</span></a>
<nav class="gnb" aria-label="주 메뉴"><div class="gm"><a href="/open/self" class="gm-top">개통</a><div class="gm-sub"><a href="/open/self">셀프개통</a><a href="https://xn--h49a23sumlf7l.kr" target="_blank" rel="noopener">선불폰 개통</a></div></div><div class="gm"><a href="/plans/kt" class="gm-top">요금제</a><div class="gm-sub"><a href="/plans/kt">KT 알뜰폰</a><a href="/plans/lg">LG 알뜰폰</a><a href="/plans/prepaid">선불요금제</a></div></div><div class="gm"><a href="/usim" class="gm-top">유심</a><div class="gm-sub"><a href="/usim">유심구매</a><a href="/esim">eSIM</a></div></div><div class="gm"><a href="/blog" class="gm-top on">블로그</a></div><div class="gm"><a href="/event" class="gm-top">이벤트/혜택</a></div><div class="gm"><a href="/faq" class="gm-top">고객지원</a><div class="gm-sub"><a href="/faq">자주 묻는 질문</a><a href="/support/contact">1:1 문의</a><a href="/support/center">센터 안내</a><a href="https://www.n-telecom.co.kr/view/service/change_can.aspx" target="_blank" rel="noopener">해지 신청</a></div></div><div class="gm"><a href="/partner" class="gm-top">제휴문의</a></div></nav>
<a href="https://xn--h49a23sumlf7l.kr" target="_blank" rel="noopener" class="hd-pre">선불폰</a>
<button type="button" class="mbtn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg></button>
</div>
<nav class="mnav" id="mnav" aria-label="모바일 메뉴"><h3>개통</h3><a href="/open/self">셀프개통</a><a href="https://xn--h49a23sumlf7l.kr" target="_blank" rel="noopener">선불폰 개통</a><h3>요금제</h3><a href="/plans/kt">KT 알뜰폰</a><a href="/plans/lg">LG 알뜰폰</a><a href="/plans/prepaid">선불요금제</a><h3>유심</h3><a href="/usim">유심구매</a><a href="/esim">eSIM</a><h3>블로그</h3><a href="/blog">블로그</a><h3>이벤트/혜택</h3><a href="/event">이벤트/혜택</a><h3>고객지원</h3><a href="/faq">자주 묻는 질문</a><a href="/support/contact">1:1 문의</a><a href="/support/center">센터 안내</a><a href="https://www.n-telecom.co.kr/view/service/change_can.aspx" target="_blank" rel="noopener">해지 신청</a><h3>제휴문의</h3><a href="/partner">제휴문의</a><h3>가토선불폰</h3><a href="https://xn--h49a23sumlf7l.kr" target="_blank" rel="noopener">선불폰 사이트 바로가기</a></nav>
</header>
<main class="pw">
  <a href="/blog" class="back">← 블로그 목록</a>
  <article>
    <header class="post-head">
      ${post.category || lineChips(post) ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${post.category ? `<span class="chip">${esc(post.category)}</span>` : ''}${lineChips(post)}</div>` : ''}
      <h1>${esc(post.title)}</h1>
      <div class="post-meta">${esc(dateText)} · 가토통신</div>
    </header>
    ${post.thumbnail ? `<img class="post-thumb" src="${esc(post.thumbnail)}" alt="">` : ''}
    <div class="post-body">
${body}
    </div>
  </article>
  ${related.length ? `<nav class="rel" aria-label="함께 읽으면 좋은 글"><h2>함께 읽으면 좋은 글</h2>${related.map(p => `<a href="/blog/${encodeURIComponent(slugify(p.title))}">${esc(p.title)}</a>`).join('')}</nav>` : ''}
  <div class="cta">
    <strong style="font-size:18px">알뜰폰·선불폰 개통이 필요하세요?</strong>
    <p>신규 개통 매일 08:00~21:50 · 셀프개통으로 집에서 바로 가능해요</p>
    <span style="display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center"><a class="btn" href="/open/self">셀프개통 안내</a><a class="btn kakao" href="https://pf.kakao.com/_espRn/chat" target="_blank" rel="noopener">카카오톡 채널 가토</a></span>
  </div>
</main>
<footer class="ft">
<div class="ft-in">
<nav class="ft-links" aria-label="하단 링크">
<a href="https://www.n-telecom.co.kr/view/terms/terms.aspx?type=01" target="_blank" rel="noopener">이용약관</a>
<a class="b" href="https://www.n-telecom.co.kr/gatomobile/view/terms/terms.aspx?type=03" target="_blank" rel="noopener">개인정보처리방침</a>
<a href="https://msafer.or.kr/index.do" target="_blank" rel="noopener">명의도용방지서비스</a>
<a href="https://spam.kisa.or.kr/spam/main.do" target="_blank" rel="noopener">불법스팸대응센터</a>
<a href="https://xn--h49a23sumlf7l.kr" target="_blank" rel="noopener">가토선불폰</a>
<a href="/partner">제휴문의</a>
</nav>
<div class="ft-cols">
<div class="ft-col"><span class="k">가토통신</span><strong class="p">010-4316-4477</strong><span>365일 상담 가능</span></div>
<div class="ft-col" style="flex-grow:1.4"><span class="k">사업자 정보</span><span>상호명: 가토통신 | 대표자: 하다겸</span><span>주소: 경기도 부천시 원미구 부천로 39번길 8 동아빌딩 6층</span><span>연락처: 010-4316-4477 | Email: 4477gato@gmail.com</span></div>
<a class="ft-badge" href="https://info.n-telecom.co.kr/ntelecom-asp/customers/event_view.aspx?idx=505" target="_blank" rel="noopener"><img src="/img/ntelecom-online-badge.png" width="87" height="100" alt="앤텔레콤 온라인 개통 판매점 인증 안내 보기" loading="lazy"></a>
</div>
<div class="ft-bottom"><span class="ft-copy">© 2026 가토통신. All rights reserved.</span><div class="ft-sns"><a href="https://blog.naver.com/gato4477" target="_blank" rel="noopener" aria-label="네이버 블로그"><img src="/img/sns-naver-blog.png" width="19" height="21" alt=""></a><a href="https://www.youtube.com/@gato4477" target="_blank" rel="noopener" aria-label="유튜브"><svg width="20" height="20" fill="currentColor" aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a><a href="https://www.instagram.com/gato.mobile/" target="_blank" rel="noopener" aria-label="인스타그램"><svg width="20" height="20" fill="currentColor" aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg></a></div></div>
</div>
</footer>
<script src="/assets/site.js?v=2" defer></script>
<script src="/assets/track.js?v=3" defer></script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).send(html);
};
