# Design: Aria Kianzad

The locked visual system for the personal website, Persian editorial blog, book microsite, analytics dashboard and editorial CMS. The same Vantage language is shared across the project; each product keeps its own information architecture and task-specific composition.

## System
- Genre: modern-minimal with editorial reading patterns.
- Shape: portfolio Stage hero, long-document book page, editorial index and article reader, application shells for analytics and CMS.
- Theme: Vantage (by request), object/steel.
- Posture: restrained.
- Signature: a folded signal ribbon sampled as a quiet point cloud, with one lime scan pass.
- Typography: locally hosted Estedad for Persian and Latin content; Geist Mono is not used as decorative UI typography.
- Architecture: Next.js static export, GitHub Pages and existing standalone HTML workspaces remain unchanged.

## Tokens
- Paper token: --color-paper = #10171D; raised surfaces: #19252D and #22313A.
- Raised surface token: --color-paper-2 = oklch(17% 0.014 235).
- Deep surface token: --color-paper-3 = oklch(21% 0.016 235).
- Ink token: --color-ink = oklch(95% 0.006 230).
- Secondary ink token: --color-ink-2 = oklch(82% 0.012 230).
- Muted token: --color-muted = oklch(66% 0.016 230).
- Rule tokens: #43515B for quiet dividers and #6D7D87 for stronger edges.
- Signal tokens: #D6F55C and hover #E2F78A. The lime is reserved for primary actions, focus and selected states.
- Signal ink: #17210E. Dark blue-charcoal and steel communicate stability and precision; the restrained lime provides a high-contrast attention cue. Light reading modes use a deep botanical green on warm-neutral paper.
- Point values: --point-lo, --point-mid and --point-hi stay within the steel family; the scan signal uses the accent token.
- Display and body: locally hosted Estedad. H1 400, H2 450, H3/H4 500; body 400. Size, line-height and spacing reinforce semantic heading levels.
- Card radius: 4px; pill controls: 999px; no decorative shadows.
- Container: 1360px maximum; gutters scale with viewport.

## Components
- Primary action: lime pill, 48px minimum height, dark signal ink.
- Secondary action: transparent with a hairline border or a text link.
- Inputs: raised surface, 1px strong rule, 4px radius, visible lime focus ring.
- Cards: reserved for independently interactive or distinct content; otherwise use open rows and rules.
- Frames: hairline borders with 10px corner ticks for the hero scan and selected media.
- Figures: tabular numerals, Estedad, no monospace decoration.
- Labels: sentence case, no tracking, no all-caps eyebrows.

## Page variants
- Homepage: Stage hero with an unframed signal-ribbon point cloud behind the headline; expertise cards form one desktop row; sections use open spacing rather than repeated divider lines. The two interstitial scenes (Find the signal / Follow the idea) remain removed.
- Blog: editorial archive with a free-standing signal-ribbon hero, wider article titles and a broader reading surface; reader controls and progress remain functional. The dark steel, neutral paper and warm paper variants update the header and native control scheme together.
- Book: long-document anatomy; existing cover and download action remain the focal content.
- Analytics: data-dense application shell with one coherent table/chart language.
- CMS: editor-first application shell; writing, media, SEO, settings and publishing controls retain their existing behavior.

## Motion
- Character: restrained. The 3D hero remains the only continuous signature motion; other sections rely on static composition and brief interaction feedback.
- Signal ribbon: slow rotation, restrained scan sweep, subtle pointer influence; pause when off-screen and show a static frame for reduced motion.
- UI: color changes for hover, instant focus rings, no generic scroll choreography.
- Reduced motion: static scan frame; all functional states remain available.

## CSS ownership and cascade
- `src/app/vantage.css` is the sole source of global theme tokens for the Next.js site, including compatibility aliases consumed by retained selectors.
- `src/app/globals.css` owns resets and base primitives, not theme values.
- `chrome.css` and `sections.css` own shared structure. `redesign.css` and `identity.css` retain page-specific selectors and must not introduce competing global token blocks.
- `vantage.css` remains last in the root layout import order so the active theme and compatibility layer are deterministic.
- Blog reader palette values are defined in the canonical Vantage token block and consumed by the scoped `.blog-theme` reader variants. Dark, light, paper and warm modes share the same steel / botanical accent logic; mode-specific surfaces retain readable contrast.
- Standalone CMS and dashboard documents keep local token mirrors because they do not share the Next.js stylesheet runtime.
- Add global tokens only to `vantage.css`. Do not reintroduce theme tokens in structural stylesheets.

## Exports
- Canonical tokens are declared in src/app/vantage.css; the standalone book, analytics and CMS stylesheets mirror the same values because those surfaces are independent static documents.
- Blog reader variants are derived from the same token family and keep the header synchronized with the active reading theme.

## Responsive
- Layout breakpoint: 60rem.
- Type breakpoint: 40rem.
- No horizontal page overflow; tables and code blocks may scroll inside their own containers.
- Reading columns remain readable and mobile navigation/workspace controls reflow in logical order.


## Editorial refinement — Dusk-informed
- Page-level H1s lead the hierarchy at weight 500; internal section and article headings use weight 400. Estedad remains locally hosted.
- The blog archive hero is a full-section Three.js scene with explicit blog variant metadata, a contained fallback, and copy layered above the visual.
- Article cover, inline and archive-card images preserve the supplied 16:9 composition. Images use contain behavior and never crop the 1920×1080 artwork.
- Article reading surfaces do not use decorative horizontal rules. Section spacing and typographic rhythm establish hierarchy instead.
- Dusk is a reference for calm hierarchy, restraint and open surfaces; the site's established Vantage palette and local typography remain canonical.


## Dusk direction — site-wide refinement
- Theme: Dusk translated into the personal portfolio's editorial identity, not copied as a fintech interface.
- Canvas: deep slate/charcoal; raised surfaces remain close in value; text uses warm off-white and muted cool grey.
- Signals: restrained periwinkle for primary actions, focus and selected states; apricot is a secondary editorial signal only.
- Surfaces: smoked glass is limited to the site navigation and one purposeful feature surface; no glass-on-glass or repeated tile grids. Light reading modes use bone paper with dark ink.
- Typography: locally hosted Estedad remains the only display/body family; page titles use a confident 500 weight and internal hierarchy stays subordinate.
- Signature: the existing Three.js folded signal ribbon remains untouched and continues to distinguish the homepage and blog.
- Scope: shared Next.js public pages and editorial blog pages. The standalone book microsite, admin/CMS, private analytics workspace and Rexo assets are not part of this visual pass.
- Implementation: `src/app/dusk.css` is the final visual refinement layer after canonical Vantage tokens; it changes presentation only and retains routes, content, data, reader controls, forms, auth and analytics wiring.
