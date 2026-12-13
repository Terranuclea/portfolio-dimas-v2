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

/**
 * The search bar, still the first thing on the page — the drawing searches the record, then the
 * page opens out of it: a circle grows from the bar and the story is inside the circle. The event
 * `dsa:ready` tells the story (and the hero copy) that the curtain is going, so the two movements
 * land as one.
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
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
        .to(".preload-meta", { opacity: 0, duration: 0.32, ease: "power2.out" }, 0)
        .to(".preload-guides", { opacity: 0, duration: 0.45, ease: "power2.out" }, 0)
        .to(stage, { scale: 2.4, duration: 0.8, ease: "power2.in" }, 0)
        .to(stage, { opacity: 0, duration: 0.42, ease: "power2.in" }, 0.24);
    };

    const ctx = gsap.context(() => {
      gsap.from(".preload-meta .row", { y: 8, opacity: 0, duration: 0.55, stagger: 0.07, ease: "power2.out" });
      gsap.from(".preload-guides .guide-line", { scaleX: 0, scaleY: 0, duration: 0.8, stagger: 0.05, ease: "power2.out" });
      gsap.from(stage, { scale: 0.92, opacity: 0, duration: 0.55, ease: "power2.out" });
    }, root);

    // The drawing sits at 20,20..660,100 inside the export's 640x80 frame, so
    // the right and bottom of the bar were being sliced off. Re-point the
    // viewBox at the artwork instead of resizing the artwork to the frame.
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
        fitFrame();
        if (counterRef.current) {
          const pct = Math.min(100, Math.round((anim.currentFrame / (anim.totalFrames - 1)) * 100));
          counterRef.current.textContent = String(pct).padStart(3, "0");
        }
        if (!held && anim.currentFrame >= LAST_VISIBLE_FRAME) {
          held = true;
          anim.goToAndStop(LAST_VISIBLE_FRAME, true);
          window.setTimeout(reveal, 130);
        }
      });
      anim.addEventListener("data_failed", () => window.setTimeout(reveal, 500));
    } catch {
      window.setTimeout(reveal, 700);
    }

    const guard = window.setTimeout(() => {
      if (!doneRef.current) reveal();
    }, 6000);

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
        <div className="preload-guides" aria-hidden="true">
          <span className="guide-line g-h" style={{ top: "25%" }} />
          <span className="guide-line g-h" style={{ top: "75%" }} />
          <span className="guide-line g-v" style={{ left: "25%" }} />
          <span className="guide-line g-v" style={{ left: "75%" }} />
          <span className="node" style={{ top: "25%", left: "25%" }} />
          <span className="node" style={{ top: "25%", left: "75%" }} />
          <span className="node" style={{ top: "75%", left: "25%" }} />
          <span className="node" style={{ top: "75%", left: "75%" }} />
        </div>

        <div className="preload-meta mono-sm">
          <div className="row">
            <span>Portfolio / 2026</span>
            <span>Personnel file</span>
          </div>
          <div className="row">
            <span>
              Searching record <span ref={counterRef}>000</span>
            </span>
            <span>Central Java · ID</span>
          </div>
        </div>
      </div>

      <span className="intro-ring" aria-hidden="true" />

      <div className="preload-stage" ref={stageRef}>
        <div className="preload-lottie" ref={lottieRef} aria-hidden="true" />
      </div>
    </div>
  );
}
