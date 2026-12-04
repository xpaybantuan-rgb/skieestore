(()=>{"use strict";
(function(){
 const path=(window.location.pathname||"/").toLowerCase();
 const items=[
 {href:"/",label:"Beranda",active:path==="/",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>'},
 {href:"https://saweria.co/skieestore",label:"Saweria",active:false,icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 8h14M7 8l-3 6h6L7 8Zm10 0-3 6h6l-3-6Z"/><path d="M5 20h14"/></svg>'},
 {href:"https://saweria.co/skieestore/toko-top-up",label:"Katalog",active:false,icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>'}
 ];
 const html=items.map(({href,label,active,icon})=>'<a href="'+href+'" target="'+(href.startsWith("http")?"_blank":"_self")+'" rel="noopener noreferrer" class="nav-item'+(active?' active':'')+'"'+(active?' aria-current="page"':'')+'><span class="skiee-svg-box" aria-hidden="true">'+icon+'</span><span>'+label+'</span></a>').join("");
 let dock=document.querySelector(".skiee-bottom-nav");
 if(!dock){dock=document.createElement("nav");dock.className="skiee-bottom-nav";dock.setAttribute("aria-label","Navigasi utama");document.body.appendChild(dock)}
 dock.innerHTML=html;
})();
})();