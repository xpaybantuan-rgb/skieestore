(()=>{"use strict";
const pathname=(window.location.pathname||"/").replace(/\/+$/,"")||"/";
const allowedPages=new Set(["/","/cek-pesanan","/topup","/profil"]);
if(!allowedPages.has(pathname)){
 document.querySelectorAll("#chatToggle,#chatPanel,.chat-fab,.chat-panel").forEach(node=>node.remove());
 return;
}

const buttonMarkup='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 9.5h32v23H23l-9 7v-7H8z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M15 18h18M15 24h13" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="m36 4 1.7 4.3L42 10l-4.3 1.7L36 16l-1.7-4.3L30 10l4.3-1.7z" fill="currentColor"/></svg>';
const panelMarkup=`<div class="chat-head"><div class="chat-brand"><span class="chat-avatar" aria-label="Logo SKIEESTORE">S</span><div class="chat-brand-copy"><strong>AI SKIEE • Asisten Virtual</strong></div></div><button class="chat-close" id="chatClose" type="button" aria-label="Tutup chat">×</button></div>
<div class="chat-toolbar"><button class="chat-tool-btn primary" id="chatNew" type="button">＋ Chat baru</button><button class="chat-tool-btn" id="chatHistoryOpen" type="button">◷ Riwayat chat</button></div>
<div class="chat-history-panel" id="chatHistoryPanel" hidden><div class="chat-history-head"><span>Riwayat percakapan</span><button class="chat-close" id="chatHistoryClose" type="button" aria-label="Tutup riwayat">×</button></div><div class="chat-history-list" id="chatHistoryList"></div></div>
<div class="chat-messages" id="chatMessages" aria-live="polite"></div><div class="chat-typing" id="chatTyping" hidden>AI SKIEE sedang mengetik…</div>
<form class="chat-compose" id="chatForm"><textarea id="chatInput" rows="1" maxlength="2500" placeholder="Tulis pertanyaanmu…" aria-label="Pesan untuk AI SKIEE"></textarea><button class="chat-compose-btn chat-clear" id="chatClear" type="button" aria-label="Hapus semua teks" title="Hapus semua teks" hidden>×</button><button class="chat-compose-btn" id="chatExpand" type="button" aria-label="Perbesar kolom pesan" title="Perbesar kolom pesan">⤢</button><button class="chat-send" id="chatSend" type="submit" aria-label="Kirim pesan">➤</button></form><div class="chat-footer">© <span id="chatYear"></span> SKIEESTORE · Asisten virtual</div>`;
let toggle=document.getElementById("chatToggle");
if(!toggle){toggle=document.createElement("button");toggle.id="chatToggle";toggle.type="button";toggle.setAttribute("aria-label","Buka AI SKIEE");toggle.setAttribute("aria-expanded","false");document.body.appendChild(toggle)}
toggle.classList.add("chat-fab","skiee-ai-fab");toggle.innerHTML=buttonMarkup;toggle.type="button";toggle.setAttribute("aria-label","Buka AI SKIEE");
if(toggle.parentElement!==document.body)document.body.appendChild(toggle);
let panel=document.getElementById("chatPanel");
if(!panel){panel=document.createElement("div");panel.id="chatPanel";panel.className="chat-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-label","Asisten virtual AI SKIEE");panel.hidden=true;panel.innerHTML=panelMarkup;document.body.appendChild(panel)}
const brandTitle=panel.querySelector(".chat-brand-copy strong");if(brandTitle)brandTitle.textContent="AI SKIEE • Asisten Virtual";
const typingLabel=panel.querySelector("#chatTyping");if(typingLabel)typingLabel.textContent="AI SKIEE sedang mengetik…";
const chatInput=panel.querySelector("#chatInput");if(chatInput)chatInput.setAttribute("aria-label","Pesan untuk AI SKIEE");
panel.setAttribute("aria-label","Asisten virtual AI SKIEE");
const chatFooter=panel.querySelector(".chat-footer");if(chatFooter)chatFooter.innerHTML='© <span id="chatYear"></span> SKIEESTORE • AI SKIEE';
if(!document.getElementById("chatYear")){const y=document.createElement("span");y.id="chatYear";y.textContent=new Date().getFullYear();panel.querySelector(".chat-footer")?.appendChild(y)}
if(!document.getElementById("toast")){const t=document.createElement("div");t.id="toast";t.className="toast";t.hidden=true;document.body.appendChild(t)}
const css=`
#chatToggle,.chat-fab,.skiee-ai-fab{position:fixed!important;display:grid!important;place-items:center!important;right:16px!important;bottom:28px!important;width:54px!important;height:54px!important;min-width:54px!important;min-height:54px!important;max-width:54px!important;max-height:54px!important;flex:none!important;padding:0!important;margin:0!important;border:0!important;border-radius:18px!important;background:#2563EB!important;color:#fff!important;box-shadow:0 8px 24px rgba(37,99,235,.22),0 2px 8px rgba(37,99,235,.14)!important;z-index:2147483001!important;cursor:pointer!important;overflow:hidden!important;box-sizing:border-box!important;transform:none!important}
#chatToggle svg,.chat-fab svg,.skiee-ai-fab svg{display:block!important;width:29px!important;height:29px!important;min-width:29px!important;min-height:29px!important;max-width:29px!important;max-height:29px!important}
#chatPanel,.chat-panel{position:fixed!important;inset:0!important;width:100%!important;height:100vh!important;height:100dvh!important;min-height:0!important;max-width:none!important;max-height:none!important;z-index:2147483002!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;overscroll-behavior:contain!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;color:#090D16!important}
#chatPanel[hidden],.chat-panel[hidden]{display:none!important}

#chatPanel .chat-head,#chatPanel .chat-toolbar,#chatPanel .chat-compose{flex:0 0 auto;position:relative;z-index:2}
#chatPanel .chat-head{padding:17px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px}
#chatPanel .chat-brand{display:flex;align-items:center;gap:11px}
#chatPanel .chat-avatar{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;font-weight:900}
#chatPanel .chat-brand strong{display:block;font-size:13px;letter-spacing:.01em}
#chatPanel .chat-brand small{display:block;font-size:10px;margin-top:3px}
#chatPanel .chat-close{display:grid;place-items:center;width:44px;height:44px;min-width:44px;min-height:44px;font-size:20px;cursor:pointer}
#chatPanel .chat-toolbar{flex:none;display:flex;gap:8px;padding:11px 14px}
#chatPanel .chat-tool-btn{min-height:44px;padding:10px 14px;font:600 11px Inter,sans-serif;cursor:pointer;transition:background-color .18s ease,border-color .18s ease}
#chatPanel .chat-history-panel{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}
#chatPanel .chat-history-panel[hidden]{display:none}
#chatPanel .chat-history-head{flex:none;min-height:56px;display:flex;align-items:center;justify-content:space-between;padding:8px 17px;font-weight:700}
#chatPanel .chat-history-list{overflow:auto;min-height:0;flex:1;padding:12px;display:flex;flex-direction:column;gap:8px}
#chatPanel .chat-history-item{display:flex;align-items:center;gap:8px;padding:11px}
#chatPanel .chat-history-open{flex:1;min-width:0;text-align:left;border:0;background:transparent;color:#090D16;font:600 12px Inter,sans-serif;cursor:pointer;overflow-wrap:anywhere}
#chatPanel .chat-history-open small{display:block;color:#64748B;font-weight:500;margin-top:5px}
#chatPanel .chat-history-delete{flex:none;min-width:44px;min-height:44px;padding:8px;font-size:11px;cursor:pointer}
#chatPanel .chat-history-empty{padding:24px 12px;color:#64748B;font-size:12px;text-align:center}
#chatPanel .chat-messages{flex:1 1 0;height:0;min-height:0;padding:18px 16px;display:flex;flex-direction:column;gap:13px;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain;overflow-anchor:none;scroll-behavior:auto}
#chatPanel .chat-sender{display:flex;align-items:center;gap:7px;margin:0 0 5px;font:600 11px Inter,sans-serif;color:#475569}
#chatPanel .chat-mode-badge{display:inline-flex;align-items:center;border:1px solid #E2E8F0;border-radius:999px;padding:2px 7px;background:#fff;color:#2563EB;font:600 9px/1.4 Inter,sans-serif;white-space:nowrap}
#chatPanel .chat-bubble{max-width:88%;padding:12px 15px;font:400 12px/1.7 Inter,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}
#chatPanel .chat-bubble.bot{align-self:flex-start}
#chatPanel .chat-bubble.user{align-self:flex-end}
#chatPanel .chat-bubble a{text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere;word-break:break-word}
#chatPanel .chat-bubble.bot a.chat-link{color:#2563EB;text-decoration-thickness:1px;text-underline-offset:2px}
#chatPanel .chat-bubble.bot a.chat-escalation-link{font-weight:700}
#chatPanel .chat-typing{flex:0 0 auto;font:400 10px Inter,sans-serif;padding:0 17px 9px}
#chatPanel .chat-compose{flex:0 0 auto;min-height:64px;padding:12px 14px max(10px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:8px}
#chatPanel .chat-compose textarea{flex:1;min-width:0;resize:none;height:44px;min-height:44px;max-height:132px;overflow-y:auto;padding:12px 14px;font:500 16px/1.5 Inter,sans-serif}
#chatPanel .chat-compose textarea.expanded{position:fixed;z-index:100002;left:4vw;top:12vh;width:92vw;height:68vh;max-height:68vh;min-height:68vh;padding:18px;font-size:16px}
#chatPanel .chat-compose .chat-compose-btn{width:44px;height:44px;min-width:44px;min-height:44px;flex:none;font-size:19px;display:grid;place-items:center;cursor:pointer}
#chatPanel .chat-compose .chat-clear[hidden]{display:none}
#chatPanel .chat-send{width:46px;height:46px;min-width:46px;min-height:46px;flex:none;font-size:18px;font-weight:700;cursor:pointer}
#chatPanel .chat-send:disabled{opacity:.45;cursor:not-allowed}
#chatPanel .chat-footer{flex:0 0 auto;text-align:center;padding:7px 12px calc(7px + env(safe-area-inset-bottom));font:400 9px Inter,sans-serif}
#chatPanel .chat-messages,#chatPanel .chat-messages *{-webkit-user-select:text;user-select:text}
#chatPanel .chat-compose textarea{-webkit-user-select:text;user-select:text}
body.chat-open .skiee-bottom-nav{display:none!important;visibility:hidden!important;pointer-events:none!important}
@media(max-width:760px){#chatToggle,.chat-fab,.skiee-ai-fab{right:16px!important;bottom:calc(108px + env(safe-area-inset-bottom))!important;width:54px!important;height:54px!important;min-width:54px!important;min-height:54px!important;max-width:54px!important;max-height:54px!important}#chatPanel{padding-top:env(safe-area-inset-top)!important;padding-bottom:env(safe-area-inset-bottom)!important}}

#chatPanel .chat-head,#chatPanel .chat-history-head{background:linear-gradient(115deg,#fff,#EFF6FF)!important;border:0!important;border-bottom:1px solid #E2E8F0!important;box-shadow:none!important;color:#090D16!important}
#chatPanel .chat-toolbar{background:#fff!important;border:0!important;border-bottom:1px solid #E2E8F0!important;box-shadow:none!important}
#chatPanel .chat-avatar{background:linear-gradient(135deg,#2563EB,#2563EB)!important;border:0!important;border-radius:14px!important;box-shadow:0 5px 16px rgba(37,99,235,.16)!important;color:#fff!important}
#chatPanel .chat-close,#chatPanel .chat-compose-btn,#chatPanel .chat-tool-btn,#chatPanel .chat-history-delete{background:#fff!important;color:#090D16!important;border:1px solid #E2E8F0!important;border-radius:12px!important;box-shadow:none!important}
#chatPanel .chat-tool-btn.primary{background:#EFF6FF!important;color:#2563EB!important;border:1px solid #C7E2FF!important;border-radius:12px!important;box-shadow:none!important}
#chatPanel .chat-messages{background:#F8FAFC!important;background-image:none!important}
#chatPanel .chat-bubble,#chatPanel .chat-history-item{border:1px solid #E2E8F0!important;border-radius:14px!important;box-shadow:none!important}
#chatPanel .chat-bubble.bot{background:#fff!important;color:#090D16!important}
#chatPanel .chat-bubble.user{background:#2563EB!important;color:#fff!important;border-color:#2563EB!important;box-shadow:none!important}
#chatPanel .chat-compose{background:#fff!important;border-top:1px solid #E2E8F0!important}
#chatPanel .chat-compose textarea,#chatPanel #chatInput{background:#fff!important;color:#090D16!important;border:1px solid #E2E8F0!important;border-radius:14px!important;box-shadow:none!important;outline:none!important}
#chatPanel .chat-compose textarea:focus,#chatPanel #chatInput:focus{border-color:#2563EB!important;box-shadow:0 0 0 3px rgba(37,99,235,.12)!important}
#chatPanel .chat-send{background:linear-gradient(135deg,#2563EB,#2563EB)!important;color:#fff!important;border:0!important;border-radius:12px!important;box-shadow:0 5px 14px rgba(37,99,235,.18)!important}
#chatPanel .chat-compose-btn:active,#chatPanel .chat-send:active,#chatPanel .chat-tool-btn:active,#chatPanel .chat-close:active{transform:scale(.97)!important;box-shadow:none!important}
#chatPanel .chat-footer{background:#fff!important;color:#475569!important;border-top:1px solid #E2E8F0!important}
@media(max-width:760px){#chatToggle,.chat-fab,.skiee-ai-fab{right:16px!important;bottom:calc(108px + env(safe-area-inset-bottom))!important;width:54px!important;height:54px!important;min-width:54px!important;min-height:54px!important;max-width:54px!important;max-height:54px!important}#chatPanel{padding-top:env(safe-area-inset-top)!important;padding-bottom:env(safe-area-inset-bottom)!important}}
`;
let style=document.getElementById("skiee-global-assistant-style");if(!style){style=document.createElement("style");style.id="skiee-global-assistant-style";document.head.appendChild(style)}style.textContent=css;
const year=document.getElementById("chatYear");if(year)year.textContent=String(new Date().getFullYear());
})();