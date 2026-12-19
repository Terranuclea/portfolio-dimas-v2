"use client";

import { useEffect, useRef } from "react";

const HEX = "0123456789ABCDEF";

type Props = {
  src: string;
  caption: string;
  meta: string;
};

/**
 * A plate rendered as a live hex dump: one hex digit per cell, taken from the
 * plate's own luminance. Rendered on a canvas so the character field can
 * flicker like a machine reading the record, and tinted to the page's palette
 * (raspberry for the mass, butter for the densest values). The plate is
 * fitted whole — nothing is cropped — so the silhouette stays legible.
 */
export default function AsciiPanel({ src, caption, meta }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Eggplant page: the mass is raspberry, the densest cells burn to butter.
    const ink = [207, 56, 109];
    const red = [247, 211, 123];

    let cell = 9;
    let cols = 0;
    let rows = 0;
    let lum: Float32Array = new Float32Array(0);
    let glyphs: Uint8Array = new Uint8Array(0);
    let raf = 0;
    let timer = 0;
    let visible = true;
    let tick = 0;

    const hash = (i: number, salt: number) => {
      const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const colorFor = (d: number) => {
      const hot = Math.max(0, Math.min(1, (d - 0.62) / 0.38));
      const r = Math.round(ink[0] + (red[0] - ink[0]) * hot);
      const g = Math.round(ink[1] + (red[1] - ink[1]) * hot);
      const b = Math.round(ink[2] + (red[2] - ink[2]) * hot);
      return `rgba(${r},${g},${b},${(0.22 + d * 0.78).toFixed(3)})`;
    };

    const cellBox = (i: number) => ({
      x: (i % cols) * cell,
      y: Math.floor(i / cols) * cell,
    });

    const drawCell = (i: number) => {
      const d = lum[i];
      const { x, y } = cellBox(i);
      ctx.clearRect(x, y, cell, cell);
      if (d < 0.14) return;
      ctx.fillStyle = colorFor(d);
      ctx.fillText(HEX[glyphs[i]], x + cell / 2, y + cell / 2 + 0.5);
    };

    const build = (img: HTMLImageElement) => {
      // Measure the field itself: the figure also holds the caption, and a
      // taller canvas than its box gets squashed by the 100% height rule.
      const rect = (canvas.parentElement ?? wrap).getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      cell = w < 420 ? 5 : 6;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);

      // Bitmap only: the CSS box stays 100% of the field, so the panel can
      // never push the page wider than its column.
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cell}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.clearRect(0, 0, w, h);

      // Sample the plate into one pixel per cell, fitted whole and centred.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.fillStyle = "#f8e8be";
      octx.fillRect(0, 0, cols, rows);

      const scale = Math.min(cols / img.naturalWidth, rows / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      octx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);

      const data = octx.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      glyphs = new Uint8Array(cols * rows);

      // Stretch the tonal range so the paper ground drops out and the plate
      // itself carries the characters.
      const stretch = (v: number) => Math.max(0, Math.min(1, (v - 0.1) / 0.55));

      const base = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const p = i * 4;
        const l = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
        base[i] = stretch(1 - l);
      }

      // Edge emphasis: the plate's own outline carries the silhouette, so give
      // it weight — otherwise the hatching reads as an even mass at cell size.
      const at = (x: number, y: number) =>
        x < 0 || y < 0 || x >= cols || y >= rows ? 0 : base[y * cols + x];

      for (let i = 0; i < cols * rows; i++) {
        const x = i % cols;
        const y = Math.floor(i / cols);
        const gx = at(x + 1, y) - at(x - 1, y);
        const gy = at(x, y + 1) - at(x, y - 1);
        const edge = Math.min(1, Math.hypot(gx, gy) * 1.5);
        // Edges only count inside the plate: letting them fall on the paper
        // would fill the gaps between fingers and weld them together.
        const d = base[i] < 0.14 ? 0 : Math.min(1, base[i] * 0.85 + edge * 0.6);
        lum[i] = d;
        glyphs[i] = Math.min(15, Math.floor(d * 16));
      }

      for (let i = 0; i < lum.length; i++) drawCell(i);
    };

    const flicker = () => {
      if (!visible || document.hidden) {
        timer = window.setTimeout(flicker, 400);
        return;
      }
      tick += 1;
      const count = Math.max(3, Math.round(lum.length * 0.02));
      for (let n = 0; n < count; n++) {
        const i = Math.floor(hash(tick * 97 + n, tick) * lum.length);
        glyphs[i] = Math.floor(hash(i, tick) * 16);
        drawCell(i);
      }
      timer = window.setTimeout(flicker, 110 + hash(tick, 3) * 90);
    };

    const img = new Image();
    img.src = src;
    img.onload = () => {
      build(img);
      if (!reduced) flicker();
    };

    const onResize = () => {
      if (!img.complete || !img.naturalWidth) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => build(img));
    };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas.parentElement ?? wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: "120px" }
    );
    io.observe(wrap);

    return () => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [src]);

  return (
    <figure className="ascii-figure" ref={wrapRef}>
      <div className="ascii-field">
        <canvas ref={canvasRef} aria-hidden="true" />
        <span className="ascii-scan" aria-hidden="true" />
        <span className="ascii-vignette" aria-hidden="true" />
      </div>
      <figcaption className="mono-sm faint ascii-cap">
        <span>{caption}</span>
        <span>{meta}</span>
      </figcaption>
    </figure>
  );
}
