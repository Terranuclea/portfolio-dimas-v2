#!/usr/bin/env python3
"""Draw a blueprint 'credential plate' for every certificate in content/profile.ts.

These plates are a stand-in, not a picture of a certificate. Each one is printed from
the verified credential data (issuer, title, date, credential ID, skills) in the same
paper/ink/blueprint language as the site, and says so on its face. Drop a real photo in
public/img/certs/<id>.jpg and scripts/ingest-certs.py puts it in the frame instead.

    python3 scripts/make-cert-plates.py            # write every plate
    python3 scripts/make-cert-plates.py --force    # overwrite a photo that is already there
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import textwrap

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "img" / "certs"
PROFILE = ROOT / "content" / "profile.ts"

W, H = 1000, 1250
PAPER = (242, 238, 232)
INK = (20, 17, 15)
INK_FAINT = (109, 102, 92)
HAIR = (20, 17, 15, 41)
BLUEPRINT = (184, 53, 63)
FONT_DIR = pathlib.Path("/usr/share/fonts/truetype/dejavu")
DISCIPLINE = {"geoscience": "Geoscience", "ai": "AI", "data": "Data", "safety": "Safety"}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / name), size)


def parse_certs() -> list[dict]:
    """Read the certification objects straight out of content/profile.ts (single source of truth)."""
    src = PROFILE.read_text()
    start = src.index("export const certifications")
    block = src[start : src.index("\n];", start)]
    certs: list[dict] = []
    for chunk in re.findall(r"\n  \{(.*?)\n  \},", block, re.S):
        rec: dict = {}
        for key in ("id", "title", "short", "issuer", "issued", "expires", "credentialId", "discipline"):
            m = re.search(rf'{key}:\s*"([^"]*)"', chunk)
            if m:
                rec[key] = m.group(1)
        sk = re.search(r"skills:\s*\[(.*?)\]", chunk, re.S)
        rec["skills"] = re.findall(r'"([^"]*)"', sk.group(1)) if sk else []
        if "id" in rec:
            certs.append(rec)
    return certs


def wrap(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, limit: int) -> list[str]:
    words, lines, line = text.split(), [], ""
    for w in words:
        probe = f"{line} {w}".strip()
        if draw.textlength(probe, font=f) <= limit:
            line = probe
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def plate(cert: dict, index: int, total: int) -> Image.Image:
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im, "RGBA")
    f_mono_s = font("DejaVuSansMono.ttf", 26)
    f_mono = font("DejaVuSansMono.ttf", 30)
    f_mono_b = font("DejaVuSansMono-Bold.ttf", 30)
    f_title = font("DejaVuSans-Bold.ttf", 60)
    f_issuer = font("DejaVuSans-Bold.ttf", 40)

    edge, pad = 46, 78
    d.rectangle([edge, edge, W - edge, H - edge], outline=HAIR, width=3)
    d.rectangle([edge + 14, edge + 14, W - edge - 14, H - edge - 14], outline=(20, 17, 15, 20), width=1)

    top = pad + 24
    d.text((pad, top), f"CREDENTIAL · {DISCIPLINE.get(cert.get('discipline', ''), '')}".upper(), font=f_mono_s, fill=BLUEPRINT)
    label = f"{index:02d} / {total:02d}"
    d.text((W - pad - d.textlength(label, font=f_mono_s), top), label, font=f_mono_s, fill=INK_FAINT)

    y = top + 54
    d.line([pad, y, W - pad, y], fill=BLUEPRINT, width=4)
    d.line([pad, y + 8, W - pad, y + 8], fill=HAIR, width=1)

    # Issuer, then the title, then the facts. Read top-down like a specimen label.
    y += 62
    d.text((pad, y), cert["issuer"].upper(), font=f_issuer, fill=INK)
    y += 66

    for line in wrap(d, cert["title"], f_title, W - 2 * pad):
        d.text((pad, y), line, font=f_title, fill=INK)
        y += 72
        if y > H - 470:
            break

    y += 18
    d.line([pad, y, W - pad, y], fill=HAIR, width=1)

    facts = [
        ("Issued", cert["issued"] + (f" — expires {cert['expires']}" if cert.get("expires") else "")),
        ("Short name", cert.get("short", "")),
    ]
    if cert.get("credentialId"):
        facts.append(("Credential ID", cert["credentialId"]))

    y += 26
    for key, value in facts:
        d.text((pad, y), key.upper(), font=f_mono_s, fill=INK_FAINT)
        for i, line in enumerate(wrap(d, value, f_mono, W - 2 * pad - 240)):
            d.text((pad + 250, y + i * 40), line, font=f_mono_b if key == "Credential ID" else f_mono, fill=INK)
        y += 46 + 40 * (len(wrap(d, value, f_mono, W - 2 * pad - 240)) - 1)

    # Skills as outline chips, wrapped.
    y += 22
    d.text((pad, y), "SKILLS", font=f_mono_s, fill=INK_FAINT)
    y += 44
    x = pad
    for skill in cert["skills"]:
        tw = d.textlength(skill, font=f_mono_s)
        if x + tw + 34 > W - pad:
            x, y = pad, y + 52
        d.rectangle([x, y, x + tw + 26, y + 38], outline=(20, 17, 15, 70), width=2)
        d.text((x + 13, y + 5), skill, font=f_mono_s, fill=INK)
        x += tw + 40

    d.line([pad, H - pad - 96, W - pad, H - pad - 96], fill=HAIR, width=1)
    d.text((pad, H - pad - 74), "DIMAS SYAILENDRA AZIS", font=f_mono, fill=INK)
    # Keep the two footer lines apart: a long subtitle and a long note on one line collide.
    note = "PHOTO PENDING"
    d.text(
        (W - pad - d.textlength(note, font=f_mono_s), H - pad - 72),
        note,
        font=f_mono_s,
        fill=BLUEPRINT,
    )
    d.text((pad, H - pad - 36), "GEOPHYSICAL ENGINEERING · UPN VETERAN YOGYAKARTA", font=f_mono_s, fill=INK_FAINT)
    return im


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="also redraw plates where a photo already exists")
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    certs = parse_certs()
    made = 0
    for i, cert in enumerate(certs, start=1):
        photo = next((p for p in OUT.glob(f"{cert['id']}.*") if p.suffix.lower() in {".jpg", ".jpeg", ".webp"}), None)
        target = OUT / f"{cert['id']}.png"
        if photo and not args.force:
            print(f"skip  {cert['id']}: photo present ({photo.name})")
            continue
        plate(cert, i, len(certs)).save(target, optimize=True)
        made += 1
        print(f"plate {target.relative_to(ROOT)}  ({cert['short']})")
    (OUT / "manifest.json").write_text(
        json.dumps(
            {
                "note": "A plate is drawn from the verified credential data. A photo of the certificate replaces it.",
                "slots": {c["id"]: f"{c['id']}.jpg" for c in certs},
            },
            indent=2,
        )
        + "\n"
    )
    print(f"{made} plate(s) written, {len(certs)} slots in manifest.json")


if __name__ == "__main__":
    main()
