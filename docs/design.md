# Design notes

Theme of December 2026. Read this before changing how the site looks.

**Job of the site:** a recruiter or hiring manager, often on a phone, should see what Achyuta builds within seconds, then reach out.

**Idea:** a machine room. Each project runs on the main page as a 3D machine, in its own coloured room.

- **Colour:** petrol `#0e4753` for the site's own chrome and AgentOverwatch, apricot `#ffa37b` for TraceWarp, ink `#0b2027` for what comes next, pale petrol `#c6dadd` for My Abilities, cool light grey `#ecf0f1` for reading. Green, red and amber only ever mean allowed, blocked and waiting.
- **Type:** Funnel Display for headings, Funnel Sans for everything else. Monospace is for real code only.
- **Shape:** soft rounded corners that match the machines. No gradients, no drop shadows outside the 3D scenes.
- **Content:** the words are Achyuta's. A new look must not remove or rewrite them.

## Motion graphics

- Scenes live in `src/motion`. Each one is a pure function of time: `update(t)` sets everything from `t`, so any moment can be drawn on its own.
- `src/components/ProjectMotion.tsx` holds the beats, captions, controls and loading rules. Add a project there, plus a scene file.
- My Abilities is one film (`src/motion/abilities.ts`, `src/components/Abilities.tsx`): eight stations around a centre, one per step, then the result. The words come from `src/lib/abilities.ts` and stay in the page under "Read the details". If a beat changes length, change it in both files.
- Every beat shows something the project really does. Numbers come from the project's own reports. Labels stay at one to three words.
- `?still=7.6` on any page with a scene draws that second and holds it. Use it to review frames and to re-capture the pictures in `public/motion`. The film has one picture per step, shown when 3D is not available.
- 3D loads after the page, only near the screen, and pauses when out of view. Visitors who ask for reduced motion get a still. Devices without graphics hardware keep the picture. Slow devices get fewer pixels, then a still.

**Navigation:** full menu on desktop, a four-item bar at thumb height on phones. Contact is always on screen.

**Search and AI answers:** one h1 per page, all text in the HTML without JavaScript, linked Person data, breadcrumbs, a share image per article and project, sitemap, RSS and llms.txt.
