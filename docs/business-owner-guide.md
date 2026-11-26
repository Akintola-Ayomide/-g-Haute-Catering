# Business owner guide

This guide is for the person who will run the website day to day. You do not need to write code.

## The three places you will work

| Place | What it controls | How to open |
| --- | --- | --- |
| Public website | What customers see | Your domain, e.g. `ogocatering.com` |
| Sanity Studio | Menu, prices, availability, packages, services, gallery, contact details | Link provided after Studio is deployed, or `pnpm sanity:dev` locally |
| Enquiry desk | Customer enquiries, statuses and internal notes | `YOUR_DOMAIN/admin` |

Ask your developer for the Studio URL and your staff login. Keep both private.

## Editing content in Sanity Studio

### Site settings

Open **Site settings** in the left menu. There is only one settings document — edit it, then publish.

Change:

- Business name and short name
- Description used by search engines and social previews
- WhatsApp number, phone number, email and **public address**
- Opening hours and the short announcement at the top of the site
- Social links

Important: adding a real address makes it public. Only publish an address you are happy to share.

### Menu categories and dishes

1. Open **Menu categories** to add or reorder groups such as "Rice & Grains".
2. Open **Menu items** to add a dish. Give it a name, short description, category, image, guide price and pricing type.
3. Set **Availability** honestly:
   - **Available** — we can normally supply it.
   - **Limited** — ask us to confirm early.
   - **Seasonal** — only at certain times. Add a note explaining when.
   - **Unavailable** — customers cannot select it in an enquiry.
4. Set **Published** to true only when the dish is ready for customers to see.
5. Click **Publish**.

Prices are guide prices in naira. The website tells customers that final prices are confirmed in the written quotation. Never use the public price as a binding quote.

### Services and packages

- **Catering services** describe what your team does (weddings, corporate events, private dining, and so on).
- **Packages** combine dishes and services with a guest range and a guide price.

For a package, fill in:

- Name and description
- Guest range
- Pricing model (`Per guest`, `Starting at`, `Fixed event price` or `Bespoke quotation`)
- Guide price (leave blank for bespoke)
- Dishes and services included
- Optional additions and their prices

If a dish inside a package becomes unavailable, the website still shows the package but the enquiry form will reject the unavailable dish if a customer selects it. Update the package when your offer changes.

### Gallery

Add images with a short caption, a category and alt text describing the image. Alt text helps blind visitors and helps search engines. Order images with **Display order** (lower numbers appear first).

### Publishing and updates

Nothing public changes until you click **Publish**. After publishing, the website clears its cached content automatically through the webhook. Refresh the page after a few seconds. If a change does not appear, ask your developer to check that the webhook is configured.

If you need to take something down quickly, set **Published** to false and publish — do not just delete it if other content references it.

## Handling enquiries

Open `YOUR_DOMAIN/admin` and sign in with your staff account.

### The list

- Search by reference, name, email, phone, venue or occasion type.
- Filter by status using the tabs or the four summary cards.
- Open any row to see the full record.

### Statuses

| Status | Meaning |
| --- | --- |
| New | Received, nobody has reviewed it yet |
| Reviewing | Someone is checking date, menu and venue details |
| Quotation sent | You have sent a written quotation |
| Accepted | The customer accepted the quotation |
| Completed | The event has happened and the file is done |
| Declined | You decided not to take the event |
| Cancelled | The customer cancelled |

Change the status in the **Update status** panel on the enquiry detail page. Each change writes a timestamped line into the internal notes, so the team can see the history.

### Internal notes

Use notes for call outcomes, dietary details, venue constraints and next steps. Notes are private; customers never see them.

### Contacting the customer

On the detail page use **WhatsApp**, **Email** or **Call**. The WhatsApp message is prefilled with the customer's name and enquiry reference.

The enquiry reference is the fastest way to find a record. Ask customers to quote it.

### What an enquiry commitment means

An enquiry is not a booking. The website says this clearly. A booking only exists after you and the customer agree the written quotation and any deposit terms. Do not treat a submitted form as a held date.

## Email notifications

If email is configured, the business receives an alert with a link to the dashboard and the customer receives a confirmation with their reference.

If email is not configured or delivery fails, the website does **not** pretend it succeeded. The success screen tells the customer to use WhatsApp. You should still see the enquiry in the dashboard.

To enable email, your developer needs a Resend API key, a verified sending domain and the `BUSINESS_NOTIFICATION_EMAIL` address.

## Before go-live checklist

- [ ] Replace all fictional contact details in **Site settings**.
- [ ] Replace demo imagery with your own photographs (and confirm usage rights).
- [ ] Review every menu price, description, allergen and availability flag.
- [ ] Review packages and guest ranges.
- [ ] Remove or ignore the demo enquiries `DEMO-0001` to `DEMO-0005` in the dashboard.
- [ ] Change the seeded admin password to a strong, unique password.
- [ ] Confirm the revalidation webhook works: publish a test change and check the public page.
- [ ] Configure Resend and send a test enquiry.
- [ ] Submit one real test enquiry from a phone, check the dashboard, then mark it `Cancelled` or delete it directly in the database if required.

## Things not to do

- Do not put a customer's real price in a public Sanity field unless you are happy for everyone to see it.
- Do not share the Studio write token or the revalidation secret.
- Do not ask customers to pay through the enquiry form. Payment is not implemented.
- Do not use the website as a contractual booking calendar.
- Do not paste customer details into public fields, image captions or alt text.
