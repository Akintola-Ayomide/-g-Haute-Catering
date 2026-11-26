# Deployment guide

This project is designed for Vercel with a hosted PostgreSQL database and a Sanity project. The steps below assume a new production environment.

## 1. Prerequisites

- A Vercel account and a Git repository containing this project.
- A PostgreSQL database (Neon, Supabase, Railway, etc.) with a pooled connection string.
- A Sanity project with a `production` dataset.
- A Resend account with a verified domain (optional but recommended).
- A custom domain (optional).

## 2. Database

1. Create the database and copy its connection string.
2. In Vercel, add `DATABASE_URL`. For serverless providers use the pooled URL for runtime.
3. From your local machine, with the production URL in `.env`, apply migrations:

```bash
DATABASE_URL="postgresql://..." pnpm db:deploy
```

Migrations are versioned in `prisma/migrations`. Do not use `prisma db push` in production.

4. Create the first administrator:

```bash
DATABASE_URL="postgresql://..." \
ADMIN_SEED_EMAIL="you@yourdomain.com" \
ADMIN_SEED_PASSWORD="a-long-unique-password" \
pnpm db:seed
```

The seed is safe to re-run: it upserts the admin by email. It also creates demo enquiries `DEMO-0001`–`DEMO-0005`; delete these from the database or ignore them if the database is brand new and you intend to use them for training.

## 3. Environment variables

Add these in Vercel **Project Settings → Environment Variables** for Production (and Preview where appropriate):

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Required. Pooled Postgres URL. |
| `BETTER_AUTH_SECRET` | Required. Generate with `openssl rand -base64 48`. |
| `BETTER_AUTH_URL` | Required. Full production URL, no trailing slash. |
| `NEXT_PUBLIC_SITE_URL` | Required. Same as above. |
| `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` | Used only by the seed script. Do not expose to the browser. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Required for live CMS content. |
| `NEXT_PUBLIC_SANITY_DATASET` | Usually `production`. |
| `NEXT_PUBLIC_SANITY_API_VERSION` | e.g. `2026-01-01`. |
| `SANITY_API_WRITE_TOKEN` | Used only by `pnpm sanity:seed`. Never expose. |
| `SANITY_REVALIDATE_SECRET` | Shared with the Sanity webhook. |
| `RESEND_API_KEY` | Optional; enables email notifications. |
| `EMAIL_FROM` | Verified sender, e.g. `Ògó <enquiries@yourdomain.com>`. |
| `BUSINESS_NOTIFICATION_EMAIL` | Where business alerts go. |
| `RATE_LIMIT_SALT` | Optional; long random string. |

Do **not** mark `SANITY_API_WRITE_TOKEN`, `SANITY_REVALIDATE_SECRET`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY` or `ADMIN_SEED_PASSWORD` as exposed to the client.

`SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` are only needed by the separate Studio deployment.

## 4. Deploy the website

1. Import the Git repository into Vercel. The framework preset should be Next.js.
2. Set the environment variables above.
3. Deploy. The build runs `next build`.
4. Add your domain and make sure `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` use that exact origin (scheme and host). A mismatch breaks auth cookies and WhatsApp link generation.

## 5. Sanity Studio

The Studio lives in the `studio/` pnpm workspace.

Local:

```bash
# studio/.env.local
SANITY_STUDIO_PROJECT_ID=your-project-id
SANITY_STUDIO_DATASET=production

pnpm sanity:dev
```

Hosted: run `pnpm sanity:deploy` from the repo root, or create a separate Vercel project with root directory `studio` and command `pnpm sanity:build`. Sanity will ask you to log in and choose a Studio hostname.

Seed a new dataset once:

```bash
SANITY_API_WRITE_TOKEN="..." pnpm sanity:seed
```

Then open the Studio, review and publish. Remember that the local demo content is fictional.

## 6. Revalidation webhook

In Sanity, create a webhook:

- **URL:** `https://YOUR_DOMAIN/api/sanity/revalidate`
- **Trigger on:** Create, update and delete for documents of types `siteSettings`, `menuCategory`, `menuItem`, `cateringService`, `cateringPackage`, `galleryImage`
- **Headers:** `x-revalidate-secret: <SANITY_REVALIDATE_SECRET>`
- **Include document:** on (the route reads `_type` from the payload)

After publishing a test document change, refresh the public page. The response from the webhook endpoint includes the list of cache tags it cleared.

If the secret is missing or wrong, the endpoint returns 401 and cached pages will remain stale.

## 7. Email

1. Verify a sending domain in Resend.
2. Set `RESEND_API_KEY`, `EMAIL_FROM` and `BUSINESS_NOTIFICATION_EMAIL`.
3. Submit a test enquiry. The success screen should say a confirmation was sent, and the business should receive an alert with a dashboard link.

If email is not configured, the form still saves the enquiry and the success screen says email confirmation is not enabled. This is intentional: the site never claims an email was sent when it was not.

## 8. Verification after deployment

- [ ] Home, About, Menu, Services, Packages, Gallery and Contact all load over HTTPS.
- [ ] Menu filters and gallery lightbox work on a phone.
- [ ] A test enquiry produces a reference and appears in `/admin`.
- [ ] Admin sign-in works; direct visits to `/admin` redirect to login when signed out.
- [ ] Status change and internal note save correctly.
- [ ] Changing a dish price in Sanity and publishing updates the public page without a redeploy.
- [ ] `robots.txt` and `sitemap.xml` are reachable.
- [ ] WhatsApp links use the real business number.
- [ ] No Sanity write token appears in browser code or network responses.

## 9. Rollback

Keep the previous Vercel deployment available. If a bad deployment is detected, use Vercel's **Promote** action. Data written to PostgreSQL is not rolled back by a code rollback; resolve data issues through the admin dashboard or a controlled database migration.
