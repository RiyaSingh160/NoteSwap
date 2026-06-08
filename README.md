# NoteSwap — Setup Guide

## Prerequisites
- Node.js 18+
- A Supabase account (free) → https://supabase.com
- A Razorpay account → https://razorpay.com
- A Resend account (free) → https://resend.com

---

## Step 1 — Clone & install

```bash
cd noteswap
npm install
```

---

## Step 2 — Supabase setup

1. Go to https://supabase.com → New project
2. In **SQL Editor**, paste and run the contents of `supabase/schema.sql`
3. In **Storage**, create 3 buckets:
   - `notes`    → Private
   - `previews` → Public
   - `avatars`  → Public
4. In **Authentication → Providers**, enable Google (add OAuth credentials)
5. Copy your Project URL and API keys from **Settings → API**

---

## Step 3 — Razorpay setup

1. Sign up at https://razorpay.com
2. Go to **Settings → API Keys** → Generate Test Keys
3. Copy Key ID and Key Secret

---

## Step 4 — Resend setup

1. Sign up at https://resend.com
2. Create an API key
3. Add and verify your sending domain (or use onboarding@resend.dev for testing)

---

## Step 5 — Environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in all values.

---

## Step 6 — Run locally

```bash
npm run dev
```

Open http://localhost:3000

---

## Step 7 — Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add all `.env.local` variables in Vercel → Project → Settings → Environment Variables.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Homepage
│   ├── browse/page.tsx           # Browse & search
│   ├── listing/[id]/page.tsx     # Listing detail + buy
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/route.ts     # OAuth redirect
│   ├── dashboard/
│   │   ├── page.tsx              # Seller dashboard
│   │   ├── upload/page.tsx       # Upload notes
│   │   └── purchases/page.tsx    # Buyer downloads
│   └── api/
│       ├── checkout/
│       │   ├── create-order/     # Razorpay order
│       │   └── verify/           # Payment verification
│       └── download/[purchaseId] # Signed download URL
├── components/
│   ├── layout/Navbar.tsx
│   ├── listing/ListingCard.tsx
│   ├── listing/BuyButton.tsx
│   └── dashboard/DownloadButton.tsx
├── lib/
│   ├── supabase/client.ts        # Browser Supabase
│   ├── supabase/server.ts        # Server Supabase + admin
│   ├── supabase/middleware.ts    # Auth session refresh
│   ├── razorpay.ts               # Razorpay + fee calc
│   ├── email.ts                  # Resend emails
│   └── utils.ts                  # cn, formatPrice, etc.
└── types/index.ts                 # TypeScript types
supabase/schema.sql                # Full DB schema with RLS
```

---

## Key flows

| Flow | Files involved |
|---|---|
| Sign up / Login | `auth/signup`, `auth/login`, `auth/callback` |
| Upload notes | `dashboard/upload` → Supabase Storage + DB |
| Buy notes | `listing/[id]` → `BuyButton` → `/api/checkout/*` |
| Download | `dashboard/purchases` → `/api/download/[id]` |
| Email alerts | `lib/email.ts` via Resend |

---

## Going live checklist

- [ ] Switch Razorpay to Live keys
- [ ] Set `NEXT_PUBLIC_APP_URL` to your domain
- [ ] Add custom domain in Vercel
- [ ] Set up Resend with your own domain (not @gmail)
- [ ] Register business entity for Razorpay settlements
- [ ] Add Terms of Service and Privacy Policy pages
- [ ] Set up Supabase backups (Settings → Database → Backups)
