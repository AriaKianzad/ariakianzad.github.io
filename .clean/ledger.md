# Clean Code Campaign Ledger

- Repository: `AriaKianzad/ariakianzad.github.io`
- Base commit: `a11f17246398b4b83e7b8cf7f0bc43b7a47cf019`
- Working branch: `refactor/clean-code-campaign`
- Inventory date: 2026-12-17
- Contract: whole tracked repository; naming, dead-code and focused structural cleanup; behavior-preserving batches; bug/security findings recorded separately; one commit per batch; preserve architecture, routes, visuals, CMS, analytics, book, and hero animation. No dependency upgrades or migration-history rewrites.

## Inventory and coverage

Tracked-file denominator: **164 files** (GitHub recursive tree; `truncated=false`). Binary assets, licenses, generated/static content, lockfile and migration history are inventoried but not candidates for gratuitous rewriting.

Read coverage at checkpoint: **9 source/config files read in full**; additional long-file reads were partial and are not counted as reviewed. This is a working ledger, not a claim that the full audit is complete.

### `/`

- [x] `.editorconfig` — reviewed
- [x] `.gitattributes` — reviewed
- [x] `.gitignore` — reviewed
- [x] `.nvmrc` — reviewed
- [~] `README.md` — structural triage complete; full review pending
- [~] `SECURITY.md` — structural triage complete; full review pending
- [~] `design.md` — structural triage complete; full review pending
- [x] `eslint.config.mjs` — reviewed
- [ ] `next-env.d.ts` — pending review
- [x] `next.config.ts` — reviewed
- [~] `package-lock.json` — structural triage complete; full review pending
- [x] `package.json` — reviewed
- [x] `tsconfig.json` — reviewed

### `.github`

- [x] `.github/dependabot.yml` — reviewed

### `.github/workflows`

- [x] `.github/workflows/deploy.yml` — reviewed

### `LICENSES`

- [ ] `LICENSES/OFL-Estedad.txt` — pending review
- [ ] `LICENSES/OFL-GeistMono.txt` — pending review

### `assets-src`

- [x] `assets-src/Estedad-Regular.ttf` — binary asset reviewed; preserve source and license
- [x] `assets-src/Estedad-SemiBold.ttf` — binary asset reviewed; preserve source and license
- [x] `assets-src/aria-kianzad-favicon.png` — binary asset reviewed; preserve source and license

### `assets-src/icons`

- [ ] `assets-src/icons/instagram.svg` — pending review
- [ ] `assets-src/icons/linkedin.svg` — pending review
- [ ] `assets-src/icons/telegram.svg` — pending review
- [ ] `assets-src/icons/unsplash.svg` — pending review
- [ ] `assets-src/icons/x.svg` — pending review
- [ ] `assets-src/icons/youtube.svg` — pending review

### `hosting`

- [~] `hosting/HOSTING-README.txt` — structural triage complete; full review pending

### `integrations/google-apps-script`

- [~] `integrations/google-apps-script/README.md` — structural triage complete; full review pending
- [~] `integrations/google-apps-script/blog-contact.gs` — structural triage complete; full review pending

### `public`

- [~] `public/.htaccess` — structural triage complete; full review pending
- [~] `public/_headers` — structural triage complete; full review pending
- [x] `public/analytics-consent.js` — read
- [x] `public/blog-ad-click.js` — reviewed
- [x] `public/blog-contact.js` — reviewed
- [x] `public/blog-copy.js` — reviewed
- [x] `public/blog-listing.js` — read
- [x] `public/blog-reading-tools.js` — read
- [x] `public/boot.js` — reviewed
- [x] `public/brand-logo.png` — binary asset reviewed; preserve source and license
- [~] `public/favicon.svg` — structural triage complete; full review pending
- [~] `public/hero-signal-fallback.svg` — structural triage complete; full review pending
- [~] `public/llms.txt` — structural triage complete; full review pending
- [x] `public/ui.js` — reviewed

### `public/Mian-e-Ma/assets`

