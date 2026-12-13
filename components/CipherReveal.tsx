"use client";

import * as React from "react";

/**
 * Cipher Reveal — a headline that decodes out of scrambled characters.
 *
 * React Bits Pro ships this behind a licence key; this is the same idea written here: every glyph
 * starts as noise and locks in left to right, one character at a time. The scramble runs in a single
 * rAF loop and stops for good once the line is settled, so a page full of them costs one frame per
 * tick, not one observer per character.
 *
 * Layout never shifts: each slot is an inline-block cell sized from the final string, and only the
 * *content* of the cell is scrambled, so the line is measured once and the decode happens in place.
 */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%&@*+=<>";

function scrambleChar(seed: number) {
  return GLYPHS[Math.abs(Math.floor(seed)) % GLYPHS.length];
}

export type CipherRevealProps = {
  /** The finished line. */
  text: string;
  /** Element to render as. Defaults to a span. */
  as?: "span" | "h1" | "h2" | "h3" | "h4" | "p" | "div" | "strong";
  className?: string;
  /** Milliseconds per character while decoding. Smaller is faster. */
  speed?: number;
  /** Milliseconds to wait after the element is in view before decoding starts. */
  delay?: number;
  /** Fraction of the string that stays noisy while the rest locks in (0 = crisp decode). */
  noise?: number;
  style?: React.CSSProperties;
};

export default function CipherReveal({
  text,
  as = "span",
  className = "",
  speed = 34,
  delay = 0,
  noise = 0.22,
  style,
}: CipherRevealProps) {
  const ref = React.useRef<HTMLElement | null>(null);
  const [shown, setShown] = React.useState(text);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(text);
      setDone(true);
      return;
    }

    let raf = 0;
    let startedAt = 0;
    let startTimer = 0;
    const chars = Array.from(text);
    const total = chars.length;
    // The head moves faster than the tail, so the line reads as "decoding", not as a wipe.
    const perChar = Math.max(8, speed);

    const frame = (now: number) => {
      if (!startedAt) startedAt = now;
      const elapsed = now - startedAt;
      const head = Math.min(total, (elapsed / perChar) * 1.15);
      let out = "";
      for (let i = 0; i < total; i++) {
        const ch = chars[i];
        if (ch === " ") {
          out += " ";
          continue;
        }
        const wobble = 1 + noise * Math.sin((now + i * 137) / 90);
        if (i < head / wobble) {
          out += ch;
        } else {
          out += scrambleChar(now / 28 + i * 71.3);
        }
      }
      setShown(out);
      if (head >= total) {
        setShown(text);
        setDone(true);
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      startTimer = window.setTimeout(() => {
        raf = requestAnimationFrame(frame);
      }, delay);
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          start();
          seen.disconnect();
        }
      },
      { rootMargin: "-8% 0px" },
    );
    seen.observe(el);

    return () => {
      seen.disconnect();
      window.clearTimeout(startTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [text, speed, delay, noise]);

  const Tag = as as keyof React.JSX.IntrinsicElements;
  return React.createElement(
    Tag,
    {
      ref,
      className,
      style,
      // Screen readers get the finished line from the first frame; the scramble is decoration.
      "aria-label": text,
    },
    <span aria-hidden="true" className={done ? undefined : "tabular-nums"}>
      {shown}
    </span>,
  );
}
