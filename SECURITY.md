# Security policy

This repository publishes a static personal website, an editorial blog, a standalone book microsite, a static analytics dashboard and a static blog CMS frontend. Supabase provides authentication, CMS storage, publication data, contact-form rate limiting and analytics APIs. Security issues can therefore involve frontend code, build scripts, GitHub Actions, Supabase Edge Functions, SQL migrations, Storage policies, the Google Apps Script mail relay or browser session handling.

## Reporting a vulnerability

Please report suspected vulnerabilities privately by email to **kianzadaria@gmail.com**. Include the affected URL or file, the impact you believe is possible, and concise reproduction steps. Do not include live passwords, access tokens, service-account JSON files or other credentials in the report.

Please do not publish an exploitable issue, proof-of-concept or sensitive data before there has been a reasonable opportunity to investigate it. I do not promise a response time, but I will review reports and make a best effort to address valid issues.

## Security design

- The dashboard URL and its noindex metadata are not access controls. Every data request is authenticated and authorized by the Supabase Edge Functions.
- The protected functions (download-stats, site-analytics and blog-admin) validate the Supabase access token with auth.getUser(token), require a confirmed user email and check that email against the active public.dashboard_admins allowlist. The public blog-contact function is intentionally unauthenticated and uses separate validation and abuse controls.
- The CMS tables public.blog_posts and public.blog_settings have RLS enabled and no direct table grants for anon or authenticated. Public publication data is exposed through explicit RPC functions that return only published snapshots and approved settings.
- The blog-media Storage bucket is public-read so published articles can render their images. Uploads run only through the authenticated blog-admin Edge Function; files are size-limited and their declared image formats are checked against file signatures.
- The public blog contact form limits request size, validates fields, rejects filled honeypots, applies a server-side rate limit and forwards mail using a server-only token to a Google Apps Script relay. It HMAC-fingerprints the Cloudflare-managed client IP when present and always HMAC-fingerprints the normalized sender email; each identity is limited to three attempts per hour. Raw IP addresses and email addresses are not stored. Caller-supplied X-Real-IP and X-Forwarded-For headers are never trusted.
- The browser uses only the Supabase publishable key. Supabase secret keys and the Google service-account JSON are kept in Supabase Edge Function Secrets.
- The download_snapshots and dashboard_admins tables have RLS enabled, and browser roles have no table privileges.
- The Google service account uses read-only Analytics and Search Console scopes and property-level permissions.
- Google Analytics is loaded only after a visitor accepts the consent prompt. On the homepage and book page, the floating preferences control is hidden after acceptance and remains available after refusal. The blog always hides both the consent panel and the floating control; saved consent still governs whether the Google tag loads there.
- The live `blog-contact` Edge Function was verified as version 7 on 2026-11-29, with its deployed `index.ts` byte-for-byte matching the repository source. It trusts only Cloudflare's `cf-connecting-ip` header for the IP component, rejects malformed values into a `null` IP identity (never a shared IP bucket), and always applies a second HMAC-SHA-256 limit to the sender email. Supabase Edge logs confirm that Cloudflare supplies its managed header for requests from the deployed site.
- Remembered dashboard sessions are opt-in and off by default. If enabled, only the rotating Supabase refresh token is stored in browser localStorage. It does not store the password or access token, but same-origin JavaScript can read local storage. Sign out on shared devices; logout also requests local-session revocation from Supabase.
- The build checks high-confidence credential patterns, including legacy Supabase service-role JWTs, and validates the static Content Security Policy. This is an accidental-commit guard; it is not a substitute for reviewing changes or scanning the complete Git history.
- The shared favicon is a local SVG source generated in the repository; browser and Apple PNG variants are produced from the same source before builds. Open Graph images are generated locally at build time. The book cover and line-art, custom article media and uploaded OG images remain author-managed content and are not overwritten by the global theme generator.
- Dynamic blog CSS values (accent color, heading scale and line height) are validated and emitted as inline `<style>` blocks whose exact SHA-256 values are added to the page and hosting CSP policies by the build. Static-export verification rejects `style=` attributes because the policy intentionally does not allow inline style attributes.
- Route-specific browser scripts are loaded only on pages that use them: homepage/blog hero scenes, blog listing, article copy controls and the contact form. The shared consent handler remains available on the routes that expose consent controls.
- The 3D hero uses a local, code-split Three.js ESM bundle and does not fetch JavaScript, shaders, textures or fonts from third-party CDNs. Its small entrypoint waits until the hero approaches the viewport before requesting the scene chunk. Animation pauses when the document is hidden and respects reduced-motion preferences. WebGL resources are disposed on pagehide and reinitialized after a back-forward cache restore. A CSS fallback remains visible if WebGL cannot initialize.

## Dashboard request boundary

The dashboard configuration validates the exact Supabase project origin and accepts only a publishable key before sending credentials. The Edge Functions use an explicit site-origin CORS allowlist, but CORS is not an authorization boundary. The three protected functions (`download-stats`, `site-analytics` and `blog-admin`) have `verify_jwt = false` because they perform their own `auth.getUser(token)` check, require a confirmed email and enforce the server-side administrator allowlist. Those checks must remain in the handlers.

