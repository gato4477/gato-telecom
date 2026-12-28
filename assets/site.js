(function(){
  var b=document.querySelector('.mbtn'), n=document.getElementById('mnav');
  if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');document.body.style.overflow=o?'hidden':'';});}
})();
(function(){
  var h=document.querySelector('.hd-in'), m=h&&h.querySelector('.mbtn');
  if(!m) return;
  var L=[['/','ko','한국어'],['/en','en','English'],['/zh','zh-CN','中文'],['/vi','vi','Tiếng Việt']];
  var cur=location.pathname.replace(/\.html$/,'');
  if(!/^\/(en|zh|vi)$/.test(cur)) cur='/';
  var st=document.createElement('style');
  st.textContent='.lang-dd{position:relative;margin-left:auto}.lang-dd summary{list-style:none;display:flex;align-items:center;gap:6px;cursor:pointer;font-size:14px;font-weight:700;color:var(--deep);padding:10px 4px;white-space:nowrap}.lang-dd summary::-webkit-details-marker{display:none}.lang-dd ul{position:absolute;right:0;top:100%;margin:4px 0 0;padding:8px;list-style:none;min-width:140px;background:#fff;border:1px solid #E5E8EF;border-radius:14px;box-shadow:0 12px 28px rgba(14,58,92,.12)}.lang-dd li a{display:block;padding:10px 12px;border-radius:8px;font-size:15px;color:#374151;white-space:nowrap}.lang-dd li a:hover,.lang-dd li a.on{background:var(--tint2);color:var(--nav)}.lang-dd+.hd-pre{margin-left:-24px}.lang-dd~.mbtn{margin-left:0}';
  document.head.appendChild(st);
  var d=document.createElement('details'); d.className='lang-dd';
  d.innerHTML='<summary aria-label="Language"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"></path></svg>Language</summary><ul>'+L.map(function(x){return '<li><a href="'+x[0]+'" lang="'+x[1]+'"'+(x[0]===cur?' class="on"':'')+'>'+x[2]+'</a></li>';}).join('')+'</ul>';
  h.insertBefore(d,h.querySelector('.hd-pre')||m);
  document.addEventListener('click',function(e){if(!d.contains(e.target))d.open=false;});
})();
