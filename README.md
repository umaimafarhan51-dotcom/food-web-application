# ZESTORA — Cravings. Delivered.

**Online Food Ordering & Delivery Web Application (MVP v1.0)**

Full-stack web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma ORM**, and **SQLite** (configured for effortless switch to PostgreSQL).

## Key Modules

- **Customer Storefront** (`/`, `/restaurants`, `/restaurants/[slug]`, `/checkout`, `/orders`, `/orders/[id]`, `/profile`)
  - Electric-lime (`#A3FF12`) & charcoal (`#1A1A1A`) design theme with Poppins & Inter typography
  - Custom ZESTORA SVG mascot logo & favicon
  - Live search, category filters, sorting, and Open Now toggle
  - Menu browsing with Dish Details modal, persistent Shopping Cart drawer & free-delivery meter
  - Checkout with saved delivery addresses, promo code validation, Cash on Delivery, and simulated Card payment (stores only last 4 digits)
  - 8-step live Order Tracking page with auto-polling, cancellation (Pending), star ratings/reviews (Delivered), and support tickets
- **Restaurant Partner Dashboard** (`/restaurant`)
  - Overview KPIs (sales, pending orders, menu count, rating)
  - Incoming order management (`Accept` / `Reject` → `Preparing` → `Ready for Pickup`)
  - Full menu CRUD with local dish photo presets & In-Stock / Sold-Out toggle
  - Kitchen profile settings & Open / Closed switch
- **Delivery Rider Console** (`/rider`)
  - Active pickup/drop-off cards with customer & restaurant contact info
  - Delivery progression (`Picked Up` → `Out for Delivery` → `Delivered`)
  - COD collection tracking & completed Delivery History table
- **Admin Operations Panel** (`/admin`)
  - Platform KPIs (GMV, commission earned, orders, users, pending approvals)
  - Manual Rider Assignment dropdown for live orders
  - Restaurant approval workflow (Approve / Reject / Featured)
  - User management (activate / suspend)
  - Promo Coupon management & Platform Settings (delivery fee, commission %, free delivery threshold)
  - Customer Complaint triage

## Demo Accounts

All seeded demo accounts use password: `password123` (also available as 1-click buttons on `/login`).

| Role | Email | Portal |
|---|---|---|
| Customer | `customer@zestora.app` | `/` |
| Restaurant Partner | `burger@zestora.app` | `/restaurant` |
| Delivery Rider | `rider@zestora.app` | `/rider` |
| Administrator | `admin@zestora.app` | `/admin` |

## Promo Codes

- `ZEST20` — 20% off orders over $15 (max $8 discount)
- `WELCOME5` — $5 flat discount on orders over $12
- `LIMEFREESHIP` — $3 flat discount on orders over $10

## Getting Started

```bash
npm install
npm run db:setup   # pushes Prisma schema to SQLite & seeds demo data
npm run dev        # starts development server on http://localhost:3000
```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Generate Prisma client & build production bundle
- `npm run start` — Start production server
- `npm run test` — Run unit tests for order pricing, coupons, and status transitions
- `npm run db:setup` — Reset & re-seed the SQLite database

## Switching to PostgreSQL

In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`, update `DATABASE_URL` in `.env` with your PostgreSQL connection string, and run `npx prisma db push && npm run db:seed`.
