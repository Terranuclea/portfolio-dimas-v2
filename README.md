# portfolio-dimas-v2

A second, story-driven build of Dimas Syailendra Azis's portfolio. One page: an 800vh
scroll story (WebGL, `three`) whose second beat is a picture-rail **credentials wall**,
then the plain-HTML sections below it.

Live: https://terranuclea.github.io/portfolio-dimas-v2/
First build: https://terranuclea.github.io/portfolio-dimas/

## What is where

| Piece | File |
| --- | --- |
| The scroll story (hero prism, statement, zoom, capability screens) | `components/ui/prism-hero-scroll-showcase.tsx` |
| The picture-rail gallery (hanging frames, wires, lamp, detail view) | `components/ui/picture-rail-gallery.tsx` |
| Wires the two together: scroll position → frame on the rail | `components/Story.tsx`, `components/CertGallery.tsx` |
| Verified profile + certification data | `content/profile.ts` |
| Certificate photos + their pixel sizes | `public/img/certs/`, `manifest.json` |
| Page sections below the story | `components/About|Education|Skills|Contact.tsx` |
| Palette (fixed; nothing switches it at runtime) | `app/globals.css` `@theme` |

Both components were dropped in whole and then adapted:

- **Palette.** The story reads the host theme, so the site's paper/ink/blueprint tokens are
  mapped onto `--color-background`, `--color-foreground`, `--color-primary` in `@theme`.
  The dark-mode listener and the theme `MutationObserver` were removed: the colours are the
  site's colours and stay put. Accent tints are pulled back toward the page colour, because
  values that read as a glow on a dark host flood paper with red.
- **The gallery beat.** Prism's built-in project carousel is replaced by the credentials
  wall (`gallerySlot` / `galleryCount` / `onGalleryIndex` props): the story reports the index
  it has scrubbed to, the rail travels sideways to that frame and the page scroll comes out
  the other side into the statement beat. A click on a frame takes the index over for 2.6 s.
  `forceCarousel` pins one print at a time and `scale` sets its size. The beat does not pop
  in: the rail slides in from the right as the beat opens, carries on out to the left under
  the statement wipe, and the rail's opening brush is re-fired leftwards (`onGalleryEnter` →
  `nudge`) so the arrival reads as one movement.
- **The gallery's cost.** Nine poster-sized frames on screen at once are the heaviest thing
  on the page, so the wall runs with `supersample={1}` and `shadow={false}` (no per-frame
  blurred contact shadow), and while it covers the canvas the story drops its refraction
  pre-pass and draws the backdrop on every other frame. Photos are WebP q80, long edge
  1200px, so all nine cost ~320 KB instead of ~630 KB of plates.

## The opening

The search bar is still the first thing on the page (`components/Preloader.tsx`, Lottie):
the drawing searches the record, then a circle opens out of the bar and the story is inside
it. It fires `dsa:ready` as it goes, and the hero copy holds until that event, so the loader
and the story move as one instead of the story arriving behind a cover. Repeat visits inside
the same browser session skip it (`sessionStorage: dsa-gate-v2`).

## Certificate images

Nine frames, one per certificate in `content/profile.ts`, each showing the real photograph.
Landscape or portrait, the frame is sized to the artwork: `manifest.json` records the pixel
size of every photo and `content/certImages.ts` turns that into the frame's aspect ratio, so
nothing is cropped and nothing is letterboxed. A certificate without a photo yet falls back
to a generated blueprint **plate**.

To replace or add photos (name each file after its certificate id, or `01.jpg` … `09.jpg` in
wall order, or the certificate title):

```bash
python3 scripts/ingest-certs.py ~/Downloads/certs
npm run build
```

The script trims a uniform paper margin if there is one, keeps the photo's own aspect ratio,
caps the long edge at 1200px, writes WebP q80 to `public/img/certs/<id>.webp`, deletes the
plate it replaces, rewrites `manifest.json`, and prints every slot it could not fill.
`scripts/make-cert-plates.py` redraws all plates if the credential data changes.

## Local run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export into out/
```

Preview the export the way GitHub Pages serves it:

```bash
rsync -a --delete out/ /tmp/site/portfolio-dimas-v2/ && touch /tmp/site/portfolio-dimas-v2/.nojekyll
cd /tmp/site && python3 -m http.server 3003
```

`basePath` is `/portfolio-dimas-v2`, so every asset URL carries that prefix. Pushing to
`main` deploys through `.github/workflows/deploy.yml`.

## Credits

- `components/ui/lanyard-badge.tsx` — the hanging-badge rope/cloth simulation (MIT), adapted: plain
  yellow-and-black tape, capped DPR, and a loop that parks itself when the badge is calm.
- `components/ui/looping-logos.tsx` — the looping-words pattern by [Osmo](https://www.osmo.supply/),
  carrying tech-stack logos instead of words.
- Tech-stack marks are [Simple Icons](https://simpleicons.org/) (CC0), vendored under `public/logos`.
