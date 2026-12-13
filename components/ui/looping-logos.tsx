"use client";

/**
 * Logo loop — the Osmo "looping words with GSAP" pattern, carrying logos instead of words.
 *
 * The original moves a `ul` by `yPercent` and, once it gets near the end, re-appends the first item
 * and re-snaps the list so the loop never shows a seam. The selector box animates its width to the
 * item that has just landed in the window, which is what makes it read as a machine indexing a rack
 * rather than a marquee.
 *
 * Adapted for this portfolio: each row is a tech-stack logo plus its name, colours come from the
 * site's tokens, and the loop parks itself when it is scrolled out of view.
 *
 * Pattern credit: Osmo (https://www.osmo.supply/).
 */

import React, { useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";

export type LogoLoopItem = { label: string; src: string };

interface LoopingLogosProps {
  items: LogoLoopItem[];
  /** Row height in px. Sets the window and the per-step travel. */
  rowHeight?: number;
  /** Milliseconds a row holds before the next one steps up. */
  hold?: number;
}

export const LoopingLogos: React.FC<LoopingLogosProps> = ({ items, rowHeight = 68, hold = 1.6 }) => {
  const wordListRef = useRef<HTMLUListElement>(null);
  const edgeElementRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const totalWords = items.length;
  const wordHeight = 100 / totalWords;

  const updateEdgeWidth = useCallback(() => {
    const wordList = wordListRef.current;
    const edgeElement = edgeElementRef.current;
    if (!wordList || !edgeElement) return;

    const centerWordIndex = (currentIndexRef.current + 1) % totalWords;
    const centerWord = wordList.children[centerWordIndex] as HTMLLIElement;
    if (!centerWord) return;

    const centerWordWidth = centerWord.getBoundingClientRect().width;
    const listWidth = wordList.getBoundingClientRect().width;
    const percentageWidth = Math.min(100, (centerWordWidth / Math.max(1, listWidth)) * 100);

    gsap.to(edgeElement, {
      width: `${percentageWidth}%`,
      duration: 0.5,
      ease: "expo.out",
    });
  }, [totalWords]);

  // The index has to survive between GSAP callbacks; React state would re-render the list mid-step.
  const currentIndexRef = useRef(0);

  const moveWords = useCallback(() => {
    const wordList = wordListRef.current;
    if (!wordList) return;

    currentIndexRef.current++;

    gsap.to(wordList, {
      yPercent: -wordHeight * currentIndexRef.current,
      duration: 1.2,
      ease: "elastic.out(1, 0.85)",
      onStart: updateEdgeWidth,
      onComplete: function () {
        if (currentIndexRef.current >= totalWords - 3) {
          wordList.appendChild(wordList.children[0]);
          currentIndexRef.current--;
          gsap.set(wordList, { yPercent: -wordHeight * currentIndexRef.current });
          // The moved node is appended at the end: the photo-texture rows never shift, only re-order.
        }
      },
    });
  }, [wordHeight, updateEdgeWidth, totalWords]);

  useEffect(() => {
    updateEdgeWidth();

    timelineRef.current = gsap.timeline({ repeat: -1, delay: 1 });
    timelineRef.current.call(moveWords).to({}, { duration: hold });

    // Park the loop while the block is off screen: no point stepping rows nobody can see.
    const seen = new IntersectionObserver(
      ([entry]) => {
        const tl = timelineRef.current;
        if (!tl) return;
        if (entry.isIntersecting) tl.play();
        else tl.pause();
      },
      { rootMargin: "120px" },
    );
    if (edgeElementRef.current?.parentElement) seen.observe(edgeElementRef.current.parentElement);

    return () => {
      seen.disconnect();
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, [moveWords, updateEdgeWidth, hold]);

  return (
    <div className="lw" style={{ ["--lw-h" as string]: `${rowHeight}px` }}>
      <div className="lw__containers">
        <ul data-looping-words-list="" className="lw__list" ref={wordListRef}>
          {items.map((item) => (
            <li key={item.label} className="lw__item">
              <p className="lw__p">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt="" width={34} height={34} loading="lazy" decoding="async" />
                <span>{item.label}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
      <div className="lw__fade" aria-hidden="true" />
      <div data-looping-words-selector="" className="lw__selector" ref={edgeElementRef} aria-hidden="true">
        <div className="lw__edge" />
        <div className="lw__edge is--2" />
        <div className="lw__edge is--3" />
        <div className="lw__edge is--4" />
      </div>
      <p className="lw__credit">
        Loop pattern by{" "}
        <a target="_blank" rel="noreferrer" href="https://www.osmo.supply/">
          Osmo
        </a>
      </p>
    </div>
  );
};

export default LoopingLogos;
