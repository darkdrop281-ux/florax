# FLORAX — E-commerce Storefront + Admin Dashboard

A complete React storefront for FLORAX (modern Old Money menswear), with a
built-in owner/admin dashboard for managing products, orders, discounts,
site content and more — no code editing required.

This is the exact same design and functionality delivered earlier in chat,
packaged as a standalone, runnable, deployable project.

## What's included

- `index.html` — HTML entry point
- `src/main.jsx` — React entry point
- `src/App.jsx` — the entire application (storefront + admin dashboard),
  unchanged from the version shown in chat
- `src/storagePolyfill.js` — see "About data storage" below
- `src/index.css` — minimal global reset (the app is styled entirely with
  inline styles, matching the original)
- `public/favicon.svg` — browser tab icon
- `package.json`, `vite.config.js` — build tooling (Vite + React)

## Running it locally

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To create a production build:

```bash
npm run build
npm run preview   # serve the build locally to double-check it
```

The production-ready files land in `dist/`.

## Deploying

`dist/` is a static site — deploy it anywhere that serves static files:

- **Vercel**: `vercel deploy` (auto-detects Vite) or drag-and-drop `dist/`
- **Netlify**: drag-and-drop `dist/`, or connect the repo (build command
  `npm run build`, publish directory `dist`)
- **Cloudflare Pages / GitHub Pages / any static host**: same idea —
  build first, then upload `dist/`

## Admin access

Go to the account icon in the header → you'll land on the admin login.
Default password: `florax2026` (change it immediately in **Admin →
Settings** once you're in).

## About data storage — read this before launching

In chat, this app ran inside a preview environment that provides a
built-in shared database automatically. Outside that environment, there
is no such database — so `src/storagePolyfill.js` stands in for it using
your **browser's localStorage**. This keeps every feature working exactly
as designed (add/edit/delete products, place orders, see them in the
admin dashboard, etc.) with zero changes to `App.jsx`.

The catch: **localStorage is per-browser, per-device.** That means:

- Products/content you edit in Admin persist for you, in that browser.
- A customer on their own phone or laptop won't see your changes, and
  their orders will only save to their own browser, not to your admin
  dashboard.

This is perfectly fine for local development, client demos, and design
review. **It is not sufficient for a live store taking real orders** —
for that you need a real shared backend. The fix is isolated to one file:
replace the four methods in `src/storagePolyfill.js` (`get`, `set`,
`delete`, `list`) with calls to a real database/API (Supabase, Firebase,
a small Node/Express + Postgres API, etc.) that share the same shape.
Nothing in `App.jsx` needs to change — it only ever calls
`window.storage.get(...)` / `.set(...)`.

## Other integration points that need an external service

These were flagged in chat as requiring services this project can't
provide on its own. The UI and data structures for all of them already
exist — each just needs to be wired to a real provider:

- **Order notification emails to you (the owner)** — the full "NEW
  FLORAX ORDER" message described in the brief is easy to generate
  from the `order` object created in `App.jsx`'s `placeOrder()`
  function; send it via a provider like Resend, SendGrid, or Postmark
  from a small backend/serverless function (never call an email API
  with a secret key directly from the browser).
- **Customer order-confirmation emails** — same as above.
- **Online payment (bKash/card)** — the checkout screen shows this as
  "coming soon." Integrate a real payment gateway's SDK/checkout flow
  when ready; Cash on Delivery works today with no external service.
- **Product image uploads** — Admin currently takes an image **URL**.
  Real file uploads need object storage (S3, Cloudflare R2, Supabase
  Storage, etc.) behind an upload endpoint.
- **WhatsApp/SMS order alerts** — structured for later; would call a
  provider like Twilio from the same backend that sends emails.

## Notes

- No product photo was supplied in chat, so the seed product (Premium
  Old Money Polo) uses a generated placeholder. Add a real image URL in
  **Admin → Products** once you have one.
- Sizes/colors for the seed product were intentionally left blank
  (nothing was specified) — add them via the Variants fields in
  **Admin → Products → Edit**.