The tables `public.dashboard_admins`, `public.download_snapshots`, `public.blog_posts`, `public.blog_settings`, `public.blog_ad_click_counts` and the private anti-abuse tables have RLS enabled. Browser roles have no direct table grants on these records. `blog_posts` and `blog_settings` each have an explicit deny-all policy for `anon` and `authenticated` (`USING (false)` and `WITH CHECK (false)`) in addition to having no direct browser table grants. The private rate-limit tables, `blog_ad_click_counts`, `dashboard_admins` and `download_snapshots` intentionally have no browser policies and no browser grants. Do not broaden the two deny-all policies or add client policies to the other tables; `rls_enabled_no_policy` notices on those deny-by-default tables are expected.

On 2026-11-29, production migration `20261129060735_enable_rls_for_private_blog_contact_rate_limits.sql` enabled RLS on `private.blog_contact_rate_limits`. The table still has no policies and no `anon` or `authenticated` table privileges. Its private helper is owned by `postgres`, runs as `SECURITY DEFINER` with `search_path = ''`, and is called through the service-role-only public RPC. After enabling RLS, the rate-limit RPC was re-tested under `service_role` and returned successfully. `FORCE ROW LEVEL SECURITY` remains off; do not add client policies or expose the private schema through the Data API.

The live function ACL review also confirmed the intended split: the snapshot function is executable only by `postgres`; the contact rate-limit helper is executable by `service_role`; its public-schema wrapper is `SECURITY INVOKER` and also service-role-only. The three private `SECURITY DEFINER` helpers that supply the public blog payload are executable by `anon` and `authenticated` so the public `SECURITY INVOKER` RPC can call them. Those helpers return only published content or curated public settings. Keep the `private` schema out of the Data API's exposed-schema list; the public wrapper is the intended API boundary.

Production migration `20261129061519_harden_security_definer_search_paths.sql` now sets `search_path = ''` on all five project-owned `SECURITY DEFINER` functions. Their table and extension references are schema-qualified. A live privilege check found no `CREATE` privilege for `anon`, `authenticated` or `service_role` in `public`, `private` or `extensions`. After the migration, the public blog payload RPC was exercised as `anon` and returned the current eight published posts; the contact rate-limit RPC was exercised as `service_role` and returned successfully. Do not reintroduce a non-empty search path or remove schema qualification.

On GitHub Pages, the repository's `_headers` and `.htaccess` files are not applied as HTTP response headers. The static pages carry CSP meta policies, but meta CSP cannot replace response headers such as HSTS, X-Frame-Options, Referrer-Policy or Permissions-Policy. In particular, the meta policy cannot enforce `frame-ancestors`, so the analytics dashboard and CMS do not have a reliable server-enforced clickjacking boundary on the default GitHub Pages host. Do not assume those response headers are active on GitHub Pages. The repository configures them for compatible hosts such as Apache/cPanel and supported static hosts; use one of those header-capable hosts if response-level frame protection is a requirement.

## Auth password-protection status

The Supabase organization was verified as **Free** on 2026-11-29, and the live Security Advisor still reports `auth_leaked_password_protection` as disabled. Supabase's current password-security documentation states that hosted leaked-password protection is available on **Pro and above**. It cannot be enabled through SQL or browser code. Until the plan is eligible, use a unique 12+ character administrator password, enable the available password-strength requirements, keep public sign-ups disabled and enable MFA where practical. Do not implement Have I Been Pwned screening in browser code. This Advisor warning does not mean that an existing password has been identified in a breach.

## Latest operational verification

Last checked: **2026-12-14**.

- The repository CI completed a full static build and Pages deployment successfully. The build fetched 19 published articles and validated 29 unique same-origin sitemap URLs against the exported HTML, canonical tags and robots directives.
- The live `site-analytics` Edge Function returned a successful diagnostics record for 19 articles: GA4, historical GA4, acquisition sources and Search Console all reported `ok`.
- All five active production Edge Function `index.ts` files were compared byte-for-byte with the repository sources and matched; deployed versions were `blog-contact` 7, `site-analytics` 16, `download-stats` 6, `blog-ad-click` 3 and `blog-admin` 17.
- The CMS `save_settings` action completed successfully, and a corresponding `workflow_dispatch` run deployed successfully. The CMS contract test checks that article publication, unpublishing, archive changes, ad settings and category/settings changes request a rebuild.
- `npm audit --audit-level=high` reported zero vulnerabilities in the locked dependency tree. This is a point-in-time result, not a guarantee against future advisories.
- Supabase Auth leaked-password protection remains disabled because the project is on the Free plan. This is a documented platform/plan limitation, not a code-level control that can be enabled from this repository.
- The database has one active dashboard administrator and currently no verified MFA factor for that account. Basic MFA is available on the Free plan, so TOTP enrollment is the recommended next account-level hardening step. Enforcement was not enabled automatically to avoid locking out the only administrator before enrollment and recovery are confirmed.
- GitHub Pages still does not apply the repository's `_headers` or `.htaccess` files. Response-level security headers, especially `frame-ancestors`, remain unavailable on the default host; the CSP meta policy is not a substitute.

Repeat these checks after changes to authentication, Edge Functions, migrations, deployment actions, publication logic or hosting configuration. Do not mark the Google integrations as healthy solely because their secrets exist: confirm the runtime diagnostics for both APIs.

## Supported version

The main branch is the supported version. The site is deployed through GitHub Actions. No static-hosting configuration or third-party service control can eliminate every risk.

If a credential is suspected to be exposed, revoke or rotate it at the issuing provider first, replace the corresponding Supabase secret if applicable, and review the affected repository history and deployment logs.
