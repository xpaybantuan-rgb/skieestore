(()=>{"use strict";
const footerSelector="footer.xp-footer,footer.footer-simple,footer.auth-foot,footer.site-footer,footer.footer";
const oldFooters=Array.from(document.querySelectorAll(footerSelector));
const footer=oldFooters.shift()||document.createElement("footer");
oldFooters.forEach(node=>node.remove());
footer.className="xp-footer";footer.id="footer";
const icon=(paths)=>'<span class="xp-foot-link-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg></span>';
const icons={
 shop:icon('<path d="M3 9h18l-1.5-5h-15z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>'),
 region:icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'),
 win:icon('<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-7"/>'),
 wheel:icon('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>'),
 zodiac:icon('<path d="M4 4v16M4 12h16M12 4v16M20 4v16"/>'),
 article:icon('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>'),
 track:icon('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5M8 11h6M11 8v6"/>'),
 wa:'<svg viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 8.5c.6 2.7 2.3 4.4 5 5"/></svg>',
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
 fb:'<svg viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5C17.3 1.3 16.2 1 15 1c-3.1 0-5 1.9-5 5v3H7v4h3v8z"/></svg>'
};
footer.innerHTML=`
 <div class="xp-foot-wrap">
  <div class="xp-foot-grid">
   <section class="xp-foot-brand-section">
    <a class="xp-foot-brand" href="/" aria-label="SKIEESTORE Beranda"><img class="xp-foot-logo" src="/assets/skieestore-logo-transparent.png?v=1" alt="SKIEESTORE"></a>
    <h3>SKIEESTORE</h3>
    <p class="xp-foot-desc">Etalase katalog kurasi top up game &amp; voucher digital resmi via Saweria (@skieestore). Proses instan 1 menit, admin Rp0 di bawah Rp100.000 (0,7% di atas Rp100.000).</p>
   </section>
   <section class="xp-foot-feature-section">
    <h3>Fitur &amp; Kalkulator Game</h3>
    <div class="xp-foot-links xp-foot-feature-links">
     <a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">${icons.shop}Katalog Saweria</a>
     <a href="/cek-region.html">${icons.region}Cek Region &amp; Nickname</a>
     <a href="/kalkulator/win-rate">${icons.win}Kalkulator Win Rate</a>
     <a href="/kalkulator/magic-wheel">${icons.wheel}Kalkulator Magic Wheel</a>
     <a href="/kalkulator/zodiac">${icons.zodiac}Kalkulator Zodiac</a>
     <a href="/artikel">${icons.article}Artikel / Blog</a>
     <a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">${icons.track}Track Order / Lacak Pesanan</a>
    </div>
   </section>
   <section class="xp-foot-help-section">
    <h3>Hubungi Kami</h3>
    <a class="xp-foot-track" href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">${icons.track}Lacak Pesanan / Track Order</a>
    <div class="xp-foot-legal"><a href="/syarat-ketentuan">Syarat &amp; Ketentuan</a><span aria-hidden="true">|</span><a href="/kebijakan-privasi">Kebijakan Privasi</a></div>
    <p class="xp-foot-hours"><strong>Jam Operasional CS</strong><span>08.00–22.00 WIB</span><span>Lubuklinggau, Indonesia</span></p>
    <div class="xp-foot-social">
     <a class="xp-social-tab xp-social-wa" href="https://wa.me/6282160778137?text=Halo%20Admin%20SKIEESTORE%2C%20saya%20butuh%20bantuan%20dari%20website%20skieestore.biz.id%3A%0A%0A%E2%80%A2%20Layanan%3A%20%0A%E2%80%A2%20Nomor%20Invoice%3A%20%0A%E2%80%A2%20Kendala%20%2F%20Pertanyaan%3A%20" target="_blank" rel="noopener noreferrer">${icons.wa}<span>WhatsApp</span></a>
     <a class="xp-social-tab xp-social-email" href="mailto:adminskiee@gmail.com">${icons.mail}<span>Email</span></a>
     <a class="xp-social-tab xp-social-ig" href="https://www.instagram.com/skieestore?avpt=MWhlc3VtdHpkOWs1" target="_blank" rel="noopener noreferrer">${icons.ig}<span>Instagram</span></a>
     <a class="xp-social-tab xp-social-fb" href="https://www.facebook.com/share/1D1jEVG6Yx/" target="_blank" rel="noopener noreferrer">${icons.fb}<span>Facebook</span></a>
    </div>
   </section>
  </div>
  <div class="xp-foot-disclaimer"><strong>DISCLAIMER:</strong> SKIEESTORE adalah platform etalase katalog kurasi affiliate dan bukan payment gateway mandiri. Seluruh transaksi pembayaran, harga produk, dan pengiriman item diproses 100% secara otomatis melalui sistem resmi Saweria (@skieestore).</div>
  <div class="xp-foot-copy"><span>© 2026 SKIEESTORE. All Rights Reserved.</span></div>
 </div>`;
document.body.appendChild(footer);
})();