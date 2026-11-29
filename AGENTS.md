# 50 ATURAN MUTLAK DEVELOPER SKIEESTORE (skieestore.biz.id)
Dokumen ini adalah hukum tertinggi untuk setiap pengerjaan repository `xpaybantuan-rgb/skieestore` pada branch `main`. Baca dokumen ini SEBELUM memeriksa atau mengedit kode pada setiap sesi kerja.

## BAGIAN I: ATURAN ANTI-TUMPUK & BERSIH-BERSIH KODE (WAJIB EKSEKUSI)
1) **DILARANG MENUMPUK CSS/HTML:** Dilarang keras menambahkan aturan CSS baru atau `!important` di atas kode yang bermasalah. Perbaikan wajib dilakukan dengan menghapus atau memodifikasi langsung baris kode lama yang rusak.
2) **HUKUM GANTI-HAPUS (REPLACE, NEVER STACK):** Jika mengganti logika layout, navbar, footer, atau styling tertentu, kode versi sebelumnya WAJIB dihapus pada detik yang sama. Tidak boleh ada kode yatim/mati (dead code) tertinggal di file.
3) **AUDIT AKAR MASALAH DULU:** Sebelum menulis 1 baris kode pun, wajib cari dan tunjukkan file serta nomor baris kode lama yang menyebabkan bentrok (terutama di `modern-ui.css`, `theme-clean.css`, `global-ui-overrides.css`, `site-theme.css`, `site-nav.js`, `global-footer.js`).
4) **DILARANG MEMBUAT FILE CSS/JS BARU:** Dilarang membuat file `.css` atau `.js` baru, maupun tag `<style>` atau `<script>` inline di dalam file HTML, tanpa izin tertulis dari pemilik proyek.
5) **SATU SUMBER KOMPONEN (SINGLE SOURCE OF TRUTH):** Header, Bottom Navbar, dan Global Footer wajib dirender dari satu komponen global (`site-nav.js` & `global-footer.js`). Dilarang keras membuat HTML header/footer statis manual di halaman mana pun.
6) **BERSIHKAN DUPLIKASI DOM:** Pastikan tidak ada elemen ganda (misalnya 2 navbar atau 2 footer muncul bersamaan) akibat skrip dijalankan dua kali.

## BAGIAN II: STANDAR DESAIN & UI/UX MASTER (`index` SEBAGAI ACUAN)
7) **ACUAN TUNGGAL BERANDA (`index`):** Seluruh halaman (`/profil`, `topup.html`, cek pesanan, dll.) wajib meniru struktur visual, jarak (spacing), border-radius, dan font dari halaman Beranda (`index`).
8) **SATU WARNA UTAMA (`#2563EB`):** Hanya gunakan biru `#2563EB` untuk tombol aksi utama, tab aktif, link aktif footer, dan tombol floating Widget AI. Dilarang memakai warna gradasi aneh atau warna aksen lain di luar sistem.
9) **ATURAN BORDER AKTIF VS PASIF:** Elemen pasif wajib memakai border-slate-200 (`#E2E8F0`). Elemen aktif/terpilih wajib memakai border-blue-600 (`#2563EB`) dengan latar putih bersih (`#FFFFFF`).
10) **KONTRAS TEKS WAJIB JELAS:** Teks di atas hero banner gelap wajib putih murni (`#FFFFFF`). Teks isi, judul, jam operasional (`08.00–22.00 WIB`), dan copyright di Global Footer wajib hitam tegas (`#090D16`).
11) **GLOBAL FOOTER 3 BARIS 2 KOLOM:** Footer wajib mengikuti grid 2 kolom (3 baris) rata kiri penuh, semua link berwarna `#2563EB` permanen (termasuk link Google Maps `Lubuklinggau • Indonesia`), tanpa ikon panah berlebih, dan wajib diberi `padding-bottom` agar tidak tertutup Widget AI.
12) **TANPA TOMBOL KEMBALI MUBAZIR:** Dilarang memunculkan tombol atau teks "Kembali ke Beranda" / "Kembali ke Katalog" di dalam isi halaman karena navigasi sudah ditangani Logo Header dan Bottom Navbar.

