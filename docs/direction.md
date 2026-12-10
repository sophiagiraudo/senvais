# Creative direction

## 1. Reference inventory (from Sofía's screenshots, 10 Dec 2026)

The two screenshots of Sofía's Pinterest board were inspected. The individual Pinterest pin URLs were **not opened** (Pinterest requires sign-in for most automated visits), so only what is visible in the screenshots is listed.

| Reference | What it contributes |
|---|---|
| “In the blur of life find your focus” poster (Vitrium Opus) | Type that moves from blur to focus; huge grotesk set tight; small editorial meta rows |
| Blurred posters (grey, out-of-focus numerals) | Monochrome greys, softness against sharp type |
| Halftone/wireframe handshake with an orange dot | Human + machine; one small orange accent on a dark field |
| Théo / Orchard Studio / “Works” | Clean studio sites; imagery as the hero; very restrained UI |
| Blurred “portf olio” wordmark | The wordmark itself as the visual; blur as a signature |
| PORTFOLIO embossed / thin spaced capitals | Paper-white tones, quiet luxury, generous margins |
| Lak Lak portfolio (frosted hand) | Frosted-glass softness, paper greys |
| “OTS” bold typography showcase | Giant letters cropped by the frame |
| Data card on a soft 3D blob (97% / 12K / 30+) | Numbers as design objects; calm light UI |
| Product/service offerings 01 · 02 · 03, “Section name 01” | Numbered editorial structure |
| “Build lasting relationships” (engraving + blue) | Engraved/technical drawing texture with a single colour |
| STUDIO* (Ofspace, red) | One loud signal colour, big cropped wordmark |
| “Capital built to withstand any altitude” | Serif italic accent inside a sans headline |

**Recurring patterns:** warm paper greys and ink; one signal colour (orange/red); huge tight grotesk type; blur ↔ focus; numbered editorial structure; imagery given room.

## 2. Three concepts considered

1. **Focus** — paper + ink + one signal orange. Huge lowercase wordmark that comes into focus on load and defocuses as you scroll. Numbered editorial structure; project imagery large. Blur used as meaning (unfinished → resolved), never on text you need to read.
2. **Blueprint** — technical drawing on cool white, everything annotated, monospace labels. Strongly “engineering”, but risks feeling cold and like an AI dashboard (rejected in Sofía's earlier feedback: avoid mono micro-labels everywhere).
3. **Frosted** — glassmorphism over soft 3D blobs and pastel gradients. Visually rich, but generic, slow on mobile, and contrast-fragile.

## 3. Chosen: Focus, with Blueprint as the optional “different experience”

- Focus serves recruiter scanning: the first screen says what the studio is, who leads it and links PRISM in one click. Type does the work; images are the projects themselves.
- Blueprint is kept as a toggle (**Blueprint / Planos** button, or the **B** key): it reveals the 12-column grid, outlines each component and labels it with its *real computed* size, weight and width, plus a live readout of viewport, layout, scroll and pointer. It is the literal version of “where design meets engineering”, and it is optional so it never gets in the way.
- Accent `#ff4a1c` is the period in “senvais.” and appears only as a signal (labels, active state, selection). For small text a darker `#b8310d` keeps 5:1 contrast on paper.

## Typography
- **Geist** (SIL OFL) for everything: precise, engineered, good at huge sizes with tight tracking.
- **Instrument Serif italic** (SIL OFL) for single accent words (“meets”).
- **Geist Mono** only for numbers (indexes, dates, clock, blueprint values).

## Motion
- Focus-in (blur → sharp) on the hero and on images entering the viewport.
- Wordmark defocuses as the hero scrolls away.
- Index rows: hovering one blurs the others (“find your focus”).
- Typographic tiles: blurred ghost aligns on hover.
- All of it is disabled with `prefers-reduced-motion`.
