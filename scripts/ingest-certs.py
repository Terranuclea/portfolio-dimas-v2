#!/usr/bin/env python3
"""Put real certificate photos into the frames.

Point it at a folder of photos from LinkedIn (or anywhere), one per certificate, named
by the certificate id printed on the plate (or by the frame's index in the wall):

    python3 scripts/ingest-certs.py ~/Downloads/certs

Accepted names:  <id>.jpg  ·  <id>.png  ·  01.jpg  ·  "Mining Data Engineering.png"
Whatever it matches is cropped to 4:5, resized to 1000x1250, exported as
public/img/certs/<id>.jpg, and the run prints every slot it could not fill.
"""
from __future__ import annotations

import pathlib
import re
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "img" / "certs"
SIZE = (1000, 1250)
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}

sys.path.insert(0, str(ROOT / "scripts"))
from importlib import import_module  # noqa: E402

parse_certs = import_module("make-cert-plates").parse_certs


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1]).expanduser()
    if not src.is_dir():
        sys.exit(f"not a folder: {src}")

    certs = parse_certs()
    by_id = {c["id"]: c for c in certs}
    by_index = {f"{i:02d}": c["id"] for i, c in enumerate(certs, start=1)}
    by_slug = {slug(c["short"]): c["id"] for c in certs}
    by_slug.update({slug(c["title"][:48]): c["id"] for c in certs})

    OUT.mkdir(parents=True, exist_ok=True)
    filled: dict[str, str] = {}
    unmatched: list[str] = []

    for f in sorted(p for p in src.iterdir() if p.suffix.lower() in EXTS):
        key = f.stem.lower()
        cert_id = by_id.get(key) and key or by_index.get(key[:2]) or by_slug.get(slug(f.stem))
        if not cert_id:
            unmatched.append(f.name)
            continue
        headline = f.name[:52] + ("…" if len(f.name) > 52 else "")
        im = Image.open(f).convert("RGB")
        # cover-crop to 4:5 from the centre: a certificate fills the frame, no letterboxing.
        target = SIZE[0] / SIZE[1]
        w, h = im.size
        if w / h > target:
            new_w = int(h * target)
            im = im.crop(((w - new_w) // 2, 0, (w + new_w) // 2, h))
        else:
            new_h = int(w / target)
            im = im.crop((0, (h - new_h) // 2, w, (h + new_h) // 2))
        im.resize(SIZE, Image.LANCZOS).save(OUT / f"{cert_id}.jpg", quality=88, optimize=True)
        plate = OUT / f"{cert_id}.png"
        if plate.exists():
            plate.unlink()
        filled[cert_id] = f.name
        print(f"filled {cert_id}  <-  {headline}")

    missing = [c["short"] for c in certs if c["id"] not in filled]
    print(f"\n{len(filled)}/{len(certs)} frames filled")
    if missing:
        print("still on a plate: " + ", ".join(missing))
    if unmatched:
        print("ignored (no matching certificate): " + ", ".join(unmatched))
    print("\nnext: npm run build && rsync the out/ folder, then commit")


if __name__ == "__main__":
    main()