## BAGIAN III: KEAMANAN FITUR & RESPONSIVITAS
13) **ANTI AUTO-ZOOM & ANTI OVERFLOW:** Semua halaman wajib memakai tag `<meta name="viewport">` yang identik dengan Beranda (standar anti-zoom input mobile dengan font input minimal `16px`), serta dilarang ada elemen yang melebar melebihi `100vw`.
14) **IDENTITAS, KEAMANAN & SINKRONISASI AI SKIEE:** Asisten chat wajib memakai identitas tunggal **AI SKIEE** dan hanya menampilkan badge mode **Fast Mode**, **Smart Mode**, atau **Lite Mode** tanpa membocorkan vendor/model/stack internal. Semua URL aman wajib dirender sebagai tautan aktif yang disanitasi (hanya HTTP/HTTPS). Ketiga mode wajib memakai satu `SYSTEM_PROMPT` dan `KNOWLEDGE_BASE` yang sama serta mengambil data publik website secara otomatis dan terkini melalui whitelist kolom; dilarang memasukkan HPP/modal, margin, ID internal, data transaksi/pribadi, API key, endpoint rahasia, atau kredensial ke konteks/response. Pertahankan API key, endpoint, riwayat chat, dan tombol floating AI SKIEE. Terapkan pagar privasi, anti-halusinasi harga/status/promo, anti-prompt-injection, dan eskalasi CS setelah dua kegagalan/kendala berturut-turut.
15) **JANGAN SENTUH BACKEND & TRANSAKSI:** Dilarang mengubah alur checkout, fetch katalog produk, validasi User ID, atau sistem cek invoice kecuali diminta secara spesifik.
16) **TIDAK ADA TEKS MENTAH BOCOR:** Pastikan tidak ada karakter literal `\n`, `undefined`, atau tag HTML mentah yang muncul ke layar pengguna.

## BAGIAN IV: DISIPLIN KERJA & LAPORAN DEVELOPER
17) **KERJAKAN HANYA YANG DIMINTA:** Fokus 100% pada target masalah yang diperintahkan. Jangan berinisiatif "merapikan" atau mengubah halaman lain yang tidak disebut dalam prompt.
18) **WAJIB BUKTI AUDIT SEBELUM EDIT:** Di awal jawaban sebelum perubahan kode, tuliskan bagian **"Hasil Audit"** yang menyebutkan: (a) File penyebab bentrok, (b) Baris kode lama yang akan dihapus.
19) **WAJIB BUKTI PENGHAPUSAN SETELAH EDIT:** Di akhir jawaban setelah perubahan kode, tuliskan bagian **"Laporan Perubahan"** yang merinci secara jujur: file apa saja yang diedit, kode lama apa yang sudah dihapus, dan pastikan tidak ada file baru yang dibuat.
20) **BACA ULANG SEBELUM EKSEKUSI:** Sebelum membalas perintah apa pun dalam sesi kerja, baca kembali Aturan 1 sampai 50 dan konfirmasi di baris pertama jawaban dengan kalimat: `[PATUH: 50 ATURAN MUTLAK SKIEESTORE]`.