- [ ] `public/Mian-e-Ma/assets/OFL.txt` — pending review
- [x] `public/Mian-e-Ma/assets/estedad-variable.woff2` — binary asset reviewed; preserve source and license
- [x] `public/Mian-e-Ma/assets/mian-e-ma-cover-v2.webp` — binary asset reviewed; preserve source and license
- [x] `public/Mian-e-Ma/assets/mian-e-ma-lineart.webp` — binary asset reviewed; preserve source and license
- [x] `public/Mian-e-Ma/assets/rexo-agency-logo-white.png` — binary asset reviewed; preserve source and license

### `public/Mian-e-Ma`

- [~] `public/Mian-e-Ma/index.html` — structural triage complete; full review pending
- [~] `public/Mian-e-Ma/styles.css` — structural triage complete; full review pending

### `public/admin`

- [~] `public/admin/admin.css` — structural triage complete; full review pending
- [~] `public/admin/app.js` — structural triage complete; full review pending
- [x] `public/admin/config.js` — reviewed
- [~] `public/admin/image-placeholder.svg` — structural triage complete; full review pending
- [~] `public/admin/index.html` — structural triage complete; full review pending

### `public/admin/blog`

- [~] `public/admin/blog/app.js` — structural triage complete; full review pending
- [~] `public/admin/blog/blog.css` — structural triage complete; full review pending
- [~] `public/admin/blog/editor-core.js` — structural triage complete; full review pending
- [~] `public/admin/blog/index.html` — structural triage complete; full review pending

### `public/blog/category/برند-و-کسب‌وکار`

- [x] `public/blog/category/برند-و-کسب‌وکار/index.html` — reviewed

### `public/og/blog`

- [ ] `public/og/blog/.gitkeep` — pending review

### `scripts`

- [x] `scripts/extract-social-paths.mjs` — reviewed
- [x] `scripts/fetch-blog-content.mjs` — read
- [x] `scripts/generate-assets.mjs` — reviewed
- [x] `scripts/generate-blog-og.mjs` — reviewed
- [~] `scripts/generate-social-previews.mjs` — structural triage complete; full review pending
- [x] `scripts/image-alt-validation.mjs` — read
- [~] `scripts/inspect-zip.ps1` — structural triage complete; full review pending
- [~] `scripts/make-hosting-bundle.mjs` — structural triage complete; full review pending
- [~] `scripts/make-zip.ps1` — structural triage complete; full review pending
- [~] `scripts/publish-to-github.ps1` — structural triage complete; full review pending
- [x] `scripts/serve.mjs` — reviewed
- [x] `scripts/strip-next-runtime.mjs` — reviewed
- [~] `scripts/test-analytics-consent.mjs` — structural triage complete; full review pending
- [~] `scripts/test-blog-contract.mjs` — structural triage complete; full review pending
- [~] `scripts/test-blog-editor-contract.mjs` — structural triage complete; full review pending
- [~] `scripts/test-blog-title-contract.mjs` — structural triage complete; full review pending
- [~] `scripts/test-build-safety.mjs` — structural triage complete; full review pending
- [~] `scripts/test-google-analytics-contract.mjs` — structural triage complete; full review pending
- [~] `scripts/test-homepage-contract.mjs` — structural triage complete; full review pending
- [~] `scripts/test-security-scan.mjs` — structural triage complete; full review pending
- [~] `scripts/test-supabase-contract.mjs` — structural triage complete; full review pending
- [x] `scripts/verify-brand-logo.mjs` — reviewed
- [~] `scripts/verify-export.mjs` — structural triage complete; full review pending
- [~] `scripts/verify-secrets.mjs` — structural triage complete; full review pending
- [~] `scripts/verify-sitemap.py` — structural triage complete; full review pending

### `src/app`

