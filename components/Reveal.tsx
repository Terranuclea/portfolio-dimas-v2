"use client";

/**
 * Reveal — the one piece of scroll behaviour the page sections need.
 *
 * The story owns the top 800vh and runs its own loop; below it, sections are plain
 * HTML. This marks every direct child of a `.section` and lights it up as it enters,
 * so the page does not sit still while the wheel turns.
 *
 * ponytail: one IntersectionObserver, no tween library. The story already animates
 * itself, so nothing here touches transform on anything the story owns.
 */

import { useEffect } from "react";

const REVEAL = "section.section > *";
const WIPE = "h1, h2, h3, .statement, .display, .contact-big, .eyebrow-row";

export default function Reveal() {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL));
    for (const el of targets) {
      if (el.dataset.rv) continue;
      el.dataset.rv = "1";
      const sibs = el.parentElement ? Array.from(el.parentElement.children) : [el];
      el.style.setProperty("--rv-i", String(Math.min(5, Math.max(0, sibs.indexOf(el)))));
      el.classList.add("rv", el.matches(WIPE) ? "rv-wipe" : "rv-rise");
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("rv-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.06 },
    );
    targets.forEach((t) => io.observe(t));
    if (reduced) targets.forEach((t) => t.classList.add("rv-in"));

    return () => io.disconnect();
  }, []);

  return null;
}
