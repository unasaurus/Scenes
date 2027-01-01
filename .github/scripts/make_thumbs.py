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

Kartu bagikan thumbs/og-preview.jpg juga dibuat di sini dari
favicon-white.svg: logo putih di tengah latar #232a30,
1080x1080, format JPG agar terbaca aplikasi pesan.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "photos"
THUMBS = ROOT / "thumbs"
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


def favicon_points() -> list[tuple[float, float]]:
    """Titik poligon logo dari path favicon-white.svg.

    Path hanya memakai perintah M, C, dan Z; kurva kubiknya
    dipecah menjadi ruas garis pendek.
    """
    svg = (ROOT / "favicon-white.svg").read_text(encoding="utf-8")
    path = re.search(r'd="([^"]+)"', svg).group(1)
    tokens = re.findall(r"[MCZ]|-?\d*\.?\d+", path)
    points: list[tuple[float, float]] = []
    current = (0.0, 0.0)
    index = 0
    while index < len(tokens):
        command = tokens[index]
        index += 1
        if command == "M":
            current = (float(tokens[index]), float(tokens[index + 1]))
            index += 2
            points.append(current)
        elif command == "C":
            while index < len(tokens) and tokens[index] not in "MCZ":
                control1 = (float(tokens[index]),
                            float(tokens[index + 1]))
                control2 = (float(tokens[index + 2]),
                            float(tokens[index + 3]))
                end = (float(tokens[index + 4]),
                       float(tokens[index + 5]))
                index += 6
                for step in range(1, 25):
                    t = step / 24
                    u = 1 - t
                    points.append((
                        u ** 3 * current[0]
                        + 3 * u * u * t * control1[0]
                        + 3 * u * t * t * control2[0]
                        + t ** 3 * end[0],
                        u ** 3 * current[1]
                        + 3 * u * u * t * control1[1]
                        + 3 * u * t * t * control2[1]
                        + t ** 3 * end[1],
                    ))
                current = end
    return points


def make_og_preview() -> None:
    # Digambar 4x lalu dikecilkan agar tepi logo halus.
    size, scale_factor = 1080, 4
    canvas = size * scale_factor
    img = Image.new("RGB", (canvas, canvas), (35, 42, 48))
    # Logo selebar 620px pada kanvas akhir, di tengah.
    logo_scale = 620 / 64 * scale_factor
    offset = (canvas - 64 * logo_scale) / 2
    polygon = [(offset + x * logo_scale, offset + y * logo_scale)
               for x, y in favicon_points()]
    ImageDraw.Draw(img).polygon(polygon, fill=(255, 255, 255))
    img = img.resize((size, size), Image.LANCZOS)
    img.save(THUMBS / "og-preview.jpg", quality=90)
    print("favicon-white.svg -> thumbs/og-preview.jpg")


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
    make_og_preview()


if __name__ == "__main__":
    main()
