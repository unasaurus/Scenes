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

- `index.html` — page head, album grid, footer.
- `assets/css/style.css` — all styling, same family as the main site.
- `data/albums.json` — album list, kept in sync with `index.html`.
- `photos/` — photo files, one folder per album (created when needed).

## Adding an album

1. Put the photos in `photos/<album-slug>/`, for example
   `photos/field-work/01.jpg`. Keep the originals; they are the evidence.
2. In `index.html`, copy an existing `<article class="album">` block
   inside `<section class="albums">`, set the album name, and point the
   four `<img>` tags at the photos. Write a short `alt` for each photo.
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
