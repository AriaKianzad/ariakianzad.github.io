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

- [ ] `.editorconfig` — pending review
- [ ] `.gitattributes` — pending review
- [ ] `.gitignore` — pending review
- [ ] `.nvmrc` — pending review
- [ ] `README.md` — pending review
- [ ] `SECURITY.md` — pending review
- [ ] `design.md` — pending review
- [ ] `eslint.config.mjs` — pending review
- [ ] `next-env.d.ts` — pending review
- [ ] `next.config.ts` — pending review
- [ ] `package-lock.json` — pending review
- [ ] `package.json` — pending review
- [ ] `tsconfig.json` — pending review

### `.github`

- [ ] `.github/dependabot.yml` — pending review

### `.github/workflows`

- [ ] `.github/workflows/deploy.yml` — pending review

### `LICENSES`

- [ ] `LICENSES/OFL-Estedad.txt` — pending review
- [ ] `LICENSES/OFL-GeistMono.txt` — pending review

### `assets-src`

- [ ] `assets-src/Estedad-Regular.ttf` — pending review
- [ ] `assets-src/Estedad-SemiBold.ttf` — pending review
- [ ] `assets-src/aria-kianzad-favicon.png` — pending review

### `assets-src/icons`

- [ ] `assets-src/icons/instagram.svg` — pending review
- [ ] `assets-src/icons/linkedin.svg` — pending review
- [ ] `assets-src/icons/telegram.svg` — pending review
- [ ] `assets-src/icons/unsplash.svg` — pending review
- [ ] `assets-src/icons/x.svg` — pending review
- [ ] `assets-src/icons/youtube.svg` — pending review

### `hosting`

- [ ] `hosting/HOSTING-README.txt` — pending review

### `integrations/google-apps-script`

- [ ] `integrations/google-apps-script/README.md` — pending review
- [ ] `integrations/google-apps-script/blog-contact.gs` — pending review

### `public`

- [ ] `public/.htaccess` — pending review
- [ ] `public/_headers` — pending review
- [x] `public/analytics-consent.js` — read
- [ ] `public/blog-ad-click.js` — pending review
- [ ] `public/blog-contact.js` — pending review
- [ ] `public/blog-copy.js` — pending review
- [x] `public/blog-listing.js` — read
- [x] `public/blog-reading-tools.js` — read
- [ ] `public/boot.js` — pending review
- [ ] `public/brand-logo.png` — pending review
- [ ] `public/favicon.svg` — pending review
- [ ] `public/hero-signal-fallback.svg` — pending review
- [ ] `public/llms.txt` — pending review
- [ ] `public/ui.js` — pending review

### `public/Mian-e-Ma/assets`

- [ ] `public/Mian-e-Ma/assets/OFL.txt` — pending review
- [ ] `public/Mian-e-Ma/assets/estedad-variable.woff2` — pending review
- [ ] `public/Mian-e-Ma/assets/mian-e-ma-cover-v2.webp` — pending review
- [ ] `public/Mian-e-Ma/assets/mian-e-ma-lineart.webp` — pending review
- [ ] `public/Mian-e-Ma/assets/rexo-agency-logo-white.png` — pending review

### `public/Mian-e-Ma`

- [ ] `public/Mian-e-Ma/index.html` — pending review
- [ ] `public/Mian-e-Ma/styles.css` — pending review

### `public/admin`

- [ ] `public/admin/admin.css` — pending review
- [ ] `public/admin/app.js` — pending review
- [ ] `public/admin/config.js` — pending review
- [ ] `public/admin/image-placeholder.svg` — pending review
- [ ] `public/admin/index.html` — pending review

### `public/admin/blog`

- [ ] `public/admin/blog/app.js` — pending review
- [ ] `public/admin/blog/blog.css` — pending review
- [ ] `public/admin/blog/editor-core.js` — pending review
- [ ] `public/admin/blog/index.html` — pending review

### `public/blog/category/برند-و-کسب‌وکار`

- [ ] `public/blog/category/برند-و-کسب‌وکار/index.html` — pending review

### `public/og/blog`

- [ ] `public/og/blog/.gitkeep` — pending review

### `scripts`

