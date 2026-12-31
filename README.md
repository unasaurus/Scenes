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
- Mosaik band tanpa album/kelompok. Tanpa tanggal, tanpa
  filter, tanpa halaman album. Foto bertanda `"feature": true`
  di `data/photos.json` boleh di posisi mana pun, tidak harus
  urutan tertentu: band dimulai dari foto itu, 6 foto
  sesudahnya jadi ubin kecil 2:3, feature-nya besar 2x2 di
  desktop bergantian kiri/kanan per band. Foto sebelum feature
  pertama tampil baris biasa; dua feature berdekatan berbagi
  satu band. Ubin 2:3: foto persegi/landscape dicrop di ubin
  saja, lightbox tetap utuh rasio asli.
- Hover satu foto (desktop): foto lain meredup ringan tanpa
  frame, `place`-nya tampil di tengah navbar.
- Di HP foto feature selebar penuh, foto kecil berpasangan,
  tanpa hover-redup; label `place` di tengah navbar mengikuti
  foto di tengah layar saat scroll.
- Klik foto: lightbox foto besar di tengah, jumlah foto tepat di
  atas foto, deskripsi singkat di bawah kiri, "@unasalee" samar
  seukuran deskripsi dan segaris hurufnya di bawah kanan yang
  membuka Instagram
  [@unasalee](https://www.instagram.com/unasalee/). Panah,
  keyboard, dan geser sentuh untuk pindah
  foto; klik dua kali, cubit, atau roda mouse untuk zoom.
- Favicon sama dengan situs utama unasaleansa.com: bentuk gelap
  `#232a30` transparan di tab terang (`favicon.svg`), bentuk
  putih transparan di tab gelap (`favicon-white.svg`), dan
  `apple-touch-icon.svg` putih di atas latar `#232a30`. Kartu
  bagikan (Open Graph / Twitter); gambar bagikannya sementara
  foto uji coba dari
  unasaleansa.com, nanti diganti file sendiri di repo ini.
- Gelap tampilan utama (latar hitam, teks putih); sistem terang
  mendapat versi terang. Mengikuti pengaturan sistem, tanpa
  tombol ganti tema.

## Struktur

- `data/photos.json` — satu-satunya daftar foto. Urutan daftar =
  urutan mosaik.
- `photos/` — file foto asli (dibuat bila perlu).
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

   Mau foto itu tampil besar? Tambahkan baris `"feature": true`
   (jangan lupa koma sesudah baris `description`):

   ```json
   {
     "src": "photos/kali-kebo.jpg", "place": "Kali Kebo",
     "description": "Camping at Kali Kebo.",
     "feature": true
   },
   ```

   Tandanya boleh di foto mana saja, acak. Sesudah satu feature,
   6 foto berikutnya jadi kecil; feature berikutnya memulai
   band baru. Hapus barisnya (dan koma di `description`) untuk
   mengecilkan lagi.

Hapus foto: hapus 4 barisnya dari `data/photos.json` dan file
fotonya. Edit: ubah `place`/`description`, atau timpa file foto
dengan nama yang sama.

Bila bentuk `assets/css/style.css` atau `assets/js/main.js`
berubah, naikkan versi `?v=` di link-nya di `index.html`.
GitHub Pages menyimpan cache; HTML baru dengan CSS lama dari
cache bisa membuat mosaik kolaps jadi kosong.
