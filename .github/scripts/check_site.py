#!/usr/bin/env python3
"""Check the gallery before it reaches the site.

- every local src in data/photos.json exists under thumbs/, with its
  -480 and -1600 variants; external URLs are skipped;
- no src points at photos/, which is not published;
- local CSS/JS referenced by index.html exists.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def fail(errors):
    print("FAIL")
    for line in errors:
        print(" -", line)
    sys.exit(1)


def main():
    errors = []
    os.chdir(ROOT)

    with open("data/photos.json", encoding="utf-8") as fh:
        photos = json.load(fh)

    for i, photo in enumerate(photos):
        src = photo.get("src", "")
        label = f"photos.json[{i}] {src}"
        if src.startswith(("http://", "https://")):
            continue
        if src.startswith("photos/") or src == "photos":
            errors.append(f"{label}: points to photos/, which is not published")
        elif not src.startswith("thumbs/"):
            errors.append(f"{label}: local src must live under thumbs/")
        elif not os.path.isfile(src):
            errors.append(f"{label}: file not found")
        else:
            for suffix in ("-480", "-1600"):
                variant = f"{src[:-5]}{suffix}.webp"
                if not os.path.isfile(variant):
                    errors.append(f"{label}: missing variant {variant}")

    html = open("index.html", encoding="utf-8").read()
    refs = re.findall(r'<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"', html)
    refs += re.findall(r'<script\b[^>]*src="([^"]+)"', html)
    for ref in refs:
        if ref.startswith(("http://", "https://", "//")):
            continue
        path = ref.split("?", 1)[0].split("#", 1)[0]
        if not os.path.isfile(path):
            errors.append(f"index.html references missing file {path}")

    if errors:
        fail(errors)
    print(f"OK: {len(photos)} photos, index.html assets present")


if __name__ == "__main__":
    main()
