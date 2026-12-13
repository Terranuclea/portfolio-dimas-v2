"use client";

import * as React from "react";
import CipherReveal from "./CipherReveal";
import TechText from "./TechText";
import LanyardBadge from "./ui/lanyard-badge";
import LoopingLogos, { type LogoLoopItem } from "./ui/looping-logos";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";

/**
 * TechText settings copied from the first site's hero, so the wordmark keeps the drafting
 * behaviour that build already shipped: 900 weight, red accents, dashed metric callouts that draw
 * themselves in, glyphs you can nudge.
 */
const TECH = {
  fontWeight: 900,
  letterSpacing: -0.05,
  align: "center" as const,
  accentColor: "#b8353f",
  color: "#14110f",
  // Only the "letter" mode hollows out the glyph under the pointer; solid keeps every letter filled.
  reveal: "solid" as const,
  reach: 2600,
  softness: 0.9,
  dashLength: 3,
  dashGap: 2.5,
  strokeWidth: 1.4,
  specks: 12,
  selection: false,
  labels: true,
  draggable: true,
  bounce: 0.42,
  clickKick: true,
  guides: false,
  sweep: true,
  speed: 0.9,
};

/**
 * The stack, in the order he actually meets it: geoscience tooling first, then the AI and data layer,
 * then build and deploy. Logos are the official Simple Icons marks (public/logos). Only tools named
 * in the profile, the certifications or the repository are listed.
 */
const STACK: LogoLoopItem[] = [
  { label: "Python", src: `${BASE}/logos/python.svg` },
  { label: "NumPy", src: `${BASE}/logos/numpy.svg` },
  { label: "pandas", src: `${BASE}/logos/pandas.svg` },
  { label: "SciPy", src: `${BASE}/logos/scipy.svg` },
  { label: "scikit-learn", src: `${BASE}/logos/scikitlearn.svg` },
  { label: "MATLAB (MathWorks)", src: `${BASE}/logos/mathworks.svg` },
  { label: "Jupyter", src: `${BASE}/logos/jupyter.svg` },
  { label: "QGIS", src: `${BASE}/logos/qgis.svg` },
  { label: "Leaflet / OSM", src: `${BASE}/logos/leaflet.svg` },
  { label: "PostgreSQL", src: `${BASE}/logos/postgresql.svg` },
  { label: "MongoDB", src: `${BASE}/logos/mongodb.svg` },
  { label: "Git + GitHub", src: `${BASE}/logos/git.svg` },
  { label: "Docker", src: `${BASE}/logos/docker.svg` },
  { label: "Linux", src: `${BASE}/logos/linux.svg` },
  { label: "C++ / Arduino", src: `${BASE}/logos/cplusplus.svg` },
  { label: "Three.js", src: `${BASE}/logos/threedotjs.svg` },
  { label: "React / Next.js", src: `${BASE}/logos/react.svg` },
  { label: "TypeScript", src: `${BASE}/logos/typescript.svg` },
  { label: "LangChain", src: `${BASE}/logos/langchain.svg` },
  { label: "Anthropic / MCP", src: `${BASE}/logos/anthropic.svg` },
  { label: "Google Cloud", src: `${BASE}/logos/googlecloud.svg` },
  { label: "Vercel", src: `${BASE}/logos/vercel.svg` },
];

/**
 * The hero beat's content, laid out *around* the object instead of behind it: the name split to the
 * two corners of the stage (DIMAS left, SYAILENDRA AZIS right), the copy under it, the stack rack in
 * the lower left, and the lanyard dead centre. This component is passed to the prism story as
 * `heroSlot`, which keeps the story's own stage, theme and beat timings intact — only the WebGL
 * prism object is gone.
 */
export default function HeroLayer() {
  return (
    <>
      <div className="psx-hero__tl">
        <p className="psx-hero__eyebrow">
          <span>Geophysical Engineering</span>
          <span>UPN Veteran Yogyakarta</span>
        </p>
        <div className="psx-hero__name">
          <TechText {...TECH} align="left" text="DIMAS" fontSize={190} intro="metrics" introDuration={1.5} />
        </div>
        <CipherReveal
          as="p"
          className="psx-hero__catch"
          text="Geophysics reads the rock — oil, gas and geothermal."
          speed={26}
        />
      </div>

      <div className="psx-hero__mid">
        <LanyardBadge
          height="clamp(420px, 64vh, 720px)"
          cardWidth={262}
          strapColor="#f4c518"
          inkColor="#14110f"
          cardColor="#f7f2e6"
          flipButton={false}
          front={
            <div className="badge-front">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE}/img/portrait-480.jpg`} alt="Dimas Syailendra Azis" />
              <div className="badge-front__band">
                <span>Dimas Syailendra Azis</span>
                <span>GEOPHYSICAL · 2026</span>
              </div>
            </div>
          }
          back={
            <div className="badge-back">
              <p className="badge-back__k">Personnel file</p>
              <p className="badge-back__name">Dimas Syailendra Azis</p>
              <p className="badge-back__role">Geophysical Engineer in the Making</p>
              <dl className="badge-back__rows">
                <div>
                  <dt>Programme</dt>
                  <dd>Geological / Geophysical Eng.</dd>
                </div>
                <div>
                  <dt>Campus</dt>
                  <dd>UPN Veteran Yogyakarta</dd>
                </div>
                <div>
                  <dt>Base</dt>
                  <dd>Central Java, ID</dd>
                </div>
                <div>
                  <dt>Records</dt>
                  <dd>9 certifications</dd>
                </div>
              </dl>
              <p className="badge-back__hint">Press to flip · drag to swing</p>
            </div>
          }
        />
      </div>

      <div className="psx-hero__bl">
        <p className="psx-hero__label">Stack in use</p>
        <LoopingLogos items={STACK} rowHeight={62} hold={1.5} />
      </div>

      <div className="psx-hero__br">
        <TechText {...TECH} align="right" labels={false} text="SYAILENDRA AZIS" fontSize={96} intro="metrics" introDuration={1.7} />
      </div>
    </>
  );
}
