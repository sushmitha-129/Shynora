# Shynora — Anti-tarnish Jewellery Store

Real-life storefront: React + Vite frontend, Express API, MongoDB (Mongoose),
verified email-OTP auth, cart, checkout (Razorpay UPI / WhatsApp-Instagram confirm, no COD), saved addresses with PIN auto-fill + current-location fill,
Amazon-style order tracking, admin dashboard (stats, product add/edit/hide,
order status + payment management). Fully responsive (mobile/tablet/laptop).
Live: https://shynora.onrender.com (Render free + MongoDB Atlas free).

## Auth (v2)
- New signups must verify a 6-digit email OTP (hashed, 10-min expiry,
  5 attempts max, 60s resend cooldown) before they can log in.
- Forgot/reset password also uses an email OTP. Passwords need 8+ chars
  with a letter and a number; stored bcrypt-hashed.
- Accounts created before v2 are grandfathered as verified.
- Admin: any account whose email is in `ADMIN_EMAILS` is promoted to admin
  automatically on login (even if created earlier) and lands on `/admin`.
- **Production requires SMTP** (`SMTP_HOST/PORT/USER/PASS/FROM`, e.g. free
  Brevo `smtp-relay.brevo.com:587`). Without it, new signups are refused with
  a clear message rather than fake-verified. Existing/admin login still works.
  Locally (non-production) the OTP is returned as `devOtp` for testing only.

## Orders, addresses & payment (v2/v3)
- Saved addresses per user (CRUD, default, Home/Work), PIN-code city/state
  auto-fill, and browser current-location reverse-geocode fill at checkout.
- Razorpay: order starts `pending_payment`; only a verified signature marks
  it paid + confirmed. Retry payment from My Orders.
- WhatsApp/Instagram: order is `awaiting_payment` (reserved, NOT confirmed)
  until admin clicks "Mark Paid & Confirm" after checking UPI payment.
  Cash on Delivery is not offered; the API rejects it.
- Status flow: placed → confirmed → dispatched → shipped →
  out_for_delivery → delivered (or cancelled), with a saved timeline the
  customer sees in My Orders. Stock is deducted once on confirmation.

## Run locally
```bash
npm install
npm run build
npm start          # http://localhost:5000 (API + built frontend)
```
Without `MONGODB_URI` the server runs in in-memory demo mode with seed
products (data resets on restart).

## Deployment (Render free + MongoDB Atlas)
1. MongoDB Atlas: free M0 cluster, database user, network access 0.0.0.0/0.
2. Render: Blueprint from this repo (`render.yaml`), free plan.
3. Set env vars in Render: `MONGODB_URI`, `ADMIN_EMAILS`, SMTP vars above,
   `UPI_ID`, `WHATSAPP_NUMBER`; `JWT_SECRET` auto-generates.
4. Razorpay (needs account + KYC): add `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET`
   and online payment switches on automatically. Never commit keys.

Note: Render free tier sleeps after inactivity; first load may take ~50s.
Seed product prices are placeholders — confirm real prices in Admin.
