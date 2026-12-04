(function(){
 const path=location.pathname.length>1&&location.pathname.endsWith("/")?location.pathname.slice(0,-1):location.pathname,showSearch=path!=="/profil";
 const candidates=Array.from(document.querySelectorAll("header.header,body>header"));
 let header=candidates.shift()||document.createElement("header");
 candidates.forEach(node=>{if(node!==header)node.remove()});
 header.className="header";
 header.innerHTML='<div class="container headrow"><a class="brand brand-image" href="/" aria-label="SKIEESTORE Beranda"><img src="/assets/skieestore-logo-transparent.png?v=1" alt="SKIEESTORE"></a><nav class="nav" aria-label="Navigasi utama"></nav><div class="actions header-actions"><button type="button" id="mainHeaderSearchToggle" class="header-search-btn" aria-label="Cari game" aria-expanded="false"></button></div></div>';
 if(!header.isConnected)document.body.insertBefore(header,document.body.firstChild);
 header.setAttribute("data-site-nav-ready","true");
 const headrow=header.querySelector(".headrow")||header;
 let actions=headrow.querySelector(".header-actions,.actions");if(!actions){actions=document.createElement("div");actions.className="site-nav-actions";headrow.appendChild(actions)}actions.classList.add("site-nav-actions");
 document.querySelectorAll("button#headerSearchToggle,button.header-search-toggle,button.guide-search").forEach(node=>{if(!header.contains(node))node.remove()});
 const search=headrow.querySelector("#mainHeaderSearchToggle");
 if(search){search.hidden=!showSearch;search.setAttribute("aria-label","Cari game");search.setAttribute("title","Cari game");search.classList.add("header-search-btn");search.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';}
 if(search&&!search.dataset.siteSearchBound){
  search.dataset.siteSearchBound="true";
  const panel=document.getElementById("mainHeaderSearchPanel")||document.getElementById("headerSearchPanel");
  const input=panel&&panel.querySelector("input");
  search.addEventListener("click",event=>{if(!panel){location.href="/#games";return;}event.preventDefault();const open=panel.hidden;panel.hidden=!open;search.setAttribute("aria-expanded",String(open));if(open&&input)input.focus();});
  if(input&&!input.closest("form")&&!input.dataset.siteSearchBound){input.dataset.siteSearchBound="true";input.addEventListener("keydown",event=>{if(event.key==="Enter"){const query=input.value.trim();if(query)location.href="/?q="+encodeURIComponent(query)+"#games";}});}
  document.addEventListener("click",event=>{if(panel&&!panel.hidden&&!event.target.closest("#mainHeaderSearchPanel,#headerSearchPanel,#mainHeaderSearchToggle")){panel.hidden=true;search.setAttribute("aria-expanded","false");}});
  document.addEventListener("keydown",event=>{if(panel&&event.key==="Escape"){panel.hidden=true;search.setAttribute("aria-expanded","false");}});
 }
 let toggle=headrow.querySelector("#siteMenuToggle");if(!toggle){toggle=document.createElement("button");toggle.type="button";toggle.id="siteMenuToggle";toggle.className="site-nav-menu-toggle";toggle.setAttribute("aria-label","Buka menu");toggle.setAttribute("aria-expanded","false");actions.appendChild(toggle)}
 let backdrop=document.querySelector(".site-menu-backdrop");if(!backdrop){backdrop=document.createElement("div");backdrop.className="site-menu-backdrop";backdrop.setAttribute("aria-hidden","true");document.body.appendChild(backdrop)}
 let card=document.querySelector(".site-menu-card");if(!card){card=document.createElement("aside");card.className="site-menu-card";card.id="siteMenuCard";card.setAttribute("aria-label","Menu utama");card.innerHTML=
  '<a class="site-menu-link" href="/"><span class="site-menu-icon">⌂</span><span class="site-menu-copy"><strong>BERANDA</strong><small>Halaman utama SKIEESTORE</small></span><span class="site-menu-chevron">›</span></a>'+
  '<a class="site-menu-link" href="/topup.html"><span class="site-menu-icon">◈</span><span class="site-menu-copy"><strong>TOP UP GAME</strong><small>Jelajahi katalog dan layanan top up</small></span><span class="site-menu-chevron">›</span></a>'+
  '<a class="site-menu-link" href="/cek-pesanan.html"><span class="site-menu-icon">⌕</span><span class="site-menu-copy"><strong>CEK PESANAN</strong><small>Lacak status pesanan kamu</small></span><span class="site-menu-chevron">›</span></a>'+
  '<a class="site-menu-link" href="/profil.html"><span class="site-menu-icon">◎</span><span class="site-menu-copy"><strong>PROFIL</strong><small>Akun dan membership SKIEESTORE</small></span><span class="site-menu-chevron">›</span></a>'+
  '<a class="site-menu-link" href="/cek-region.html"><span class="site-menu-icon">◎</span><span class="site-menu-copy"><strong>CEK REGION &amp; NICKNAME</strong><small>Cek nickname dan region akun game</small></span><span class="site-menu-chevron">›</span></a>'+
  '<a class="site-menu-link" href="/artikel"><span class="site-menu-icon">▤</span><span class="site-menu-copy"><strong>ARTIKEL / BLOG</strong><small>Info update game, panduan, &amp; promo</small></span><span class="site-menu-chevron">›</span></a>'+
  '<div><button type="button" class="site-menu-link site-menu-calc-toggle" id="siteCalcToggle" aria-expanded="false"><span class="site-menu-icon">⌁</span><span class="site-menu-copy"><strong>KALKULATOR</strong><small>Hitung kebutuhan gacha &amp; win rate</small></span><span class="site-menu-chevron" id="siteCalcChevron">⌄</span></button><div class="site-menu-subitems" id="siteCalcSubitems"><a href="/kalkulator/win-rate">Win Rate</a><a href="/kalkulator/magic-wheel">Magic Wheel</a><a href="/kalkulator/zodiac">Zodiac</a></div></div>';document.body.appendChild(card)}document.body.appendChild(card)}
const calc=card.querySelector("#siteCalcToggle"),subs=card.querySelector("#siteCalcSubitems");
 function setOpen(open){card.classList.toggle("is-open",open);backdrop.classList.toggle("is-open",open);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Tutup menu":"Buka menu");toggle.innerHTML=open?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';document.body.style.overflow=open?"hidden":""}
 toggle.addEventListener("click",()=>setOpen(!card.classList.contains("is-open")));backdrop.addEventListener("click",()=>setOpen(false));document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});card.addEventListener("click",e=>{if(e.target.closest("a"))setOpen(false)});setOpen(false);
 if(calc)calc.addEventListener("click",()=>{const open=!subs.classList.contains("is-open");subs.classList.toggle("is-open",open);calc.setAttribute("aria-expanded",String(open));card.querySelector("#siteCalcChevron").textContent=open?"⌃":"⌄"});
 })();
