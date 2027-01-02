#!/usr/bin/env python3
"""Tulis kartu bagikan thumbs/og-preview.jpg dari sumber terenkode.

Foto asli tidak lagi disimpan di repo; varian WebP 480/800/1600px
dibuat web upload saat foto ditambahkan. Skrip ini hanya menulis
ulang kartu bagikan dari og-preview.jpg.b64 di folder yang sama:
logo putih di atas latar hitam, 1099x1099.
"""
import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
THUMBS = ROOT / "thumbs"
OG_SOURCE = Path(__file__).with_name("og-preview.jpg.b64")


def main() -> None:
    THUMBS.mkdir(exist_ok=True)
    encoded = OG_SOURCE.read_text(encoding="ascii")
    (THUMBS / "og-preview.jpg").write_bytes(base64.b64decode(encoded))
    print("og-preview.jpg.b64 -> thumbs/og-preview.jpg")


if __name__ == "__main__":
    main()