## BAGIAN V: ETIKA EKSEKUSI & ANTI-HALUSINASI
21) **EKSEKUSI LANGSUNG, MINIM NARASI:** Dilarang memberikan penjelasan panjang lebar, basa-basi, atau berhenti di tengah jalan untuk bertanya hal-hal sepele yang bikin founder bingung. Selama instruksi tidak melanggar aturan utama, langsung eksekusi tuntas sampai selesai dalam satu alur kerja.
22) **BUKTI NYATA DI DOMAIN RESMI (HANYA `skieestore.biz.id`):** Komitmen wajib dibuktikan langsung pada tampilan live website resmi `skieestore.biz.id`, bukan janji palsu atau sekadar tulisan di chat. Dilarang keras menampilkan, mengarahkan, atau menyisipkan link domain lain di luar `skieestore.biz.id` (kecuali link resmi yang sudah diizinkan di Global Footer seperti WhatsApp CS & Google Maps Lubuklinggau).
23) **PRIORITAS BACA OTOMATIS DI ROOT REPOSITORY:** File `AGENTS.md` ini wajib berada di folder paling atas (`root main`) dan menjadi file pertama yang wajib di-load dan diparsing oleh sistem AI begitu terhubung ke repository `xpaybantuan-rgb/skieestore`, sebelum membaca file kode lainnya.
24) **UTAMAKAN AKURASI & HASIL NYATA:** Tidak ada batas waktu terburu-buru; luangkan proses analisis semaksimal mungkin demi hasil kode yang benar-benar bersih, teruji, dan bekerja nyata di produksi—dilarang keras mengarang hasil atau mengandalkan asumsi imajinatif.
25) **VERIFIKASI MANDIRI SEBELUM LAPOR SELESAI (ZERO-REGRESSION):** Sebelum menutup tugas dan melapor ke founder, AI wajib melakukan pengecekan ulang menyeluruh (syntax check, cek konsistensi warna `#2563EB`, cek viewport mobile, dan cek tidak ada elemen bentrok) guna memastikan tidak ada bug baru yang muncul akibat perbaikan ini.
26) **WAJIB KAWAL & VERIFIKASI DEPLOYMENT CLOUDFLARE PAGES OTOMATIS:** Jika AI memiliki akses integrasi/CLI/API Cloudflare, setelah commit masuk ke `main`, wajib tunggu dan verifikasi status build/deployment Cloudflare Pages hingga benar-benar `Success / Active` untuk domain `skieestore.biz.id` dan sertakan buktinya. Jika AI tidak memiliki akses API/CLI Cloudflare pada sesi tersebut, wajib nyatakan secara jujur dan minta founder memverifikasi build di dashboard Cloudflare (dilarang keras mengarang status deploy).

## BAGIAN VI: HUKUM REBUILD, KONSISTENSI KOMPONEN & SINGLE-PASS
27) **HUKUM BERSIH TOTAL (NUKE & REBUILD) JIKA TERJADI KEBUNTUAN:** Jika sebuah komponen masih bermasalah setelah 2 kali revisi, DILARANG memperbaiki atau menambal kode lama. Wajib menghapus total seluruh blok HTML, CSS, dan JS lama komponen tersebut, lalu membangun ulang dari nol dengan struktur yang bersih, ringkas, dan terisolasi.
28) **WAJIB INSPEKSI PARENT-CHILD SEBELUM MENULIS KODE:** Sebelum membuat atau mengubah komponen, wajib mengecek struktur pembungkus (`container`/`wrapper`) dan aturan global yang memengaruhinya agar ukuran lebar kiri-kanan otomatis sejajar dengan section di bawahnya tanpa kalkulasi `margin`/`width` paksa.
29) **ANTI WHITE-FLASH & TRANSISI 60FPS UNTUK CAROUSEL/BANNER:** Semua gambar slide wajib dimuat penuh (`eager` / `new Image()` preload sebelum slide berjalan) dan seluruh slide wajib dirender dalam satu track DOM (`display: flex` + `transform: translate3d(...)`) agar transisi geser mulus tanpa jeda layar putih.
30) **SINGLE SOURCE OF TRUTH UNTUK TIMER & STATE:** Timer auto-slide wajib memakai satu variabel konstanta tunggal dan wajib dibersihkan (`clearInterval`/`clearTimeout`) setiap kali interaksi manual terjadi agar tidak terjadi tabrakan interval ganda.
31) **BATAS MAKSIMAL 1X EKSEKUSI UTUH (SINGLE-PASS):** Dilarang mencicil perbaikan sebagian-sebagian. Setiap perintah wajib diselesaikan tuntas dalam satu kali commit mencakup struktur, gaya, responsivitas mobile-desktop, dan pembersihan kode mati.
32) **LAPORAN AUDIT WAJIB SEBELUM STATUS SELESAI:** Dilarang mengklaim selesai sebelum menyertakan bukti nyata: (a) daftar kode lama yang sudah dihapus bersih, (b) konfirmasi tidak ada CSS/JS bentrok tersisa, dan (c) status deploy Cloudflare Pages.
33) **WAJIB CACHE BUSTING (`?v=`) & STABILITAS RASIO MEDIA (ANTI-CLS):** Setiap kali memodifikasi file CSS atau JS (seperti `theme-clean.css`, `site-nav.js`, `global-footer.js`), wajib memperbarui parameter versi query (`?v=...`) pada tag `<link>` atau `<script>` di file HTML agar perubahan langsung tampil tanpa tertahan cache browser/Cloudflare. Selain itu, setiap elemen gambar/banner wajib memiliki dimensi/aspect-ratio eksplisit agar tampilan tidak melompat saat dimuat di koneksi lambat.

