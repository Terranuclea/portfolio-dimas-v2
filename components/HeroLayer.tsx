"use client";

import * as React from "react";
import GhostType from "./GhostType";
import TechText from "./TechText";
import LanyardBadge from "./ui/lanyard-badge";
import { GlowCard } from "./ui/spotlight-card";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";

/**
 * Only the role is rewritten: "I'm" is the line's static prefix, so the loop reads as one sentence
 * changing agent rather than the whole sentence re-typing.
 */
const ROLES = [
  "an engineer",
  "a geologist",
  "a geophysicist",
  "a data analyst",
  "a planner",
  "a visioner",
  "a builder",
  "a dreamer",
];

/**
 * TechText settings carried over from the first site's hero: 900 weight, red accents, glyphs you can
 * nudge, and the pointer sweep. `reach` is wider than the canvas so every letter is filled on the
 * first paint — a wordmark that only fills where the cursor happens to sit reads as a half-drawn
 * placeholder — while `reveal: "letter"` keeps the hover: the glyph under the pointer turns into its
 * own outline, which is the interaction, not the resting state. The selection frame, its handles and
 * the size chip are editor furniture, so they stay off.
 */
const TECH = {
  fontWeight: 900,
  letterSpacing: -0.045,
  align: "center" as const,
  accentColor: "#b8353f",
  color: "#14110f",
  reveal: "letter" as const,
  reach: 2600,
  // A soft falloff dims the letters far from the pointer: over a two-word name that reads as a
  // word fading out. A hard edge keeps every glyph at full ink wherever the cursor is.
  softness: 0.18,
  // The hollow line traces its silhouette with a solid stroke (the reference does); the dashes stay
  // for the solid line's hover reveal, where the dash pattern is the tech texture.
  lineStyle: "solid" as const,
  dashLength: 4,
  dashGap: 2,
  strokeWidth: 1.5,
  specks: 12,
  selection: true,
  labels: true,
  // The wordmark is meant to be handled: the frame glides letter to letter, a letter can be dragged
  // off its baseline and springs home, a click kicks it and the ripple carries the outline to its
  // neighbours. The canvas is given vertical slack in CSS so a dragged glyph has room to move
  // instead of being clipped at its own edge.
  draggable: true,
  bounce: 0.42,
  clickKick: true,
  guides: false,
  // Either the sweep or the pointer can hollow a glyph, not both: with the sweep running the hover
  // reads as "nothing happened".
  // The travelling outline is the texture at rest - it is what makes this read as a live wordmark
  // rather than a heading - and the hover still hollows its own glyph through reveal: "letter".
  sweep: true,
  speed: 0.9,
};

/**
 * The hero beat's content, arranged as the reference: DIMAS and SYAILENDRA stacked as two lines off
 * one left edge - the first solid, the second hollow - the marginal caption vertical in the left
 * gutter, the copy card top right, and the lanyard dead centre in front of all of it. This component is passed to the
 * prism story as `heroSlot`, which keeps the story's own stage, theme and beat timings intact — only
 * the WebGL prism object itself is gone.
 *
 * The lanyard root fills the whole stage (see globals.css, `.psx-hero__mid > *`): its two strands are
 * anchored above the top edge on purpose, so they leave the frame through the top of the screen and
 * the badge hangs from the page itself instead of floating from a cut rope.
 */
export default function HeroLayer() {
  return (
    <>
      {/* One block, two lines, one left edge: DIMAS solid on top, SYAILENDRA hollow under it, and the
          badge hangs straight through both. TechText fits a word to its box, so the line that has to
          match the other's cap gets the box width that produces it (45.6% for a 5-glyph word against
          the long name's measure). */}
      <div className="psx-hero__name">
        <TechText {...TECH} align="left" color="#b8353f" text="DIMAS" fontSize={460} intro="metrics" introDuration={1.5} />
      </div>

      <div className="psx-hero__caption">
        <p className="psx-hero__eyebrow">
          <span>Geophysical Engineering</span>
          <span>UPN Veteran Yogyakarta</span>
        </p>
      </div>

      <div className="psx-hero__tl">
        {/* The copy block follows the supplied hero guide (porto_hero.txt): a tracked roles line, the
            headline that types itself, an accent rule, then the description. The whole stack now sits
            in the supplied spotlight card (box.txt) so the light follows the pointer across it. */}
        <GlowCard customSize glowColor="accent" className="psx-hero__glow">
          <div className="psx-hero__intro">
            <p className="psx-hero__intro-roles">
              <span>Geophysicist</span>
              <span aria-hidden>/</span>
              <span>Data</span>
              <span aria-hidden>/</span>
              <span>Builder</span>
            </p>
            <div className="psx-hero__headline">
              <GhostType
                base="Hi, I'm Allen."
                linePrefix="I'm "
                completions={ROLES}
                align="left"
                typeSpeed={45}
                streamSpeed={70}
                streamBy="word"
                thinkDelay={600}
                acceptDelay={1200}
                holdDelay={1800}
                clearStyle="select"
                caret="bar"
                hint
                hintLabel="Tab"
                sweep
                loop
                startOnView
                pauseOnHover
                clickToAccept
              />
            </div>
            <span className="psx-hero__intro-rule" />
            <p className="psx-hero__intro-note">
              Exploration geophysics across oil, gas and geothermal: seismic, well logs, and the
              pipelines that turn them into decisions.
            </p>
          </div>
        </GlowCard>
      </div>

      <div className="psx-hero__mid">
        <LanyardBadge
          cardWidth={232}
          strapColor="#f4c518"
          inkColor="#14110f"
          cardColor="#f7f2e6"
          flipButton={false}
          front={
            <div className="badge-front">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE}/img/portrait-480.jpg`} alt="Dimas Syailendra Azis" draggable={false} decoding="async" />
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

      {/* The guide's two lines: the first anchored on the left gutter, the second on the right, so the
          block spans the full measure instead of crowding the left third. TechText fits a word to its
          box, so the short word gets the box width that produces the long word's cap (45.6% of the
          measure, the ratio of their ink widths). */}
      <div className="psx-hero__br">
        <TechText {...TECH} invert lineStyle="solid" strokeWidth={2.4} align="right" color="#14110f" labels={false} text="SYAILENDRA" fontSize={460} intro="metrics" introDuration={1.7} />
      </div>
    </>
  );
}
