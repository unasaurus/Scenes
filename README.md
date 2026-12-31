# Lensa Amatir

Foto dari lapangan dan perjalanan, oleh Unas Aleansa. Situs kecil
terpisah dari [unasaleansa.com](https://unasaleansa.com), live di
GitHub Pages: `https://unasaurus.github.io/lensa-amatir/`.

Empat album yang tampil sekarang masih uji coba: fotonya sementara
dimuat dari unasaleansa.com karena file aslinya belum ada di repo ini.
Nanti diganti file asli di `photos/<slug-album>/`; foto uji coba bisa
pecah bila situs utama mengganti nama gambar terprosesnya.

## Bentuknya

- Satu halaman: header bersih "Lensa Amatir", mosaik foto rasio asli
  (landscape lebar, potret sempit, persegi di antaranya), footer
  sederhana. Tanpa tanggal, tanpa filter, tanpa halaman album.
- Hover album: album lain meredup ringan, chip nama album muncul
  kiri bawah.
- Klik foto: lightbox foto besar di tengah, cukup nama tempat di
  bawahnya. Panah, keyboard, dan geser sentuh untuk pindah foto.

## Struktur

- `index.html` — header, mosaik, lightbox, footer.
- `assets/css/style.css` — semua gaya.
- `assets/js/main.js` — hover album dan lightbox.
- `data/albums.json` — daftar album dan foto, dijaga sama dengan
  yang tampil.
- `photos/` — file foto, satu folder per album (dibuat bila perlu).

## Menambah album

1. Taruh foto di `photos/<slug-album>/`, mis. `photos/lapangan/01.jpg`.
   Simpan aslinya; itu buktinya.
2. Di `index.html`, salin satu `<div class="album-block">` di dalam
   `<div class="band">` (dua album per band, dua baris dua foto per
   album). Ubin mengikuti orientasi foto: landscape
   `class="tile is-landscape"` dengan `style="--ar: 1.5"`, potret
   `is-portrait` dengan `--ar: 0.6667`, persegi `is-square` dengan
   `--ar: 1`. Isi `data-album`, `data-name`, `data-place` (nama
   tempat; bila tidak tahu persis, pakai nama album, jangan karang
   lokasi), arahkan `<img>` ke fotonya, tulis `alt` singkat. Bila
   satu album berakhir jauh lebih tinggi dari tetangganya, lebarkan
   sedikit dengan `style="--album-flex: 1.08"`. Perbarui baris album
   dan hitungan foto di footer.
3. Tambahkan album ke `data/albums.json`:

   ```json
   {
     "albums": [
       {
         "slug": "lapangan",
         "name": "Lapangan",
         "photos": [
           { "src": "photos/lapangan/01.jpg",
             "orientation": "landscape", "aspect": "3/2",
             "place": "Lapangan" }
         ]
       }
     ]
   }
   ```

4. Jaga urutan album di `index.html` dan `data/albums.json` sama.
5. Bila bentuk `assets/css/style.css` atau `assets/js/main.js`
   berubah, naikkan versi `?v=` di link-nya di `index.html`.
   GitHub Pages menyimpan cache; HTML baru dengan CSS lama dari
   cache bisa membuat mosaik kolaps jadi kosong.
