# Bechedaw.com — Client

**The web front-end of Bechedaw.com, a role-based community buy & sell marketplace for pre-owned goods.**

This is the Next.js (App Router) application: public marketplace pages, the
three role dashboards, checkout flow, and the BetterAuth authentication routes
that issue the JWTs verified by the Express API.

> Part of the Bechedaw.com project — see the [root README](../README.md) for
> the full feature list and architecture.

**Live URL:** _deployment pending_ — runs locally at `http://localhost:3000`
against the API at `http://localhost:5000`.

## Purpose

Give buyers, sellers and admins one fast, accessible, responsive interface for
moderated second-hand trading — with a distinctive teal + ember visual identity,
skeleton loaders, toasts and confirmation dialogs throughout.

## Key features

- **Public pages**: home, browse (server-side search/filter/sort/pagination), listing detail, categories, about (with terms & privacy), contact, become-a-seller, 404 and 403.
- **Auth**: BetterAuth with the **MongoDB adapter** and **JWT plugin** (JWKS served from `/api/auth/jwks`); sign-up route guard enforces role whitelisting and password policy; one-click test-credential buttons on `/login`.
- **Buyer dashboard**: overview, orders + order detail (pay, deliver, cancel, review, printable receipt), wishlist, reviews, payments, notifications, profile.
- **Seller dashboard**: overview with aggregation charts, listing CRUD with image upload, sales fulfilment, purchases, payout ledger, review summary, application status, profile.
- **Admin dashboard**: overview, analytics (recharts), users (full details + per-user order history modal), seller applications, listing moderation, orders & refunds, transactions ledger (revenue totals, gateway/status filters), categories, review moderation.
- **Spec routes**: `/become-seller` + `/dashboard/user/become-seller` (shared application flow), `/dashboard/seller/sales`, `/dashboard/seller/listings/create`, `/dashboard/admin/transactions`.
- **Checkout**: shipping form → order creation → Stripe Checkout or the simulated gateway → server-verified success/cancel pages.
- **Bechedaw Assistant**: Gemini-powered shopping chat widget (server uses **`gemini-2.5-flash`** via `GEMINI_MODEL`), routed through the backend (`POST /api/ai/chat`) so the API key never reaches the browser.

## Test credentials

| Role | Email | Password |
| ---- | ----- | -------- |
| Admin | `admin@bechedaw.com` | `Admin123!` |
| Seller | `seller@bechedaw.com` | `Seller123!` |
| Buyer | `buyer@bechedaw.com` | `Buyer123!` |
| Pending seller | `pending@bechedaw.com` | `Seller123!` |

(Seed the server database first — `cd ../server && npm run seed`.)

## Getting started

```bash
npm install
cp .env.example .env.local   # defaults: API http://localhost:5000
npm run dev                  # http://localhost:3000
```

Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.

## npm packages

- **Runtime**: `next` 16, `react` 19, `react-dom`, `better-auth`, `mongodb` (adapter peer), `lucide-react`, `recharts`, `framer-motion`, `react-hot-toast`
- **Tooling**: `typescript`, `tailwindcss` + `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `@types/react`, `@types/react-dom`, `@types/node`

## Environment

See `.env.example`: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`,
`BETTER_AUTH_SECRET` (must match the server), `MONGODB_URI`.

## Deploying to Vercel

Next.js is auto-detected — create a Vercel project with **Root Directory =
`client`**, set the environment variables below, then `vercel --prod`
(`npm run build` must pass first).

| Name | Value |
| ---- | ----- |
| `NEXT_PUBLIC_APP_URL` | this app's deployed URL (BetterAuth base URL + JWT issuer/audience) |
| `NEXT_PUBLIC_API_URL` | the deployed Express API URL |
| `BETTER_AUTH_SECRET` | identical to the server's value |
| `MONGODB_URI` | same cloud MongoDB as the server (Atlas M0, seeded once) |

> ⚠️ The URLs must match the server's `CLIENT_URL` / `SERVER_URL` exactly, with
> no trailing slash — they are the JWT issuer/audience and the JWKS origin, so a
> mismatch shows up as 401s on every protected request.

## License

MIT © Bechedaw Team
