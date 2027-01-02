#!/usr/bin/env python3
"""Write the share card thumbs/og-preview.jpg from its encoded source.

Only display WebP variants (480/800/1600px) are stored in this
repository; originals are kept elsewhere. This script only rewrites
the share card from og-preview.jpg.b64 beside it: a white logo on a
black background, 1099x1099.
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
