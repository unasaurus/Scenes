#!/usr/bin/env python3
"""Check the gallery before it reaches the site.

- data/photos.json is a list of entries with a non-empty string src
  and no duplicates;
- every local src is a flat thumbs/name.webp path (the shape main.js
  derives variants from) and exists with its -480 and -1600
  variants; external URLs are skipped;
- no src points at photos/, which is not published;
- local stylesheet, script, and icon references in index.html exist.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOCAL_SRC = re.compile(r"^thumbs/([^/]+)\.webp$")


def fail(errors):
    print("FAIL")
    for line in errors:
        print(" -", line)
    sys.exit(1)


def check_photos(errors):
    with open("data/photos.json", encoding="utf-8") as fh:
        photos = json.load(fh)
    if not isinstance(photos, list):
        errors.append("data/photos.json: top level must be a list")
        return 0

    seen = set()
    for i, photo in enumerate(photos):
        if not isinstance(photo, dict):
            errors.append(f"photos.json[{i}]: entry must be an object")
            continue
        src = photo.get("src", "")
        label = f"photos.json[{i}] {src}"
        if not isinstance(src, str) or not src:
            errors.append(f"photos.json[{i}]: src must be a non-empty string")
            continue
        if src in seen:
            errors.append(f"{label}: duplicate src")
        seen.add(src)
        if src.startswith(("http://", "https://")):
            continue
        if src.startswith("photos/") or src == "photos":
            errors.append(f"{label}: points to photos/, which is not published")
            continue
        match = LOCAL_SRC.match(src)
        if not match:
            errors.append(f"{label}: local src must be a flat thumbs/name.webp path")
            continue
        if not os.path.isfile(src):
            errors.append(f"{label}: file not found")
            continue
        for suffix in ("-480", "-1600"):
            variant = f"thumbs/{match.group(1)}{suffix}.webp"
            if not os.path.isfile(variant):
                errors.append(f"{label}: missing variant {variant}")
    return len(photos)


def check_index_refs(errors):
    with open("index.html", encoding="utf-8") as fh:
        html = fh.read()
    refs = []
    for tag in re.findall(r"<(?:link|script)\b[^>]*>", html):
        attr = "href" if tag.startswith("<link") else "src"
        found = re.search(rf'\b{attr}="([^"]+)"', tag)
        if found:
            refs.append(found.group(1))
    for ref in refs:
        if ref.startswith(("http://", "https://", "//")):
            continue
        path = ref.split("?", 1)[0].split("#", 1)[0]
        if path and not os.path.isfile(path):
            errors.append(f"index.html references missing file {path}")


def main():
    errors = []
    os.chdir(ROOT)
    count = check_photos(errors)
    check_index_refs(errors)
    if errors:
        fail(errors)
    print(f"OK: {count} photos, index.html assets present")


if __name__ == "__main__":
    main()
