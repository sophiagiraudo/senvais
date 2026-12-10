# senvais.

**Independent Design Studio & Innovation Lab** — the studio and portfolio site of Sofía Giraudo.

- Site: https://sophiagiraudo.github.io/senvais/
- Portfolio: https://sophiagiraudo.github.io/senvais/work/
- Flagship case study: https://sophiagiraudo.github.io/senvais/work/prism/
- Spanish: https://sophiagiraudo.github.io/senvais/es/

![Open Graph card](public/og.png)

## What's inside
- Home, Work (with filters), 11 case studies, Lab, Studio, About — in **English** (`/`) and **Spanish** (`/es/`).
- Light and dark mode (follows the system until you choose).
- **Blueprint view** (button in the header, or press **B**): shows the grid and labels each component with its real, live-measured size. It is the “different experience” toggle.
- No backend, no forms, no cookies, no analytics. `localStorage` only remembers theme and blueprint.

## Run it
```bash
npm install
npm run dev        # http://localhost:4321/senvais/
npm run build      # type check (astro check) + static build to dist/
npm run preview    # serve dist/
node scripts/qa.mjs http://localhost:4321/senvais/   # screenshots, overflow, console errors, link crawl → qa/
```

## Stack and why
- **Astro** (static output): every page, including all 22 case-study URLs, is a real HTML file, so direct visits and refreshes work on GitHub Pages without hash routing. Zero framework JavaScript is shipped.
- **TypeScript** for content and the small client script (`src/scripts/app.ts`).
- **Fontsource** (Geist, Geist Mono, Instrument Serif — SIL OFL), self-hosted.
- **Playwright + sharp** (dev only) for screenshots, QA and WebP images.

## Structure
```
src/data/projects.ts     every project, both languages (single source of truth)
src/i18n/ui.ts           all interface text, EN + ES (ES must match EN's shape)
src/components/          page bodies (HomePage, WorkPage, CasePage, …) and parts
src/pages/               thin routes: / and /es/ call the same components
src/styles/global.css    design tokens + all styles
src/scripts/app.ts       theme, menu, blueprint, filters, reveal, clock
public/shots/            WebP screenshots (origin in docs/assets.md)
docs/                    direction, content notes (open questions), asset origin
```

## Updating content
**Add or edit a project:** edit `src/data/projects.ts`. Each text field is `t('English', 'Español')`. Fields you leave out (e.g. `problem`, `decisions`) simply don't render. The order of the array is the order on the site.

**Add screenshots:** capture the public page, then add the name → file pair to `scripts/optimize.mjs` and run `node scripts/optimize.mjs`. Reference it as `cover: { src: 'name', alt: t('…', '…') }` or in `gallery`.

**Scrolling previews:** `node scripts/capture-full.mjs [name,name]` captures the whole public page (desktop and phone) into `public/shots/<name>-full.webp` and `-full-m.webp`. Then make the small version for cards with sharp (`-full-640.webp`, 640 px wide). Projects with these files scroll on hover in the work list and on a loop, with a pause button, in their case study.

**Edit interface text:** `src/i18n/ui.ts`. TypeScript will fail the build if the Spanish dictionary misses a key.

## Deploy (GitHub Pages)
The site is served from the `gh-pages` branch. One command builds and publishes it (adds a new commit; never force-pushes):
```bash
npm run deploy
```
In the repository: **Settings → Pages → Deploy from a branch → `gh-pages` / root**. `public/.nojekyll` keeps the `_astro/` folder.

## Credits
Design and content direction: Sofía Giraudo. Built with AI assistance (Claude Code). Project screenshots belong to their respective owners and are shown as portfolio work.