34. ISOLASI SCOPE CSS & ANTI EFEK SAMPING LINTAS HALAMAN: Saat memperbaiki komponen tertentu, dilarang mengubah aturan pada class global umum (.container, .card, button, body) yang dipakai bersama oleh halaman lain (topup.html, /profil, /cek-pesanan), kecuali secara eksplisit diperintahkan. Gunakan selector spesifik komponen target agar perbaikan tidak merusak halaman lain.
35. WAJIB SMOKE-TEST HALAMAN UTAMA SEBELUM DEPLOY SELESAI: Sebelum melaporkan selesai, wajib verifikasi bahwa 4 jalur utama (Beranda, Top Up, Cek Pesanan, Profil) tetap utuh, Header & Global Footer terender sempurna, dan tidak ada layout bergeser/pecah akibat perubahan terbaru.

BAGIAN VII: KONTEKS TEKNIS & PANDUAN CARA PAKAI

36. ARSITEKTUR & STACK RESMI: Website menggunakan Vanilla HTML, CSS, dan JavaScript statis yang di-host di Cloudflare Pages dengan integrasi database/storage Supabase. Dilarang menambahkan framework berat (React, Vue, Tailwind CLI) tanpa izin tertulis founder.
37. STANDAR COMMIT MESSAGE: Setiap commit wajib memakai format deskriptif dan terukur (contoh: fix(ui): rapikan padding global footer atau docs(rules): tambah bagian VIII ekosistem 46-50 di AGENTS.md).
38. PANDUAN PEMANGGILAN & EKSEKUSI SESI:
	• Cara Memulai Tugas: Founder cukup menyebut target spesifik (1 komponen/halaman per sesi) agar Single-Pass Execution berjalan tanpa efek samping.
	• Urutan Kerja AI: (1) Baca AGENTS.md -> (2) Konfirmasi [PATUH: 50 ATURAN MUTLAK SKIEESTORE] -> (3) Tulis Hasil Audit -> (4) Edit & hapus kode lama + naikkan versi ?v= -> (5) Commit ke main & verifikasi deploy Cloudflare -> (6) Tulis Laporan Perubahan.
39. STANDAR TIPOGRAFI 2 FONT (Plus Jakarta Sans & Inter): Seluruh halaman website wajib menggunakan kombinasi 2 font resmi: Plus Jakarta Sans (weight 600, 700, 800) untuk judul/heading (h1, h2, h3, .section-title) dan Inter (weight 400, 500, 600) untuk teks isi, tombol, label, form input, serta nominal harga dengan font-variant-numeric: tabular-nums. Dilarang memakai font lain di luar sistem ini.
40. OPTIMASI MUAT FONT (ANTI-FOIT & SINGLE IMPORT): Pemanggilan Google Fonts wajib digabung dalam satu tag <link> dengan parameter display=swap di <head> setiap halaman HTML. Dilarang menumpuk @import font ganda di dalam file CSS.


