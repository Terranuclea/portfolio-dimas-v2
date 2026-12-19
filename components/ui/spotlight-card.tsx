"use client";

import React, { useEffect, useRef, ReactNode } from "react";

/**
 * Spotlight card (from the supplied `box.txt`): the card's background, its border and a blurred halo
 * are all one radial gradient whose centre is the pointer, `background-attachment: fixed` keeping it
 * in viewport coordinates so the light tracks the cursor across the card rather than sliding with it.
 *
 * Two changes from the supplied source, both to fit this site rather than to change its behaviour:
 * - `glowColor` gains `accent`, the site's raspberry (#cf386d is 339deg, not the supplied 0deg
 *   red), and `style` is accepted so the shadowed defaults (--saturation, --lightness, --backdrop)
 *   can be toned to warm paper. Without a style prop the card is stuck at a 100%-saturation spot
 *   that floods the paper theme.
 * - `GlowCardProps` is exported; the supplied file exported only the component.
 */
export interface GlowCardProps {
  children?: ReactNode;
  className?: string;
  glowColor?: "blue" | "purple" | "green" | "red" | "orange" | "accent";
  size?: "sm" | "md" | "lg";
  width?: string | number;
  height?: string | number;
  /** When true, ignores `size` and uses `width`/`height` or `className` */
  customSize?: boolean;
  /** Merged over the computed background/border vars, for host theming */
  style?: React.CSSProperties;
}

