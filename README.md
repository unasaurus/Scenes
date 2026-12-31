# Photography

Photographs by Unas Aleansa, grouped by album. A small standalone site,
separate from [unasaleansa.com](https://unasaleansa.com).

Status: **private for now.** GitHub Pages cannot publish from a private
repository on a free account, so this stays unpublished until the
repository is made public. After that, enable Pages (Settings → Pages →
deploy from `main`, root folder) and the site will live at
`https://unasaurus.github.io/photography/`.

## Structure

- `index.html` — page head, album grid, footer.
- `assets/css/style.css` — all styling, same family as the main site.
- `data/albums.json` — album list, kept in sync with `index.html`.
- `photos/` — photo files, one folder per album (created when needed).

## Adding an album

1. Put the photos in `photos/<album-slug>/`, for example
   `photos/field-work/01.jpg`. Keep the originals; they are the evidence.
2. In `index.html`, copy the commented album block inside
   `<section class="albums">`, set the album name, and point the four
   `<img>` tags at the photos. Write a short `alt` for each photo.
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

4. Remove the "Albums coming soon." line once the first album is in.
