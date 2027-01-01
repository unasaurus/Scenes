#!/usr/bin/env python3
"""Buat varian WebP dari photos/ ke thumbs/.

Tiga varian per foto: thumbnail lebar maks 480px untuk ubin
kecil mosaik (thumbs/nama-480.webp), thumbnail lebar maks
800px untuk ubin besar mosaik (thumbs/nama.webp), dan varian
tampil lebar maks 1600px untuk lightbox
(thumbs/nama-1600.webp), agar halaman cepat tanpa
mengunduh foto asli yang besar. Semua varian disimpan di
thumbs/ agar ikut tercommit oleh workflow. Varian yang
foto aslinya sudah dihapus ikut dibuang.

Kartu bagikan thumbs/og-preview.jpg ditulis apa adanya dari
sumber terenkode og-preview.jpg.b64 di folder yang sama:
logo putih di atas latar hitam, 1099x1099.
"""
import base64
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "photos"
THUMBS = ROOT / "thumbs"
OG_SOURCE = Path(__file__).with_name("og-preview.jpg.b64")
EXTS = {".jpg", ".jpeg", ".png", ".webp"}
# (akhiran nama, lebar maks, kualitas WebP)
VARIANTS = [("-480", 480, 72), ("", 800, 72), ("-1600", 1600, 82)]


def save_variant(img: Image.Image, dst: Path, max_width: int,
                 quality: int) -> None:
    out = img
    if out.width > max_width:
        height = round(out.height * max_width / out.width)
        out = out.resize((max_width, height), Image.LANCZOS)
    out.save(dst, "WEBP", quality=quality, method=6)


def write_og_preview() -> None:
    encoded = OG_SOURCE.read_text(encoding="ascii")
    (THUMBS / "og-preview.jpg").write_bytes(base64.b64decode(encoded))
    print("og-preview.jpg.b64 -> thumbs/og-preview.jpg")


def main() -> None:
    THUMBS.mkdir(exist_ok=True)
    made = set()
    if PHOTOS.is_dir():
        for src in sorted(PHOTOS.iterdir()):
            if not src.is_file() or src.suffix.lower() not in EXTS:
                continue
            with Image.open(src) as raw:
                img = ImageOps.exif_transpose(raw).convert("RGB")
                for suffix, max_width, quality in VARIANTS:
                    dst = THUMBS / (src.stem + suffix + ".webp")
                    made.add(dst.name)
                    save_variant(img, dst, max_width, quality)
                    print(f"{src.name} -> thumbs/{dst.name}")
    for old in THUMBS.glob("*.webp"):
        if old.name not in made:
            old.unlink()
            print(f"hapus thumbs/{old.name} (foto asli sudah tidak ada)")
    write_og_preview()


if __name__ == "__main__":
    main()