const glowColorMap = {
  blue: { base: 220, spread: 200 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
  // The site accent: #cf386d, hue 339. The hue swings with the pointer's x fraction, so the spread has
  // to stay narrow or the rim walks off the raspberry family and turns orange halfway across the card.
  accent: { base: 339, spread: 16 },
};

const sizeMap = {
  sm: "w-48 h-64",
  md: "w-64 h-80",
  lg: "w-80 h-96",
};

const GlowCard: React.FC<GlowCardProps> = ({
  children,
  className = "",
  glowColor = "accent",
  size = "md",
  width,
  height,
  customSize = false,
  style,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const { base, spread } = glowColorMap[glowColor];

  useEffect(() => {
    const syncPointer = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;

      if (cardRef.current) {
        const el = cardRef.current;
        el.style.setProperty("--x", x.toFixed(2));
        el.style.setProperty("--xp", (x / window.innerWidth).toFixed(2));
        el.style.setProperty("--y", y.toFixed(2));
        el.style.setProperty("--yp", (y / window.innerHeight).toFixed(2));
        // The border itself carries the glow. The supplied file paints it with a pair of masked
        // pseudo-elements whose `mask-composite: intersect` resolves to nothing here - both offsets
        // were measured as unchanged pixels against the plain border, so the rim never lit. The ring
        // colour is the same formula as `--hue`, written straight onto the border and one soft
        // shadow, which cannot fail silently.
        const hue = base + (x / window.innerWidth) * spread;
        el.style.setProperty("--rim", `hsl(${hue.toFixed(1)} 100% 52%)`);
        el.style.setProperty("--rim-soft", `hsl(${hue.toFixed(1)} 100% 52% / 0.5)`);
      }
    };

    document.addEventListener("pointermove", syncPointer);
    return () => document.removeEventListener("pointermove", syncPointer);
  }, []);

  const getSizeClasses = () => {
    if (customSize) {
      return "";
    }
    return sizeMap[size];
  };

  const getInlineStyles = () => {
    // The custom properties are not in React's CSSProperties, and width/height are assigned below, so
    // the object carries an index signature rather than fighting the type at every assignment.
    const baseStyles: React.CSSProperties & Record<string, string | number> = {
      "--base": base,
      "--spread": spread,
      "--radius": "14",
      "--border": "2",
      "--backdrop": "rgb(61 28 79 / 0.72)",
      "--backup-border": "rgb(247 211 123 / 0.14)",
      "--size": "240",
      // The border glow needs a far larger radius than the background wash. Sharing one size meant the
      // rim - 172px from a pointer at the card's centre - sat outside a 180px gradient and lit at about
      // 4%, which is why the border read as a flat hairline.
      "--border-spot": "560",
      "--outer": "1",
      // The background wash gets its own saturation/lightness: setting the shared `--saturation` and
      // `--lightness` toned the background down but it also fed the border pseudo-elements, which
      // read those same variables - the glowing border the component is known for came out almost
      // white and did not read at all. The pseudos keep their own defaults (100% / 50%).
      "--bg-saturation": "75",
      "--bg-lightness": "50",
      "--border-size": "calc(var(--border, 2) * 1px)",
      "--spotlight-size": "calc(var(--size, 150) * 1px)",
      "--hue": "calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))",
      backgroundImage: `radial-gradient(
        var(--spotlight-size) var(--spotlight-size) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--bg-saturation, 100) * 1%) calc(var(--bg-lightness, 70) * 1%) / var(--bg-spot-opacity, 0.5)), transparent
      )`,
      backgroundColor: "var(--backdrop, transparent)",
      backgroundSize: "calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)))",
      backgroundPosition: "50% 50%",
      backgroundAttachment: "fixed",
      border: "var(--border-size) solid var(--backup-border)",
      // after the shorthand, so the pointer colour wins over the flat fallback border
      borderColor: "var(--rim-soft, var(--backup-border))",
      boxShadow: "0 0 22px -6px var(--rim-soft, transparent)",
      position: "relative" as const,
      touchAction: "none" as const,
      ...style,
    };

    if (width !== undefined) {
      baseStyles.width = typeof width === "number" ? `${width}px` : width;
    }
    if (height !== undefined) {
      baseStyles.height = typeof height === "number" ? `${height}px` : height;
    }

    return baseStyles;
  };

  const beforeAfterStyles = `
    [data-glow]::before,
    [data-glow]::after {
      pointer-events: none;
      content: "";
      position: absolute;
      inset: calc(var(--border-size) * -1);
      border: var(--border-size) solid transparent;
      border-radius: calc(var(--radius) * 1px);
      background-attachment: fixed;
      background-size: calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)));
      background-repeat: no-repeat;
      background-position: 50% 50%;
      mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
      mask-clip: padding-box, border-box;
      mask-composite: intersect;
    }

    [data-glow]::before {
      background-image: radial-gradient(
        calc(var(--border-spot, 300) * 1px) calc(var(--border-spot, 300) * 1px) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--saturation, 45) * 1%) calc(var(--lightness, 45) * 1%) / var(--border-spot-opacity, 1)), transparent 100%
      );
      filter: brightness(1.35);
    }

    [data-glow]::after {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.5) calc(var(--spotlight-size) * 0.5) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(0 100% 100% / var(--border-light-opacity, 0.5)), transparent 100%
      );
    }

    [data-glow] [data-glow] {
      position: absolute;
      inset: 0;
      will-change: filter;
      opacity: var(--outer, 1);
      border-radius: calc(var(--radius) * 1px);
      border-width: calc(var(--border-size) * 20);
      filter: blur(calc(var(--border-size) * 10));
      background: none;
      pointer-events: none;
      border: none;
    }

    [data-glow] > [data-glow]::before {
      inset: -10px;
      border-width: 10px;
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: beforeAfterStyles }} />
      <div
        ref={cardRef}
        data-glow
        style={getInlineStyles()}
        className={`
          ${getSizeClasses()}
          ${!customSize ? "aspect-[3/4]" : ""}
          rounded-2xl
          relative
          grid
          grid-rows-[1fr_auto]
          p-4
          gap-4
          backdrop-blur-[5px]
          ${className}
        `}
      >
        <div ref={innerRef} data-glow></div>
        {children}
      </div>
    </>
  );
};

export { GlowCard };
export default GlowCard;
