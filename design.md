# Design: Aria Kianzad

The visual reference is the site's pre-redesign state from 14 December 2026. Preserve its warm editorial character across the public portfolio and journal while allowing each standalone workspace to keep the visual language that belonged to it before the redesign.

## Core editorial identity

- Direction: warm editorial / Swiss-informed layout.
- Canvas: paper white `#FBFBF7`; raised surface `#FFFFFF`; soft paper-rose `#F0E8EB`.
- Primary ink: aubergine `#251B20`; secondary ink `#5A4A51`; muted text `#7D6D74`.
- Accent: burgundy `#782C44`, with softer burgundy `#A45A70` and deep burgundy `#4B1D2C`.
- Signal: restrained brass `#E3B72F`; lighter brass `#F4D976`. Use sparingly for emphasis, not as a broad decorative fill.
- Supporting dark surface: `#2A1921`, with warm off-white foreground.
- Typography: locally hosted Estedad for Persian and Latin copy; Geist Mono only for genuinely technical identifiers where useful.
- Geometry: mostly square or lightly rounded corners (roughly 2–4px); thin rules; no default glass surfaces, pill-shaped buttons, or blanket card treatment.
- Texture: the original, very subtle burgundy grid may be used on the portfolio canvas; never let it compete with content.
- Layout: editorial hierarchy, asymmetric composition, generous but controlled whitespace, clear reading measures, and hairline dividers.

## Surface-specific expression

- **Portfolio:** warm paper and aubergine ink; large, expressive but disciplined headings; restrained burgundy and brass signals; original 3D visual remains an authored asset rather than a reason to redesign the rest of the page.
- **Blog:** inherits the warm editorial paper/ink/burgundy language. Archive, category and article layouts remain content-led. Reader themes and CMS-controlled typography/settings must continue to work.
- **Mian-e-Ma:** retain its established green book identity and existing cover/download hierarchy. Do not force the portfolio palette onto the book's independent identity.
- **Analytics dashboard:** retain the pre-redesign dark charcoal surface with brass accent; preserve chart legibility, data density and authentication behavior.
- **Editorial CMS:** retain the pre-redesign light paper and aubergine interface; prioritize the writing and publishing workflow over decorative panels.

## Components and interaction

- Use borders and whitespace to group content before adding cards or shadows.
- Primary actions are compact, rectangular controls with clear contrast; secondary actions remain quiet and text-led.
- Inputs have a visible border, a clear focus indicator and sufficient hit area.
- Navigation remains readable and task-specific; avoid tracked uppercase labels and decorative status dots.
- Hover and active feedback should be restrained and use specific properties, not `transition: all`.
- The original Three.js scene and authored visual assets are preserved. Avoid generic scroll reveals or new decorative animation systems.

## Accessibility and responsive behavior

- Keep keyboard focus visible, contrast sufficient, and controls usable by touch.
- Honor `prefers-reduced-motion`; preserve a useful static fallback for motion-dependent visuals.
- Prevent horizontal page overflow. Data tables and code may scroll within their own containers.
- Stack editorial columns and workspace controls in a meaningful order on small screens.
- Preserve semantic heading order, document language, form labels, skip links and existing accessibility fixes.

## Architecture and ownership

- Next.js static export and GitHub Pages remain the public deployment architecture.
- Standalone book, analytics and CMS documents keep their own stylesheet entry points.
- Existing routes, content, data contracts, authentication, analytics, CMS handlers, media, SEO metadata and publishing behavior are not redesigned.
- The pre-redesign visual CSS is the source of truth; avoid layering a new global theme over it.
