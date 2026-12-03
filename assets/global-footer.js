(()=>{"use strict";
if(document.querySelector(".profile-shell"))document.body.classList.add("skiee-profile-page");
const existingFooters=Array.from(document.querySelectorAll("footer.xp-footer,footer.footer-simple,footer.auth-foot,footer.site-footer,footer.footer"));
const footer=existingFooters.shift()||document.createElement("footer");
existingFooters.forEach(node=>{if(node!==footer)node.remove()});
footer.className="xp-footer";footer.id="footer";
footer.innerHTML=`
 <div class="xp-foot-wrap">
  <a class="xp-foot-brand" href="/" aria-label="SKIEESTORE Beranda"><img class="xp-foot-logo" src="/assets/skieestore-logo-transparent.png?v=1" alt="SKIEESTORE"></a>
  <p class="xp-foot-desc">SKIEESTORE adalah landing page katalog yang mengarahkan pengunjung ke toko Saweria. Pemilihan nominal, checkout, pembayaran, dan pelacakan pesanan dilakukan di toko Saweria SKIEESTORE.</p>
  <div class="xp-foot-grid">
   <section class="xp-foot-links-section"><h3>Informasi &amp; Bantuan</h3><div class="xp-foot-links">
    <a href="/tentang-skieestore">Tentang SKIEESTORE</a><a href="/cara-top-up">FAQ &amp; Alur Transaksi</a><a href="/pusat-bantuan">Hubungi Customer Service</a><a href="/kebijakan-privasi">Kebijakan Privasi</a><a href="/syarat-ketentuan">Syarat &amp; Ketentuan</a>
   </div></section>
   <section class="xp-foot-transaction-section"><h3>Katalog &amp; Pesanan di Saweria</h3><div class="xp-foot-links">
    <a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">Buka Toko Saweria</a><a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">Lacak Pesanan di Saweria</a>
   </div><p class="xp-foot-note">Checkout, pembayaran, dan status pesanan ditangani melalui toko Saweria. Gunakan Track ID pada tab Track Order di Saweria untuk memeriksa pesanan.</p></section>
   <section class="xp-foot-links-section"><h3>Fitur &amp; Panduan</h3><div class="xp-foot-links">
    <a href="/artikel">Artikel / Blog</a><a href="/kalkulator/win-rate">Kalkulator Win Rate</a><a href="/kalkulator/magic-wheel">Kalkulator Magic Wheel</a><a href="/kalkulator/zodiac">Kalkulator Zodiac</a>
   </div></section>
   <section class="xp-foot-contact-section"><h3>Hubungi Kami</h3><div class="xp-foot-contact">
    <a href="https://wa.me/6282160778137?text=Halo%20Admin%20SKIEESTORE%2C%20saya%20butuh%20bantuan%20dari%20website%20skieestore.biz.id%3A%0A%0A%E2%80%A2%20Layanan%3A%20%0A%E2%80%A2%20Nomor%20Invoice%3A%20%0A%E2%80%A2%20Kendala%20%2F%20Pertanyaan%3A%20" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Customer Service SKIEESTORE"><span>WhatsApp Customer Service</span></a>
    <a class="xp-foot-email" href="mailto:adminskiee@gmail.com">adminskiee@gmail.com</a>
   </div></section>
   <section class="xp-foot-social-section"><h3>Media Sosial</h3><div class="xp-foot-contact">
    <a href="https://www.instagram.com/skieestore?avpt=MWhlc3VtdHpkOWs1" target="_blank" rel="noopener noreferrer">Instagram · skieestore</a>
    <a href="https://www.facebook.com/share/1D1jEVG6Yx/" target="_blank" rel="noopener noreferrer">Facebook · skieestore</a>
   </div></section>
   <section class="xp-foot-meta-section"><h3>Informasi Usaha</h3><div class="xp-foot-contact">
    <p class="xp-foot-meta-value">Jam Operasional CS: 08.00–22.00 WIB</p>
    <a class="xp-foot-meta-value xp-foot-location" href="https://www.google.com/maps/search/?api=1&amp;query=Lubuklinggau%2C%20Indonesia" target="_blank" rel="noopener noreferrer">Lubuklinggau • Indonesia</a>
   </div></section>
  </div>
  <div class="xp-foot-copy"><span>© 2026 SKIEESTORE. All Rights Reserved.</span></div>
 </div>`;
document.body.appendChild(footer);
})();