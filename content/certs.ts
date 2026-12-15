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

/** Frame and mat stay with the certificate, so reordering the rail never repaints the wall. */
const FRAME_BY_ID: Record<string, (typeof FRAMES)[number]> = {
  "algoritmine-cmd": "black",
  "anthropic-mcp-advanced": "oak",
  "anthropic-claude-code": "white",
  "langchain-essentials": "black",
  "mongodb-rag": "oak",
  "mongodb-ai-agents": "white",
  "anthropic-human-agent-teams": "black",
  "google-genai": "oak",
  "mita-ohs": "white",
};
const MAT_IDS = new Set(["algoritmine-cmd", "langchain-essentials", "anthropic-human-agent-teams"]);

export const galleryCerts: GalleryCert[] = certifications.map((cert, i) => ({
  ...cert,
  image: `${CERT_IMG_DIR}/${cert.id}.png`,
  aspect: 4 / 5,
  frame: FRAME_BY_ID[cert.id] ?? FRAMES[i % FRAMES.length]!,
  mat: MAT_IDS.has(cert.id),
  tag: DISCIPLINE_LABEL[cert.discipline],
  details: [
    cert.issuer,
    cert.issued + (cert.expires ? ` — ${cert.expires}` : ""),
    cert.credentialId ? `Credential ID ${cert.credentialId}` : "",
    cert.skills.join(", "),
  ].filter(Boolean),
}));
