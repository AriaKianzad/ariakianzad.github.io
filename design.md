# Design: Aria Kianzad

The locked visual system for the personal website, Persian editorial blog, book microsite, analytics dashboard and editorial CMS. Dusk now supplies the shared visual language; each surface retains its own information architecture and task-specific composition.

## System
- Genre: editorial modern-minimal.
- Theme: Dusk (by request), adapted to the site's own identity and content.
- Posture: restrained, atmospheric, precise.

## Liveliness
- Design Read: personal brand portfolio and Persian editorial publication for clients, collaborators and readers; Dusk-informed editorial modern-minimal.
- Dials: ENERGY 2 / RHYTHM 3 / MOTION 2.
- Rationale: measured visual energy keeps the portfolio credible; varied editorial compositions create rhythm across distinct page types; the folded signal ribbon is the only continuous motion and respects reduced-motion preferences.
- Signature: the existing folded signal ribbon point cloud; the 3D scene is preserved, not replaced with stock or generated landscape photography.
- Typography: locally hosted Estedad for Persian and Latin content. No remote font dependency; Geist Mono is reserved for code or technical values.
- Architecture: Next.js static export, GitHub Pages and existing standalone HTML workspaces remain unchanged.

## Tokens
- Canvas: `--color-paper: oklch(17.5% 0.014 268)`.
- Raised slate surfaces: `oklch(21% 0.016 268)` and `oklch(25% 0.017 268)`.
- Primary text: `oklch(96% 0.006 75)`; secondary text: `oklch(85% 0.010 262)`; muted text: `oklch(70% 0.016 262)`.
- Main signal: periwinkle `oklch(77% 0.10 274)`; hover `oklch(84% 0.085 274)`; apricot secondary signal `oklch(83% 0.095 62)`.
- Bone wells: `oklch(95.5% 0.008 75)` with near-white inner surfaces; ink is deep slate.
- Glass: smoked slate at 68% opacity, 22px blur, a restrained lit top edge and offset shadow. Never layer glass on glass.
- Cards: 18px radius; nested controls 10px; primary actions pill-shaped.
- Container: 1360px maximum; gutters scale with viewport.

## Components
- Primary action: periwinkle pill, dark periwinkle ink, 48px minimum height.
- Secondary action: transparent or smoked surface with a subtle edge; no competing filled treatment.
- Inputs: raised slate or bone surface, 1px visible edge, 10px radius, clear periwinkle focus ring.
- Cards: only for distinct content or functional grouping; editorial content remains open and spacious.
- Labels: Estedad, sentence case, no tracked capitals or decorative monospace.
- Apricot: reserved for waiting, pending or secondary emphasis; never a large decorative fill.

## Page variants
- Homepage: existing Stage composition and 3D signal ribbon remain. Dusk palette, smoked navigation and quieter surfaces frame the object; no invented hero photograph.
- Blog: editorial archive, category pages and article reader share Dusk slate. Optional light reader themes use bone paper and deep slate text. 16:9 article artwork remains uncropped.
- Book: long-document anatomy and the existing cover/download hierarchy remain; Dusk surfaces and signals are shared.
- Analytics: data-dense application shell keeps its charts, reporting and authentication behavior; figures remain aligned and legible.
- CMS: editor-first application shell retains every authoring, media, SEO, settings and publishing workflow.

## Motion and accessibility
- The 3D signal ribbon remains the only continuous signature motion; pause when off-screen and show a static fallback for reduced motion.
- UI feedback uses restrained color and opacity changes; no generic scroll choreography.
- Focus indicators remain clearly visible. Text, controls and chart labels must meet contrast requirements.
- Reduced-motion preferences disable nonessential motion while preserving every functional state.

## CSS ownership and cascade
- `src/app/vantage.css` is the canonical token source for the Next.js site.
- `src/app/globals.css` owns resets and base primitives, not theme tokens.
- `chrome.css` and `sections.css` own shared structure. Existing page-specific styles remain in place.
- Blog reader variants are derived from canonical Dusk tokens; bone modes retain readable dark text and synchronized controls.
- Standalone book, analytics and CMS documents mirror the Dusk tokens locally because they do not share the Next.js stylesheet runtime.
- No routes, content, data contracts, authentication, analytics, CMS handlers or publishing behavior are redesigned.

## Responsive
- Existing breakpoints and layout contracts remain.
- No horizontal page overflow; tables and code blocks may scroll inside their own containers.
- Reading columns remain readable and workspace controls reflow in logical order.
