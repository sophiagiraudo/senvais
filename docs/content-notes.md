# Content notes, permissions and open questions

Everything on the site was written from: Sofía's brief, `Sofia_Giraudo_Resume_Updated.pdf` (Downloads), the PRISM and ISOTHERM repositories and case studies, and the public versions of each project (visited logged out on 10 Dec 2026).

## Needs Sofía's confirmation
| Item | What the site says now | Why it needs review |
|---|---|---|
| Cruz Roja México, Docapoint, IMPULSA | “Professional work”, role “Interface design in Figma”, no screens | Context (employer/freelance), exact role and permission to show screens are unknown. Figma blocked the logged-out browser (HTTP 403), so the files could not be inspected. Descriptions are kept minimal on purpose. |
| Peusso | “Professional work”, prototype screenshot shown | The prototype link opened publicly. Confirm the client is OK with the screenshot, or remove `cover` in `src/data/projects.ts`. |
| Kairos Estrategia | “Professional work · review server” | Context/role unconfirmed. `http://kairos.instawp.xyz/` redirects to a valid HTTPS address, so the HTTPS URL is used. It is a staging (InstaWP) site with a client-comment widget. |
| SearchMAS AI | “Professional work”, role “Web design” | Context and exact role unconfirmed. |
| Congenia, Sahade | “Professional work at Grupo EON” | Confirmed by the CV (“Selected projects: Congenia Ingeniería (Grupo EON) · Sahade Hotel (Grupo EON)”). Exact share of design vs. build should be checked. |
| Creación Urbana | “Portfolio project” | From the CV. Public repo `sophiagiraudo/creacion-urbana`. |
| AI safety course | “Since November 2026 … Technical AI Safety course run by BAISH in Córdoba, based on BlueDot Impact's curriculum” | Taken from `Downloads/resumen-curso-technical-ai-safety.md` (start 4/11/2026). Completion status deliberately not stated. |
| Education | “Fifth year, expected graduation 2027” | From the brief. The CV says “fourth year completed”: both are consistent, confirm wording. |
| Experience | “five years delivering digital projects” | Brief wording; CV says “nearly five years”. |

## Deliberately left out
- Phone number (on the CV) — not published.
- CV download — not added until Sofía approves publishing it.
- Photos of Sofía — none supplied; none invented.
- TodoFloral projects — excluded per brief.
- Any metrics, clients, testimonials or research not documented.

## PRISM and ISOTHERM
- Facts come from their READMEs and case studies. Both are described as self-initiated and AI-assisted (Claude Code), with Sofía's direction and review decisions as documented in the repos.
- PRISM: “does not evaluate model safety, run its own tests or train models” is stated explicitly.
- ISOTHERM: “all data is simulated for a fictional city, Port Calder” is stated on the case study and in the summary context.
