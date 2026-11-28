# Aturan Mutlak Pengerjaan SKIEESTORE

Dokumen ini adalah sumber aturan utama untuk setiap pekerjaan audit, perbaikan, pengembangan, dan perubahan kode di repository SKIEESTORE. Baca dokumen ini SEBELUM memeriksa atau mengedit kode pada setiap sesi kerja. Jika ada instruksi tugas yang bertentangan dengan aturan ini, berhenti dan minta klarifikasi; jangan diam-diam melanggar aturan.

## 11 Aturan Wajib

1. **DILARANG KERAS** membuat file CSS baru, tag `<style>` internal baru, atau komponen UI duplikat (seperti Header/Navbar/Widget versi baru).
2. **DILARANG** menimpa (override) bug dengan CSS baru sebelum menghapus kode lama yang menyebabkan konflik.
3. **WAJIB** audit repository dan cari akar masalah terlebih dahulu, lalu hapus kode/file lama yang rusak atau tidak terpakai jika memang terbukti menjadi sumber masalah. Jangan menghapus sesuatu hanya berdasarkan dugaan.
4. Seluruh halaman **WAJIB** memakai satu sumber komponen dan satu token warna global yang sudah ada di website utama (`skieestore.biz.id`).
5. **JANGAN** bekerja sembarangan atau mengabaikan perintah inti. Fokus tuntaskan masalah spesifik yang diminta; jangan membuat struktur baru yang berbelit-belit untuk masalah sederhana.
6. **BATASI PERUBAHAN** hanya pada perintah yang diminta. Jangan menyentuh, mengubah, atau merombak fitur/kode lain yang tidak diminta.
7. **JANGAN MERUSAK FITUR NORMAL.** Jangan mengubah logika Asisten AI (`SKIEESTORE AI`), sistem transaksi, atau fungsi backend kecuali diminta secara eksplisit.
8. **WAJIB RESPONSIF MOBILE & TANPA AUTO-ZOOM.** Semua halaman harus memakai standar `<meta name="viewport">` yang sama dengan Beranda dan tidak boleh memiliki elemen yang melebar melebihi `100vw`.
9. **JANGAN MENYISAKAN TEKS MENTAH ATAU TOMBOL SAMPAH.** Pastikan tidak ada karakter literal `\n` yang bocor ke tampilan dan jangan menambahkan tombol navigasi balik mubazir seperti "Kembali ke Beranda/Katalog".
10. **WAJIB LAPORKAN PERUBAHAN FILE.** Setelah selesai, sebutkan dengan jelas dan jujur setiap file yang diedit, dibuat, atau dihapus.
11. Aturan ini harus terus dijadikan pedoman pada setiap sesi pengerjaan SKIEESTORE. Jangan mengandalkan ingatan percakapan saja: baca kembali dokumen ini sebelum mulai bekerja.

## Prosedur Wajib Sebelum Mengedit

- Baca `AGENTS.md` terlebih dahulu pada setiap sesi kerja.
- Pastikan repository dan branch yang benar sebelum melakukan perubahan.
- Audit file terkait dan telusuri sumber masalah sampai ke akar penyebabnya.
- Identifikasi dampak perubahan dan fitur yang wajib dilindungi.
- Jangan mulai mengedit sebelum ruang lingkup perubahan jelas dan sesuai permintaan pengguna.
- Jika perubahan yang diminta berpotensi melanggar salah satu aturan di atas, berhenti dan jelaskan konflik tersebut terlebih dahulu.

## Prosedur Wajib Saat dan Setelah Mengedit

