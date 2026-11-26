# Verification record

Recorded during local development on Windows with Node.js 25, Next.js 16.4.6, PostgreSQL 17 and pnpm 12.

## Automated checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `tsc --noEmit` | Passed (0 errors) |
| Unit tests | `vitest run` | Passed — 5 files, 18 tests |
| Lint | `eslint .` | Passed — 0 errors, 1 informational React Compiler warning about React Hook Form's `watch()`; no lint errors |
| Production build | `next build` | Passed — 56 static pages generated with `cacheComponents` and `partialPrefetching` enabled |

The build output confirmed that the public pages are static or partially prerendered, API routes are dynamic, and the sitemap and Open Graph image are generated at build time.

## Database

- Local PostgreSQL 17 was initialised with `initdb -A trust` and the `ogo_catering` database was created.
- `prisma migrate dev --name init` created and applied `prisma/migrations/20261126142806_init`.
- `pnpm db:seed` created the administrator and five clearly-labelled demo enquiries (`DEMO-0001`–`DEMO-0005`). The seed is idempotent.

## End-to-end tests

Playwright Chromium was installed locally. The full suite was run against a production `next start` server with the seeded database: **12 tests passed in 24.3 seconds** (public pages, menu filtering, form validation, full quote submission, admin guard and admin sign-in).

The e2e base URL is `http://localhost:3000`. This must match `NEXT_PUBLIC_SITE_URL`/`BETTER_AUTH_URL`; using `127.0.0.1` while the app is built for `localhost` causes same-origin checks and the Better Auth client to fail.

## Not verified against live services

- Sanity: no project ID, dataset or write token was available. The CMS client, GROQ queries, Studio schemas, seed script and webhook are implemented and type-checked, but no live publish/revalidation cycle was exercised. The site uses the documented demo-content fallback when Sanity is not configured.
- Resend: no API key or verified sending domain was available. Email delivery code returns real per-recipient statuses, but no live message was sent.
- External deployment: the project was not deployed to Vercel. Deployment steps are documented in `docs/deployment.md`.

## Notes on the build configuration

- `runtime` and `dynamic` route segment exports were removed from API routes and the Open Graph image because they are incompatible with `cacheComponents` in Next 16. Route handlers are dynamic by default and use Node.js APIs at runtime.
- The footer year is computed in a client component; `new Date()` in a server-rendered shared layout is treated as unstable during prerendering with Cache Components.
- The Tailwind v4 Turbopack loader is configured without an `as` override; adding `as: "*.css"` causes the CSS transform to recurse and stalls the build.
