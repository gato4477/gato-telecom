from common import *
R=ROOT
# ---------------- 셀프개통
css='''<style>
.op{word-break:keep-all}
.os{padding:80px 20px;display:flex;flex-direction:column;align-items:center;gap:24px}
.os.hero{background:linear-gradient(180deg,#E8F5FD 0%,#F7FBFE 100%)}
.os.gray{background:#F4F8FB}
.os.sky{background:#E8F5FD;padding-top:64px;padding-bottom:64px}
.oh{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.oh h1{margin:0;font-size:46px;font-weight:900;letter-spacing:-1px;line-height:1.3}
.oh h2{margin:0;font-size:28px;font-weight:700;line-height:1.35}
.oh p{margin:0;font-size:17px;line-height:1.6;color:#5B6774}
.ob{width:100%;max-width:640px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ob a{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;min-height:90px;padding:12px;background:#fff;border:1.5px solid #BFE1F6;border-radius:20px;color:var(--t)}
.ob a:hover{color:var(--t);border-color:#69BEEE}
.ob a.lg{border-color:#F6CBDC}
.ob a.lg:hover{border-color:#E99BBB}
.ob b{font-size:28px;font-weight:900;color:#256CAE}
.ob a.lg b{color:#B01E58}
.ob span{font-size:20px;font-weight:700}
.ot{width:100%;max-width:840px;background:#fff;border-radius:20px;padding:28px 24px 32px;display:flex;flex-direction:column;align-items:center;gap:20px;margin-top:12px}
.ot h2{margin:0;font-size:22px;font-weight:700;color:#256CAE}
.ot .r{align-self:stretch;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ot .b{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 8px;background:#E8F5FD;border-radius:12px;text-align:center}
.ot .b span{font-size:17px;font-weight:700}
.ot .b strong{font-size:31px;font-weight:900;white-space:nowrap;font-variant-numeric:tabular-nums;letter-spacing:-.5px}
.ov{width:100%;max-width:840px;aspect-ratio:16/9;border:0;border-radius:20px;background:#E8F5FD}
.og{width:100%;max-width:960px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.og.three{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.sc{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:36px;background:#fff;border-radius:20px}
.sc .tx{display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.sc h3{margin:0;font-size:23px;font-weight:700}
.sc p{margin:0;font-size:15px;line-height:1.6;color:#5B6774}
.sc a{margin-top:8px;display:flex;align-items:center;min-height:44px;padding:0 22px;border-radius:999px;background:#256CAE;color:#fff;font-size:14px;font-weight:700}
.sc a:hover{color:#fff;filter:brightness(1.08)}
.sc .ic{flex:0 0 auto;width:112px;height:112px;border-radius:999px;background:#E8F5FD;display:flex;align-items:center;justify-content:center}
.sc .ic svg{width:62px;height:62px}
.cc{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:28px;border:1px solid #DCE6EE;border-radius:20px}
.cc em{font-style:normal;font-size:12px;font-weight:700;padding:4px 12px;border-radius:999px;background:#FFF0EC;color:#A8402A}
.cc em.need{background:#E8F5FD;color:#256CAE}
.cc h3{margin:0;font-size:18px;font-weight:700;line-height:1.45}
.cc p{margin:0;flex:1;font-size:14px;line-height:1.65;color:#5B6774}
.cc a{display:flex;align-items:center;min-height:44px;font-size:14px;font-weight:700;color:#256CAE}
.okk{display:flex;align-items:center;min-height:52px;padding:0 32px;border-radius:999px;background:#FEE500;color:var(--t);font-size:16px;font-weight:700}
.okk:hover{color:var(--t);filter:brightness(.97)}
@media (max-width:760px){
  .os{padding:48px 16px;gap:18px}
  .os.hero{padding-top:40px;padding-bottom:40px}
  .oh h1{font-size:32px}
  .oh h2{font-size:22px}
  .oh p{font-size:15px}
  .ob{gap:10px}
  .ob a{flex-direction:column;min-height:84px}
  .ob b{font-size:22px}
  .ob span{font-size:16px}
  .ot{padding:20px 16px;gap:14px;margin-top:4px}
  .ot h2{font-size:19px}
  .ot .r,.og,.og.three{grid-template-columns:1fr;gap:12px}
  .ot .b{padding:16px 8px}
  .ot .b span{font-size:15px}
  .ot .b strong{font-size:26px}
  .ov{border-radius:12px}
  .sc{padding:24px 20px}
  .sc h3{font-size:19px}
  .sc .ic{width:72px;height:72px}
  .sc .ic svg{width:40px;height:40px}
  .cc{padding:20px}
}
</style>
'''
SVG='<svg viewBox="0 0 48 48" fill="none" stroke="#256CAE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
SIM=SVG+'<path d="M12 6h17l9 9v24a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V8a2 2 0 0 1 2-2z"/><rect x="16" y="21" width="16" height="14" rx="3"/><path d="M24 21v14M16 28h16"/></svg>'
ESIM=SVG+'<rect x="12" y="4" width="24" height="40" rx="5"/><path d="M21 10h6"/><path d="M18.5 25l4 4 7-8"/></svg>'
def sc(title,desc,link,href,icon):
    return f'<div class="sc"><div class="tx"><h3>{title}</h3><p>{desc}</p><a href="{href}">{link}</a></div><div class="ic">{icon}</div></div>'
