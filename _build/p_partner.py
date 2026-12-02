# 제휴문의 페이지 (/partner)
from common import *
CSS='''<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@800&display=swap" rel="stylesheet">
<style>
.pt{--hh:72px}
.pt-story{display:grid;grid-template-columns:minmax(0,1fr);overflow:clip;background:#0b111a}
.pt-stage{grid-area:1/1;align-self:start;position:sticky;top:var(--hh);height:calc(100vh - var(--hh));height:calc(100svh - var(--hh));overflow:hidden;pointer-events:none}
.pt-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pt-stage i{position:absolute;inset:0;background:rgba(9,14,22,.42)}
.pt-text{grid-area:1/1;position:relative;color:#fff;text-align:center;padding-bottom:calc((100vh - var(--hh) - 75vh) / 2)}
.pt-text section{min-height:75vh;padding:24px 20px;display:flex;align-items:center;justify-content:center}
.pt section[id]{scroll-margin-top:var(--hh)}
.pt-hp{position:absolute;left:-9999px}
@keyframes rise{from{opacity:0;transform:translateY(56px)}to{opacity:1;transform:none}}
@supports (animation-timeline: view()){.rv{animation:rise linear both;animation-timeline:view();animation-range:entry 0% entry 80%}}
@media (prefers-reduced-motion: reduce){.rv{animation:none}}
@media (max-width:900px){.pt{--hh:60px}}
@media (max-width:640px){
.pt-big{font-size:clamp(30px,8.4vw,44px)!important}
.pt section.s{min-height:0!important;padding:64px 16px!important}
.pt .rv{padding-left:22px!important;padding-right:22px!important}
}
</style>
'''
BODY='''<main class="pt">
<div class="pt-story">
<div class="pt-stage"><video id="ptv" muted loop playsinline preload="auto" aria-hidden="true"></video><i aria-hidden="true"></i></div>
<div class="pt-text">
<section><h1 class="pt-big" style="margin: 0; font-size: clamp(42px, 7.2vw, 96px); line-height: 1.24; font-weight: 800; letter-spacing: -0.035em; word-break: keep-all">매달 내는 통신비</h1></section>
<section><p class="pt-big" style="margin: 0; font-size: clamp(42px, 7.2vw, 96px); line-height: 1.24; font-weight: 800; letter-spacing: -0.035em; word-break: keep-all">누군가에겐<br><span style="color: #69beee">수수료</span>가 됩니다.</p></section>
<section><p class="pt-big" style="margin: 0; font-size: clamp(42px, 7.2vw, 96px); line-height: 1.24; font-weight: 800; letter-spacing: -0.035em; word-break: keep-all">이제 온라인으로<br>내 사업을 시작해 보세요.</p></section>
</div>
</div>
<script>
(function(){var v=document.getElementById('ptv'),n=window.matchMedia('(max-aspect-ratio: 4/5)').matches?'-m':'';
v.poster='/img/partner-hero'+n+'.jpg?v=1';v.muted=true;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
v.src='/img/partner-hero'+n+'.mp4?v=1';var p=v.play();if(p)p.catch(function(){});})();
</script>
<section style="box-sizing: border-box; padding: clamp(80px, 11vw, 128px) 20px; display: flex; flex-direction: column; align-items: center; gap: 36px; text-align: center; background: #ffffff">
<div style="display: flex; flex-direction: column; align-items: center; gap: 18px"><h2 style="margin: 0; font-size: clamp(27px, 4.4vw, 48px); line-height: 1.38; font-weight: 800; letter-spacing: -0.02em; color: #1e2630; word-break: keep-all">KT·LG U+ 개통 시스템과<br><span style="color: #256cae">나만의 판매 플랫폼</span>을 드려요.</h2><p style="margin: 0; font-size: clamp(16px, 2vw, 20px); line-height: 1.7; color: #5b6774; word-break: keep-all">시작 비용과 수익 방식을 먼저 확인하세요.</p></div>
<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px"><a href="#cost" style="display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 28px; border-radius: 12px; font-size: 17px; font-weight: 700; text-decoration: none; background: #256cae; color: #ffffff">시작 비용 보기</a><a href="#apply" style="display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 28px; border-radius: 12px; font-size: 17px; font-weight: 700; text-decoration: none; background: #ffffff; color: #256cae; border: 1px solid #256cae">제휴 문의하기</a></div>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #f4f8fb">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">고민</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">이런 고민 있으세요?</h2>

</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 20px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">본업 말고 수익을 더할 만한 게 없을까 고민이에요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">지금 하는 일은 그대로 두고, 더할 수 있는 일을 찾고 있어요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">한 번 팔면 끝이에요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">판매할 때만 수익이 생기고, 다음 달은 다시 처음이에요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">새 고객 찾기가 지쳐요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">매번 새로운 사람을 찾아야 해서 힘이 들어요.</p></div></div>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #ffffff">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">권리수익</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">권리수익,<br>꼭 노래를 만들어야 할까요?</h2>
<p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f; word-break: keep-all">작곡이나 프로그램 개발이 아니어도 돼요. 이미 만들어진 선불폰을 알리는 것으로 시작할 수 있어요.</p>
</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 20px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">1</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">선불폰을 개통해요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">내가 소개한 고객의 선불폰을 개통해요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">2</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">고객이 충전해요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">고객이 선불폰을 쓰면서 직접 또는 자동으로 요금을 충전해요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">3</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">수익이 잡혀요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">그 충전에서 내 수익이 생겨요.</p></div></div>
<div class="rv" style="width: 100%; max-width: 1040px; box-sizing: border-box; background: #e8f5fd; border-radius: 20px; padding: 28px 24px; text-align: center"><strong style="display: block; font-size: clamp(19px,5.2vw,24px); line-height: 1.55; word-break: keep-all">다시 충전하면 수익이 또 잡혀요.<br>이렇게 <span style="color: #256cae">수익 파이프라인</span>을 쌓아 가요.</strong></div>
<p class="rv" style="margin: 0; max-width: 760px; font-size: 14px; line-height: 23px; color: #56636f; text-align: center; word-break: keep-all">고객이 충전을 멈추면 그 회선의 수익도 멈춰요.</p>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #f4f8fb">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">비교</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">일반 판매와 무엇이 다를까요?</h2>

</div>
<div class="rv" style="width: 100%; max-width: 880px; border: 1px solid #dce6ee; border-radius: 20px; overflow: hidden"><table style="width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 16px; line-height: 25px; text-align: center; word-break: keep-all"><thead><tr><th style="width: 28%; padding: 16px 12px; background: #f4f8fb"><span class="sr">구분</span></th><th scope="col" style="padding: 16px 12px; background: #f4f8fb">일반 판매</th><th scope="col" style="padding: 16px 12px; background: #256cae; color: #ffffff">선불폰</th></tr></thead><tbody><tr><th scope="row" style="border-bottom: 1px solid #dce6ee; padding: 18px 12px; text-align: left; font-size: 14px; color: #56636f; width: 28%">수익이 생기는 때</th><td style="border-bottom: 1px solid #dce6ee; padding: 18px 12px">물건을 팔 때</td><td style="border-bottom: 1px solid #dce6ee; padding: 18px 12px; background: #e8f5fd; font-weight: 700">개통 후 고객이 충전할 때도</td></tr><tr><th scope="row" style="border-bottom: 1px solid #dce6ee; padding: 18px 12px; text-align: left; font-size: 14px; color: #56636f; width: 28%">고객이 다시 오는 이유</th><td style="border-bottom: 1px solid #dce6ee; padding: 18px 12px">재구매</td><td style="border-bottom: 1px solid #dce6ee; padding: 18px 12px; background: #e8f5fd; font-weight: 700">요금 충전</td></tr><tr><th scope="row" style="padding: 18px 12px; text-align: left; font-size: 14px; color: #56636f; width: 28%">수익이 이어지려면</th><td style="padding: 18px 12px">계속 새로 팔아야 해요</td><td style="padding: 18px 12px; background: #e8f5fd; font-weight: 700">고객이 계속 충전해야 해요</td></tr></tbody></table></div>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #ffffff">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">고객</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">어떤 고객을 만나나요?</h2>

</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 20px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">후불 가입이 어려운 분</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">요금을 미리 충전해서 쓰는 선불폰을 찾는 분이에요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">국내에 사는 외국인</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">한국에서 쓸 휴대폰 번호가 필요한 분이에요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 280px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">통신비를 줄이려는 분</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">쓰는 만큼 맞는 요금제를 알아보는 분이에요.</p></div></div>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #f4f8fb">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">온라인</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">온라인으로 이렇게 알려요</h2>
<p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f; word-break: keep-all">내가 잘할 수 있는 채널부터 시작하면 돼요.</p>
</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 20px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 220px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">블로그</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">개통 방법과 요금제를 글로 정리해요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 220px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">유튜브</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">개통 과정을 영상으로 보여줘요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 220px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">SNS</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">짧은 글과 영상으로 자주 만나요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 220px"><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">커뮤니티</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">궁금해하는 분에게 정보를 알려요.</p></div></div>
</section>

<section class="s" style="min-height: 760px; box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 32px">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 720px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">함께할 분</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">이런 분을 기다려요</h2>
<p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f; word-break: keep-all">처음 시작하는 분도, 이미 매장이 있는 분도 시작할 수 있어요.</p>
</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 24px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; flex: 1 1 280px; display: flex; flex-direction: column; gap: 12px"><h3 style="margin: 0; font-size: 22px; line-height: 32px; font-weight: 700">처음 창업·부업을 찾는 분</h3><p style="margin: 0; font-size: 16px; line-height: 28px; color: #5b6774; word-break: keep-all">계약할 때 사업자등록이 필수는 아니에요. 계약 서류를 작성하고 시작해요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; flex: 1 1 280px; display: flex; flex-direction: column; gap: 12px"><h3 style="margin: 0; font-size: 22px; line-height: 32px; font-weight: 700">휴대폰 매장을 운영 중인 분</h3><p style="margin: 0; font-size: 16px; line-height: 28px; color: #5b6774; word-break: keep-all">지금 하는 판매에 KT·LG U+ 선불폰과 알뜰폰 개통을 더할 수 있어요.</p></div></div>
</section>

<section class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px; background: #ffffff">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 760px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">시작 순서</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">이렇게 시작해요</h2>

</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 20px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 180px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">1</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">문의 남기기</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">아래에 연락처를 남겨 주세요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 180px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">2</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">조건 확인·계약</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">조건을 확인하고 계약 서류를 작성해요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 180px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">3</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">플랫폼·전산망 받기</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">개인 플랫폼과 KT·LG U+ 개통 전산망을 드려요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 180px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">4</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">고객에게 알리기</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">블로그나 SNS 등으로 고객을 만나요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: 1 1 180px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">5</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700; word-break: keep-all">개통·충전</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">고객 회선을 개통하고 충전을 이어가요.</p></div></div>
</section>

<section id="cost" class="s" style="min-height: 760px; box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 32px">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 720px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">시작 비용</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">제휴 패키지는 116만원이에요</h2>
<p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f; word-break: keep-all">무엇에 쓰이는 돈인지 나눠서 보여드려요.</p>
</div>
<div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; width: 100%; max-width: 880px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; align-items: baseline; justify-content: center; gap: 6px"><span style="font-size: clamp(64px, 11vw, 128px); line-height: 1.1; font-weight: 800; color: #256cae; letter-spacing: -0.04em">116</span><span style="font-size: 32px; font-weight: 700">만원</span></div>
<div aria-hidden="true" style="display: flex; height: 16px; border-radius: 999px; overflow: hidden"><div style="flex: 50 1 0; background: #69beee"></div><div style="flex: 66 1 0; background: #256cae"></div></div>
<div style="display: flex; flex-wrap: wrap; gap: 16px">
<div style="flex: 1 1 260px; background: #e8f5fd; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 6px"><strong style="font-size: 26px">50만원</strong><span style="font-size: 16px; font-weight: 700">선충전금</span><span style="font-size: 15px; line-height: 24px; color: #46525f">고객 회선에 요금을 충전할 때 써요.</span></div>
<div style="flex: 1 1 260px; background: #f4f8fb; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 6px"><strong style="font-size: 26px">66만원</strong><span style="font-size: 16px; font-weight: 700">플랫폼·전산망 제공</span><span style="font-size: 15px; line-height: 24px; color: #46525f">개인 플랫폼과 KT·LG U+ 개통 전산망 비용이에요.</span></div>
</div>
</div>
</section>

<section class="s" style="min-height: 760px; box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 32px">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 720px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">선충전금</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">선충전금 50만원은 이렇게 써요</h2>
<p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f; word-break: keep-all">고객이 현금으로 충전을 맡길 때의 흐름이에요.</p>
</div>
<div style="width: 100%; max-width: 1040px; display: flex; flex-wrap: wrap; gap: 24px"><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; flex: 1 1 280px; display: flex; flex-direction: column; gap: 12px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">1</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700">고객이 현금을 건네요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #5b6774; word-break: keep-all">충전을 원하는 고객에게 요금만큼 현금을 받아요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; flex: 1 1 280px; display: flex; flex-direction: column; gap: 12px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">2</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700">현금은 대리점이 받아요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #5b6774; word-break: keep-all">건네받은 현금은 대리점으로 들어와요.</p></div><div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; flex: 1 1 280px; display: flex; flex-direction: column; gap: 12px"><span style="width: 44px; height: 44px; border-radius: 999px; background: #256cae; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800">3</span><h3 style="margin: 0; font-size: 21px; line-height: 30px; font-weight: 700">선충전금으로 충전해요</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #5b6774; word-break: keep-all">미리 넣어 둔 선충전금에서 고객 회선으로 요금을 충전해요.</p></div></div>
</section>

<section class="s" style="min-height: 760px; box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 32px; min-height: 0">
<div class="rv" style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; max-width: 720px">
<span style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 999px; padding: 6px 16px; font-size: 14px; font-weight: 700; color: #256cae">자주 묻는 질문</span>
<h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all">시작 전에 많이 궁금해하는 것</h2>

</div>
<div style="width: 100%; max-width: 760px; display: flex; flex-direction: column; gap: 12px">
<div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; padding: 24px 28px; display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 18px; line-height: 28px; font-weight: 700">사업자등록이 있어야 하나요?</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #5b6774; word-break: keep-all">계약할 때 필수 조건은 아니에요. 세금 신고처럼 따로 지켜야 할 의무는 본인 상황에 맞게 확인해 주세요.</p></div>
<div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; padding: 24px 28px; display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 18px; line-height: 28px; font-weight: 700">계약은 어떻게 하나요?</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #5b6774; word-break: keep-all">조건을 확인한 뒤 계약 서류를 작성해요.</p></div>
<div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; padding: 24px 28px; gap: 8px"><h3 style="margin: 0; font-size: 18px; line-height: 28px; font-weight: 700">권리수익이 뭐예요?</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">내가 가진 권리에서 반복해서 들어오는 수익이에요. 한 번 만들어 두면 누군가 이용할 때마다 돈이 들어와요. 선불폰은 고객이 충전할 때마다 수익이 생겨요.</p></div>
<div class="rv" style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 32px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; padding: 24px 28px; gap: 8px"><h3 style="margin: 0; font-size: 18px; line-height: 28px; font-weight: 700">선충전금은 뭐예요?</h3><p style="margin: 0; font-size: 16px; line-height: 27px; color: #56636f; word-break: keep-all">패키지에 들어 있는 50만원으로, 고객 회선에 요금을 충전할 때 써요.</p></div>
</div>
</section>

<p style="margin: 0; padding: 32px 20px 0; text-align: center; font-size: 16px; line-height: 26px; color: #46525f; word-break: keep-all">수익·정산 등 자세한 조건은 계약할 때 안내해 드려요.</p>

<section id="apply" class="s" style="box-sizing: border-box; padding: 96px 20px; display: flex; flex-direction: column; align-items: center; gap: 32px">
<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center"><h2 style="margin: 0; font-size: clamp(30px, 4.4vw, 48px); line-height: 1.3; font-weight: 800">제휴 문의</h2><p style="margin: 0; font-size: 18px; line-height: 30px; color: #46525f">남겨 주시면 확인하고 연락드릴게요.</p></div>
<form id="ptf" novalidate style="background: #ffffff; border: 1px solid #dce6ee; border-radius: 20px; padding: 28px 22px; box-sizing: border-box; width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 20px">
<label style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; font-weight: 700">이름<input type="text" id="pt-name" autocomplete="name" maxlength="30" style="width: 100%; box-sizing: border-box; min-height: 48px; border: 1px solid #dce6ee; border-radius: 8px; padding: 12px 14px; font-size: 16px; font-family: inherit; color: #1e2630; background: #ffffff"></label>
<label style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; font-weight: 700">연락처<input type="tel" id="pt-phone" autocomplete="tel" maxlength="30" placeholder="010-0000-0000" style="width: 100%; box-sizing: border-box; min-height: 48px; border: 1px solid #dce6ee; border-radius: 8px; padding: 12px 14px; font-size: 16px; font-family: inherit; color: #1e2630; background: #ffffff"></label>
<label style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; font-weight: 700">지금 상황<select id="pt-kind" style="width: 100%; box-sizing: border-box; min-height: 48px; border: 1px solid #dce6ee; border-radius: 8px; padding: 12px 14px; font-size: 16px; font-family: inherit; color: #1e2630; background: #ffffff"><option>처음 창업·부업</option><option>휴대폰 매장 운영 중</option></select></label>
<label style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; font-weight: 700">지역<input type="text" id="pt-area" maxlength="40" placeholder="예: 부천시" style="width: 100%; box-sizing: border-box; min-height: 48px; border: 1px solid #dce6ee; border-radius: 8px; padding: 12px 14px; font-size: 16px; font-family: inherit; color: #1e2630; background: #ffffff"></label>
<label style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; font-weight: 700">궁금한 점 (선택)<textarea id="pt-msg" rows="4" maxlength="1500" style="width: 100%; box-sizing: border-box; min-height: 48px; border: 1px solid #dce6ee; border-radius: 8px; padding: 12px 14px; font-size: 16px; font-family: inherit; color: #1e2630; background: #ffffff; resize: vertical"></textarea></label>
<input type="text" id="pt-hp" class="pt-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<label style="display: flex; align-items: center; gap: 10px; min-height: 44px; font-size: 14px; font-weight: 700"><input type="checkbox" id="pt-agree" style="width: 20px; height: 20px; flex: 0 0 auto">[필수] 문의 답변을 위한 개인정보 수집·이용에 동의합니다.</label>
<div style="font-size: 13px; line-height: 1.8; color: #56636f; background: #f3f9fe; border-radius: 12px; padding: 12px 16px">수집 항목: 이름, 연락처, 지금 상황, 지역, 문의 내용<br>이용 목적: 제휴 문의 답변 및 안내 연락<br>보유 기간: 답변 완료 후 30일 이내 파기<br>동의하지 않으면 문의 접수가 어려워요.</div>
<div id="pt-err" role="alert" style="font-size: 14px; color: #b42318; min-height: 20px"></div>
<button type="submit" id="pt-send" style="display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 28px; border-radius: 12px; font-size: 17px; font-weight: 700; width: 100%; border: 0; background: #256cae; color: #ffffff">문의 보내기</button>
<a href="__KAKAO__" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 28px; border-radius: 12px; font-size: 17px; font-weight: 700; background: #FEE500; color: #191919">카카오톡 채널 '가토'로 연락하기</a>
<p style="margin: 0; text-align: center; font-size: 14px; color: #5b6774"><a href="tel:01043164477" style="color: inherit">010-4316-4477</a> · 365일 연락 가능</p>
</form>
<div id="pt-done" role="status" tabindex="-1" style="display: none; width: 100%; max-width: 560px; box-sizing: border-box; border: 1px solid #dce6ee; border-radius: 20px; padding: 40px 24px; text-align: center"><strong style="display: block; font-size: 22px; margin-bottom: 8px">문의가 접수됐어요</strong><span style="color: #46525f">확인하고 남겨주신 연락처로 연락드릴게요.</span></div>
</section>
</main>
'''.replace('__KAKAO__',KAKAO)
JS='''<script>
(function(){
  var $=function(i){return document.getElementById(i);},f=$('ptf');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(i){return $(i).value.trim();},name=v('pt-name'),phone=v('pt-phone');
    var err=function(t){$('pt-err').textContent=t;};
    if(!name)return err('이름을 적어 주세요.');
    if(phone.replace(/[^0-9]/g,'').length<9)return err('연락받을 전화번호를 적어 주세요.');
    if(!$('pt-agree').checked)return err('개인정보 수집·이용에 동의해 주세요.');
    err('');var b=$('pt-send');b.disabled=true;b.textContent='보내는 중…';
    var msg='이름: '+name+'\\n지금 상황: '+v('pt-kind')+'\\n지역: '+(v('pt-area')||'-')+'\\n궁금한 점: '+(v('pt-msg')||'-');
    fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contact:phone,message:msg,topic:'제휴 문의',hp:$('pt-hp').value,page:location.pathname})})
    .then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||'fail');});})
    .then(function(){f.style.display='none';$('pt-done').style.display='block';$('pt-done').focus();if(window.gtag)gtag('event','inquiry_submit',{topic:'partner'});})
    .catch(function(x){err('전송에 실패했어요. 카카오톡이나 전화로 연락 주세요. (오류: '+((x&&x.message)||'network')+')');b.disabled=false;b.textContent='문의 보내기';});
  });
})();
</script>
'''
open(ROOT+'partner.html','w',encoding='utf-8').write(page('알뜰폰·선불폰 대리점 제휴문의 - 가토통신','KT·LG U+ 개통 시스템과 나만의 판매 플랫폼을 드리는 가토통신 제휴 안내. 권리수익 방식, 시작 비용, 시작 순서를 확인하고 문의하세요.','/partner','',BODY,JS,CSS))
