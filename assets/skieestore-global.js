(()=>{"use strict";

/* Single source of truth for responsive navigation across all pages. */
(function(){
 const pathname=(window.location.pathname||"/").toLowerCase();
 const items=[
   {href:"/",label:"Beranda",active:pathname==="/",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>'},
   {href:"https://saweria.co/skieestore",label:"Donasi",active:false,icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 8h14M7 8l-3 6h6L7 8Zm10 0-3 6h6l-3-6Z"/><path d="M5 20h14"/></svg>'},
   {href:"https://saweria.co/skieestore/toko-top-up",label:"Track Order",active:false,icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>'}
  ];
 const links=items.map(({href,label,icon,active})=>
  '<a href="'+href+'" class="nav-item'+(active?' active" aria-current="page"':'"')+'><span class="skiee-svg-box" aria-hidden="true">'+icon+'</span><span>'+label+'</span></a>'
 ).join("");
 let dock=document.querySelector(".skiee-bottom-nav");
 if(!dock){
  dock=document.createElement("nav");
  dock.className="skiee-bottom-nav";
  dock.setAttribute("aria-label","Navigasi utama");
  document.body.appendChild(dock);
 }
 dock.innerHTML=links;
 dock.querySelectorAll(".nav-item").forEach(a=>{
  const href=a.getAttribute("href");
  const active=items.find(item=>item.href===href)?.active===true;
  a.classList.toggle("active",active);
  if(active)a.setAttribute("aria-current","page");
  else a.removeAttribute("aria-current");
 });


})();
const $=id=>document.getElementById(id);
const SUPABASE_URL="https://rjgeitbkpcyymgemcztx.supabase.co";
const SUPABASE_KEY="sb_publishable_1b6C4q5vgbX0XfP_EV5yjQ_Qk9Cq4lR";
let toastTimer=0;
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function notify(msg){const t=$("toast");if(!t){alert(msg);return}t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2600)}
if($("chatPanel") && $("chatToggle")){
const CHAT_ENDPOINT=SUPABASE_URL+"/functions/v1/ai-chat";
let chatDeviceId=localStorage.getItem("xp-chat-device");
if(!chatDeviceId){chatDeviceId=crypto.randomUUID();localStorage.setItem("xp-chat-device",chatDeviceId)}
let chatMessages=[],chatLoaded=false,chatBusy=false,chatCooldownUntil=0,chatCooldownTimer=0,chatConversationId=localStorage.getItem("xp-chat-conversation")||"",fallbackCount=0;
const CHAT_GREETING="Halo, Kak! 👋 Saya AI SKIEE, asisten virtual resmi SKIEE. Ada yang bisa saya bantu seputar Top Up Game, Voucher Digital, atau Aplikasi Premium?";
const CS_WHATSAPP_URL="https://wa.me/6282160778137?text=Halo%20Admin%20SKIEESTORE%2C%20saya%20butuh%20bantuan%20dari%20website%20skieestore.biz.id%3A%0A%0A%E2%80%A2%20Layanan%3A%20%0A%E2%80%A2%20Nomor%20Invoice%3A%20%0A%E2%80%A2%20Kendala%20%2F%20Pertanyaan%3A%20";
function applyFallbackEscalation(userText,assistantText){
  const issuePattern=/(belum masuk|belum diterima|belum diproses|pesanan gagal|transaksi gagal|pembayaran gagal|pembayaran terpotong|salah (?:input|isi)|user id salah|server id salah|invoice tidak ditemukan|pesanan tidak ditemukan|komplain|keluhan|refund|uang kembali|produk tidak masuk|item belum masuk|status pesanan bermasalah|kendala transaksi|error saat (?:bayar|checkout|transaksi))/i;
  const unresolvedPattern=/(belum bisa memastikan|tidak bisa memastikan|belum dapat memastikan|tidak dapat membantu|belum bisa membantu|tidak bisa membantu|sedang mengalami gangguan|koneksi (?:sedang )?(?:ai |chat )?(?:terputus|terganggu)|gangguan (?:koneksi|sistem|server)|tidak tersedia|server error|ai belum mengirim jawaban|jawaban belum tersedia|coba lagi sebentar)/i;
  const needsSupport=issuePattern.test(String(userText||""))||unresolvedPattern.test(String(assistantText||""));
  fallbackCount=needsSupport?fallbackCount+1:0;
  if(fallbackCount<2)return String(assistantText||"");
  fallbackCount=0;
  const template="Halo CS SKIEESTORE, saya membutuhkan bantuan terkait transaksi. Nomor Invoice: (isi nomor invoice). Kendala: (jelaskan kendala).";
  const contactUrl=CS_WHATSAPP_URL;
  return String(assistantText||"").trim()+"\n\nSepertinya kendala ini perlu diperiksa langsung oleh tim Customer Service. Silakan siapkan Nomor Invoice dan jelaskan kendalanya melalui kontak resmi berikut. Jangan kirim password, OTP, atau PIN.\n\nTemplate pesan untuk disalin setelah WhatsApp terbuka:\n"+template+"\n\n[Hubungi CS WhatsApp SKIEESTORE]("+contactUrl+")";
}
function scrollChatToLatest(){
  const box=$("chatMessages");
  if(!box||$("chatPanel").hidden)return;
  const move=()=>{
    const target=box.scrollHeight;
    box.scrollTop=target;
    if(typeof box.scrollTo==="function")box.scrollTo(0,target);
  };
  move();
  requestAnimationFrame(()=>{move();requestAnimationFrame(move);});
  clearTimeout(window.__skieeChatScrollTimer1);
  clearTimeout(window.__skieeChatScrollTimer2);
  clearTimeout(window.__skieeChatScrollTimer3);
  window.__skieeChatScrollTimer1=setTimeout(move,80);
  window.__skieeChatScrollTimer2=setTimeout(move,220);
  window.__skieeChatScrollTimer3=setTimeout(move,450);
}
function normalizeChatMode(provider){
  const value=String(provider||"").toLowerCase();
  if(value.includes("fast")||value.includes("groq"))return "Fast Mode";
  if(value.includes("lite")||value.includes("cloudflare")||value.includes("llama"))return "Lite Mode";
  return "Smart Mode";
}
function maskAiVendorNames(value){
  return String(value??"").replace(/\b(?:gemini|llama|gpt|gemma|mixtral|deepseek|mistral|qwen)(?:[-\s][a-z0-9._/-]+)+\b|@cf\/[a-z0-9/_-]+/gi,"AI SKIEE").replace(/\b(?:groq|gemini|google|cloudflare|workers\s*ai|llama|meta|openai|mistral|qwen)\b/gi,"AI SKIEE");
}
function safeChatHref(value){
  try{
    const url=new URL(String(value||"").replace(/&amp;/g,"&"));
    const allowedHosts=["skieestore.biz.id","wa.me","api.whatsapp.com"];
    if((url.protocol!=="https:"&&url.protocol!=="http:")||!allowedHosts.includes(url.hostname.toLowerCase())||url.username||url.password)return "";
    return url.href;
  }catch(error){return ""}
}
function chatLinkLabel(value,fallback){
  let url;
  try{url=new URL(value)}catch(error){return "Buka Halaman"}
  const host=url.hostname.toLowerCase(),path=url.pathname.toLowerCase();
  if(host==="wa.me"||host==="api.whatsapp.com")return "Hubungi CS WhatsApp";
  if(path.includes("topup")||path.includes("produk"))return "Cek Produk";
  if(path.includes("cek-pesanan"))return "Track Order";
  if(path.includes("pusat-bantuan"))return "Pusat Bantuan";
  if(path.includes("profil"))return "Buka Profil";
  const label=String(fallback||"").trim();
  return label&&!/^https?:\/\//i.test(label)&&label.length<=28?label:"Buka Halaman";
}
function chatMessageHtml(value,isAssistant=false){
  const source=isAssistant?maskAiVendorNames(value):String(value??"");
  let html=safe(source);
  const markdownLinks=[];
  html=html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,function(_,label,url){
    const href=safeChatHref(url);if(!href)return safe(label);
    const token="__SKIEE_CHAT_LINK_"+markdownLinks.length+"__";
    const shortLabel=chatLinkLabel(href,label);
    const escalation=shortLabel==="Hubungi CS WhatsApp";
    markdownLinks.push('<a class="chat-link'+(escalation?" chat-escalation-link":"")+'" href="'+safe(href)+'" target="_blank" rel="noopener noreferrer">'+safe(shortLabel)+'</a>');
    return token;
  });
  html=html.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/gi,function(_,prefix,url){
    const clean=url.replace(/[.,!?;:]+$/,""),tail=url.slice(clean.length),href=safeChatHref(clean);
    if(!href)return prefix+"tautan tidak tersedia"+tail;
    const label=chatLinkLabel(href,"");
    const escalation=label==="Hubungi CS WhatsApp";
    return prefix+'<a class="chat-link'+(escalation?" chat-escalation-link":"")+'" href="'+safe(href)+'" target="_blank" rel="noopener noreferrer">'+safe(label)+'</a>'+tail;
  });
  markdownLinks.forEach((link,index)=>{html=html.replace("__SKIEE_CHAT_LINK_"+index+"__",link)});
  return html;
}
function renderChat(){
  const box=$("chatMessages");
  box.innerHTML=chatMessages.map(m=>{
    const isUser=m.role==="user";
    const sender=isUser?"Kamu":"AI SKIEE";
    const badge=isUser?"":'<span class="chat-mode-badge">'+safe(normalizeChatMode(m.provider))+'</span>';
    return '<div class="chat-bubble '+(isUser?"user":"bot")+'"><small class="chat-sender">'+sender+badge+'</small><div>'+chatMessageHtml(m.content,!isUser)+'</div></div>';
  }).join("");
  scrollChatToLatest();
}
function syncChatSendState(){const button=$("chatSend");if(!button)return;const remaining=Math.max(0,Math.ceil((chatCooldownUntil-Date.now())/1000));button.disabled=chatBusy||remaining>0;button.textContent=remaining>0?remaining+"s":"➤";if(remaining===0&&chatCooldownTimer){clearInterval(chatCooldownTimer);chatCooldownTimer=0}}
function startChatCooldown(){chatCooldownUntil=Date.now()+2000;if(chatCooldownTimer)clearInterval(chatCooldownTimer);const tick=()=>syncChatSendState();tick();chatCooldownTimer=setInterval(tick,200)}
$("chatMessages").hidden=true;
const chatScrollObserver=new MutationObserver(()=>scrollChatToLatest());
chatScrollObserver.observe($("chatMessages"),{childList:true,subtree:true,characterData:true});
const chatPanelObserver=new MutationObserver(()=>{if(!$("chatPanel").hidden)scrollChatToLatest()});
chatPanelObserver.observe($("chatPanel"),{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style"]});
if(typeof ResizeObserver==="function"){
  const chatSizeObserver=new ResizeObserver(()=>scrollChatToLatest());
  chatSizeObserver.observe($("chatMessages"));
}
async function chatCall(payload){
  const response=await fetch(CHAT_ENDPOINT,{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({...payload,deviceId:chatDeviceId})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Chat sedang tidak tersedia.");
  return data;
}
async function chatStreamCall(payload,onToken,onMeta){
  const response=await fetch(CHAT_ENDPOINT,{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({...payload,deviceId:chatDeviceId})});
  if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||"Chat sedang tidak tersedia.");}
  const contentType=response.headers.get("content-type")||"";
  if(!contentType.includes("text/event-stream")){
    const data=await response.json().catch(()=>({}));
    if(data.meta&&onMeta)onMeta(data.meta);
    if(data.conversationId&&onMeta)onMeta({conversationId:data.conversationId});
    if(data.reply)onToken(data.reply);
    if(data.error)throw new Error(data.error);
    return;
  }
  if(!response.body)throw new Error("Browser tidak mendukung streaming chat.");
  const reader=response.body.getReader(),decoder=new TextDecoder();
  let pending="",streamError=null;
  const handleFrame=raw=>{
    const data=raw.replace(/\r\n/g,"\n").split("\n").filter(x=>x.startsWith("data:")).map(x=>x.slice(5).replace(/^ /,"")).join("\n");
    if(!data)return;
    try{
      const event=JSON.parse(data);
      if(event.meta&&onMeta)onMeta(event.meta);
      if(event.conversationId&&onMeta)onMeta({conversationId:event.conversationId});
      if(typeof event.token==="string"&&event.token)onToken(event.token,event.provider||event.source);
      else if(typeof event.reply==="string"&&event.reply)onToken(event.reply,event.provider||event.source);
      if(event.error)streamError=event.error;
    }catch(_){}
  };
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    pending+=decoder.decode(value,{stream:true});
    let boundary=/\r?\n\r?\n/.exec(pending);
    while(boundary){
      handleFrame(pending.slice(0,boundary.index));
      pending=pending.slice(boundary.index+boundary[0].length);
      boundary=/\r?\n\r?\n/.exec(pending);
    }
  }
  pending+=decoder.decode();
  if(pending.trim())handleFrame(pending);
  reader.releaseLock();
  if(streamError)throw new Error(streamError);
}
function setChatConversation(id){
  chatConversationId=id||"";
  if(chatConversationId)localStorage.setItem("xp-chat-conversation",chatConversationId);
  else localStorage.removeItem("xp-chat-conversation");
}
async function loadConversation(id){
  fallbackCount=0;
  const data=await chatCall({action:"history",conversationId:id||undefined});
  setChatConversation(data.conversationId);
  chatMessages=(data.messages||[]).map(m=>({role:m.role,content:m.message,provider:m.provider||null}));
  const legacyGreeting="Halo! Aku SKIEESTORE AI. Mau tanya harga game, cara top up, XPAYCOIN, atau bantuan pesanan? 😊";
  if(chatMessages.length===1&&chatMessages[0].role==="assistant"&&chatMessages[0].content.trim()===legacyGreeting){
    chatMessages[0].content=CHAT_GREETING;
  }
  if(!chatMessages.length)chatMessages=[{role:"assistant",content:CHAT_GREETING}];
  chatLoaded=true;renderChat();
}
async function loadChat(){
  if(chatLoaded)return;
  try{await loadConversation(chatConversationId||undefined)}
  catch(e){chatMessages=[{role:"assistant",content:CHAT_GREETING}];renderChat();notify(e.message||"Riwayat chat belum dapat dimuat.")}
}
async function createNewChat(){
  if(chatBusy)return;
  fallbackCount=0;
  try{
    const data=await chatCall({action:"create_conversation"});
    setChatConversation(data.conversation.id);
    chatMessages=[{role:"assistant",content:CHAT_GREETING}];
    chatLoaded=true;renderChat();$("chatInput").value="";
    $("chatHistoryPanel").hidden=true;
  }catch(e){notify(e.message||"Chat baru gagal dibuat.")}
}
async function loadChatHistory(){
  const list=$("chatHistoryList");
  list.innerHTML='<div class="chat-history-empty">Memuat riwayat…</div>';
  try{
    const data=await chatCall({action:"list_conversations"});
    const items=data.conversations||[];
    if(!items.length){list.innerHTML='<div class="chat-history-empty">Belum ada riwayat percakapan.</div>';return}
    list.innerHTML=items.map(c=>'<div class="chat-history-item"><button class="chat-history-open" data-open-chat="'+safe(c.id)+'">'+safe(c.title||"Percakapan baru")+'<small>'+new Date(c.updated_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})+'</small></button><button class="chat-history-delete" data-delete-chat="'+safe(c.id)+'" aria-label="Hapus percakapan">Hapus</button></div>').join("");
  }catch(e){list.innerHTML='<div class="chat-history-empty">'+safe(e.message||"Riwayat gagal dimuat.")+'</div>'}
}
async function deleteChat(id){
  if(chatBusy||!confirm("Hapus percakapan ini beserta seluruh pesannya?"))return;
  try{
    await chatCall({action:"delete_conversation",conversationId:id});
    if(chatConversationId===id){setChatConversation("");chatLoaded=false;chatMessages=[]}
    await loadChatHistory();
    if(!chatConversationId){const data=await chatCall({action:"list_conversations"});const next=data.conversations?.[0];if(next)await loadConversation(next.id);else await createNewChat()}
    notify("Percakapan berhasil dihapus.");
  }catch(e){notify(e.message||"Percakapan gagal dihapus.")}
}
let chatPreviousOverflow="";
function syncChatViewport(){
  const panel=$("chatPanel");
  if(!panel||panel.hidden)return;
  const vv=window.visualViewport;
  const top=vv?Math.max(0,vv.offsetTop):0;
  const height=Math.max(0,vv?vv.height:window.innerHeight);
  panel.style.setProperty("--chat-vv-top",top+"px");
  panel.style.setProperty("--chat-vv-height",height+"px");
  panel.style.setProperty("top",top+"px","important");
  panel.style.setProperty("height",height+"px","important");
  panel.style.setProperty("max-height",height+"px","important");
  panel.style.setProperty("bottom","auto","important");
  panel.style.display="flex";
  panel.style.flexDirection="column";
}
function refreshChatViewport(){
  syncChatViewport();
  if(!$("chatPanel").hidden)scrollChatToLatest();
}
if(window.visualViewport){
  window.visualViewport.addEventListener("resize",refreshChatViewport,{passive:true});
  window.visualViewport.addEventListener("scroll",refreshChatViewport,{passive:true});
}
window.addEventListener("resize",refreshChatViewport,{passive:true});
function openChat(){
  chatPreviousOverflow=document.body.style.overflow;
  document.body.classList.add("chat-open");
  $("chatPanel").hidden=false;$("chatMessages").hidden=false;$("chatPanel").classList.add("keyboard-aware");$("chatToggle").hidden=true;$("chatToggle").setAttribute("aria-expanded","true");
  document.body.style.overflow="hidden";syncChatViewport();
  loadChat();setTimeout(()=>{$("chatInput").focus({preventScroll:true});syncChatViewport()},120);
}
function closeChat(){
  document.body.classList.remove("chat-open");
  $("chatPanel").hidden=true;$("chatPanel").classList.remove("keyboard-aware");$("chatToggle").hidden=false;$("chatToggle").setAttribute("aria-expanded","false");
  $("chatHistoryPanel").hidden=true;document.body.style.overflow=chatPreviousOverflow;
  ["top","height","max-height","bottom"].forEach(property=>$("chatPanel").style.removeProperty(property));
  $("chatPanel").style.removeProperty("--chat-vv-top");
  $("chatPanel").style.removeProperty("--chat-vv-height");
  $("chatToggle").focus();
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("chatPanel").hidden){if(!$("chatHistoryPanel").hidden)$("chatHistoryPanel").hidden=true;else closeChat()}});
$("chatToggle").addEventListener("click",()=>{$("chatPanel").hidden?openChat():closeChat()});
$("chatClose").addEventListener("click",closeChat);
$("chatNew").addEventListener("click",createNewChat);
$("chatHistoryOpen").addEventListener("click",()=>{$("chatHistoryPanel").hidden=false;loadChatHistory()});
$("chatHistoryClose").addEventListener("click",()=>{$("chatHistoryPanel").hidden=true});
$("chatHistoryList").addEventListener("click",async e=>{
  const open=e.target.closest("[data-open-chat]");
  const del=e.target.closest("[data-delete-chat]");
  if(open){try{await loadConversation(open.dataset.openChat);$("chatHistoryPanel").hidden=true;$("chatInput").focus()}catch(err){notify(err.message||"Chat gagal dibuka.")}}
  if(del)deleteChat(del.dataset.deleteChat);
});
$("chatForm").addEventListener("submit",async e=>{
  e.preventDefault();if(chatBusy||Date.now()<chatCooldownUntil)return;
  const text=$("chatInput").value.trim();if(!text)return;
  startChatCooldown();
  const history=chatMessages.slice(-8).map(m=>({role:m.role,content:m.content}));
  chatMessages.push({role:"user",content:text});
  const assistantIndex=chatMessages.push({role:"assistant",content:""})-1;
  $("chatInput").value="";syncComposer();renderChat();
  chatBusy=true;syncChatSendState();$("chatTyping").hidden=false;
  let received=false;
  try{
    await chatStreamCall({conversationId:chatConversationId,messages:[...history,{role:"user",content:text}]},(token,provider)=>{
      if(provider)chatMessages[assistantIndex].provider=provider;
      received=true;$("chatTyping").hidden=true;
      chatMessages[assistantIndex].content+=token;
      renderChat();
    },meta=>{
      if(meta&&meta.provider)chatMessages[assistantIndex].provider=meta.provider;
      if(meta&&meta.conversationId)setChatConversation(meta.conversationId);
    });
    if(!received)chatMessages[assistantIndex].content="Maaf Kak, AI belum mengirim jawaban. Silakan coba lagi.";
    chatMessages[assistantIndex].content=applyFallbackEscalation(text,chatMessages[assistantIndex].content);
  }catch(err){
    chatMessages[assistantIndex].content=err.message||"Koneksi sedang terganggu. Coba lagi sebentar ya.";
    chatMessages[assistantIndex].content=applyFallbackEscalation(text,chatMessages[assistantIndex].content);
  }finally{
    chatBusy=false;syncChatSendState();$("chatTyping").hidden=true;
    $("chatInput").focus({preventScroll:true});renderChat();scrollChatToLatest();
  }
});
const chatInput=$("chatInput"),chatClear=$("chatClear"),chatExpand=$("chatExpand");
function syncComposer(){chatClear.hidden=!chatInput.value.length;chatInput.style.height="44px";if(chatInput.value){chatInput.style.height=Math.min(chatInput.scrollHeight,132)+"px"}}
chatInput.addEventListener("input",syncComposer);
chatClear.addEventListener("click",()=>{chatInput.value="";syncComposer();chatInput.focus()});
chatExpand.addEventListener("click",()=>{const expanded=chatInput.classList.toggle("expanded");chatExpand.textContent=expanded?"⤡":"⤢";chatExpand.setAttribute("aria-label",expanded?"Kecilkan kolom pesan":"Perbesar kolom pesan");if(expanded)chatInput.focus()});
chatInput.addEventListener("keydown",e=>{if(e.key==="Escape"&&chatInput.classList.contains("expanded")){chatInput.classList.remove("expanded");chatExpand.textContent="⤢"}else if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
syncComposer();

}

const skieeSvg={
grid:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#FFD600" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5" fill="#FFF"/><rect x="3" y="14" width="7" height="7" rx="1.5" fill="#FFF"/><rect x="14" y="14" width="7" height="7" rx="1.5" fill="#00E5FF"/></svg></span>',
tag:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#4ADE80" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5" fill="#0F172A"/></svg></span>',
search:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#38BDF8" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg></span>',
support:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#FACC15" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6" fill="none"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></span>',
wallet:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#FFD600" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M16 11h6v4h-6a2 2 0 0 1 0-4z" fill="#FFF"/></svg></span>',
reward:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#FB923C" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>',
history:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#A78BFA" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8" fill="#FFF"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg></span>',
game:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#00E5FF" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4" fill="none"/><circle cx="15" cy="11" r="1" fill="#0F172A"/><circle cx="17.5" cy="13" r="1" fill="#0F172A"/></svg></span>',
user:'<span class="skiee-svg-box"><svg viewBox="0 0 24 24" fill="#38BDF8" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg></span>',
wa:'<span class="skiee-svg-mini"><svg viewBox="0 0 24 24" fill="#25D366" stroke="#64748B" stroke-width="2" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span>',
mail:'<span class="skiee-svg-mini"><svg viewBox="0 0 24 24" fill="#FACC15" stroke="#64748B" stroke-width="2" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6" fill="none"/></svg></span>'
};
/* Profile + footer icon correction using nearby labels (user-provided SVG design). */
const skieeProfileIcons={
 guest:'<svg viewBox="0 0 24 24" width="28" height="28" fill="#38BDF8" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"></path></svg>',
 history:'<svg viewBox="0 0 24 24" width="24" height="24" fill="#A78BFA" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8" fill="#FFF"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
 topup:'<svg viewBox="0 0 24 24" width="24" height="24" fill="#00E5FF" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"></rect><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><circle cx="15" cy="11" r="1" fill="#0F172A"></circle><circle cx="17.5" cy="13" r="1" fill="#0F172A"></circle></svg>',
 wa:'<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:middle;margin-right:6px" fill="#25D366" stroke="#64748B" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
 mail:'<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:middle;margin-right:6px" fill="#FACC15" stroke="#64748B" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><polyline points="22,6 12,13 2,6" fill="none"></polyline></svg>'
};
function fixSkieeProfileAndFooter(){
 const memberCard=document.querySelector(".member-card");
 if(memberCard&&/selamat datang/i.test(memberCard.textContent)&&/guest/i.test(memberCard.textContent)){
  const box=memberCard.querySelector(".member-avatar");
  if(box&&!box.dataset.skieeFixed){
   box.dataset.skieeFixed="1";
   box.style.backgroundColor="#E0F2FE";
   box.style.border="2px solid #0F172A";
   box.innerHTML=skieeProfileIcons.guest;
  }
 }
 document.querySelectorAll(".profile-shortcuts .shortcut-card").forEach(card=>{
  const label=card.textContent||"";
  const box=card.querySelector(".shortcut-icon");
  if(!box||box.dataset.skieeFixed)return;
  if(label.includes("Riwayat Pesanan")&&label.includes("Cek status transaksi")){
   box.dataset.skieeFixed="1";box.style.backgroundColor="#F3E8FF";box.innerHTML=skieeProfileIcons.history;
  }else if(label.includes("Mulai Top Up")&&label.includes("Pilih game")){
   box.dataset.skieeFixed="1";box.style.backgroundColor="#CFFAFE";box.innerHTML=skieeProfileIcons.topup;
  }
 });
 /* Footer markup is canonical HTML from index.html; never mutate it at runtime. */
}


function replaceSkieeIcons(){
 const aliases={"▦":"grid","◈":"tag","⌕":"search","✆":"support","◎":"wallet","◉":"wallet","✦":"reward","☰":"history","▤":"game","👤":"user","☻":"user","옷":"user","⌂":"grid","☎":"wa","✉":"mail"};
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 const pending=[];let n;
 while((n=walker.nextNode())){
  if(n.parentElement?.closest(".nav,.bottomnav,footer"))continue;
  const token=n.nodeValue.trim();
  if(aliases[token]&&!n.parentElement?.dataset.skieeIconDone)pending.push({node:n,token});
 }
 pending.forEach(({node,token})=>{
  const parent=node.parentElement;if(!parent)return;
  let key=aliases[token];
  const memberCard=parent.closest(".feature-card");
  if(token==="▤"&&memberCard&&memberCard.textContent.includes("Riwayat Transaksi"))key="history";
  const icon=document.createElement("span");icon.innerHTML=skieeSvg[key];
  node.replaceWith(icon);
 });
 document.querySelectorAll(".shortcut-card[href='/topup'] .shortcut-icon").forEach(icon=>{
  if(!icon.dataset.skieeGameIcon){icon.dataset.skieeGameIcon="1";icon.innerHTML=skieeSvg.game}
 });
}
replaceSkieeIcons();
fixSkieeProfileAndFooter();
setInterval(fixSkieeProfileAndFooter,400);
let skieeIconQueued=false;
const skieeIconObserver=new MutationObserver(()=>{
 if(skieeIconQueued)return;skieeIconQueued=true;
 requestAnimationFrame(()=>{skieeIconQueued=false;replaceSkieeIcons()});
});
skieeIconObserver.observe(document.body,{childList:true,subtree:true});


document.querySelectorAll(".xp-foot-year").forEach(e=>e.textContent=new Date().getFullYear());

/* Legacy duplicate navigation removed; .skiee-bottom-nav above is the single global component. */



/* XP-SAFE-001: one header search controller for catalog, invoice lookup, and hidden pages. */
(function(){
 const path=(location.pathname||"/").toLowerCase().replace(/\/+$/,"")||"/";
 const isInvoice=/\/cek-pesanan(?:\.html)?$/.test(path);
 const isProfile=/\/profil(?:\.html)?$/.test(path);
 const isInfo=/\/(?:tentang-skieestore|pusat-bantuan|kebijakan-privasi|syarat-ketentuan|cara-top-up)(?:\.html)?$/.test(path);
 const button=document.querySelector("#headerSearchToggle,#mainHeaderSearchToggle,.guide-search");
 const panel=document.querySelector("#headerSearchPanel,#mainHeaderSearchPanel");
 const input=document.querySelector("#gameSearch,#globalGameSearch,#mainHeaderSearchInput");
 const suggestions=document.querySelector("#searchSuggestions,#topupSearchResults");
 const invoiceInput=document.getElementById("code");

 const searchSvg='<svg viewBox="0 0 24 24" aria-hidden="true" fill="#E0F2FE" stroke="#64748B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
 const closeSvg='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#64748B" stroke-width="2.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
 function setButton(open){
  if(!button)return;
  button.innerHTML=open?closeSvg:searchSvg;
  button.setAttribute("aria-expanded",String(open));
  button.setAttribute("aria-label",open?"Tutup pencarian":"Cari game");
  button.classList.toggle("is-search-open",open);
 }
 function closePanel(clear){
  if(panel)panel.hidden=true;
  if(suggestions){suggestions.hidden=true;suggestions.innerHTML="";}
  if(input&&clear){input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));}
  if(input)input.setAttribute("aria-expanded","false");
  setButton(false);
 }
 if(isProfile||isInfo){
  document.body.classList.add("skiee-search-hidden");
  if(panel)panel.hidden=true;
  if(button){button.hidden=true;button.setAttribute("aria-hidden","true");}
  document.querySelectorAll(".guide-search,.main-header-search-btn,.header-search-btn").forEach(el=>{
   el.hidden=true;el.setAttribute("aria-hidden","true");
  });
  return;
 }
 if(!button)return;

 if(isInvoice){
  closePanel(true);
  button.addEventListener("click",function(e){
   e.preventDefault();
   e.stopImmediatePropagation();
   if(!invoiceInput)return;
   invoiceInput.scrollIntoView({behavior:"smooth",block:"center"});
   window.setTimeout(()=>invoiceInput.focus({preventScroll:true}),180);
  },true);
  return;
 }

 if(!panel||!input)return;
 setButton(false);
 button.addEventListener("click",function(e){
  e.preventDefault();
  e.stopImmediatePropagation();
  if(panel.hidden){
   panel.hidden=false;
   setButton(true);
   window.setTimeout(()=>input.focus({preventScroll:true}),0);
  }else{
   closePanel(true);
  }
 },true);

 document.addEventListener("click",function(e){
  if(panel.hidden)return;
  if(e.target.closest("[data-search-game]")){
   closePanel(true);
   return;
  }
  if(!e.target.closest("#headerSearchPanel")&&!e.target.closest("#mainHeaderSearchPanel")&&!e.target.closest("#headerSearchToggle")&&!e.target.closest("#mainHeaderSearchToggle")){
   closePanel(true);
  }
 },true);
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&!panel.hidden)closePanel(true);
 });
})();

})();