def cc(tag,cls,title,desc,link,href):
    return f'<div class="cc"><em class="{cls}">{tag}</em><h3>{title}</h3><p>{desc}</p><a href="{href}" target="_blank" rel="noopener">{link} →</a></div>'
body=f'''<main class="op">
<section class="os hero">
<div class="oh"><h1>집에서 편하게, 셀프개통</h1><p>본인 명의 인증서만 준비하면 직접 개통할 수 있어요</p></div>
<div class="ob"><a href="{KT_OPEN}" target="_blank" rel="noopener" data-track="KT 개통하기"><b>KT</b><span>개통하기</span></a><a class="lg" href="{LG_OPEN}" target="_blank" rel="noopener" data-track="LG 개통하기"><b>LG</b><span>개통하기</span></a></div>
<div class="ot"><h2>개통 가능 시간</h2><div class="r"><div class="b"><span>신규 가입</span><strong>매일 08:00~21:50</strong></div><div class="b"><span>번호이동 (공휴일 제외)</span><strong>월~토 10:00~19:50</strong></div></div></div>
</section>
<section class="os">
<div class="oh"><h2>안면인증, 어떻게 하나요?</h2><p>1분 영상으로 보고 나면 본인인증이 훨씬 쉬워요</p></div>
<iframe class="ov" src="https://www.youtube.com/embed/vTsXP8Y5JXQ" title="안면인증 방법 쉽게 따라하기! 1분이면 끝나는 본인인증 | 앤텔레콤" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</section>
<section class="os gray">
<div class="oh"><h2>개통 전에 준비해 주세요</h2><p>유심과 eSIM 중에서 편한 방식으로 진행하면 돼요</p></div>
<div class="og">{sc('유심으로 개통','유심이 없다면<br>먼저 준비해 주세요','유심 구매하기','/usim',SIM)}{sc('eSIM으로 개통','내 휴대폰이 eSIM을<br>지원하는지 봐 주세요','eSIM 안내 보기','/esim',ESIM)}</div>
</section>
<section class="os">
<div class="oh"><h2>신청 전에 꼭 확인해 주세요</h2><p>이 세 가지만 보면 중간에 덜 막혀요</p></div>
<div class="og three">{cc('필수','need','본인 명의 모바일 인증서','카카오, 토스, PASS, 신한, KB국민 중 하나만 있으면 돼요.','방법 물어보기',KAKAO)}{cc('미리 해제','','명의도용 방지서비스(Msafer)','가입돼 있으면 새 회선 개통이 막혀요. 신청 전에 잠깐 해제해 주세요.','Msafer 바로가기','https://msafer.or.kr/index.do')}{cc('비대면 불가','','만 19세 미만은 방문개통','법정대리인 신분증과 가족관계증명서를 챙겨서 방문해 주세요.','방문 예약하기',KAKAO)}</div>
</section>
<section class="os sky">
<div class="oh"><h2>중간에 막히셨나요?</h2><p>카카오톡 채널 '가토'로 보내주시면 바로 봐드려요</p></div>
<a class="okk" href="{KAKAO}" target="_blank" rel="noopener">카톡으로 물어보기</a>
</section>
</main>
'''
open(R+'open-self.html','w',encoding='utf-8').write(page('셀프개통 안내 - 가토통신','KT·LG U+ 알뜰폰 셀프개통 전 확인할 것: 개통 가능 시간, 모바일 인증서, 명의도용 방지서비스 해제, 미성년자 개통 안내.','/open/self','개통',body,'',css))

