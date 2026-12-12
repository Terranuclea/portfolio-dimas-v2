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
}: {
  certs: GalleryCert[];
  index: number;
  onPick: (index: number) => void;
}) {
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
      eyebrow="Credentials · hang the wall"
      caption="Nine certificates, one rail. Scroll to travel."
      active={index}
      onActiveChange={(next) => {
        if (typeof next === "number") onPick(next);
      }}
      labels={{ front: "Certificate", back: "Details", close: "Close", open: "Lift to view" }}
      forceCarousel
      scale={3}
    />
  );
}
