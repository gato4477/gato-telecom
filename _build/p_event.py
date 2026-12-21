from common import *
CSS='''<style>
.bg3{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px}
.bk{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;color:var(--t);transition:transform .15s,box-shadow .15s}
.bk:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(30,38,48,.1);color:var(--t)}
.bk .th{aspect-ratio:16/9;background:linear-gradient(135deg,#D7ECF9,#C9E8FA);display:flex;align-items:center;justify-content:center;color:var(--pri);font-weight:900;font-size:18px;overflow:hidden}
.bk .th img{width:100%;height:100%;object-fit:cover}
.bk .bd{display:flex;flex-direction:column;gap:8px;padding:18px 20px 22px}
.bk strong{font-size:17px;line-height:1.5}
.bk p{margin:0;font-size:14px;line-height:1.6;color:var(--m);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ev-date{color:#5B6774;font-size:14px}
.ev-msg{text-align:center;color:#5B6774;padding:60px 0}
.ev-view{max-width:860px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.ev-view h1{margin:0;font-size:26px}
.ev-imgs img{display:block;width:100%;height:auto}
</style>
'''
BODY='''<main class="wrap" style="padding-top:40px;padding-bottom:60px;gap:28px;min-height:60vh">
<div id="evList" style="display:flex;flex-direction:column;gap:28px">
<section class="ptitle"><span class="eyebrow">GATO EVENT</span><h1 class="h1">이벤트/혜택</h1><p class="lead">가토통신에서 진행하는 이벤트와 혜택을 전해드려요</p></section>
<div class="pills" id="evTabs"><button type="button" class="pill on" data-t="now">진행 중 이벤트</button><button type="button" class="pill" data-t="past">지난 이벤트</button></div>
<div class="bg3" id="evGrid"></div>
<p class="ev-msg" id="evMsg">불러오는 중이에요.</p>
</div>
<div class="ev-view" id="evView" hidden></div>
</main>
'''
JS='''<script type="module">
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, getDocs, getDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
const db = getFirestore(initializeApp(__CFG__));
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const today = new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const fmt = d => d ? d.replace(/-/g,'.') : '';
const period = e => e.start||e.end ? fmt(e.start)+' ~ '+fmt(e.end) : '상시 진행';
const id = new URLSearchParams(location.search).get('id');
async function view(){
  $('evList').hidden = true; const v = $('evView'); v.hidden = false;
  try{
    const s = await getDoc(doc(db,'events',id)); const e = s.data();
    if(!e || (e.start && e.start>today)) throw new Error('none');
    const parts = await Promise.all(Array.from({length:e.parts||0},(_,i)=>getDoc(doc(db,'events',id,'parts',String(i)))));
    document.title = e.title+' | 가토통신';
    v.innerHTML = '<a href="/event">← 이벤트 목록</a><h1>'+esc(e.title)+'</h1><span class="ev-date">'+esc(period(e))+'</span><div class="ev-imgs">'+parts.map(p=>p.exists()?'<img src="'+esc(p.data().img)+'" alt="'+esc(e.title)+'">':'').join('')+'</div>';
  }catch(err){ v.innerHTML = '<a href="/event">← 이벤트 목록</a><p class="ev-msg">이벤트를 불러오지 못했어요.</p>'; }
}
let all = [], tab = 'now';
function draw(){
  const list = all.filter(e => !(e.start && e.start>today) && ((e.end && e.end<today) === (tab==='past')));
  $('evGrid').innerHTML = list.map(e => '<a class="bk" href="/event?id='+encodeURIComponent(e.id)+'"><div class="th"><img src="'+esc(e.thumb)+'" alt=""></div><div class="bd"><strong>'+esc(e.title)+'</strong><span class="ev-date">'+esc(period(e))+'</span></div></a>').join('');
  $('evMsg').textContent = list.length ? '' : (tab==='past' ? '지난 이벤트가 없어요.' : '지금 진행 중인 이벤트가 없어요.');
}
document.querySelectorAll('#evTabs button').forEach(b => b.onclick = () => { tab=b.dataset.t; document.querySelectorAll('#evTabs button').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
if(id) view(); else getDocs(collection(db,'events')).then(s => { all = s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))); draw(); }).catch(()=>{ draw(); });
</script>'''.replace('__CFG__',FB_CONFIG)
open(ROOT+'event.html','w',encoding='utf-8').write(page('이벤트/혜택 | 가토통신','가토통신에서 진행 중인 이벤트와 혜택을 확인해 보세요.','/event','이벤트/혜택',BODY,JS,CSS))
