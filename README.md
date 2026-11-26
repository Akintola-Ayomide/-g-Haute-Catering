# Ògó Haute Catering

A production-oriented catering website for a fictional Lagos catering house. Built with Next.js App Router, TypeScript, Tailwind CSS, Sanity CMS, PostgreSQL/Prisma and Better Auth.

> **Demo status:** All business details, prices, images and testimonials in the initial content are fictional portfolio content for demonstration. Contact details use `+2348000000000`, `hello@ogocatering.example` and a Victoria Island address. Replace them through Sanity Studio before accepting real enquiries.

## What is implemented

- **Seven public pages:** Home, About, Menu, Catering Services, Packages, Gallery, Contact/Quote, plus detail pages for dishes, services and packages.
- **Sanity CMS:** site settings, menu categories and items, prices, availability, services, packages, gallery. Separate `studio/` workspace. The public site only ever reads published content with no write token.
- **Cache revalidation:** cached content getters use `use cache`, `cacheLife("max")` and `cacheTag`. A signed webhook at `POST /api/sanity/revalidate` clears the relevant tags without a redeploy.
- **Quote workflow:** `POST /api/quotes` validates input with Zod, checks same-origin, honeypot and form timing, rate limits by IP and email hash, deduplicates by submission key, verifies dishes and packages against current CMS content, stores price/availability snapshots and returns a unique reference.
- **Admin dashboard:** Better Auth email/password with public sign-up disabled. Staff can search and filter enquiries, open details, change status and add internal notes. Status changes are logged automatically.
- **WhatsApp and email:** prefilled WhatsApp links on relevant pages and on the success screen. Email notifications use the Resend REST API only when credentials are configured; the UI never claims an email was sent unless the provider confirmed it.
- **Testing:** Vitest unit tests for pure helpers and validation; Playwright end-to-end tests for public pages, quote submission and admin sign-in.

## Architecture

```
app/(site)              Public pages and layouts
app/admin               Private dashboard (Better Auth)
app/api/auth            Better Auth catch-all handler
app/api/quotes          Quote submission endpoint
app/api/sanity/revalidate  Signed CMS webhook
components              Site, admin, gallery, menu and quote components
lib/content             Cached getters, demo fallback and content types
lib/sanity              Public read client and GROQ queries
lib/quotes              Reference generation and DB-backed rate limiting
lib/validation          Zod schemas shared conceptually by client and server
prisma                  Schema, migration and seed scripts
studio                  Sanity Studio workspace
public/images           Local demo imagery
public/fonts            Local Playfair Display and Plus Jakarta Sans woff2
```

The client form uses a schema derived from the server schema but deliberately omits server-generated fields (`submissionKey`, `startedAt`). The server always validates the complete payload independently; client validation is convenience only.

## Local setup

Requirements: Node.js 20+, pnpm 10+, PostgreSQL 14+ (or a hosted Postgres URL).

```bash
pnpm install
cp .env.example .env.local
# Fill in DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_SEED_EMAIL/PASSWORD
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The app reads `.env.local` / `.env.development.local`. Prisma CLI reads `.env`; keep `DATABASE_URL` in both while developing locally.

Open:

- Public site: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`
- Studio: `pnpm sanity:dev` (requires Sanity credentials, see below)

### Sanity (optional for local preview)

If `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` are empty, the site uses `lib/content/demo.ts`. That fallback is explicitly labelled demo content in code and in the UI copy where relevant.

To connect a real dataset:

1. Create a Sanity project and copy the project ID and dataset name into `.env.local` and `studio/.env.local` (use `studio/env.example.txt` as a template).
2. Create a server-side write token with `SANITY_API_WRITE_TOKEN` and run `pnpm sanity:seed`.
3. Open the Studio, review every field and publish.
4. Configure a Sanity webhook pointing to `https://YOUR_DOMAIN/api/sanity/revalidate` with the header `x-revalidate-secret: $SANITY_REVALIDATE_SECRET`.

Never put `SANITY_API_WRITE_TOKEN` in a `NEXT_PUBLIC_` variable or in client code.

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Next dev server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright tests (starts dev server) |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Create a development migration |
| `pnpm db:deploy` | Apply migrations in production |
| `pnpm db:seed` | Create admin and clearly-labelled demo enquiries |
| `pnpm db:studio` | Prisma Studio |
| `pnpm sanity:dev` | Run Sanity Studio locally |
| `pnpm sanity:seed` | Seed a new Sanity dataset with demo content |

## Environment variables

See `.env.example` for the full list and comments.

Required for the enquiry workflow: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`.

CMS: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, `SANITY_API_WRITE_TOKEN`, `SANITY_REVALIDATE_SECRET`, `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`.

Email: `RESEND_API_KEY`, `EMAIL_FROM`, `BUSINESS_NOTIFICATION_EMAIL`.

Anti-abuse: `RATE_LIMIT_SALT` (optional; falls back to `BETTER_AUTH_SECRET`).

## Quote workflow

1. Visitor submits `/contact`.
2. Server validates, applies abuse checks and verifies current CMS content.
3. A `QuoteRequest` with nested `QuoteRequestItem` rows is created with a unique `OGO-YYYYMMDD-XXXXXXXX` reference.
4. Prices, pricing type and availability are stored as snapshots so later CMS edits cannot rewrite history.
5. Email notifications are attempted when Resend is configured. The API response reports the real per-recipient status.
6. Visitor receives a success screen with the reference and a prefilled WhatsApp link.
7. Staff review the enquiry in `/admin`, update its status and add notes.

Submission is **not** a booking. The site says so repeatedly and no calendar hold or payment is implied.

## Deployment

See `docs/deployment.md`. In short: deploy to Vercel, provision PostgreSQL, apply migrations with `pnpm db:deploy`, set all environment variables, deploy Sanity Studio, configure the revalidation webhook and verify a test enquiry end to end.

## Handover

See `docs/business-owner-guide.md` for non-technical operating instructions and `docs/security.md` for the security model and remaining responsibilities.

## Verification

Checks run in the development environment:

- `tsc --noEmit`: passed.
- Vitest (`pnpm test`): 5 files, 18 tests passed.
- `next build` with `cacheComponents` and `partialPrefetching` enabled: passed, 56 static pages generated. All public pages are static or partially prerendered; API routes are dynamic.
- Playwright end-to-end tests: 12 passed, including a full quote submission and admin sign-in. See `docs/verification.md`.

Sanity and Resend integrations could not be exercised against live credentials because none were provided. They are implemented, type-checked and documented, and the local demo-content fallback was used for the verified build.

## Known constraints

- No live Sanity project or Resend account was available during development, so those integrations are implemented and documented but could not be exercised against live credentials.
- The seeded database records are labelled `DEMO-0001`–`DEMO-0005` and use `@example.com` addresses. Remove or ignore them before go-live.
- The images in `public/images` came from the supplied design package and are for demonstration; confirm usage rights and replace with the business's own photography.
- Date handling in the quote form uses UTC date-only strings; the admin displays dates in `Africa/Lagos`.
