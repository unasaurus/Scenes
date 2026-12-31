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
2. In `index.html`, copy an existing `<div class="album-block">`
   inside a `<div class="band">` (two albums per band, two justified
   rows of two photographs per album). Photographs keep their own
   orientation: landscape tiles get `class="tile is-landscape"` and
   `style="--ar: 1.5"`, portrait `is-portrait` with `--ar: 0.6667`,
   square `is-square` with `--ar: 1`. Set `data-album`, `data-num`,
   `data-name`, and point the `<img>` tags at the photos. Write a
   short `alt` for each photo. If one album in a band ends noticeably
   higher than its neighbour, widen it a little with
   `style="--album-flex: 1.08"` on its `album-block`. Copy a series
   page folder (for example `field-work/`) to `<album-slug>/` and
   update its title, numbers, photographs (each `<figure>` and
   Overview button gets the same `is-landscape` / `is-portrait` /
   `is-square` class) and prev/next links. Add the series to the
   footer list in `index.html` and update the photograph/series
   counts.
3. Add the album to `data/albums.json`:

   ```json
   {
     "albums": [
       {
         "slug": "field-work",
         "name": { "en": "Field Work", "id": "Lapangan" },
         "photos": [
           { "src": "photos/field-work/01.jpg",
             "orientation": "landscape", "aspect": "3/2" },
           { "src": "photos/field-work/02.jpg",
             "orientation": "landscape", "aspect": "3/2" },
           { "src": "photos/field-work/03.jpg",
             "orientation": "portrait", "aspect": "2/3" },
           { "src": "photos/field-work/04.jpg",
             "orientation": "square", "aspect": "1/1" }
         ]
       }
     ]
   }
   ```

4. Keep the album order in `index.html` and `data/albums.json` the same.
5. When `assets/css/style.css` or `assets/js/main.js` changes shape,
   bump the `?v=` version on their links in every HTML file. GitHub
   Pages caches them, and new HTML with a cached old stylesheet can
   collapse the mosaic to nothing.
