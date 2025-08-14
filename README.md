# Beat Store Backend (Vercel-Ready)

Production-ready backend for a beat store.

## Features
- JWT auth
- Beat CRUD (admin)
- Stripe Checkout session + webhook
- License PDF (PDFKit) → Cloudinary upload
- Nodemailer order emails
- CORS + Helmet
- Vercel serverless via `vercel.json`

## Quick Start
1) Copy `.env.example` → `.env` and fill secrets
2) `npm install`
3) `npm run dev` → http://localhost:4000
4) Deploy to Vercel and set env vars
5) Add Stripe webhook: `POST https://YOUR-DOMAIN/api/webhooks/stripe`

## Routes
- `POST /api/auth/register` `POST /api/auth/login` `GET /api/auth/me`
- `GET /api/beats` `GET /api/beats/:id`
- `POST /api/beats` (admin) `PATCH/DELETE /api/beats/:id` (admin)
- `POST /api/checkout/session`
- `POST /api/webhooks/stripe`
- `GET /api/orders/my` (user) `GET /api/orders` (admin)
