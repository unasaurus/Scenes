# scenes

Foto dari lapangan dan perjalanan, oleh Unas Aleansa. Situs kecil
terpisah dari [unasaleansa.com](https://unasaleansa.com), live di
GitHub Pages: `https://scenes.unasaleansa.com/` (file `CNAME`
mengarahkannya; DNS `scenes` CNAME ke `unasaurus.github.io`).

Foto asli ada di `photos/`; foto profil sementara masih dimuat
dari unasaleansa.com.

## Bentuknya

- Satu halaman: header tipis "Unas Aleansa" (tautan ke situs utama)
  di kiri, `place` foto aktif di tengah navbar. Halaman utama
  bersih tanpa judul di foto; deskripsi cukup tampil di lightbox
  saat foto diklik.
- Mosaik satu grid rapat tanpa album/kelompok. Tanpa
  tanggal, tanpa filter, tanpa halaman
  album. Desktop grid 6 kolom, motif 3 baris (12 foto)
  berulang: foto besar 2x2 kiri mulai baris pertama motif,
  foto besar 2x2 kanan mulai baris kedua, tumpang tindih
  tanpa baris pemisah. Nomor foto besar ke-1, ke-8, ke-13,
  ke-20, ke-25, dst di `data/photos.json`, otomatis tanpa
  tanda di json. Semua ubin potret 2:3; ubin ekor motif
  terakhir yang belum lengkap tetap ukuran normal, ruang
  sisa di kanan/bawahnya kosong menunggu foto berikutnya.
  Lightbox tetap utuh rasio asli.
- Hover satu foto (desktop): foto lain meredup ringan tanpa
  frame, `place`-nya tampil di tengah navbar.
- Di HP foto feature selebar penuh, foto kecil berpasangan
  potret; sisa ekor tak berpasangan tetap ukuran normal,
  tidak dilebarkan selebar penuh. Tanpa hover-redup dan
  tanpa label `place` di HP; label `place` tengah desktop.
- Klik foto: lightbox foto besar di tengah, jumlah foto rapat
  di atas foto, deskripsi singkat di bawah kiri, "@unasalee"
  di dalam foto bawah tengah yang membuka Instagram
  [@unasalee](https://www.instagram.com/unasalee/). Desktop:
  tombol layar penuh, jumlah, dan tutup sebaris di luar atas
  foto, panah di luar dekat tepi foto. HP: tutup dan panah
  di dalam foto, layar penuh ketuk dua kali foto. Panah,
  keyboard, dan geser sentuh
  untuk pindah foto. Tanpa zoom.
- Favicon sama dengan situs utama unasaleansa.com: bentuk gelap
  `#232a30` transparan di tab terang (`favicon.svg`), bentuk
  putih transparan di tab gelap (`favicon-white.svg`), dan
  `apple-touch-icon.png` 180x180 putih di atas latar `#232a30`. Kartu
  bagikan (Open Graph / Twitter) memakai file logo tersendiri:
  `thumbs/og-preview.jpg`, logo putih di atas latar hitam,
  1099x1099. Sumbernya tersimpan terenkode teks di
  `.github/scripts/og-preview.jpg.b64`; workflow menulisnya
  kembali sebagai JPG apa adanya lewat
  `.github/scripts/make_thumbs.py`.
- Tombol lingkaran separuh 15px di navbar kanan desktop
  dan HP. Mosaik jadi hitam-putih, lightbox tetap warna.
- Gelap tampilan utama (latar hitam, teks putih); sistem terang
  mendapat versi terang. Mengikuti pengaturan sistem, tanpa
  tombol ganti tema.

## Struktur

- `data/photos.json` — satu-satunya daftar foto. Urutan daftar =
  urutan mosaik.
- `photos/` — file foto asli (dibuat bila perlu).
- `thumbs/` — varian WebP dibuat otomatis GitHub Actions
  (`.github/workflows/thumbs.yml`) tiap `photos/` berubah;
  jangan edit manual. Thumbnail lebar maks 480px
  (`nama-480.webp`) untuk ubin kecil mosaik, 800px
  (`nama.webp`) untuk ubin besar, varian tampil lebar maks
  1600px (`nama-1600.webp`) untuk lightbox agar cepat
  tanpa mengunduh foto asli yang besar. Lightbox menampilkan
  thumbnail yang sudah termuat dulu, lalu menggantinya dengan
  varian 1600px begitu selesai, dan memuat foto tetangganya
  di latar. Bila varian belum jadi, mosaik/lightbox memakai
  foto asli dulu.
- Font Plus Jakarta Sans dimuat dari Google Fonts.
- `index.html` — header, wadah mosaik, lightbox, footer.
- `assets/css/style.css` — semua gaya.
- `assets/js/main.js` — membaca daftar foto, menyusun mosaik,
  hover, dan lightbox. Jumlah foto di footer dan lightbox
  dihitung otomatis.

## Menambah foto

1. Taruh foto di `photos/`, mis. `photos/kali-kebo.jpg`.
2. Tambahkan 4 baris ke `data/photos.json`:

   ```json
   {
     "src": "photos/kali-kebo.jpg", "place": "Kali Kebo",
     "description": "Camping at Kali Kebo."
   },
   ```

   Jangan lupa koma di akhir entri sebelumnya. Entri terakhir
   tanpa koma sesudah `}`.

   Foto besar otomatis: urutan ke-1, ke-8, ke-13, ke-20,
   ke-25, dst tampil besar bergantian kiri-kanan, tanpa tanda
   apa pun di json. Mau foto tertentu yang besar, pindahkan
   urutannya ke posisi itu.

Hapus foto: hapus 4 barisnya dari `data/photos.json` dan file
fotonya. Edit: ubah `place`/`description`, atau timpa file foto
dengan nama yang sama.

Bila bentuk `assets/css/style.css` atau `assets/js/main.js`
berubah, naikkan versi `?v=` di link-nya di `index.html`.
GitHub Pages menyimpan cache; HTML baru dengan CSS lama dari
cache bisa membuat mosaik kolaps jadi kosong.
