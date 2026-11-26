# Security notes

## Trust model

- The public site reads published Sanity content with a client that has **no token**.
- `SANITY_API_WRITE_TOKEN` is only used by `scripts/seed-sanity.ts`, which runs on a developer machine or CI with access to secrets.
- Admin authentication is Better Auth email/password with `disableSignUp: true`. Accounts are created by `pnpm db:seed`, not by visitors.
- The admin dashboard is behind `requireAdmin()` in its layout and in every mutating server action.
- Write tokens, auth secrets and the revalidation secret are never exposed through `NEXT_PUBLIC_` variables.

## Quote endpoint protections

`POST /api/quotes` applies:

1. **Same-origin check** using the `Origin` header.
2. **Zod validation** of every field, including date range, phone shape, guest count and UUID submission key.
3. **Honeypot** hidden field (`website`) that real visitors do not see.
4. **Timing check** — forms submitted less than 3 seconds after load, or older than 24 hours, are rejected.
5. **Rate limits** in PostgreSQL: 5 submissions per IP per 10 minutes and 3 per email per hour. A database-backed fixed window works across serverless instances.
6. **Idempotency** via a unique `submissionKey`. Refreshing or double-submitting the same form returns the original reference rather than creating duplicates.
7. **Server-side CMS verification** — dish and package IDs are resolved against current Sanity content. Unavailable dishes and removed packages are rejected.
8. **Price and availability snapshots** stored with each enquiry, so later CMS edits cannot change what the customer asked for.
9. **Unique human-readable references** with database uniqueness and retry on collision.

The API returns `Cache-Control: no-store`. It never returns the full database record to the client.

## Personal data

- `QuoteRequest` stores name, email, phone, event details and any notes the customer provides.
- IP addresses are stored only as an HMAC-SHA256 hash using `RATE_LIMIT_SALT` or `BETTER_AUTH_SECRET`. Raw IPs are not persisted.
- User agents are stripped of newlines and truncated before storage.
- Admin notes are internal and are never rendered on public pages.
- Enquiries are retained for business records. There is no public deletion endpoint and no self-service data export; add these if required for your jurisdiction.

## Headers

`next.config.ts` sets:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` disabling camera, microphone, geolocation and payment
- `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'`
- `Cross-Origin-Opener-Policy: same-origin`

A full nonce-based script CSP is not included because it requires careful integration with the framework's inline scripts and third-party widgets. If you add analytics or other third-party scripts, review the CSP deliberately rather than loosening it blindly.

## Operational responsibilities

- Generate strong, unique values for `BETTER_AUTH_SECRET`, `SANITY_REVALIDATE_SECRET`, `RATE_LIMIT_SALT` and the seeded admin password. Do not reuse the development values.
- Enforce HTTPS at the platform and set `NEXT_PUBLIC_SITE_URL` / `BETTER_AUTH_URL` to the exact production origin.
- Keep the Sanity write token out of Preview deployments that are accessible to untrusted collaborators.
- Restrict access to the Sanity project and the admin dashboard to named staff accounts.
- Monitor failed login attempts and enquiry volume. Better Auth has built-in rate limiting; the quote endpoint has its own.
- Verify Resend's sending domain before enabling email so confirmation messages are not marked as spam.
- Remove the demo admin password hint: it only renders when `NODE_ENV === "development"`.
- Remove or relabel demo enquiries before accepting real customer data.

## Known limitations

- No CAPTCHA or third-party bot score is used. The honeypot, timing check and database rate limits are deliberately simple and privacy-friendly; add a provider if abuse becomes a problem.
- Email delivery depends on Resend. Provider outages are reported honestly in the API response, not hidden.
- The webhook authenticates with a shared secret rather than a signature. Keep the secret long and rotate it if exposed.
- File uploads are not accepted from the public site, which removes a large class of upload attacks.
