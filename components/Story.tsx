"use client";

import * as React from "react";
import PrismHeroScrollShowcase from "@/components/ui/prism-hero-scroll-showcase";
import CertGallery from "@/components/CertGallery";
import HeroLayer from "@/components/HeroLayer";
import type { GalleryCert } from "@/content/certs";

const NAV = [
  { label: "Field", href: "#field" },
  { label: "Credentials", href: "#credentials" },
  { label: "Capability", href: "#capability" },
];

/**
 * The scroll story. Beat 2 (the built-in project carousel) is replaced by the credentials wall, so
 * the rail and the WebGL camera share one index: the story drives it, and a click on a frame hands
 * the pen to the visitor for a moment before the story picks it up again.
 */
export default function Story({ certs }: { certs: GalleryCert[] }) {
  const [index, setIndex] = React.useState(0);
  const [wallOn, setWallOn] = React.useState(false);
  const manualUntil = React.useRef(0);

  const driven = React.useCallback((next: number) => {
    if (performance.now() < manualUntil.current) return;
    setIndex(next);
  }, []);

  const picked = React.useCallback((next: number) => {
    manualUntil.current = performance.now() + 2600;
    setIndex(next);
  }, []);

  return (
    <PrismHeroScrollShowcase
      brand="DIMAS SYAILENDRA AZIS"
      nav={NAV}
      cta="Contact"
      ctaHref="#contact"
      heroWord="DIMAS"
      portalWord="GEOPHYSICS"
      projects={[]}
      heroSlot={<HeroLayer />}
      gallerySlot={
        <div className="psx-wall">
          {/* The wall's beat gets the same treatment as the sections around it: one oversized word,
              tone on tone, full bleed and strictly behind the rail. */}
          <span className="psx-wall__word" aria-hidden="true">
            Certification &amp; Licenses
          </span>
          <CertGallery certs={certs} index={index} onPick={picked} enter={wallOn} />
        </div>
      }
      galleryCount={certs.length}
      onGalleryIndex={driven}
      onGalleryEnter={setWallOn}
      sectionLabels={["Intro", "Credentials", "Approach", "Geophysics", "Capability"]}
      statement={["Rock tells the story.", "Geophysics reads it.", "Code makes it repeatable."]}
      statementNote="Geophysical engineering student at UPN Veteran Yogyakarta — geoscience R&D, geospatial technology, AI and embedded systems, pointed at energy exploration and geothermal."
      services={[
        {
          title: "Geoscience & Exploration",
          body: "Geological and geophysical engineering fundamentals: energy exploration, geothermal systems, geoscience R&D and geospatial technology.",
          note: "Coursework and competition work in exploration and geothermal.",
          badge: "Field",
          color: "#b8353f",
        },
        {
          title: "AI & Agent Systems",
          body: "Model Context Protocol, LangChain, AI agents, RAG, prompt design and LLMOps — built and certified through 2026.",
          note: "Claude Academy, LangChain and MongoDB credentials.",
          badge: "Built",
          color: "#b8353f",
        },
        {
          title: "Data & Automation",
          body: "Python, ETL pipelines, data engineering, automation, MongoDB and analysis — from field sheets to automated reporting.",
          note: "Mining data engineering workshop, Algoritmine Indonesia.",
          badge: "Runs",
          color: "#b8353f",
        },
        {
          title: "Engineering Practice",
          body: "Embedded systems, software architecture, JSON-RPC, CLI workflows and OHS / K3 Umum practice.",
          note: "Basic Occupational Health and Safety, Mita Training.",
          badge: "Discipline",
          color: "#b8353f",
        },
      ]}
      accent="#b8353f"
      scrollLength={800}
      distortion={0.8}
      grain={0.35}
      spinSpeed={0.32}
      fontFamily='"Archivo", "Helvetica Neue", Arial, sans-serif'
      monoFamily='"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace'
      moreLabel="Credentials"
      moreHref="#credentials"
    />
  );
}
