# Lensa Amatir

Foto dari lapangan dan perjalanan, oleh Unas Aleansa. Situs kecil
terpisah dari [unasaleansa.com](https://unasaleansa.com), live di
GitHub Pages: `https://unasaurus.github.io/lensa-amatir/`.

Foto yang tampil sekarang masih uji coba: sementara dimuat dari
unasaleansa.com karena file aslinya belum ada di repo ini. Nanti
diganti file asli di `photos/`; foto uji coba bisa pecah bila situs
utama mengganti nama gambar terprosesnya.

## Bentuknya

- Satu halaman: header tipis "Unas Aleansa" (tautan ke situs utama)
  di kiri, label tempat di tengah.
- Mosaik foto campur rasio asli, tiap foto berdiri sendiri tanpa
  album/kelompok. Tanpa tanggal, tanpa filter, tanpa halaman album.
- Hover satu foto: foto lain meredup ringan tanpa frame, label
  tempatnya muncul di atas tengah.
- Klik foto: lightbox foto besar di tengah, jumlah foto tepat di
  atas foto, deskripsi singkat di bawah kiri, info kamera kecil
  samar di bawah kanan bila EXIF aslinya ada; tanpa EXIF tampil
  "@unasalee". Panah,
  keyboard, dan geser sentuh untuk pindah foto; klik dua kali,
  cubit, atau roda mouse untuk zoom, geser saat zoom.
- Favicon gelap `favicon.svg` dan kartu bagikan (Open Graph /
  Twitter); gambar bagikannya sementara foto uji coba dari
  unasaleansa.com, nanti diganti file sendiri di repo ini.
- Gelap tampilan utama (latar hitam, teks putih); sistem terang
  mendapat versi terang. Mengikuti pengaturan sistem, tanpa
  tombol ganti tema.

## Struktur

- `index.html` — header, mosaik, lightbox, footer.
- `assets/css/style.css` — semua gaya.
- `assets/js/main.js` — hover foto dan lightbox.
- `data/albums.json` — daftar foto berdiri sendiri (`place` dan
  `description` per foto), dijaga sama dengan yang tampil.
- `photos/` — file foto asli (dibuat bila perlu).

## Menambah foto

1. Taruh foto di `photos/`, mis. `photos/01.jpg`. Simpan aslinya;
   itu buktinya.
2. Di `index.html`, tambahkan satu ubin ke baris `.tile-row` yang
   seimbang. Ubin mengikuti orientasi foto: landscape
   `class="tile is-landscape"` dengan `style="--ar: 1.5"`, potret
   `is-portrait` dengan `--ar: 0.6667`, persegi `is-square` dengan
   `--ar: 1`. Isi `data-place` (nama tempat) dan
   `data-description` (deskripsi singkat satu kalimat; jangan
   karang lokasi/detail), arahkan `<img>` ke fotonya, tulis `alt`
   singkat. Bila EXIF file aslinya ada, isi `data-camera` dari
   EXIF itu (mis. "24 mm · f/8 · 1/250 · ISO 100") dan field
   `camera` yang sama di `data/albums.json`; bila tidak ada,
   kosongkan, jangan karang — lightbox menampilkan "@unasalee".
   Perbarui hitungan foto di footer.
3. Tambahkan foto ke `data/albums.json` dengan urutan yang sama:

   ```json
   {
     "photos": [
       { "src": "photos/01.jpg", "orientation": "landscape",
         "aspect": "3/2", "place": "Jember",
         "description": "Deskripsi singkat satu kalimat." }
     ]
   }
   ```

4. Bila bentuk `assets/css/style.css` atau `assets/js/main.js`
   berubah, naikkan versi `?v=` di link-nya di `index.html`.
   GitHub Pages menyimpan cache; HTML baru dengan CSS lama dari
   cache bisa membuat mosaik kolaps jadi kosong.
