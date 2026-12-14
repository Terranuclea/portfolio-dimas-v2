"use client";

import * as React from "react";
import { PictureRailGallery, type PictureRailItem } from "@/components/ui/picture-rail-gallery";
import type { GalleryCert } from "@/content/certs";

/**
 * The credentials wall: the framed prints of the picture-rail gallery, one certificate per frame,
 * travelling sideways as the story scrubs. `index` is owned by the page (see Story.tsx) so the
 * scroll position in the WebGL story and the frame on the rail can never drift apart.
 */
export default function CertGallery({
  certs,
  index,
  onPick,
  enter = false,
}: {
  certs: GalleryCert[];
  index: number;
  onPick: (index: number) => void;
  /** True while the gallery beat is on screen: bumps the rail's arrival brush. */
  enter?: boolean;
}) {
  // A counter rather than a boolean: the brush replays on every arrival, not just the first.
  const [nudge, setNudge] = React.useState(0);
  React.useEffect(() => {
    if (enter) setNudge((n) => n + 1);
  }, [enter]);

  const items = React.useMemo<PictureRailItem[]>(
    () =>
      certs.map((cert) => ({
        id: cert.id,
        title: cert.short,
        artist: cert.issuer,
        year: cert.issued,
        image: cert.image,
        aspect: cert.aspect,
        frame: cert.frame,
        mat: cert.mat,
        tag: cert.tag,
        details: cert.details,
      })),
    [certs],
  );

  return (
    <PictureRailGallery
      className="rlg"
      items={items}
      // Both strings are gone: the caption is the first thing the stage's bottom edge slices on a short
      // window, and the eyebrow restated the section.

      active={index}
      onActiveChange={(next) => {
        if (typeof next === "number") onPick(next);
      }}
      labels={{ front: "Certificate", back: "Details", close: "Close", open: "Lift to view" }}
      forceCarousel
      // The rail is only handed to the visitor during its own beat of the story.
      openable={enter}
      scale={2.4}
      nudge={nudge}
      // Nine frames the size of a poster: 1x raster and no per-frame blurred contact shadow. The
      // lift is a moment of tilt, not a reason to repaint the whole wall twice over.
      supersample={1}
      shadow={false}
      // At arm's length the full lift pulls the print off its wires and the lamp sweeps the whole
      // wall as the active frame changes. A third of it reads as the rail, not as a flash.
      lift={0.34}
      lamp={0.4}
    />
  );
}