- [x] `src/app/NotFoundContent.tsx` — reviewed
- [~] `src/app/chrome.css` — structural triage complete; full review pending
- [~] `src/app/fonts.ts` — structural triage complete; full review pending
- [~] `src/app/globals.css` — structural triage complete; full review pending
- [~] `src/app/layout.tsx` — structural triage complete; full review pending
- [~] `src/app/not-found.css` — structural triage complete; full review pending
- [x] `src/app/not-found.tsx` — reviewed
- [~] `src/app/page.tsx` — structural triage complete; full review pending
- [~] `src/app/robots.ts` — structural triage complete; full review pending
- [~] `src/app/sections.css` — structural triage complete; full review pending
- [~] `src/app/sitemap.ts` — structural triage complete; full review pending

### `src/app/blog`

- [x] `src/app/blog/ArticleReadingTools.tsx` — read
- [x] `src/app/blog/BlogHeader.tsx` — reviewed
- [x] `src/app/blog/BlogListingClient.tsx` — read
- [x] `src/app/blog/CopyLinkButton.tsx` — reviewed
- [~] `src/app/blog/blog.css` — structural triage complete; full review pending
- [~] `src/app/blog/layout.tsx` — structural triage complete; full review pending
- [~] `src/app/blog/not-found.tsx` — structural triage complete; full review pending
- [~] `src/app/blog/page.tsx` — structural triage complete; full review pending

### `src/app/blog/[slug]`

- [~] `src/app/blog/[slug]/page.tsx` — structural triage complete; full review pending

### `src/app/blog/category/[category]`

- [~] `src/app/blog/category/[category]/page.tsx` — structural triage complete; full review pending

### `src/app/blog/contact`

- [~] `src/app/blog/contact/ContactForm.tsx` — structural triage complete; full review pending
- [~] `src/app/blog/contact/page.tsx` — structural triage complete; full review pending

### `src/app/blog/feed.xml`

- [~] `src/app/blog/feed.xml/route.ts` — structural triage complete; full review pending

### `src/app/fonts`

- [x] `src/app/fonts/estedad-variable.woff2` — binary asset reviewed; preserve source and license
- [x] `src/app/fonts/geist-mono-latin.woff2` — binary asset reviewed; preserve source and license

### `src/client`

- [~] `src/client/hero-visual.ts` — structural triage complete; full review pending
- [~] `src/client/signal-scene.ts` — structural triage complete; full review pending

### `src/components`

- [x] `src/components/SiteChrome.tsx` — reviewed
- [x] `src/components/hero-visual.tsx` — reviewed
- [x] `src/components/icons.tsx` — reviewed

### `src/content`

- [~] `src/content/home.ts` — structural triage complete; full review pending

### `src/lib`

- [x] `src/lib/blog-category-utils.ts` — read
- [x] `src/lib/blog-data.ts` — read
- [~] `src/lib/blog-markdown.ts` — structural triage complete; full review pending
- [x] `src/lib/blog-style-variables.ts` — reviewed
- [x] `src/lib/metadata.ts` — reviewed
- [x] `src/lib/site.ts` — reviewed
- [~] `src/lib/social-icons.json` — structural triage complete; full review pending

### `supabase`

- [~] `supabase/README.md` — structural triage complete; full review pending
- [x] `supabase/config.toml` — reviewed

### `supabase/functions/blog-ad-click`

- [x] `supabase/functions/blog-ad-click/deno.json` — reviewed
- [~] `supabase/functions/blog-ad-click/index.ts` — structural triage complete; full review pending

### `supabase/functions/blog-admin`

- [x] `supabase/functions/blog-admin/deno.json` — reviewed
- [~] `supabase/functions/blog-admin/index.ts` — structural triage complete; full review pending

### `supabase/functions/blog-contact`

- [~] `supabase/functions/blog-contact/index.ts` — structural triage complete; full review pending

### `supabase/functions/download-stats`

- [x] `supabase/functions/download-stats/deno.json` — reviewed
- [~] `supabase/functions/download-stats/index.ts` — structural triage complete; full review pending

### `supabase/functions/site-analytics`

- [x] `supabase/functions/site-analytics/deno.json` — reviewed
- [~] `supabase/functions/site-analytics/index.ts` — structural triage complete; full review pending

### `supabase/migrations`

