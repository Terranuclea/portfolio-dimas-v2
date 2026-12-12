// Credentials shown in the picture-rail gallery inside the scroll story.
// Source of truth: content/profile.ts (verified LinkedIn export). Nothing here is invented.
import { certifications, type Certification } from "./profile";

/** Plates live in /public/img/certs. A real photo may replace a plate at any time (see scripts/ingest-certs.py). */
export const CERT_IMG_DIR = "/img/certs";

export type GalleryCert = Certification & {
  image: string;
  /** Width ÷ height of the artwork in the frame. Certificate photos are portrait. */
  aspect: number;
  frame: "black" | "oak" | "white";
  mat: boolean;
  tag: string;
  details: string[];
};

const DISCIPLINE_LABEL: Record<Certification["discipline"], string> = {
  geoscience: "Geoscience",
  ai: "AI",
  data: "Data",
  safety: "Safety",
};

/** Frames cycle black → oak → white so the wall reads as a hung collection, not a stack. */
const FRAMES = ["black", "oak", "white"] as const;

export const galleryCerts: GalleryCert[] = certifications.map((cert, i) => ({
  ...cert,
  image: `${CERT_IMG_DIR}/${cert.id}.png`,
  aspect: 4 / 5,
  frame: FRAMES[i % FRAMES.length]!,
  mat: i % 3 === 0,
  tag: DISCIPLINE_LABEL[cert.discipline],
  details: [
    cert.issuer,
    cert.issued + (cert.expires ? ` — ${cert.expires}` : ""),
    cert.credentialId ? `Credential ID ${cert.credentialId}` : "",
    cert.skills.join(", "),
  ].filter(Boolean),
}));