- [ ] `scripts/extract-social-paths.mjs` — pending review
- [x] `scripts/fetch-blog-content.mjs` — read
- [ ] `scripts/generate-assets.mjs` — pending review
- [ ] `scripts/generate-blog-og.mjs` — pending review
- [ ] `scripts/generate-social-previews.mjs` — pending review
- [x] `scripts/image-alt-validation.mjs` — read
- [ ] `scripts/inspect-zip.ps1` — pending review
- [ ] `scripts/make-hosting-bundle.mjs` — pending review
- [ ] `scripts/make-zip.ps1` — pending review
- [ ] `scripts/publish-to-github.ps1` — pending review
- [ ] `scripts/serve.mjs` — pending review
- [ ] `scripts/strip-next-runtime.mjs` — pending review
- [ ] `scripts/test-analytics-consent.mjs` — pending review
- [ ] `scripts/test-blog-contract.mjs` — pending review
- [ ] `scripts/test-blog-editor-contract.mjs` — pending review
- [ ] `scripts/test-blog-title-contract.mjs` — pending review
- [ ] `scripts/test-build-safety.mjs` — pending review
- [ ] `scripts/test-google-analytics-contract.mjs` — pending review
- [ ] `scripts/test-homepage-contract.mjs` — pending review
- [ ] `scripts/test-security-scan.mjs` — pending review
- [ ] `scripts/test-supabase-contract.mjs` — pending review
- [ ] `scripts/verify-brand-logo.mjs` — pending review
- [ ] `scripts/verify-export.mjs` — pending review
- [ ] `scripts/verify-secrets.mjs` — pending review
- [ ] `scripts/verify-sitemap.py` — pending review

### `src/app`

- [ ] `src/app/NotFoundContent.tsx` — pending review
- [ ] `src/app/chrome.css` — pending review
- [ ] `src/app/fonts.ts` — pending review
- [ ] `src/app/globals.css` — pending review
- [ ] `src/app/layout.tsx` — pending review
- [ ] `src/app/not-found.css` — pending review
- [ ] `src/app/not-found.tsx` — pending review
- [ ] `src/app/page.tsx` — pending review
- [ ] `src/app/robots.ts` — pending review
- [ ] `src/app/sections.css` — pending review
- [ ] `src/app/sitemap.ts` — pending review

### `src/app/blog`

- [x] `src/app/blog/ArticleReadingTools.tsx` — read
- [ ] `src/app/blog/BlogHeader.tsx` — pending review
- [x] `src/app/blog/BlogListingClient.tsx` — read
- [ ] `src/app/blog/CopyLinkButton.tsx` — pending review
- [ ] `src/app/blog/blog.css` — pending review
- [ ] `src/app/blog/layout.tsx` — pending review
- [ ] `src/app/blog/not-found.tsx` — pending review
- [ ] `src/app/blog/page.tsx` — pending review

### `src/app/blog/[slug]`

- [ ] `src/app/blog/[slug]/page.tsx` — pending review

### `src/app/blog/category/[category]`

- [ ] `src/app/blog/category/[category]/page.tsx` — pending review

### `src/app/blog/contact`

- [ ] `src/app/blog/contact/ContactForm.tsx` — pending review
- [ ] `src/app/blog/contact/page.tsx` — pending review

### `src/app/blog/feed.xml`

- [ ] `src/app/blog/feed.xml/route.ts` — pending review

### `src/app/fonts`

- [ ] `src/app/fonts/estedad-variable.woff2` — pending review
- [ ] `src/app/fonts/geist-mono-latin.woff2` — pending review

### `src/client`

- [ ] `src/client/hero-visual.ts` — pending review
- [ ] `src/client/signal-scene.ts` — pending review

### `src/components`

- [ ] `src/components/SiteChrome.tsx` — pending review
- [ ] `src/components/hero-visual.tsx` — pending review
- [ ] `src/components/icons.tsx` — pending review

### `src/content`

- [ ] `src/content/home.ts` — pending review

### `src/lib`

- [x] `src/lib/blog-category-utils.ts` — read
- [x] `src/lib/blog-data.ts` — read
- [ ] `src/lib/blog-markdown.ts` — pending review
- [ ] `src/lib/blog-style-variables.ts` — pending review
- [ ] `src/lib/metadata.ts` — pending review
- [ ] `src/lib/site.ts` — pending review
- [ ] `src/lib/social-icons.json` — pending review

### `supabase`

- [ ] `supabase/README.md` — pending review
- [ ] `supabase/config.toml` — pending review

### `supabase/functions/blog-ad-click`

- [ ] `supabase/functions/blog-ad-click/deno.json` — pending review
- [ ] `supabase/functions/blog-ad-click/index.ts` — pending review

### `supabase/functions/blog-admin`

- [ ] `supabase/functions/blog-admin/deno.json` — pending review
- [ ] `supabase/functions/blog-admin/index.ts` — pending review

