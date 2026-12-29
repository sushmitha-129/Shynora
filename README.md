# Shynora — Anti-tarnish Jewellery Store

Real-life storefront: React + Vite frontend, Express API, MongoDB (Mongoose),
JWT auth with hashed passwords, cart, checkout, orders, admin dashboard
(add/delete products, view orders, update status, mark paid), Razorpay-ready
checkout with UPI/WhatsApp fallback when keys are absent.

## Run locally
```bash
npm install
npm run build
npm start          # http://localhost:5000 (API + built frontend)
# frontend dev with hot reload: npm run dev (set VITE_API_URL=http://localhost:5000)
```
Without `MONGODB_URI` the server runs in in-memory demo mode with seed
products (data resets on restart) so the site works immediately.

## Free deployment (recommended: one Render service + MongoDB Atlas)
Firebase Hosting alone cannot run the Node backend, so use Render free tier
for frontend+API together, with MongoDB Atlas free cluster for cloud data.
Free address looks like `https://shynora.onrender.com` (no .vercel.app).
A custom domain can be attached later; `firebase.json` is included if the
frontend is ever split to Firebase Hosting (`shynora.web.app` style) with
`VITE_API_URL` pointing at the Render API.

1. MongoDB Atlas: create free M0 cluster, database user, allow network
   access from anywhere (0.0.0.0/0), copy connection string.
2. Render: New > Blueprint > connect this repo (uses `render.yaml`), or
   New Web Service with build `npm install && npm run build`, start `npm start`.
3. Set env vars in Render: `MONGODB_URI`, `ADMIN_EMAILS` (your email),
   `UPI_ID`, `WHATSAPP_NUMBER`; `JWT_SECRET` auto-generates via blueprint.
4. Deploy, open the site, register once with the ADMIN_EMAILS email —
   that account becomes admin. Manage products/orders at `/admin/login`.
5. Razorpay (optional, needs your Razorpay account + KYC): add
   `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in Render env. Checkout then
   switches from UPI-manual to Razorpay automatically. Never commit keys.

Note: Render free tier sleeps after inactivity; first load may take ~30s.
