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
| Certificate image slots | `public/img/certs/` |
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
  `forceCarousel` pins one print at a time and `scale` sets its size.

## Certificate images

Nine frames, one per certificate in `content/profile.ts`. A frame shows
`public/img/certs/<id>.jpg` when that file exists, and a generated blueprint **plate**
drawn from the credential data when it does not.

To put the real certificate photos in:

```bash
# name them <id>.jpg  (ids are in public/img/certs/manifest.json)
python3 scripts/ingest-certs.py ~/Downloads/certs
npm run build
```

The script crops each photo to 4:5, writes `public/img/certs/<id>.jpg`, deletes the plate it
replaces, and prints every slot it could not fill. `scripts/make-cert-plates.py` redraws all
plates if the credential data changes.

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
