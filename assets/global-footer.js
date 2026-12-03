(()=>{"use strict";
if(document.querySelector(".profile-shell"))document.body.classList.add("skiee-profile-page");
const existingFooters=Array.from(document.querySelectorAll("footer.xp-footer,footer.footer-simple,footer.auth-foot,footer.site-footer,footer.footer"));
const footer=existingFooters.shift()||document.createElement("footer");
existingFooters.forEach(node=>{if(node!==footer)node.remove()});
footer.className="xp-footer";footer.id="footer";
footer.innerHTML=`
 <div class="xp-foot-wrap">
  <a class="xp-foot-brand" href="/" aria-label="SKIEESTORE Beranda"><img class="xp-foot-logo" src="/assets/skieestore-logo-transparent.png?v=1" alt="SKIEESTORE"></a>
  <p class="xp-foot-desc">Katalog dan checkout SKIEESTORE saat ini menggunakan etalase Saweria. Pilih game serta nominal, lalu ikuti metode pembayaran yang tersedia di halaman checkout (pada transaksi yang diuji: QRIS). Setelah pembayaran, simpan Track ID untuk memantau status pesanan.</p>
  <div class="xp-foot-grid">
   <section class="xp-foot-links-section"><h3>Informasi &amp; Bantuan</h3><div class="xp-foot-links">
    <a href="/tentang-skieestore">Tentang SKIEESTORE</a><a href="/pusat-bantuan">Pusat Bantuan</a><a href="/cara-top-up">Panduan Cara Top Up</a><a href="/kebijakan-privasi">Kebijakan Privasi</a><a href="/syarat-ketentuan">Syarat &amp; Ketentuan</a>
   </div></section>
   <section class="xp-foot-transaction-section"><h3>Transaksi &amp; Pesanan</h3><div class="xp-foot-links">
    <a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">Buka Katalog &amp; Pilih Nominal</a><a href="https://saweria.co/skieestore/toko-top-up" target="_blank" rel="noopener noreferrer">Lacak Pesanan · Tab Track Order</a>
   </div><p class="xp-foot-note">Pembayaran dilakukan di checkout Saweria; pilihan metode mengikuti yang tampil saat checkout, termasuk QRIS bila tersedia. Simpan Track ID setelah membayar. Status pesanan dapat berubah dari Bayar, Diproses, hingga Selesai/Terkirim.</p></section>
   <section class="xp-foot-links-section"><h3>Fitur &amp; Panduan</h3><div class="xp-foot-links">
    <a href="/profil">SKIEE Membership</a><a href="/artikel">Artikel / Blog</a><a href="/kalkulator/win-rate">Kalkulator Win Rate</a><a href="/kalkulator/magic-wheel">Kalkulator Magic Wheel</a><a href="/kalkulator/zodiac">Kalkulator Zodiac</a>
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