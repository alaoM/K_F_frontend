# kdj3 — Multi-Vendor Fashion Marketplace Frontend (Next.js)

Next.js 16 (App Router) + Tailwind CSS 4 + TanStack Query + Zustand frontend for the multi-vendor fashion marketplace.

## Key Features
- **Marketplace (`/`, `/collections`, `/products/[id]`, `/shops`, `/store/[storeId]`, `/blog`, `/contact`)**: Dynamic search, 5-generation category filtering, product variant selection, cart & multi-gateway checkout (Paystack & Flutterwave), SEO metadata, JSON-LD, and sitemap.
- **Buyer Portal (`/account`, `/orders`, `/disputes`)**: Order tracking, payment retry/cancellation, delivery confirmation, escrow dispute initiation, messaging & escalation, profile & 2FA security.
- **Seller Dashboard (`/dashboard/seller/*`)**: Analytics & CSV reports, product & variant CRUD, CSV/JSON bulk upload, order fulfillment & shipping, dispute responses, payout bank linking & wallet transaction ledger.
- **Admin Dashboard (`/dashboard/admin/*`)**: Platform analytics, platform-wide product moderation, order management, seller KYC verification queue, dispute resolution center, merchant withdrawal approvals, blog & newsletter management, and dynamic commission/gateway fee settings.

## Environment Variables
Create `.env` in `kdj3/`:
```env
BASE_URL=http://127.0.0.1:4002
NEXT_PUBLIC_API_URL=http://127.0.0.1:4002
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Scripts
```bash
npm install
npm run dev      # Development server
npm run build    # Production build (strict TypeScript)
npm run start    # Start production build
npm run lint     # Run ESLint
```