## BAGIAN VIII: EKOSISTEM AUTOPILOT 5 INTEGRASI GITHUB (ZERO-MANUAL FOUNDER)
41) **MODE AUTOPILOT DIRECT-TO-MAIN (TANPA MANUAL FOUNDER):** Karena founder menghendaki alur kerja tanpa langkah manual pengecekan atau klik Merge PR berulang, AI wajib bekerja secara mandiri dan langsung mengeksekusi perubahan tuntas hingga ter-commit/ter-merge ke branch `main` agar Cloudflare Workers and Pages otomatis men-deploy ke `skieestore.biz.id`.
42) **SIMULASI SELF-REVIEW CODERABBIT SEBELUM PUSH:** Sebelum melakukan push ke `main`, AI wajib menjalankan pemeriksaan mandiri layaknya audit CodeRabbit (`coderabbitai`): memastikan nol syntax error, nol konflik CSS/JS, kepatuhan penuh pada Aturan 1–50, serta merespons dan memperbaiki otomatis jika ada catatan review dari CodeRabbit di GitHub.
43) **PENJAGAAN INTEGRASI SUPABASE (ZERO-BREAKAGE):** Dilarang keras mengubah, menghapus, atau memodifikasi konfigurasi klien, URL endpoint, anon key, struktur tabel, maupun bucket storage Supabase (seperti `skieestore-banners` dan katalog produk) tanpa perintah eksplisit dari founder.
44) **KESADARAN MONITORING SENTRY (ZERO CONSOLE ERROR):** Setiap perubahan JavaScript wajib bebas dari uncaught exception, variabel `undefined`, atau null reference agar tidak memicu laporan error baru di dashboard Sentry saat pengunjung mengakses `skieestore.biz.id`.
45) **OUTPUT SKRIP SELF-CHECK RINGKAS (HEMAT KUOTA VISUAL):** Di akhir Laporan Perubahan, AI wajib menyertakan 1 blok singkat perintah JavaScript Console (maksimal 8 baris) yang dapat dijalankan founder untuk memverifikasi layout/warna/viewport secara instan tanpa harus mengunggah tangkapan layar.

## BAGIAN IX: EKOSISTEM KEAMANAN & VERIFIKASI PRODUKSI (ATURAN 46–50)

46) **SUPABASE — AUDIT KEAMANAN SEBELUM QUERY:** Sebelum mengubah query atau akses data, verifikasi skema tabel, kebijakan RLS, dan konfigurasi public storage yang benar-benar terkait. Dilarang mengubah struktur tabel produksi atau mengekspos service_role key. Jika tugas hanya mengubah UI/CSS, jangan menyentuh query, skema, RLS, bucket, atau kredensial.

47) **FIRECRAWL — VERIFIKASI LIVE SETELAH DEPLOY:** Setelah setiap rilis, wajib fetch live URL produksi `/`, `/topup`, `/cek-pesanan`, dan `/profil`. Pastikan seluruhnya HTTP 200 serta tidak ada sisa elemen/markup lama yang seharusnya sudah dihapus. Catat hasil per URL; jangan menyamakan HTTP 200 dengan bukti interaksi berfungsi.

48) **SNAPRENDER — SNAPSHOT VISUAL RESPONSIF:** Setelah deploy, wajib ambil snapshot visual Beranda pada viewport mobile 390px dan desktop 1280px. Audit hasil gambar untuk keterbacaan, konsistensi Light Minimalism, pemotongan konten, dan horizontal overflow. Jangan menyatakan lolos visual jika screenshot gagal diambil atau belum diperiksa.

49) **PRODUCT DESIGN — STANDAR ANTARMUKA:** Terapkan Light Minimalism, tap target interaktif minimum 44×44px, kontras yang memadai, serta hierarki visual dan tipografi yang konsisten dengan `index.html`. Jangan membuat sistem desain baru yang menyimpang dari acuan Beranda tanpa izin founder.

50) **SENTRY & CODERABBIT — PEMANTAUAN PASCA-RILIS:** Setelah rilis, periksa error runtime baru pada Sentry bila akses integrasi tersedia; bedakan error baru akibat perubahan dari error historis. Patuhi review kualitas CodeRabbit dan selesaikan temuan relevan sebelum menyatakan tugas selesai. Jika akses dashboard/integrasi tidak tersedia, nyatakan batas verifikasi dengan jujur dan jangan mengklaim monitoring/review telah dilakukan.

**BATAS PIPELINE:** Untuk pengerjaan repository ini, gunakan GitHub, Cloudflare, Firecrawl, SnapRender, Supabase (hanya bila relevan), Product Design, Sentry, dan CodeRabbit sesuai kebutuhan. Abaikan/nonaktifkan dari alur kerja repository plugin TinyFish dan Dropbox; jangan memanggil keduanya untuk audit, perubahan, atau verifikasi.
