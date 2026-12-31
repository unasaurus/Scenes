# scenes

Foto dari lapangan dan perjalanan, oleh Unas Aleansa. Situs kecil
terpisah dari [unasaleansa.com](https://unasaleansa.com), live di
GitHub Pages: `https://scenes.unasaleansa.com/` (file `CNAME`
mengarahkannya; DNS `scenes` CNAME ke `unasaurus.github.io`).

Foto yang tampil sekarang masih uji coba: sementara dimuat dari
unasaleansa.com karena file aslinya belum ada di repo ini. Nanti
diganti file asli di `photos/`; foto uji coba bisa pecah bila situs
utama mengganti nama gambar terprosesnya.

## Bentuknya

- Satu halaman: header tipis "Unas Aleansa" (tautan ke situs utama)
  di kiri. Halaman utama bersih tanpa judul di foto; judul dan
  deskripsi cukup tampil di lightbox saat foto diklik.
- Mosaik foto campur rasio asli, tiap foto berdiri sendiri tanpa
  album/kelompok. Tanpa tanggal, tanpa filter, tanpa halaman album.
- Hover satu foto (desktop): foto lain meredup ringan tanpa
  frame dan tanpa label.
- Di HP mosaiknya foto besar pola 1-2 (landscape sendiri selebar
  penuh, potret/persegi berpasangan), tanpa hover dan tanpa
  judul di foto. Desktop mosaik campur seperti biasa.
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

Hapus foto: hapus 4 barisnya dari `data/photos.json` dan file
fotonya. Edit: ubah `place`/`description`, atau timpa file foto
dengan nama yang sama.

Bila bentuk `assets/css/style.css` atau `assets/js/main.js`
berubah, naikkan versi `?v=` di link-nya di `index.html`.
GitHub Pages menyimpan cache; HTML baru dengan CSS lama dari
cache bisa membuat mosaik kolaps jadi kosong.
