# Design: Aria Kianzad

The locked visual system for the complete personal website: homepage, Persian editorial blog and article reader, book microsite, private analytics dashboard and editorial CMS. Each surface keeps its own information architecture and task-specific composition while sharing one Dusk visual language.

## System

- Genre: atmospheric modern-minimal with editorial reading patterns.
- Theme: Dusk, adapted for a Persian-first personal brand.
- Posture: calm, exact, low-noise; dark slate is the primary canvas.
- Signature: the existing folded signal ribbon point cloud remains the site's visual signature. Its Three.js implementation, positioning logic and reduced-motion behavior are preserved.
- Typography: locally hosted Estedad for Persian and Latin content. No remote font dependency is introduced.
- Architecture: Next.js static export, GitHub Pages and existing standalone HTML workspaces remain unchanged.
- Material constraint: no verified landscape photograph was supplied for the Dusk hero. The existing 3D signal artwork is retained rather than replaced with generated or unrelated stock imagery.

## Tokens

- Canvas: `--color-paper: oklch(17.5% 0.014 268)`.
- Elevated slate: `--color-paper-2: oklch(21% 0.016 268)`; deeper surface: `--color-paper-3: oklch(25% 0.017 268)`.
- Primary text: `oklch(96% 0.006 75)`; secondary text: `oklch(85% 0.010 262)`; muted text: `oklch(70% 0.016 262)`.
- Dividers: quiet slate `oklch(30% 0.016 266)`; stronger edge `oklch(42% 0.016 266)`.
- Primary signal: periwinkle `oklch(77% 0.10 274)`; hover `oklch(84% 0.085 274)`; focus `oklch(80% 0.10 274)`.
- Secondary signal: apricot `oklch(83% 0.095 62)`, reserved for open, waiting or owed states; it is not a second primary CTA.
- Bone surfaces: `oklch(95.5% 0.008 75)` with white card `oklch(99.5% 0.003 75)`; use selectively for reading and content wells.
- Glass: smoked slate at 58% opacity, 22px blur, a restrained lit edge and offset shadow. Never layer glass on glass.
- Typography: Estedad remains local. Display weight 500 with restrained tracking; body 400, at least 16px with comfortable line-height.
- Geometry: 18px primary surfaces, 10px nested surfaces, pill-shaped primary actions. Avoid applying a border and shadow to every element.
- Container: 1360px maximum; gutters scale with viewport.

## Components and behavior

- Primary action: periwinkle pill with dark ink, minimum 48px on public-facing pages.
- Secondary action: transparent or ghost treatment; avoid competing filled buttons.
- Inputs: dark slate surface, clear edge, consistent control height and visible periwinkle focus ring.
- Glass: reserved for the site chrome and a small number of prominent panels; no decorative blur layers behind ordinary text.
- Bone wells: one light surface can hold a single white content surface; captions and supporting text stay outside the inner card.
- Lists and tables: use alignment and spacing before adding borders. Avoid dashboard tile grids and repeated separator lines.
- Signals: periwinkle means selected, active, complete or focused; apricot means open, waiting or owed.
- Motion: slow and quiet. Preserve the existing 3D hero animation; do not add generic reveal or scroll choreography. All new motion must honor reduced-motion preferences.

## Page variants

- Homepage: retain the existing hero composition and Three.js signal ribbon; apply Dusk palette, smoked-glass site chrome, periwinkle actions and quieter content surfaces.
- Blog archive and categories: use the same slate/periwinkle system, a glass header, calm archive surfaces and restrained card framing. Keep supplied 16:9 article artwork uncropped.
- Article pages: preserve the reading tools and theme switching. Dark reading mode follows Dusk slate; light and warm reading modes use bone surfaces with dark periwinkle links and controls. The header follows the active reading theme.
- Book microsite: keep the long-document structure, cover, title, download action and all content. Use Dusk slate as the base and selective bone wells for topic and download sections.
- Analytics dashboard: preserve all data, charts, filters and account behavior. Use grouped smoked-glass surfaces, aligned tables and periwinkle/apricot state signals instead of repeated stat tiles.
- Editorial CMS: preserve the editor-first workflow, publishing, SEO, media, settings, authentication and all form behavior. Use the same Dusk tokens with a restrained glass application header and legible editor surfaces.

## CSS ownership and cascade

- `src/app/vantage.css` owns the global Next.js theme tokens and shared chrome.
- `src/app/blog/vantage.css` owns blog and reader theme variants, deriving their dark and bone palettes from the Dusk token family.
- `public/Mian-e-Ma/vantage.css` owns the standalone book microsite theme.
- `public/admin/vantage.css` owns the standalone analytics dashboard theme.
- `public/admin/blog/vantage.css` owns the standalone editorial CMS theme.
- Retained legacy and structural stylesheets remain in place; the existing canonical theme stylesheets continue to take precedence. No competing global token architecture is introduced.

## Preservation and verification

- Preserve routes, metadata, structured data, content, assets, CMS integrations, authentication, analytics, reader controls and all existing interaction hooks.
- Preserve the Three.js source and behavior; this change is a visual-system adaptation, not a scene rewrite.
- Keep the book, dashboard and CMS as independent static documents.
- Validate with typecheck, lint, build, existing contract tests and the CI workflow. Browser/device QA must be reported separately if it has not been run.
