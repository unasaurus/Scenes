# Photography

Photographs by Unas Aleansa, grouped by album. A small standalone site,
separate from [unasaleansa.com](https://unasaleansa.com).

Status: **public, live on GitHub Pages** at
`https://unasaurus.github.io/lensa-amatir/`.

The four albums shown now are a trial: their thumbnails temporarily load
from [unasaleansa.com](https://unasaleansa.com) because the original
photo files are not in this repository yet. Replace them with originals
under `photos/<album-slug>/` when the real selection is ready; the trial
thumbnails will break if the main site renames its processed images.

## Structure

- `index.html` — header, photograph mosaic, series index footer.
- `<series-slug>/index.html` — one page per series: sidebar with the
  series number, title, counter, photograph index and Overview contact
  sheet; photographs in one column.
- `assets/css/style.css` — all styling.
- `assets/js/main.js` — home hover labels; album counter, hash,
  number grid and Overview behaviour.
- `data/albums.json` — series list, kept in sync with the pages.
- `photos/` — photo files, one folder per album (created when needed).

## Adding an album

1. Put the photos in `photos/<album-slug>/`, for example
   `photos/field-work/01.jpg`. Keep the originals; they are the evidence.
2. In `index.html`, copy the four `<a class="tile ...">` blocks of an
   existing series inside `<section class="mosaic">` (odd series:
   `feature-odd` + three `small-odd`; even series: three `small-even`
   + `feature-even`; the fourth photograph also gets `mobile-hide`),
   set `data-album`, `data-num`, `data-name`, and point the `<img>`
   tags at the photos. Write a short `alt` for each photo. Copy a
   series page folder (for example `field-work/`) to
   `<album-slug>/` and update its title, numbers, photographs and
   prev/next links. Add the series to the footer list in `index.html`
   and update the photograph/series counts.
3. Add the album to `data/albums.json`:

   ```json
   {
     "albums": [
       {
         "slug": "field-work",
         "name": { "en": "Field Work", "id": "Lapangan" },
         "photos": [
           "photos/field-work/01.jpg",
           "photos/field-work/02.jpg",
           "photos/field-work/03.jpg",
           "photos/field-work/04.jpg"
         ]
       }
     ]
   }
   ```

4. Keep the album order in `index.html` and `data/albums.json` the same.
