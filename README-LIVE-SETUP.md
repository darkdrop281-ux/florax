# FLORAX live-store setup

This version keeps the existing premium UI but adds a production-ready backend bridge for shared products/orders, secure admin login, product image uploads, order notifications and customer confirmation.

## 1) Supabase
Create a Supabase project. Open SQL Editor and run `supabase-schema.sql`.

Create a Storage bucket named `products` and make it public (the SQL file attempts this automatically).

In Vercel Project → Settings → Environment Variables add:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; NEVER expose it in Vite/client code)
- `ADMIN_PASSWORD`
- `ADMIN_SECRET`

Redeploy after adding variables.

## 2) Email
Create a Resend account and verify your sending domain. Add:
- `RESEND_API_KEY`
- `FROM_EMAIL`
- `OWNER_EMAIL`

Orders email the owner when they are placed. Customers receive an email when the owner changes the order to `Confirmed`.

## 3) SMS / WhatsApp
Create a Twilio account and configure SMS. For WhatsApp, use the Twilio WhatsApp sender/sandbox or an approved production sender/template as required by Meta/Twilio.

Add:
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_SMS_FROM`
- `OWNER_PHONE`
- `TWILIO_WHATSAPP_FROM`
- `OWNER_WHATSAPP`

The order API sends owner notifications when those variables are configured. The status API sends the customer an SMS on `Confirmed` when customer SMS is configured.

## 4) Product workflow
Admin → Products → Add Product. You can upload multiple JPG/PNG/WebP/GIF images, set price/sale price, stock, category, description, fit, return note, sizes and colors, and mark featured/new/best seller.

## 5) Payments
Cash on Delivery is active. Online payment remains disabled until you have a merchant/payment-gateway account and credentials. Do not enable a fake payment flow.

## 6) Important
The frontend no longer treats browser localStorage as the source of truth when the cloud API is configured. The API uses Supabase service-role credentials server-side. Keep those credentials only in Vercel environment variables.
