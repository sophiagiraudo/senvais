# Content notes, permissions and open questions

Everything on the site was written from: Sofía's brief, `Sofia_Giraudo_Resume_Updated.pdf` (Downloads), the PRISM and ISOTHERM repositories and case studies, and the public versions of each project (visited logged out on 10 Dec 2026).

## Needs Sofía's confirmation
| Item | What the site says now | Why it needs review |
|---|---|---|
| Cruz Roja México, Docapoint, IMPULSA | “Freelance work”, role “Interface design in Figma”, no screens | Context confirmed by Sofía (freelance, 10 Dec 2026). Exact role and permission to show screens still unknown; Figma files need login. |
| FORMA | Independent, AI-assisted product design concept, example data, no public link | Added 11 Dec 2026 from Sofía's brief; first in Product design. Peusso removed at her request the same day. |
| Kairos Estrategia | “Professional work at Grupo EON · review server” | Confirmed by Sofía: Grupo EON, design and development (10 Dec 2026). Staging (InstaWP) site with a client-comment widget. |
| SearchMAS AI | “Professional work at Grupo EON”, role “Web design and development” | Confirmed by Sofía (10 Dec 2026). |
| Congenia, Sahade | “Professional work at Grupo EON” | Confirmed by the CV (“Selected projects: Congenia Ingeniería (Grupo EON) · Sahade Hotel (Grupo EON)”). Exact share of design vs. build should be checked. |
| Creación Urbana | “Portfolio project” | From the CV. Public repo `sophiagiraudo/creacion-urbana`. |
| AI safety course | Education: “Technical AI Safety · BlueDot Impact · in person in Córdoba, with BAISH · 2026 · selected for the in-person cohort · certificate” | Confirmed by Sofía (10 Dec 2026): completed, certificate received. |
| Education | “Fifth year” (no graduation date) | Confirmed by Sofía (10 Dec 2026). |
| Experience | “five years delivering digital projects” | Brief wording; CV says “nearly five years”. |

## Deliberately left out
- Phone number (on the CV) — not published.
- CV download — Sofía chose not to publish it for now (10 Dec 2026).
- Photos of Sofía — none supplied; none invented.
- TodoFloral projects — excluded per brief.
- Any metrics, clients, testimonials or research not documented.

## PRISM and ISOTHERM
- Facts come from their READMEs and case studies. Both are described as self-initiated and AI-assisted (Claude Code), with Sofía's direction and review decisions as documented in the repos.
- PRISM: “does not evaluate model safety, run its own tests or train models” is stated explicitly.
- ISOTHERM: “all data is simulated for a fictional city, Port Calder” is stated on the case study and in the summary context.

## Figma screens (2026-12-10)

Sofía asked for real screens on the Figma case studies (Cruz Roja, Docapoint, IMPULSA, Peusso). They were captured from the public Figma links on 2026-12-10; the "screens only with permission" notes were removed. Grid tiles for these projects stay typographic. Docapoint's mockup footer shows the contact details written in the design file.

## Positioning brief (2026-12-10)

Applied from `SENVAIS_Claude_Code_Prompt.md`: new hero copy and founder line, About rewrite with AI philosophy, five capability groups (emerging technologies marked as studying), English as advanced, availability line, Lab intro, PRISM/ISOTHERM roles and contributions, project order (PRISM, ISOTHERM, Creación Urbana, commercial web, then Figma product design), SEO titles and Person data.

Still missing:
- Résumé PDF: set `RESUME` in `src/lib/paths.ts` once the English PDF is in `public/`; the button stays hidden until then.
- NEON, Ibiza Jeep Tours and Certmas are named in the brief but are not on the site and no verified material was provided.
- Graduation year left out on purpose (Sofía asked to show "fifth year" only).
