#!/usr/bin/env python3
"""Put the real certificate photos into the frames, at the photo's own shape.

Point it at a folder of photos, named by the certificate id (or by the frame's
index in the wall, or by the certificate title):

    python3 scripts/ingest-certs.py ~/Downloads/certs

Per file: a uniform paper margin is trimmed if there is one, the photo keeps its
own aspect ratio (nothing is cropped or letterboxed — the rail sizes the frame
from the `aspect` recorded in manifest.json), the long edge is capped at 1200px,
and the result is written as WebP q80 to public/img/certs/<id>.webp. A plate for
the same id is deleted, and manifest.json is rewritten with real pixel sizes.
The run prints every slot it could not fill.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from importlib import import_module

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "img" / "certs"
MANIFEST = OUT / "manifest.json"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".bmp", ".heic"}
MAX_EDGE = 1200
QUALITY = 80
# A border is only trimmed when it is this uniform, and never more than this
# share of a side, so a white margin drawn inside a certificate is never eaten.
TRIM_WHITE = 246
TRIM_SHARE = 0.997
TRIM_MAX = 0.06

sys.path.insert(0, str(ROOT / "scripts"))
parse_certs = import_module("make-cert-plates").parse_certs


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def trim_border(im: Image.Image) -> Image.Image:
    """Drop a uniform paper margin (scanner edge, page screenshot) when present."""
    gray = im.convert("L")
    w, h = gray.size
    px = gray.load()
    xs = list(range(0, w, max(1, w // 120)))
    ys = list(range(0, h, max(1, h // 120)))

    def row_white(y: int) -> bool:
        return sum(1 for x in xs if px[x, y] >= TRIM_WHITE) / len(xs) >= TRIM_SHARE

    def col_white(x: int) -> bool:
        return sum(1 for y in ys if px[x, y] >= TRIM_WHITE) / len(ys) >= TRIM_SHARE

    top = 0
    while top < h * TRIM_MAX and row_white(top):
        top += 1
    bottom = h - 1
    while bottom > h * (1 - TRIM_MAX) and row_white(bottom):
        bottom -= 1
    left = 0
    while left < w * TRIM_MAX and col_white(left):
        left += 1
    right = w - 1
    while right > w * (1 - TRIM_MAX) and col_white(right):
        right -= 1
    if (left, top, right, bottom) == (0, 0, w - 1, h - 1):
        return im
    if right - left < 40 or bottom - top < 40:
        return im
    return im.crop((left, top, right + 1, bottom + 1))


def fit(im: Image.Image) -> Image.Image:
    w, h = im.size
    if max(w, h) <= MAX_EDGE:
        return im
    scale = MAX_EDGE / max(w, h)
    return im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1]).expanduser()
    if not src.is_dir():
        sys.exit(f"not a folder: {src}")

    certs = parse_certs()
    by_id = {c["id"]: c["id"] for c in certs}
    by_index = {f"{i:02d}": c["id"] for i, c in enumerate(certs, start=1)}
    by_slug = {slug(c["short"]): c["id"] for c in certs}
    by_slug.update({slug(c["title"][:48]): c["id"] for c in certs})

    OUT.mkdir(parents=True, exist_ok=True)
    raw = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    # The plate generator parks a note and a slot list in here; only image entries are ours.
    manifest: dict[str, dict] = {k: v for k, v in raw.items() if isinstance(v, dict) and "w" in v}
    filled: set[str] = set()

    for f in sorted(p for p in src.iterdir() if p.suffix.lower() in EXTS):
        key = f.stem.lower()
        cert_id = by_id.get(key) or by_index.get(key[:2]) or by_slug.get(slug(f.stem))
        if not cert_id:
            print(f"ignored (no matching certificate): {f.name}")
            continue
        headline = f.name[:52] + ("…" if len(f.name) > 52 else "")
        im = Image.open(f)
        im.load()
        before = im.size
        im = trim_border(im.convert("RGB"))
        im = fit(im)
        target = OUT / f"{cert_id}.webp"
        im.save(target, "WEBP", quality=QUALITY, method=6)
        for stale in (OUT / f"{cert_id}.png", OUT / f"{cert_id}.jpg", OUT / f"{cert_id}.jpeg"):
            stale.unlink(missing_ok=True)
        manifest[cert_id] = {"file": target.name, "w": im.width, "h": im.height}
        filled.add(cert_id)
        print(f"filled {cert_id}  <-  {headline}  {before} -> {im.size}  ({target.stat().st_size // 1024} KB)")

    MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n")
    missing = [c["short"] for c in certs if c["id"] not in filled]
    print(f"\n{len(filled)}/{len(certs)} frames filled with a photo, manifest: {len(manifest)} entry(ies)")
    if missing:
        print("still on a plate: " + ", ".join(missing))
    print("\nnext: npm run build, then rsync out/ and commit")


if __name__ == "__main__":
    main()