(function(){
 const root=document.getElementById("regionCheckPage");if(!root)return;
 const $=id=>document.getElementById(id),form=$("regionCheckForm"),game=$("regionGame"),target=$("regionPlayerId"),additional=$("regionAdditionalTarget"),additionalField=$("regionAdditionalField"),button=$("regionCheckButton"),result=$("regionCheckResult"),playerLabel=$("regionPlayerLabel"),additionalHint=$("regionAdditionalHint");
 const worker="https://xpaypoint-vipayment-gateway.xpaybantuan.workers.dev",games={"mobile-legends":"Mobile Legends","free-fire":"Free Fire / Free Fire MAX","pubg-mobile":"PUBG Mobile","magic-chess-go-go":"Magic Chess: Go Go","valorant":"Valorant"};
 function sync(){const ml=game.value==="mobile-legends",mcgg=game.value==="magic-chess-go-go",val=game.value==="valorant",zoneRequired=ml||mcgg;additionalField.hidden=!zoneRequired;additionalField.style.display=zoneRequired?"":"none";additional.required=zoneRequired;playerLabel.textContent=val?"Riot ID (Nickname#TAG)":"User ID / Player ID";$("regionAdditionalField").querySelector("label").textContent=ml?"Zone ID Mobile Legends":"Zone ID MCGG";additional.placeholder=ml?"Masukkan Zone ID Mobile Legends":"Masukkan Zone ID MCGG";additionalHint.textContent=ml?"Wajib diisi untuk Mobile Legends.":"Wajib diisi untuk Magic Chess: Go Go.";target.placeholder=val?"Contoh: Nickname#TAG":"Masukkan ID akun game";target.inputMode=val?"text":"numeric";if(!zoneRequired)additional.value=""}
 game.addEventListener("change",sync);sync();
 form.addEventListener("submit",async e=>{e.preventDefault();const g=game.value,p=target.value.trim(),z=additional.value.trim(),needsZone=g==="mobile-legends"||g==="magic-chess-go-go";
 if(!games[g]||!p||(needsZone&&!z)){result.hidden=false;result.className="region-check-result error";result.textContent=needsZone&&!z?"Masukkan User ID dan Zone ID game.":"Pilih game dan masukkan ID akun terlebih dahulu.";return}
 if(g==="valorant"&&!/^[^#]{1,32}#[^#]{1,16}$/.test(p)){result.hidden=false;result.className="region-check-result error";result.textContent="Format Valorant harus Nickname#Tag.";return}
 button.disabled=true;button.textContent="MEMERIKSA…";result.hidden=false;result.className="region-check-result loading";result.textContent="Sedang mengecek nickname dan region akun…";
 try{const r=await fetch(worker+"/api/cek-region",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game:g,target:p,zone:z})}),d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||"Pengecekan gagal. Coba kembali.");
 result.className="region-check-result success";result.innerHTML='<div class="region-check-success-title"></div><div class="region-check-data"><span>Game</span><strong></strong></div><div class="region-check-data"><span>Nickname</span><strong></strong></div><div class="region-check-data region-check-region-row"><span>Region</span><strong></strong></div><p class="region-check-hint">Pastikan Nickname sudah sesuai dengan akun game kamu sebelum melanjutkan transaksi di Saweria.</p><a class="region-check-topup-link" href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">Lanjut Top Up Game Ini di Saweria <span aria-hidden="true">→</span></a>';
 result.querySelector(".region-check-success-title").textContent=d.region_verified?"✓ Nickname dan region berhasil ditemukan":"✓ Nickname berhasil ditemukan";
 const values=result.querySelectorAll(".region-check-data strong"),regionRow=result.querySelector(".region-check-region-row");values[0].textContent=games[g];values[1].textContent=d.nickname;if(g==="free-fire"){values[2].textContent="Otomatis sesuai akun";}else if(d.region){values[2].textContent=d.region;}else{regionRow.hidden=true;}const gameLinks={"mobile-legends":"https://saweria.co/skieestore/toko-top-up/mobile-legends-bang-bang","free-fire":"https://saweria.co/skieestore/toko-top-up/free-fire","honor-of-kings":"https://saweria.co/skieestore/toko-top-up/honor-of-kings","pubg-mobile":"https://saweria.co/skieestore/toko-top-up/topup-pubg-mobile","valorant":"https://saweria.co/skieestore/toko-top-up/valorant","magic-chess-go-go":"https://saweria.co/skieestore/toko-top-up/magic-chess-go-go"};result.querySelector(".region-check-topup-link").href=gameLinks[g]||"https://saweria.co/skieestore/toko-top-up";
 }catch(err){result.className="region-check-result error";result.textContent="✕ "+(err.message||"Gagal mengecek region. Coba lagi.")}finally{button.disabled=false;button.textContent="CEK REGION SEKARANG"}
 });
})()  const route=pathname.replace(/\\/$/,"");
  const items=[
   {href:"/",label:"Beranda",active:route==="",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>'},
   {href:"/topup.html",label:"Top Up",active:route==="/topup"||route==="/topup.html",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18"/></svg>'},
   {href:"/cek-pesanan.html",label:"Pesanan",active:route==="/cek-pesanan"||route==="/cek-pesanan.html",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>'},
   {href:"/profil.html",label:"Profil",active:route==="/profil"||route==="/profil.html",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'}
  ];
;