"use client";

import * as React from "react";
import CertGallery from "@/components/CertGallery";
import CipherReveal from "@/components/CipherReveal";
import type { GalleryCert } from "@/content/certs";
import { skillGroups } from "@/content/profile";

const NAV = [
  { label: "Field", href: "#top" },
  { label: "Credentials", href: "#credentials" },
  { label: "Capability", href: "#capability" },
  { label: "Contact", href: "#contact" },
];

const LINES = ["Rock tells the story.", "Geophysics reads it.", "Code makes it repeatable."];

const NOTE =
  "Geophysical engineering student at UPN Veteran Yogyakarta — geoscience R&D, geospatial technology, AI and embedded systems, pointed at energy exploration and geothermal.";

/** Beat boundaries as a fraction of the section's scroll range. */
const STATEMENT_END = 0.17;
const WALL_END = 0.74;
const CAPABILITY_END = 0.95;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The scroll story, DOM only — no WebGL scene.
 *
 * The previous build rasterised this gallery into a WebGL texture so the prism could bend it. That
 * texture is what made a certificate change flash the whole viewport white for a frame, and the
 * full-height canvas layer is what let a frame keep taking clicks from anywhere on the page. Here the
 * rail is ordinary DOM inside a sticky stage: strokes, photos and wires are painted once and never
 * re-uploaded, the wall is `inert` and click-through the moment its beat ends, and the browser gets
 * to keep the whole thing on the compositor.
 */
export default function Story({ certs }: { certs: GalleryCert[] }) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const [beat, setBeat] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [index, setIndex] = React.useState(0);
  const manualUntil = React.useRef(0);
  const raf = React.useRef(0);

  const driven = React.useCallback((next: number) => {
    if (performance.now() < manualUntil.current) return;
    setIndex(next);
  }, []);

  const picked = React.useCallback((next: number) => {
    // A hand on the rail beats the story for a moment, then the story takes the pen back.
    manualUntil.current = performance.now() + 2600;
    setIndex(next);
  }, []);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const read = () => {
      raf.current = 0;
      const rect = el.getBoundingClientRect();
      const span = el.offsetHeight - window.innerHeight;
      const p = span > 0 ? clamp01(-rect.top / span) : 0;
      setProgress(p);

      const next = p < STATEMENT_END ? 0 : p < WALL_END ? 1 : p < CAPABILITY_END ? 2 : 3;
      setBeat(next);

      if (next === 1) {
        // The wall beat carries nine prints: step through them across 94% of the beat so the last
        // one still holds the rail for a moment before the capability cards take over.
        const local = ((p - STATEMENT_END) / (WALL_END - STATEMENT_END)) / 0.94;
        driven(Math.min(certs.length - 1, Math.round(local * (certs.length - 1))));
      }
    };

    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [certs.length, driven]);

  const wallLive = beat === 1;
  const active = beat === 2 ? Math.min(skillGroups.length - 1, Math.floor(((progress - WALL_END) / (CAPABILITY_END - WALL_END)) * skillGroups.length)) : 0;

  return (
    <>
      <header className="story-bar">
        <nav className="story-bar__nav" aria-label="Sections">
          {NAV.slice(0, 3).map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="story-bar__cta" href="#contact">
          Contact
        </a>
      </header>

      <section id="credentials" ref={sectionRef} className="story" data-beat={beat}>
        <div className="story__stage">
          {/* Beat 0 — the statement */}
          <div className="story__panel story__statement" aria-hidden={beat !== 0}>
            {LINES.map((line, i) => (
              <CipherReveal
                key={line}
                as="p"
                className="story__line"
                text={line}
                speed={22}
                delay={i * 260}
                style={{ ["--i" as string]: i }}
              />
            ))}
            <p className="story__note">{NOTE}</p>
          </div>

          {/* Beat 1 — the credentials wall. Inert outside its beat: no clicks leak from other sections. */}
          <div className="story__wall" inert={!wallLive} aria-hidden={!wallLive}>
            <CertGallery certs={certs} index={index} onPick={picked} enter={wallLive} />
          </div>

          {/* Beat 2/3 — capability cards, then the outro */}
          <div className="story__panel story__capability" aria-hidden={beat < 2}>
            <ul className="story__cards">
              {skillGroups.map((g, i) => (
                <li key={g.label} className={i === active ? "is-live" : undefined}>
                  <span className="story__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{g.label}</h3>
                  <p>{g.items.join(" · ")}</p>
                </li>
              ))}
            </ul>
            <div className="story__outro" aria-hidden={beat !== 3}>
              <CipherReveal as="p" className="story__outro-line" text="Records on the rail. The reading continues." speed={30} />
              <a className="story__outro-cta" href="#contact">
                Start a conversation
              </a>
            </div>
          </div>

          {/* The surveyor's margin: which beat is current, and how far in. */}
          <ol className="story__ticks" aria-hidden="true">
            {["Statement", "Credentials", "Capability"].map((label, i) => (
              <li key={label} className={i === Math.min(beat, 2) ? "is-live" : undefined}>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <span className="story__progress" aria-hidden="true" style={{ transform: `scaleY(${progress})` }} />
        </div>
      </section>
    </>
  );
}
