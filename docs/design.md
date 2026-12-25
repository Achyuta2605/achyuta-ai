# Design notes

Redesign of December 2026. Read this before changing how the site looks.

**Job of the site:** a recruiter or hiring manager, often on a phone, should know within seconds who this is, what role they fit, what they built and how to reach them.

**Idea:** high-vis. The yellow of barriers and safety gear, because the work is making AI safe to run.

- **Colour:** yellow `#ffc800` is a background, never a text colour. Black text, white pages, cool grey `#f1f4f4` for alternate bands. Green means allowed and red means blocked; neither is decoration.
- **Type:** Archivo only. Headings use its wide, heavy cut (`.display`), body its normal cut. Monospace is for real code only.
- **Shape:** square corners, 2px black frames around things you can operate, no shadows, no gradients.
- **Signature:** the two working demos (`GateDemo`, `ReplayDemo`). Their messages and numbers come from the projects' own READMEs and reports. Keep them true.
- **Motion:** only in answer to a tap. No scroll-triggered reveals: every word is visible and in the HTML on load.
- **Navigation:** full menu on desktop, a five-item bar at thumb height on phones. Contact is always on screen.

**Approaches considered:** a dark cinematic site (what we had, and what most AI sites look like), a plain text-only site like many senior engineers use (fast but forgettable without a known name), and this one: a bold first screen, then proof you can try.

**Search and AI answers:** one h1 per page, visible question and answer sections, linked Person data on every page, breadcrumbs, a share image per article and project, sitemap, RSS and llms.txt. Google says llms.txt and special markup are not needed for its AI features; clear, original, crawlable content is.
