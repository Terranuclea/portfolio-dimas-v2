"use client";

import * as React from "react";

/**
 * Ghost Type — "a headline that writes itself with AI-style ghost completions".
 *
 * Written from the React Bits Pro API surface (pro.reactbits.dev/docs/components/ghost-type) because
 * the registry needs a REACTBITS_LICENSE_KEY this project does not have; prop names, defaults and
 * phase order follow that spec, the colours come from the site tokens.
 *
 * Cycle: type the base line -> think -> stream a ghost ending (dimmed) -> accept it (solid, accent
 * sweep) -> hold -> clear it -> next ending. One timer is live at a time: each phase schedules
 * exactly the next transition, so a paused or parked headline costs nothing.
 */

type CaretShape = "bar" | "block" | "underscore";
type ClearStyle = "select" | "backspace";
type Phase = "typing" | "streaming" | "holding" | "clearing" | "done";

export type GhostTypeHandle = {
  /** Take the pending suggestion now. */
  accept: () => void;
  /** Skip to the next ending. */
  next: () => void;
  /** Type it all again from the first ending. */
  restart: () => void;
};

type GhostTypeProps = {
  /** The line that types once and stays. */
  base?: string;
  /** The endings that keep being rewritten, in order. */
  completions: string[];
  /** Static text that opens the role line and never re-types, e.g. "I'm ". */
  linePrefix?: string;
  typeSpeed?: number;
  streamSpeed?: number;
  streamBy?: "word" | "char";
  thinkDelay?: number;
  acceptDelay?: number;
  holdDelay?: number;
  clearStyle?: ClearStyle;
  caret?: CaretShape;
  caretBlink?: boolean;
  hint?: boolean;
  hintLabel?: string;
  sweep?: boolean;
  loop?: boolean;
  startOnView?: boolean;
  pauseOnHover?: boolean;
  clickToAccept?: boolean;
  paused?: boolean;
  align?: "left" | "center" | "right";
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  className?: string;
  style?: React.CSSProperties;
  onAccept?: (completion: string, index: number) => void;
  /** React 19 hands `ref` through as a normal prop. */
  ref?: React.Ref<GhostTypeHandle>;
};

