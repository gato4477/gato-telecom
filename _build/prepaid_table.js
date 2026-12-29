// 선불 요금(assets/plans.js의 PRE)을 plans-prepaid.html 요금표와 index.html 선불폰 탭에 글자로 넣어요.
// 구글이 자바스크립트 없이도 가격을 읽게 하려는 용도예요. 선불 요금을 바꾸면 실행: node _build/prepaid_table.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const win = {};
new Function('window', fs.readFileSync(path.join(root, 'assets/plans.js'), 'utf8'))(win);
const PRE = win.GATO_PLANS.PRE;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const qos = p => p.qos === '-' ? '-' : '최대 ' + p.qos;

function table(net, label) {
  const rows = [...PRE[net]].sort((a, b) => a.price.replace(',', '') - b.price.replace(',', '')).map(p => `<tr><th scope="row">${esc(p.name)}</th><td class="pw">${p.price}원</td><td>${esc(p.data)}</td><td>${qos(p)}</td><td>${esc(p.call)}</td><td>${esc(p.sms)}</td></tr>`).join('\n');
  return `<h3>${label}</h3>
<div class="gt-x"><table class="gt"><caption class="sr">앤텔레콤 ${label}</caption><thead><tr><th scope="col">요금제</th><th scope="col">월 요금</th><th scope="col">데이터</th><th scope="col">소진 후 속도</th><th scope="col">통화</th><th scope="col">문자</th></tr></thead><tbody>
${rows}
</tbody></table></div>`;
}
function homeCard([net, i, tag]) {
  const p = PRE[net][i];
  return `<article class="pc"><div class="top"><span class="chip">${tag}</span><h3>선불폰 ${esc(p.name)}</h3></div><div class="sp"><span>데이터 <b>${esc(p.data)}</b></span><span>통화 ${esc(p.call)}</span><span>문자 ${esc(p.sms)}</span>${p.qos === '-' ? '' : `<span>소진 후 ${p.qos}</span>`}</div><div class="bt"><span class="price">월 <strong>${p.price}</strong>원</span><span style="display:flex;gap:8px"><a class="btn sm gray" href="/plans/prepaid">상세보기</a><a class="btn sm" href="${win.GATO_PLANS.PREPAID}" target="_blank" rel="noopener">가입하기</a></span></div></article>`;
}
function inject(file, html) {
  const f = path.join(root, file), s = fs.readFileSync(f, 'utf8');
  const re = /(<!--선불요금 시작-->)[\s\S]*?(<!--선불요금 끝-->)/;
  if (!re.test(s)) throw new Error(file + ': 표시 주석이 없어요');
  fs.writeFileSync(f, s.replace(re, (_, a, b) => a + '\n' + html + '\n' + b));
}
inject('plans-prepaid.html', table('kt', 'KT망 선불폰 요금제') + '\n' + table('lg', 'LG U+망 선불폰 요금제'));
inject('index.html', [['kt', 0, '가볍게 쓸 때'], ['kt', 3, '많이 찾는 요금제'], ['kt', 5, '데이터 많이 쓸 때']].map(homeCard).join('\n'));
console.log('prepaid ok');
