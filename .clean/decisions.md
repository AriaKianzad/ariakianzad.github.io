# Clean Code Campaign Decisions

## 2026-12-17 — Preserve framework-first architecture

No explicit layer declaration exists. Keep the current Next.js App Router structure, plain `src/lib` modules, shared components, standalone `public/` controllers, scripts, and Supabase function boundaries. Do not invent domain/application layers or add dependency-injection abstractions solely to satisfy a generic template.

## 2026-12-17 — Behavior-preserving cleanup only

Bugs, security concerns, and behavior changes are logged separately. Refactor batches must preserve existing contracts and be independently reviewable.

## 2026-12-17 — Immutable and generated areas

Do not rewrite generated export output, checked-in font/image binaries, package lockfiles, or applied migration history without a concrete reason and a separate explicit decision. New database migrations are out of scope for this cleanup.

## 2026-12-17 — Verification constraints

Use the repository's existing CI workflow as the authoritative verification path. The current execution environment cannot clone the repository or run npm locally; report local checks as not run, and rely on CI only after observing the relevant run complete successfully.
