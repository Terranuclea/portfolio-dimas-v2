// Build-time image resolution: a real certificate photo beats the generated plate.
// Server only (uses fs) — imported by app/page.tsx, never by a client component.
import fs from "node:fs";
import path from "node:path";
import { galleryCerts, type GalleryCert } from "./certs";

const DIR = path.join(process.cwd(), "public", "img", "certs");
/** Static export is served from a sub-path, so every file URL needs the prefix. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";
// Order matters: whatever Allen drops in first wins.
const EXTS = [".jpg", ".jpeg", ".png", ".webp"];

export function resolveCertImages(): GalleryCert[] {
  return galleryCerts.map((cert) => {
    const found = EXTS.map((ext) => ({ ext, file: path.join(DIR, cert.id + ext) })).find((c) =>
      fs.existsSync(c.file),
    );
    return found ? { ...cert, image: `${BASE}/img/certs/${cert.id}${found.ext}` } : { ...cert, image: `${BASE}${cert.image}` };
  });
}
