"use client";

import * as React from "react";
import CipherReveal from "./CipherReveal";
import TechText from "./TechText";
import LanyardBadge from "./ui/lanyard-badge";
import LoopingLogos, { type LogoLoopItem } from "./ui/looping-logos";
import { profile } from "../content/profile";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";

/**
 * The stack, in the order he actually meets it: geoscience tooling first, then the AI and data
 * layer, then build and deploy. Logos are the official Simple Icons marks (public/logos).
 * Only tools named in the profile, the certifications or the repository are listed — nothing here
 * is aspirational.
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

const DISCIPLINES = ["Geoscience & Exploration", "AI & Agent Systems", "Data & Automation", "Field Safety"];

/**
 * The hero backdrop: a survey grid the cursor disturbs.
 *
 * Nodes are held in a flat array with a heat value. A pointer sample heats the nodes around it; the
 * heat decays every frame, and the same heat value both pushes a node off its station and tints the
 * four segments that meet it. The loop parks itself the moment every node is cold, so a still page
 * burns no frames.
 */
function CursorGrid({ className = "" }: { className?: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CELL = 64;
    const REACH = 170;
    const PUSH = 15;

    let cols = 0;
    let rows = 0;
    let W = 0;
    let H = 0;
    let heat = new Float32Array(0);
    let ptr = { x: -1e5, y: -1e5 };
    let ptrHot = false;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = host.clientWidth;
      H = host.clientHeight;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / CELL) + 1;
      rows = Math.ceil(H / CELL) + 1;
      heat = new Float32Array(cols * rows);
      draw();
    };

    const nodeAt = (i: number, j: number) => {
      const idx = j * cols + i;
      const h = heat[idx] || 0;
      const bx = (i - (cols - 1) / 2) * CELL + W / 2;
      const by = (j - (rows - 1) / 2) * CELL + H / 2;
      if (h <= 0.002) return { x: bx, y: by, h: 0 };
      const dx = bx - ptr.x;
      const dy = by - ptr.y;
      const d = Math.hypot(dx, dy) || 1;
      const push = h * h * PUSH;
      return { x: bx + (dx / d) * push, y: by + (dy / d) * push, h };
    };

    const draw = () => {
      const ink = "rgba(20,17,15,0.13)";
      const red = "183,53,63";
      ctx.clearRect(0, 0, W, H);

      // segments, drawn twice: the quiet grid, then the heated ones over the top
      const stroke = (hot: boolean) => {
        ctx.lineWidth = hot ? 1.25 : 1;
        ctx.setLineDash(hot ? [] : [3, 5]);
        for (let j = 0; j < rows; j++) {
          ctx.beginPath();
          for (let i = 0; i < cols; i++) {
            const n = nodeAt(i, j);
            const a = hot ? Math.min(0.85, n.h * 1.5) : n.h > 0.002 ? 0 : 1;
            if (!hot && n.h > 0.002) continue;
            if (!hot) ctx.strokeStyle = ink;
            i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y);
            void a;
          }
          if (hot) ctx.strokeStyle = `rgba(${red},0.5)`;
          ctx.stroke();
        }
        for (let i = 0; i < cols; i++) {
          ctx.beginPath();
          for (let j = 0; j < rows; j++) {
            const n = nodeAt(i, j);
            if (!hot && n.h > 0.002) continue;
            j === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y);
          }
          if (hot) ctx.strokeStyle = `rgba(${red},0.5)`;
          ctx.stroke();
        }
      };

      stroke(false);
      // the hot pass is per-segment so a moving cursor leaves a warm trail, not a solid sheet
      ctx.lineWidth = 1.3;
      ctx.setLineDash([]);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = nodeAt(i, j);
          const b = nodeAt(i + 1, j);
          const h = Math.max(a.h, b.h);
          if (h < 0.02) continue;
          ctx.strokeStyle = `rgba(${red},${Math.min(0.72, h * 0.9)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows - 1; j++) {
          const a = nodeAt(i, j);
          const b = nodeAt(i, j + 1);
          const h = Math.max(a.h, b.h);
          if (h < 0.02) continue;
          ctx.strokeStyle = `rgba(${red},${Math.min(0.72, h * 0.9)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // stations: diamonds, red where the survey is live
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const n = nodeAt(i, j);
          const r = 2.2 + n.h * 3.4;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y - r);
          ctx.lineTo(n.x + r, n.y);
          ctx.lineTo(n.x, n.y + r);
          ctx.lineTo(n.x - r, n.y);
          ctx.closePath();
          ctx.fillStyle = n.h > 0.02 ? `rgba(${red},${Math.min(1, 0.35 + n.h * 0.8)})` : "rgba(183,53,63,0.32)";
          ctx.fill();
        }
      }
    };

    const hot = () => {
      let any = false;
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] > 0.002) {
          heat[i] *= 0.9;
          any = true;
        } else if (heat[i] !== 0) {
          heat[i] = 0;
        }
      }
      return any;
    };

    const loop = () => {
      raf = 0;
      if (!visible) return;
      if (ptrHot) {
        const c = Math.floor(ptr.x / CELL);
        const r = Math.floor(ptr.y / CELL);
        const span = Math.ceil(REACH / CELL);
        for (let j = r - span; j <= r + span; j++) {
          for (let i = c - span; i <= c + span; i++) {
            if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
            const n = nodeAt(i, j);
            const d = Math.hypot(n.x - ptr.x, n.y - ptr.y);
            const want = Math.max(0, 1 - d / REACH);
            const idx = j * cols + i;
            if (want > heat[idx]) heat[idx] = want;
          }
        }
        ptrHot = false;
      }
      draw();
      if (hot()) raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      ptr = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      ptrHot = true;
      wake();
    };
    const onLeave = () => {
      ptr = { x: -1e5, y: -1e5 };
    };

    resize();
    if (reduce) {
      draw();
      return;
    }

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(host);

    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