- [x] `supabase/migrations/20261121154515_create_download_snapshots.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261121154525_create_dashboard_admin_allowlist.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261121171838_enable_cron_and_http_extensions.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261121171913_create_private_github_download_snapshot_job.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261121171927_fix_cron_snapshot_conflict_target.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261121171937_schedule_daily_download_snapshots.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123093525_create_secure_personal_blog_cms.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123095924_deny_browser_access_to_blog_cms.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123112041_add_safe_public_blog_payload.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123112106_harden_public_blog_rpc.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123112448_separate_blog_published_snapshots.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123143405_add_category_level_seo.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123150911_add_blog_contact_rate_limit.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123194500_add_blog_category_taxonomy_and_advanced_seo.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123195708_restore_black_friday_article_headings.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123202602_cleanup_legacy_persian_blog_category.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123212331_add_multiple_post_categories.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123215838_sync_multi_category_published_snapshots.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261123230705_add_blog_default_canonical_url.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261124072504_add_article_ad_banner.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261124075303_global_article_advertising_slots.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261124111304_responsive_article_advertising.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261125115301_add_blog_ad_click_tracking.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261125120557_expand_blog_ad_banner_ids.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261125122854_rename_culture_display_name_to_culture_and_media.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261125170128_harden_blog_rate_limits_and_contact_cleanup.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261129060735_enable_rls_for_private_blog_contact_rate_limits.sql` — reviewed; historical migration preserved
- [x] `supabase/migrations/20261129061519_harden_security_definer_search_paths.sql` — reviewed; historical migration preserved

- [x] `scripts/lib/static-html.mjs` — new shared helper, reviewed and covered by the blog contract test

- [x] `public/blog/category/legacy-redirect.css` — new same-origin stylesheet; reviewed

## Baseline

