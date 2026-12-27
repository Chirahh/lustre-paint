# LUSTRE — Colour Atelier

A premium, interactive advertising site for a fictional small-batch paint house.
Built with Vite, vanilla ES modules, Three.js and hand-written WebGL shaders. No image assets — every visual is code, CSS or SVG.

## Run it

```bash
npm install
npm run dev        # local preview on http://localhost:5173
npm run build      # builds the ready-to-host site into docs/
npm run preview    # serve the production build on http://localhost:4173
```

## Live site

**https://chirahh.github.io/lustre-paint/**

The site is hosted for free on GitHub Pages from the public repository
[Chirahh/lustre-paint](https://github.com/Chirahh/lustre-paint). GitHub Pages serves the
committed `docs/` folder straight from `main`, so nothing runs on a local machine.

To publish an update:

```bash
npm run build
git add -A
git commit -m "Describe the change"
git push
```

The live site refreshes about a minute after the push. To use your own address (for example
`lustre.studio`), add it under the repository's **Settings → Pages → Custom domain** and point
a CNAME record at `chirahh.github.io`.

## What's inside

| Section | What it does |
| --- | --- |
| Hero | Three.js studio scene (glossy torus-knot, velvet sphere, orbs, droplet) with soft shadows. Drag to spin, move the pointer to tilt, and change colour with the prev/next controls. Falls back to a CSS sculpture if WebGL is unavailable. |
| Marquee | Endless pigment ticker, pauses on hover. |
| The Collection | Eight swatches from *The Light & Shadow Collection*. Each is a live WebGL paint surface: hovering sends a soft current across it, and tapping or clicking drops a water ripple at the exact touch point (keyboard activation ripples from the centre). Selecting a colour updates the hero sculpture, the colour story panel, the room visualiser and the sample bag. |
| The Finish Edit | Matte, Satin and Gloss explained with material studies. |
| Room Stories | An illustrated living room recoloured live from the active colour, with a matte / satin / gloss finish switch that drives the sheen overlay. |
| The Lustre Standard | Quality and craft numbers. |
| Colour Consult | Email capture with validation and success state. |
| Sample bag | Native `<dialog>` drawer holding up to three hand-painted samples, with removal, reservation and empty / success states. |
| Footer | Full sitemap, studio details, oversized wordmark. |

## Project map

```
index.html               page markup + inline SVG living room
src/main.js              state, UI wiring, sample bag, form, reveal animations
src/data.js              palette and finishes
src/hero3d.js            Three.js hero scene (lazy-loaded chunk)
src/water.js             LiquidSurface — WebGL liquid + ripple shader for swatches
src/styles/base.css      design tokens, typography, buttons
src/styles/header-hero.css
src/styles/palette.css
src/styles/finishes.css  finishes + room visualiser
src/styles/lower.css     quote, craft, consult, footer, bag drawer
```

## Notes

- Colours are driven by one piece of state (`selectColor` in `src/main.js`), so the 3D hero, palette, story panel, room and bag always agree.
- `prefers-reduced-motion` is respected: entrance and scroll reveals are disabled, and the hero stops its idle motion.
- Swatch canvases are only rendered while on screen and fall back to a flat paint colour if WebGL can't start.
- Fraunces and Manrope are self-hosted via `@fontsource-variable`, so there are no third-party requests.
