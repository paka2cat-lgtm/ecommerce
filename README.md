# Ecom Luxe (Kenya-first)

A modern e-commerce web app scaffold with a premium, Kenya-inspired UI/UX, built with Next.js 15, TypeScript, Tailwind (v4), and Framer Motion. Currency defaults to KES and locale en-KE.

## Features (current)
- Design system: light/dark themes, premium palette, animated background (aurora), parallax and reveal animations
- Navigation: scroll-aware header with theme toggle
- Catalog: mock categories and products, collection pages, product detail pages
- Cart: cookie-based cart with add/update/remove/clear; subtotal in KES
- Search: simple title/description search
- Auth and DB scaffolds: NextAuth + Prisma schema present (not wired to UI yet)

## Getting started

1) Install dependencies

```bash
npm install
```

2) Run the dev server

```bash
npm run dev
```

Then open http://localhost:3000

## Project structure
- src/app
  - page.tsx: marketing homepage with hero, features, category teasers
  - collections/[slug]/page.tsx: product listing by category (includes `all`)
  - product/[slug]/page.tsx: product details with Add to cart
  - cart/page.tsx: cart UI with update/remove/clear and subtotal
  - search/page.tsx: basic search by query param `q`
  - api/...: auth (NextAuth) and M-Pesa endpoints scaffolded
- src/components
  - layout/header.tsx: scroll-aware header with theme toggle
  - motion/: reveal and parallax utilities
  - product-card.tsx: product tile with Add to cart
  - ui/button.tsx, ui/theme-toggle.tsx: UI primitives
- src/lib
  - catalog.ts: mock data and helpers
  - types.ts: core product types
  - currency.ts: KES formatter

## Environment Variables
Required for full functionality:
- `DATABASE_URL`: PostgreSQL connection string (e.g., from Neon, Supabase, or Railway)
- `NEXTAUTH_SECRET`: Random secret for NextAuth (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Your deployment URL (e.g., https://your-app.vercel.app)
- `OPENAI_API_KEY`: For AI features (chatbot, recommendations)
- `MPESA_CONSUMER_KEY` & `MPESA_CONSUMER_SECRET`: For M-Pesa payments
- `MPESA_SHORTCODE`: Your M-Pesa shortcode
- `MPESA_PASSKEY`: M-Pesa passkey
- `STRIPE_SECRET_KEY`: For Stripe payments (alternative to M-Pesa)

Copy `.env.example` to `.env.local` and fill in the values.

## Database Setup
1. Set up a PostgreSQL database (recommended: Neon or Supabase)
2. Run migrations: `npm run db:push`
3. Seed the database: `npm run db:seed`

## Deployment

### Prerequisites
1. Set up a PostgreSQL database (e.g., Neon, Supabase, or Railway)
2. Configure all required environment variables (see Environment Variables section)
3. Run database migrations: `npm run db:push`
4. Seed the database: `npm run db:seed`

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in the Vercel dashboard:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (your Vercel deployment URL)
   - `OPENAI_API_KEY` (for AI features)
   - `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY` (for M-Pesa payments)
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (for Stripe payments)
4. Deploy automatically on push

### Railway
1. Connect your GitHub repository
2. Add PostgreSQL database service
3. Set environment variables in Railway dashboard
4. Deploy

### Netlify
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Configure environment variables
5. Deploy

### Docker Deployment
```bash
# Build the image
docker build -t ecom-luxe .

# Run the container
docker run -p 3000:3000 -e DATABASE_URL=... ecom-luxe
```

### Production Checklist
- [ ] Database is set up and migrated
- [ ] All environment variables are configured
- [ ] Domain is configured for payments (M-Pesa/Stripe)
- [ ] SSL certificate is enabled
- [ ] Monitoring and logging are set up
- [ ] Backup strategy for database

## Roadmap (next)
- Persist cart to DB with user session; guest cart merge
- Real product data via Prisma (Postgres)
- Checkout with M-Pesa (Daraja) and order lifecycle
- Admin console: products, inventory, orders, discounts
- Enhanced search (facets, price filters), PDP gallery, variant selectors
- Accessibility and performance audits, CI, tests