export default function Hero() {
  // The preloader covers the screen for a couple of seconds. Cipher lines that decode behind the
  // curtain are wasted, so they wait for `dsa:ready` (the same handshake the old WebGL story used)
  // and start the moment the page opens. The timer is the floor: a line that never decodes is worse
  // than one that decodes a beat early.
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    if (ready) return;
    const on = () => setReady(true);
    window.addEventListener("dsa:ready", on);
    const floor = window.setTimeout(on, 2600);
    return () => {
      window.removeEventListener("dsa:ready", on);
      window.clearTimeout(floor);
    };
  }, [ready]);

  const gate = ready ? 0 : 60000;

  return (
    <section id="top" className="hero">
      <CursorGrid className="hero__canvas" />

      <div className="hero__grid">
        <div className="hero__lede">
          <p className="hero__eyebrow">
            <span>Geophysical Engineering</span>
            <span>UPN Veteran Yogyakarta</span>
          </p>

          <div className="hero__name">
            <TechText text="DIMAS" fontSize={104} />
            <TechText text="SYAILENDRA AZIS" fontSize={62} />
          </div>

          <CipherReveal
            as="h1"
            className="hero__catch"
            text="Geophysics reads the rock — oil, gas and geothermal."
            speed={26}
            delay={gate + 520}
          />

          <CipherReveal
            as="p"
            className="hero__sub"
            text={profile.headline}
            speed={12}
            delay={gate + 780}
            noise={0.3}
          />

          <CipherReveal
            as="p"
            className="hero__bio"
            text="Bachelor of Geological / Geophysical Engineering at UPN Veteran Yogyakarta, working between field data and code: seismic and well data in, geospatial models and agent systems out. National and international paper and business-case competitor, pointed at energy exploration and geothermal."
            speed={9}
            delay={gate + 980}
            noise={0.36}
          />

          <div className="hero__actions">
            <a className="hero__cta" href="#contact">
              Contact
            </a>
            <a className="hero__cta hero__cta--ghost" href="#credentials">
              Credentials
            </a>
          </div>

          <ul className="hero__disciplines">
            {DISCIPLINES.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        <div className="hero__badge">
          <LanyardBadge
            height="clamp(440px, 66vh, 760px)"
            cardWidth={268}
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

        <div className="hero__stack">
          <p className="hero__label">Stack in use</p>
          <LoopingLogos items={STACK} rowHeight={72} hold={1.5} />
        </div>
      </div>

      <a className="hero__scroll" href="#credentials">
        <span>Scroll</span>
      </a>
    </section>
  );
}
