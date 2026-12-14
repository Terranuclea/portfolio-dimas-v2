"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import lottie, { type AnimationItem } from "lottie-web";

const GATE_KEY = "dsa-gate-v2";
const ASSET_BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas-v2";

// The composition fades itself out from frame 192; hold on the last frame that
// still shows the bar, so the reveal has something to open out of.
const LAST_VISIBLE_FRAME = 188;

// Ink bounds of the bar in the export's coordinate space.
const FRAME = "20 20 640 80";

// A loader that lies is worse than no loader: cap how long the page waits on a slow network, and
// keep the curtain up long enough that the bar is not a blink.
const ASSET_BUDGET_MS = 4200;
const FLOOR_MS = 900;

/**
 * The search bar, still the first thing on the page, and now nothing else: one bar, no corner meta,
 * no guide lines. It is also a real loader: the curtain does not open until the browser has decoded
 * every image the page has already put in the document (the nine certificate prints, the portrait)
 * and the fonts are ready. The event `dsa:ready` tells the hero that the curtain is going, so the
 * two movements land as one.
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const exitingRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const holder = lottieRef.current;
    if (!root || !stage || !holder) return;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      sessionStorage.setItem(GATE_KEY, "1");
      document.body.style.overflow = "";
      root.style.display = "none";
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const already = sessionStorage.getItem(GATE_KEY) === "1";

    if (reduced || already) {
      root.style.display = "none";
      // Same handshake as a real reveal, so the story never waits on a curtain that will not open.
      window.dispatchEvent(new Event("dsa:ready"));
      finish();
      return;
    }

    document.body.style.overflow = "hidden";

    let anim: AnimationItem | null = null;
    let exitTl: gsap.core.Timeline | null = null;
    // goToAndStop re-fires enterFrame, so this has to be set before the call.
    let held = false;
    const started = performance.now();
    let assetsDone = false;

    const reveal = () => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("dsa:ready"));

      const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 48;
      const hole = { r: 0 };

      exitTl = gsap.timeline({ onComplete: finish });
      exitTl
        .to(
          hole,
          {
            r: radius,
            duration: 1,
            ease: "power4.inOut",
            onUpdate: () => root.style.setProperty("--hole", `${hole.r}px`),
          },
          0
        )
        .to(".intro-ring", { opacity: 1, duration: 0.2 }, 0)
        .to(stage, { scale: 2.4, duration: 0.8, ease: "power2.in" }, 0)
        .to(stage, { opacity: 0, duration: 0.42, ease: "power2.in" }, 0.24);
    };

    const openWhenReady = () => {
      // The bar has done its search AND the page has its pixels: only then does the curtain go.
      if (!held || !assetsDone || exitingRef.current) return;
      const wait = Math.max(0, FLOOR_MS - (performance.now() - started));
      window.setTimeout(reveal, wait + 90);
    };

    const ctx = gsap.context(() => {
      gsap.from(stage, { scale: 0.92, opacity: 0, duration: 0.55, ease: "power2.out" });
    }, root);

    // Assets already in the document are the ones the visitor would otherwise meet half-drawn
    // during the first scroll: decode them now, while the curtain is still down. The budget keeps a
    // slow phone from staring at a loader that never ends.
    const assets = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      ...Array.from(document.images).map((img) =>
        typeof img.decode === "function" ? img.decode().catch(() => undefined) : Promise.resolve(undefined)
      ),
    ]);
    Promise.race([
      assets,
      new Promise((resolve) => window.setTimeout(resolve, ASSET_BUDGET_MS)),
    ]).then(() => {
      assetsDone = true;
      openWhenReady();
    });

    // The drawing sits at 20,20..660,100 inside the export's 640x80 frame, so
    // the right and bottom of the bar were being sliced off. Re-point the
    // viewBox at the artwork instead of resizing the artwork to the frame.
    // It runs on load and on resize only: patching the SVG on every animation
    // frame was what made the bar stutter.
    const fitFrame = () => {
      const svg = holder.querySelector("svg");
      if (!svg) return;
      if (svg.getAttribute("viewBox") !== FRAME) svg.setAttribute("viewBox", FRAME);
      // The export also carries a clip rect the size of its own frame, which is
      // what actually sliced the right cap and the bottom edge of the bar.
      const clip = svg.querySelector("#__lottie_element_2 rect");
      if (clip && clip.getAttribute("width") !== "1400") {
        clip.setAttribute("x", "-40");
        clip.setAttribute("y", "-40");
        clip.setAttribute("width", "1400");
        clip.setAttribute("height", "200");
      }
    };

    try {
      anim = lottie.loadAnimation({
        container: holder,
        renderer: "svg",
        loop: false,
        autoplay: true,
        path: `${ASSET_BASE}/lottie/search-loader.json`,
      });
      anim.setSpeed(2.2);
      anim.addEventListener("DOMLoaded", fitFrame);
      window.addEventListener("resize", fitFrame);
      anim.addEventListener("enterFrame", () => {
        if (!anim) return;
        if (!held && anim.currentFrame >= LAST_VISIBLE_FRAME) {
          held = true;
          anim.goToAndStop(LAST_VISIBLE_FRAME, true);
          openWhenReady();
        }
      });
      anim.addEventListener("data_failed", () => window.setTimeout(reveal, 500));
    } catch {
      window.setTimeout(reveal, 700);
    }

    const guard = window.setTimeout(() => {
      if (!doneRef.current) reveal();
    }, ASSET_BUDGET_MS + 1600);

    const onVisibility = () => {
      if (document.hidden && !doneRef.current) reveal();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(guard);
      window.removeEventListener("resize", fitFrame);
      document.removeEventListener("visibilitychange", onVisibility);
      exitTl?.kill();
      anim?.destroy();
      ctx.revert();
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div id="preloader" ref={rootRef} aria-hidden="true">
      <div className="intro-curtain">
      </div>

      <span className="intro-ring" aria-hidden="true" />

      <div className="preload-stage" ref={stageRef}>
        <div className="preload-lottie" ref={lottieRef} aria-hidden="true" />
      </div>
    </div>
  );
}