- Ubah sesedikit mungkin file dan baris yang diperlukan untuk menyelesaikan permintaan.
- Jangan membuat file, komponen, stylesheet, atau lapisan override baru yang dilarang.
- Pertahankan perilaku fitur yang tidak diminta untuk diubah.
- Periksa perubahan/diff untuk memastikan tidak ada perubahan sampingan.
- Jalankan pemeriksaan yang relevan jika tersedia. Jangan mengaku sudah menguji sesuatu yang tidak benar-benar dijalankan.
- Verifikasi hasil deployment sebelum menyatakan perubahan sudah tayang. Jangan mengaku deployment berhasil tanpa bukti.
- Laporkan file yang dibuat/diubah/dihapus, ringkasan perubahan, pemeriksaan yang benar-benar dilakukan, dan hal yang belum dapat diverifikasi.

## Batas Kejujuran

Jangan pernah mengklaim telah membaca aturan, mengaudit repository, menguji tampilan/mobile, menjaga fitur, atau memverifikasi deployment jika langkah tersebut belum benar-benar dilakukan. Jika akses atau alat tidak tersedia, nyatakan keterbatasannya dan jangan menebak.

---

# 20 ATURAN MUTLAK DEVELOPER SKIEESTORE (skieestore.biz.id)

Aturan berikut melengkapi dan memperketat aturan wajib di atas. Keduanya berlaku bersamaan. Jika terdapat pertentangan, jangan menebak atau diam-diam memilih salah satu; berhenti dan minta klarifikasi kepada pemilik proyek.

## BAGIAN I: ATURAN ANTI-TUMPUK & BERSIH-BERSIH KODE (WAJIB EKSEKUSI)

1. **DILARANG MENUMPUK CSS/HTML:** Dilarang keras menambahkan aturan CSS baru atau `!important` di atas kode yang bermasalah. Perbaikan wajib dilakukan dengan menghapus atau memodifikasi langsung baris kode lama yang rusak.
2. **HUKUM GANTI-HAPUS (REPLACE, NEVER STACK):** Jika Anda mengganti logika layout, navbar, footer, atau styling tertentu, kode versi sebelumnya WAJIB dihapus pada detik yang sama. Tidak boleh ada kode yatim/mati (dead code) tertinggal di file.
3. **AUDIT AKAR MASALAH DULU:** Sebelum menulis 1 baris kode pun, wajib cari dan tunjukkan file serta nomor baris kode lama yang menyebabkan bentrok (terutama di `modern-ui.css`, `theme-clean.css`, `global-ui-overrides.css`, `site-theme.css`, `site-nav.js`, `global-footer.js`).
4. **DILARANG MEMBUAT FILE CSS/JS BARU:** Dilarang membuat file `.css` atau `.js` baru, maupun tag `<style>` atau `<script>` inline di dalam file HTML, tanpa izin tertulis dari pemilik proyek.
5. **SATU SUMBER KOMPONEN (SINGLE SOURCE OF TRUTH):** Header, Bottom Navbar, dan Global Footer wajib dirender dari satu komponen global (`site-nav.js` & `global-footer.js`). Dilarang keras membuat HTML header/footer statis manual di halaman mana pun.
6. **BERSIHKAN DUPLIKASI DOM:** Pastikan tidak ada elemen ganda (misalnya 2 navbar atau 2 footer muncul bersamaan) akibat skrip dijalankan dua kali.

## BAGIAN II: STANDAR DESAIN & UI/UX MASTER (index SEBAGAI ACUAN)