# ---------------- 유심
css='''<style>
.ui{display:flex;flex-wrap:wrap;align-items:center;gap:24px 40px;padding:28px 32px}
.ui .im{flex:0 0 200px;height:220px;border-radius:16px;display:flex;align-items:center;justify-content:center;padding:12px}
.ui .im img{max-height:100%;object-fit:contain}
.ui .in{flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:10px}
.ui h2{margin:0;font-size:24px;font-weight:900}
.ui p{margin:0;font-size:15px;line-height:1.6;color:#4B5563}
.ui .pr{flex:0 1 300px;display:flex;flex-direction:column;gap:14px;padding-left:32px;border-left:1px solid #EEF4F9}
.ui .pr strong{font-size:30px;font-weight:900;color:var(--deep)}
.st{display:flex;gap:6px;flex-wrap:wrap}
.st span{font-size:14px;font-weight:700;background:var(--bg);border:1px solid #E1E5EC;padding:7px 14px;border-radius:999px}
.net{font-size:12px;font-weight:900;color:#fff;padding:4px 10px;border-radius:6px}
.lk{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.lk a{display:flex;align-items:center;gap:16px;border-radius:18px;padding:24px 26px}
.lk .ic{width:48px;height:48px;flex:0 0 auto;border-radius:14px;display:flex;align-items:center;justify-content:center}
.lk .t{display:flex;flex-direction:column;gap:3px}
.lk strong{font-size:18px;font-weight:900}
.lk .t span{font-size:13px}
@media (max-width:700px){.ui{padding:22px}.ui .pr{padding-left:0;border-left:none}.ui .im{flex-basis:100%}}
</style>
'''
def usim(net,netbg,name,price,img,alt,imbg,nfc,desc,stores,code=''):
    c=f'<span style="align-self:flex-start;font-size:14px;color:var(--deep);background:#FFF4D6;padding:6px 12px;border-radius:8px">매장에서 <strong>품번 {code}</strong>으로 찾으면 빨라요</span>' if code else ''
    n='<span class="chip" style="background:#F1F3F7;color:#374151;border-radius:6px">NFC</span>' if nfc else ''
    return f'''<article class="card ui"><div class="im" style="background:{imbg}"><img src="/img/{img}" alt="{alt}" loading="lazy"></div>
<div class="in"><div style="display:flex;gap:6px"><span class="net" style="background:{netbg}">{net}</span>{n}</div><h2>{name}</h2><p>{desc}</p>{c}</div>
<div class="pr"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;color:var(--m2)">판매가</span><strong>{price}<small style="font-size:18px">원</small></strong></div>
<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;color:var(--m2)">오프라인 구입처</span><div class="st">{''.join(f'<span>{s}</span>' for s in stores)}</div></div></div></article>'''
body=f'''<main class="wrap" style="max-width:1100px">
<section class="ptitle"><span class="eyebrow">유심</span><h1 class="h1">가까운 편의점에서 유심 사기</h1><p class="lead">통신망에 맞는 유심을 사서 셀프개통하면 바로 쓸 수 있어요.</p></section>
<section style="display:flex;flex-direction:column;gap:16px" aria-label="유심 상품">
{usim('KT','#256CAE','바로유심 (NFC)','8,800','usim-kt.webp','KT 바로유심 패키지','#E6F5F3',True,'KT 알뜰폰 요금제를 개통할 수 있는 유심이에요. KT망 요금제를 고르셨다면 이 유심을 사시면 돼요.',['이마트24','CU','GS25','세븐일레븐'])}
{usim('LG U+','#E0286F','모두의 유심 원칩 (NFC)','8,800','usim-lg.webp','LG U+ 원칩 유심 패키지','#FDEAF2',True,'U+ 알뜰폰 요금제를 개통할 수 있는 공용 유심이에요. LG망 요금제를 고르셨다면 이 유심을 사시면 돼요.',['이마트24','배민B마트'])}
{usim('LG U+','#E0286F','다이소 유심','5,000','usim-daiso.webp','다이소 유심 패키지','#FDECEC',False,'다이소에서 살 수 있는 LG U+망 유심이에요. 가격이 저렴해서 LG망 개통할 때 많이 찾으세요.',['다이소'],'1019600')}
</section>
<section class="lk" aria-label="유심 관련 바로가기">
<a href="https://www.n-telecom.co.kr/gatomobile/view/buyusim/buyusim_step1.aspx" target="_blank" rel="noopener" style="background:#256CAE;color:#fff"><span class="ic" style="background:rgba(255,255,255,.18)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"></path><path d="M6 6L5 3H2"></path><circle cx="9" cy="20" r="1.5"></circle><circle cx="18" cy="20" r="1.5"></circle></svg></span><span class="t"><strong>온라인 유심 구매하기</strong><span style="opacity:.9">빠르면 2시간 안에 받아요</span></span></a>
<a href="/esim" style="background:var(--pri);color:#fff"><span class="ic" style="background:rgba(255,255,255,.12)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"></rect><path d="M10 7h4v4h-4z"></path><path d="M11 18h2"></path></svg></span><span class="t"><strong>eSIM 사용 설명서</strong><span style="opacity:.85">유심 없이 폰에서 바로 개통</span></span></a>
<a href="https://www.n-telecom.co.kr/gatomobile/view/service/noticeboard_detail.aspx" target="_blank" rel="noopener" style="background:#fff;color:var(--deep);border:1.5px solid var(--deep)"><span class="ic" style="background:var(--tint2)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h10l4 4v14H5z"></path><path d="M9 12h6M9 16h6M9 8h3"></path></svg></span><span class="t"><strong>개통유심 사용 안내</strong><span style="color:#4B5563">개통 먼저, 유심은 나중에 받아요</span></span></a>
</section>
</main>
'''
open(R+'usim.html','w',encoding='utf-8').write(page('유심 구매 - 가토통신','KT 바로유심, LG U+ 원칩, 다이소 유심 가격과 구입처. 편의점에서 사서 셀프개통하세요.','/usim','유심',body,'',css))
print('pages1 ok')