### `supabase/functions/blog-contact`

- [ ] `supabase/functions/blog-contact/index.ts` — pending review

### `supabase/functions/download-stats`

- [ ] `supabase/functions/download-stats/deno.json` — pending review
- [ ] `supabase/functions/download-stats/index.ts` — pending review

### `supabase/functions/site-analytics`

- [ ] `supabase/functions/site-analytics/deno.json` — pending review
- [ ] `supabase/functions/site-analytics/index.ts` — pending review

### `supabase/migrations`

- [ ] `supabase/migrations/20261121154515_create_download_snapshots.sql` — pending review
- [ ] `supabase/migrations/20261121154525_create_dashboard_admin_allowlist.sql` — pending review
- [ ] `supabase/migrations/20261121171838_enable_cron_and_http_extensions.sql` — pending review
- [ ] `supabase/migrations/20261121171913_create_private_github_download_snapshot_job.sql` — pending review
- [ ] `supabase/migrations/20261121171927_fix_cron_snapshot_conflict_target.sql` — pending review
- [ ] `supabase/migrations/20261121171937_schedule_daily_download_snapshots.sql` — pending review
- [ ] `supabase/migrations/20261123093525_create_secure_personal_blog_cms.sql` — pending review
- [ ] `supabase/migrations/20261123095924_deny_browser_access_to_blog_cms.sql` — pending review
- [ ] `supabase/migrations/20261123112041_add_safe_public_blog_payload.sql` — pending review
- [ ] `supabase/migrations/20261123112106_harden_public_blog_rpc.sql` — pending review
- [ ] `supabase/migrations/20261123112448_separate_blog_published_snapshots.sql` — pending review
- [ ] `supabase/migrations/20261123143405_add_category_level_seo.sql` — pending review
- [ ] `supabase/migrations/20261123150911_add_blog_contact_rate_limit.sql` — pending review
- [ ] `supabase/migrations/20261123194500_add_blog_category_taxonomy_and_advanced_seo.sql` — pending review
- [ ] `supabase/migrations/20261123195708_restore_black_friday_article_headings.sql` — pending review
- [ ] `supabase/migrations/20261123202602_cleanup_legacy_persian_blog_category.sql` — pending review
- [ ] `supabase/migrations/20261123212331_add_multiple_post_categories.sql` — pending review
- [ ] `supabase/migrations/20261123215838_sync_multi_category_published_snapshots.sql` — pending review
- [ ] `supabase/migrations/20261123230705_add_blog_default_canonical_url.sql` — pending review
- [ ] `supabase/migrations/20261124072504_add_article_ad_banner.sql` — pending review
- [ ] `supabase/migrations/20261124075303_global_article_advertising_slots.sql` — pending review
- [ ] `supabase/migrations/20261124111304_responsive_article_advertising.sql` — pending review
- [ ] `supabase/migrations/20261125115301_add_blog_ad_click_tracking.sql` — pending review
- [ ] `supabase/migrations/20261125120557_expand_blog_ad_banner_ids.sql` — pending review
- [ ] `supabase/migrations/20261125122854_rename_culture_display_name_to_culture_and_media.sql` — pending review
- [ ] `supabase/migrations/20261125170128_harden_blog_rate_limits_and_contact_cleanup.sql` — pending review
- [ ] `supabase/migrations/20261129060735_enable_rls_for_private_blog_contact_rate_limits.sql` — pending review
- [ ] `supabase/migrations/20261129061519_harden_security_definer_search_paths.sql` — pending review

## Baseline

- Latest base-commit workflow: GitHub Actions run [#1361](https://github.com/AriaKianzad/ariakianzad.github.io/actions/runs/50032732072), completed with conclusion `success` on commit `a11f17246398b4b83e7b8cf7f0bc43b7a47cf019`.
- The workflow includes credential scan, regression contracts, npm audit, TypeScript, ESLint, JavaScript syntax checks, static export verification, and local preview smoke tests.
- A fresh local baseline could not be run in this execution environment: the container has no network access and cannot clone the repository. The successful base-commit CI run is recorded as baseline evidence, not represented as a locally executed test.

## Findings and batch plan

### Batch 1 — blog listing state ownership (LOW)

- `public/blog-listing.js`: the filtered card collection was stored in an outer mutable variable although it is only consumed inside `render`. Move it to a render-local `const` to reduce shared mutable state and make ownership explicit.
- Commit: `6c920d5db677ae6cf9c7341397eba6c0ebaeda60`.
- Verification: pending PR CI; do not mark complete until the workflow passes.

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
