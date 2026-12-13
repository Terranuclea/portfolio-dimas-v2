// Build-time image resolution: a real certificate photo beats the generated plate.
// A photo carries its own shape: manifest.json (written by scripts/ingest-certs.py) records the
// pixel size, so the rail sizes the frame to the artwork instead of cropping it to a plate.
// Server only (uses fs) — imported by app/page.tsx, never by a client component.
import fs from "node:fs";
import path from "node:path";
import { galleryCerts, type GalleryCert } from "./certs";

const DIR = path.join(process.cwd(), "public", "img", "certs");
const MANIFEST = path.join(DIR, "manifest.json");
/** Static export is served from a sub-path, so every file URL needs the prefix. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";
/** Shape of the generated plate, used for any certificate still without a photo. */
const PLATE_ASPECT = 4 / 5;

type Shot = { file: string; w: number; h: number };

function shots(): Record<string, Shot> {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    if (parsed && typeof parsed === "object") return parsed as Record<string, Shot>;
  } catch {
    // No manifest yet: every certificate falls back to its plate.
  }
  return {};
}

export function resolveCertImages(): GalleryCert[] {
  const found = shots();
  return galleryCerts.map((cert) => {
    const shot = found[cert.id];
    if (shot?.file) {
      const aspect = shot.w > 0 && shot.h > 0 ? shot.w / shot.h : PLATE_ASPECT;
      return { ...cert, image: `${BASE}/img/certs/${shot.file}`, aspect };
    }
    const plate = `${cert.id}.png`;
    const image = fs.existsSync(path.join(DIR, plate)) ? `${BASE}/img/certs/${plate}` : `${BASE}${cert.image}`;
    return { ...cert, image, aspect: PLATE_ASPECT };
  });
}