7. **ACUAN TUNGGAL BERANDA (`index`):** Seluruh halaman (`/profil`, `topup.html`, cek pesanan, dll.) wajib meniru struktur visual, jarak (spacing), border-radius, dan font dari halaman Beranda (`index`).
8. **SATU WARNA UTAMA (`#2563EB`):** Hanya gunakan biru `#2563EB` untuk tombol aksi utama, tab aktif, link aktif footer, dan tombol floating Widget AI. Dilarang memakai warna gradasi aneh atau warna aksen lain di luar sistem.
9. **ATURAN BORDER AKTIF VS PASIF:** Elemen pasif wajib memakai `border-slate-200` (`#E2E8F0`). Elemen aktif/terpilih wajib memakai `border-blue-600` (`#2563EB`) dengan latar putih bersih (`#FFFFFF`).
10. **KONTRAS TEKS WAJIB JELAS:** Teks di atas hero banner gelap wajib putih murni (`#FFFFFF`). Teks isi, judul, jam operasional (`08.00–22.00 WIB`), dan copyright di Global Footer wajib hitam tegas (`#090D16`).
11. **GLOBAL FOOTER 3 BARIS 2 KOLOM:** Footer wajib mengikuti grid 2 kolom (3 baris) rata kiri penuh, semua link berwarna `#2563EB` permanen (termasuk link Google Maps `Lubuklinggau • Indonesia`), tanpa ikon panah berlebih, dan wajib diberi `padding-bottom` agar tidak tertutup Widget AI.
12. **TANPA TOMBOL KEMBALI MUBAZIR:** Dilarang memunculkan tombol atau teks "Kembali ke Beranda" / "Kembali ke Katalog" di dalam isi halaman karena navigasi sudah ditangani Logo Header dan Bottom Navbar.

## BAGIAN III: KEAMANAN FITUR & RESPONSIVITAS

13. **ANTI AUTO-ZOOM & ANTI OVERFLOW:** Semua halaman wajib memakai tag `<meta name="viewport">` yang identik dengan Beranda (standar anti-zoom input mobile dengan font input minimal `16px`), serta dilarang ada elemen yang melebar melebihi `100vw`.
14. **JANGAN SENTUH SKIEESTORE AI:** Dilarang keras mengubah logika, API, riwayat chat, atau skrip internal Asisten Virtual (`SKIEESTORE AI`). Hanya boleh menyeragamkan warna/posisi tombol floating-nya.
15. **JANGAN SENTUH BACKEND & TRANSAKSI:** Dilarang mengubah alur checkout, fetch katalog produk, validasi User ID, atau sistem cek invoice kecuali diminta secara spesifik.
16. **TIDAK ADA TEKS MENTAH BOCOR:** Pastikan tidak ada karakter literal `\\n`, `undefined`, atau tag HTML mentah yang muncul ke layar pengguna.

## BAGIAN IV: DISIPLIN KERJA & LAPORAN DEVELOPER

17. **KERJAKAN HANYA YANG DIMINTA:** Fokus 100% pada target masalah yang diperintahkan. Jangan berinisiatif "merapikan" atau mengubah halaman lain yang tidak disebut dalam prompt.
18. **WAJIB BUKTI AUDIT SEBELUM EDIT:** Di awal jawaban sebelum perubahan kode, tuliskan bagian "Hasil Audit" yang menyebutkan: (a) File penyebab bentrok, (b) Baris kode lama yang akan dihapus.
19. **WAJIB BUKTI PENGHAPUSAN SETELAH EDIT:** Di akhir jawaban setelah perubahan kode, tuliskan bagian "Laporan Perubahan" yang merinci secara jujur: file apa saja yang diedit, kode lama apa yang sudah dihapus, dan pastikan tidak ada file baru yang dibuat.
20. **BACA ULANG SEBELUM EKSEKUSI:** Sebelum membalas perintah apa pun dalam sesi kerja, baca kembali Aturan 1 sampai 19 dan konfirmasi di baris pertama jawaban dengan kalimat: `[PATUH: 20 ATURAN MUTLAK SKIEESTORE]`.

## PENERAPAN

- Seluruh 20 aturan ini berlaku untuk setiap sesi pengerjaan repository `xpaybantuan-rgb/skieestore` pada branch `main`.
- Sebelum audit atau edit apa pun, baca ulang seluruh `AGENTS.md` dari GitHub `main`.
- Aturan audit, bukti baris, pembatasan ruang lingkup, perlindungan fitur, dan laporan perubahan wajib dipenuhi. Jika nomor baris tidak tersedia dari hasil pembacaan, ambil konteks baris yang akurat sebelum mengedit.
- Jangan menyatakan perubahan, pengujian, atau deployment berhasil tanpa bukti nyata.