export default function GhostType({
  base = "",
  completions,
  linePrefix,
  typeSpeed = 45,
  streamSpeed = 70,
  streamBy = "word",
  thinkDelay = 600,
  acceptDelay = 1200,
  holdDelay = 1800,
  clearStyle = "select",
  caret = "bar",
  caretBlink = true,
  hint = true,
  hintLabel = "Tab",
  sweep = true,
  loop = true,
  startOnView = true,
  pauseOnHover = true,
  clickToAccept = true,
  paused = false,
  align = "center",
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  className,
  style,
  onAccept,
  ref,
}: GhostTypeProps) {
  const rootRef = React.useRef<HTMLHeadingElement>(null);
  const [started, setStarted] = React.useState(!startOnView);
  const [reduced, setReduced] = React.useState(false);
  const [hover, setHover] = React.useState(false);

  const [phase, setPhase] = React.useState<Phase>("typing");
  const [typed, setTyped] = React.useState(0);
  const [index, setIndex] = React.useState(0);
  const [streamed, setStreamed] = React.useState(0);
  /** The ending is committed: full text, solid ink (through hold and clear). */
  const [solid, setSolid] = React.useState(false);
  const [sweepOn, setSweepOn] = React.useState(false);

  // Imperative handlers read these, so they never close over a stale phase or index.
  const cur = React.useRef({ phase, index, streamed, target: completions[0] ?? "" });
  cur.current = { phase, index, streamed, target: completions[index] ?? "" };
  const acceptCb = React.useRef(onAccept);
  acceptCb.current = onAccept;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (!startOnView || started) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [startOnView, started]);

  const hold = paused || (pauseOnHover && hover);

  React.useEffect(() => {
    if (!started || reduced || hold || phase === "done") return;
    const target = completions[index] ?? "";
    // Typing and word streaming wobble like a person, not like a metronome.
    const jitter = (ms: number) => ms * (0.68 + Math.random() * 0.64);
    let delay = -1;
    let act: () => void = () => {};

    if (phase === "typing") {
      if (typed < base.length) {
        delay = jitter(typeSpeed);
        act = () => setTyped((n) => n + 1);
      } else {
        delay = thinkDelay;
        act = () => setPhase("streaming");
      }
    } else if (phase === "streaming") {
      if (streamed < target.length) {
        const wordStart = streamed === 0 || target[streamed - 1] === " ";
        delay = streamBy === "char" || !wordStart ? jitter(streamSpeed / 3) : streamSpeed;
        act = () => setStreamed((n) => n + 1);
      } else {
        delay = acceptDelay;
        act = () => {
          setSolid(true);
          setSweepOn(sweep);
          setPhase("holding");
          acceptCb.current?.(target, index);
        };
      }
    } else if (phase === "holding") {
      delay = holdDelay;
      act = () => {
        setSweepOn(false);
        setPhase("clearing");
      };
    } else if (phase === "clearing") {
      if (clearStyle === "backspace" && streamed > 0) {
        delay = jitter(typeSpeed * 0.55);
        act = () => setStreamed((n) => n - 1);
      } else {
        delay = clearStyle === "select" ? 320 : 90;
        act = () => {
          const nextIndex = index + 1;
          if (nextIndex >= completions.length && !loop) {
            setPhase("done");
            return;
          }
          setIndex(nextIndex % completions.length);
          setStreamed(0);
          setSolid(false);
          setPhase("typing");
        };
      }
    }

    if (delay < 0) return;
    const id = window.setTimeout(act, delay);
    return () => window.clearTimeout(id);
  }, [
    started,
    reduced,
    hold,
    phase,
    typed,
    index,
    streamed,
    base,
    completions,
    typeSpeed,
    streamSpeed,
    streamBy,
    thinkDelay,
    acceptDelay,
    holdDelay,
    clearStyle,
    sweep,
    loop,
  ]);

  const accept = React.useCallback(() => {
    const { target, phase: p } = cur.current;
    if (!target) return;
    if (p === "typing" || p === "streaming") {
      setStreamed(target.length);
      setSolid(true);
      setSweepOn(sweep);
      setPhase("holding");
      acceptCb.current?.(target, cur.current.index);
      return;
    }
    if (p === "holding") setPhase("clearing");
  }, [sweep]);

  const next = React.useCallback(() => {
    const n = cur.current.index + 1;
    if (n >= completions.length && !loop) {
      setStreamed(cur.current.target.length);
      setSolid(true);
      setPhase("holding");
      return;
    }
    setIndex(n % Math.max(1, completions.length));
    setStreamed(0);
    setSolid(false);
    setSweepOn(false);
    setPhase("typing");
  }, [completions.length, loop]);

  // `restart` only needs the handles above, so it can stay a plain function.
  const restart = () => {
    setIndex(0);
    setTyped(0);
    setStreamed(0);
    setSolid(false);
    setSweepOn(false);
    setPhase("typing");
  };

  React.useImperativeHandle(ref, () => ({ accept, next, restart }), [accept, next]);

  const target = completions[index] ?? "";
  const shownBase = reduced ? base : base.slice(0, typed);
  const shownEnding = reduced ? completions[completions.length - 1] ?? target : target.slice(0, streamed);
  const idle = caretBlink && !reduced && (phase === "typing" || phase === "streaming");

  return (
    <h2
      ref={rootRef}
      className={["ghost-type", className].filter(Boolean).join(" ")}
      style={{
        textAlign: align,
        fontSize: fontSize ? `${fontSize}px` : undefined,
        fontWeight,
        lineHeight,
        letterSpacing: letterSpacing !== undefined ? `${letterSpacing}em` : undefined,
        ...style,
      }}
      aria-label={`${base} ${completions.join(", ")}`}
      data-phase={phase}
      data-index={index}
      data-typed={typed}
      data-streamed={streamed}
      data-solid={solid ? "1" : "0"}
      onMouseEnter={pauseOnHover ? () => setHover(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setHover(false) : undefined}
      onClick={
        clickToAccept
          ? () => {
              const p = cur.current.phase;
              if (p === "holding" || p === "clearing") next();
              else accept();
            }
          : undefined
      }
    >
      <span className="ghost-type__line" aria-hidden="true">
        {shownBase}
      </span>
      <span className="ghost-type__line ghost-type__line--role" aria-hidden="true">
        {linePrefix ? <span className="ghost-type__prefix">{linePrefix}</span> : null}
        <span className={solid ? "ghost-type__ending is--solid" : "ghost-type__ending"}>
          {solid ? (
            <span className={["ghost-type__sweep", sweepOn ? "is--on" : ""].filter(Boolean).join(" ")}>{shownEnding}</span>
          ) : (
            shownEnding
          )}
        </span>
        {!reduced && (
          <span className={`ghost-type__caret${idle ? " is--blink" : ""}`} data-shape={caret} />
        )}
        {!reduced && hint && phase === "holding" && solid ? (
          <span className="ghost-type__hint">
            <kbd>{hintLabel}</kbd>
          </span>
        ) : null}
      </span>
    </h2>
  );
}