- Latest base-commit workflow: GitHub Actions run [#1361](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50032732072), completed with conclusion `success` on commit `a11f17246398b4b83e7b8cf7f0bc43b7a47cf019`.
- The workflow includes credential scan, regression contracts, npm audit, TypeScript, ESLint, JavaScript syntax checks, static export verification, and local preview smoke tests.
- A fresh local baseline could not be run in this execution environment: the container has no network access and cannot clone the repository. The successful base-commit CI run is recorded as baseline evidence, not represented as a locally executed test.

## Findings and batch plan

### Batch 1 — blog listing state ownership (LOW)

- `public/blog-listing.js`: the filtered card collection was stored in an outer mutable variable although it is only consumed inside `render`. Move it to a render-local `const` to reduce shared mutable state and make ownership explicit.
- Commit: `6c920d5db677ae6cf9c7341397eba6c0ebaeda60`.
- Verification: PR CI run [#1362](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50083843559) passed all checks, including build, export verification and smoke test.

### Pending audit / batches

- Review remaining source modules, scripts, standalone HTML/CSS/JS, Edge Functions, and SQL for confirmed smells and true duplication.
- Inspect security-sensitive and stateful modules at reduced refactor depth unless tests characterize existing behavior.
- Review every inventoried file or explicitly mark generated/binary/immutable-by-contract files as reviewed-and-skipped with a reason.
- Run a second consistency sweep and full CI after all batches.

## Found but not fixed

- The codebase has large standalone CMS/editor modules and a substantial Markdown renderer; size alone is not evidence that splitting them is safe. Structural extraction is deferred until callers and regression coverage are fully mapped.
- Existing catch/fallback paths in build-time blog data loading may be intentional compatibility behavior; do not alter without tracing the build contract.

## Deferred / verification limits

- No local npm commands were run because the repository could not be cloned in this environment.
- No Supabase migration was changed or applied; production schema history remains untouched.
- No visual browser QA has been performed in this campaign.
## Audit checkpoint — 2026-12-17

- Current branch inventory: **169 tracked files** (the original 164-file baseline plus campaign records and the shared helper); **28 SQL migrations**; **10 binary font/image assets**; the rest include source, tests, static content, documentation and configuration.
- Full-read/review checkboxes are updated only for files actually read in full. Additional files were structurally triaged and marked [~]; their deep review remains pending.
- The 28 existing migrations were inspected for schema changes, RLS, grants/revokes, SECURITY DEFINER functions, search paths and data backfills. No historical migration was edited or applied.
- The five Edge Function sources were structurally reviewed. No auth, rate-limit, CORS, token, or RPC behavior was changed.
- Documentation confirms existing non-code constraints: no committed Deno lockfiles yet; Supabase leaked-password protection is unavailable on the documented Free plan; GitHub Pages does not apply the repository's response-header files. These are recorded as operational/dependency follow-ups, not silently changed in a code-only cleanup.
- `scripts/lib/static-html.mjs` now owns the duplicate recursive HTML-file traversal and HTML-entity decoding previously duplicated by `strip-next-runtime.mjs` and `verify-export.mjs`.
- The first CI run after that extraction failed because `test-blog-contract.mjs` asserted the old function's source location. The test was updated to check the shared helper import and its actual decoding/traversal behavior. The failed run did not indicate a production build failure; its pipeline stopped at the source-contract test.
- `src/lib/blog-style-variables.ts` now reuses its existing bounded-number helper for Persian article line-height, eliminating duplicate clamping logic without changing numeric bounds or fallback.
- `src/app/not-found.tsx` no longer imports `not-found.css` a second time; `NotFoundContent.tsx` remains the single owner of that stylesheet import.
- CI run [#1367](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50087036899) passed all checks after the shared helper extraction, test adaptation, typography-bound reuse and duplicate CSS import removal. The documentation-only ledger update is being checked by run [#1368](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50087275458).


### Batch 3 — small pure refactors (LOW)

- `public/blog-listing.js`: replace repeated `matches.includes(card)` checks with a `Set` lookup. The filtering path now avoids quadratic membership checks as card counts grow; DOM visibility behavior is unchanged.
- `src/lib/blog-data.ts`: centralize repeated date parsing/validity checks in `parseBlogDate`, preserving the existing null/invalid fallbacks for both Persian date parts and localized date strings.
- Commits: `6ede90e1ebfcbb21b5e4ad142b9283e1102be77b`, `fdb4591e11fc55afc5028867680ea30eac449238`.
- Verification: CI run #1371 passed all checks, including blog contract tests, type-check, lint, static build, export validation and preview smoke test.

## Confirmed findings / deferred decisions

- **LOW — formatting inconsistency:** `src/lib/blog-data.ts` and parts of the standalone CMS scripts are densely formatted. A formatting-only rewrite would create a large diff across behavior-sensitive content and editor logic; defer until the file-specific contract tests are isolated and a formatter convention is agreed within the repo.
- **MEDIUM — reproducibility:** the Supabase Edge Functions pin direct dependencies but the repository does not yet contain per-function `deno.lock` files. Generating them requires a verified Deno toolchain and should be handled as a separate dependency-locking batch, not guessed here.
- **INFO — hosting limitation:** `public/_headers` and `.htaccess` are used for compatible hosting targets, but GitHub Pages does not apply them. The current CSP meta policy remains; this cannot be corrected by source refactoring alone.
- **INFO — platform limitation:** leaked-password protection is documented as unavailable on the project's current Supabase Free plan. No plan, authentication or password policy changes are made by this campaign.

## Second consistency sweep — 2026-12-17

- Reviewed the public browser controllers for the blog listing, reading preferences, copy controls, contact form, ad-click tracking, analytics consent and portfolio navigation. Their current progressive-enhancement and no-JavaScript fallbacks remain intact.
- Reviewed the dashboard and CMS browser controllers at the DOM-boundary level. Existing `innerHTML` uses are paired with the current escaping/preview sanitization flow; editor-core HTML snapshots are internal editor history, and clipboard insertion is routed through the CMS sanitizer. The Markdown renderer escapes text and allowlists URL schemes before article HTML is emitted. JSON-LD script payloads escape `<` before serialization.
- Repeated CSS selectors occur across responsive breakpoints and later override sections. They are not automatically duplicate declarations; merging them without a computed-style/visual regression pass could change cascade order. No CSS consolidation is included in this campaign's behavior-preserving scope.
- CI run [#1372](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50088072714) passed after the ledger checkpoint update, including full build, export checks and preview smoke test.

### SQL migration sweep — completed

- Reviewed all **28** tracked migration files individually for DDL/DML, RLS enablement, policies, grants/revokes, SECURITY DEFINER declarations and search-path hardening.
- No `DROP TABLE` or `TRUNCATE TABLE` operation was found. Existing migration history remains append-only and unchanged.
- Actual SECURITY DEFINER function definitions retain explicit search-path settings; the final hardening migration sets empty search paths on the five project-owned functions and relies on schema-qualified references.
- Browser-role grants in the early CMS migration are explicitly revoked by the following deny-browser-access migration; the public data boundary is the approved RPC, while private rate-limit and click-count tables remain restricted.
- No database migration was applied to production as part of this cleanup.
### Repository and runtime configuration sweep

- Reviewed editor/line-ending settings, ignore rules, Node version pin, TypeScript configuration, Dependabot schedules, Supabase function config and all four committed Deno import maps.
- `tsconfig.json` explicitly excludes `supabase/functions/**`; the repository's npm type-check therefore does not type-check Edge Function sources. The Supabase contract test checks important source invariants, but this is not equivalent to `deno check`.
- Four functions pin `@supabase/supabase-js` to `2.119.2` in `deno.json`; there are no per-function `deno.lock` files. The standalone `blog-contact` function has no external package import and no `deno.json`.
- No runtime or dependency configuration was changed. A Deno lock/check workflow is a separate reproducibility/CI improvement and remains deferred until the Deno toolchain can be verified.
### Batch 4 — type safety, icon ownership and legacy redirect CSP (LOW / MEDIUM defect fix)

- `src/app/blog/BlogHeader.tsx` and `src/components/icons.tsx`: constrain social icon IDs to the `SocialId` union and require an exhaustive label map.
- `src/components/icons.tsx` and `src/components/SiteChrome.tsx`: extract the inline GitHub profile glyph into the shared icon module; move the constant site-host parse out of the render path.
- `tsconfig.json`: enable `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns` and `noFallthroughCasesInSwitch`. CI type-check and lint passed with these stricter checks in run #1378; the subsequent full run #1382 also passed.
- Legacy category redirect: the inline `<style>` block was incompatible with its own `style-src 'self'` CSP. Move its styles and Estedad @font-face to a same-origin CSS file, remove the duplicate favicon declaration, and add regression assertions.
- CI run #1381 stopped at a duplicate test-fixture declaration (not a site/build failure). The duplicate was removed; run [#1382](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50090323398) passed the full test suite, type-check, lint, build, export verification and smoke test.

### Binary assets and editorial documentation sweep

- Current inventory is **169 tracked files**: 10 binary font/image assets, 28 SQL migrations, 127 code/config/content-extension files, and the remaining project metadata/documentation/empty markers.
- All 10 binary assets were inspected by path, size and source/license mapping and deliberately skipped for byte-level refactoring. The source favicon and public brand logo are byte-identical (SHA-1 `ef7338e3c1c343fb123e3a7863cce7264c78271d`); the book and Next.js Estedad variable font copies are byte-identical (SHA-1 `01db924b1aa7dea3ab62814d50e73440957df7d3`). These are intentional distribution copies for separate static surfaces.
- Font licenses are present for Estedad and Geist Mono; the standalone book keeps its own Estedad OFL copy alongside its font.
- The old Persian category path is an intentional noindex redirect to the stable English category route, not a dead duplicate page. Its CSP-blocked inline styling has now been moved to the new same-origin `public/blog/category/legacy-redirect.css`.
- The site design document explicitly preserves the pre-redesign identity, Next.js static export and standalone microsites; no visual or architectural redesign is part of this cleanup.

Legend: `[x]` = fully reviewed or intentionally skipped with a reason; `[~]` = structurally triaged, full review still pending; `[ ]` = not yet reviewed.
