#!/usr/bin/env python3
"""Buat thumbnail WebP lebar maks 800px dari photos/ ke thumbs/.

Mosaik memakai thumbnail ini; lightbox tetap foto asli.
Thumbnail yatim (foto aslinya sudah dihapus) ikut dibuang.
"""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "photos"
THUMBS = ROOT / "thumbs"
EXTS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_WIDTH = 800
QUALITY = 72


def main() -> None:
    THUMBS.mkdir(exist_ok=True)
    made = set()
    if PHOTOS.is_dir():
        for src in sorted(PHOTOS.iterdir()):
            if not src.is_file() or src.suffix.lower() not in EXTS:
                continue
            dst = THUMBS / (src.stem + ".webp")
            made.add(dst.name)
            with Image.open(src) as img:
                img = ImageOps.exif_transpose(img).convert("RGB")
                if img.width > MAX_WIDTH:
                    height = round(img.height * MAX_WIDTH / img.width)
                    img = img.resize((MAX_WIDTH, height), Image.LANCZOS)
                img.save(dst, "WEBP", quality=QUALITY, method=6)
            print(f"{src.name} -> thumbs/{dst.name}")
    for old in THUMBS.glob("*.webp"):
        if old.name not in made:
            old.unlink()
            print(f"hapus thumbs/{old.name} (foto asli sudah tidak ada)")


if __name__ == "__main__":
    main()
