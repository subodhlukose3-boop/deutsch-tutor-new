# 🇩🇪 DeutschMeister — AI German Language Tutor

A full-stack, responsive English-to-German AI tutoring app built with Next.js 14+, Supabase, Google Gemini API, and Stripe.

## ✨ Features

- **AI Tutor "Lieselotte"** — Powered by Gemini 2.5 Flash with structured JSON responses
- **Dual-Language Display** — German output with inline English hover translations
- **Instant Grammar Correction** — Real-time corrections with explanations
- **CEFR Level System** — A1 through B2 with personalized content
- **Daily Streak Tracking** — Gamified study habit enforcement
- **Freemium Subscription** — 10 messages/day (Free) vs Unlimited (Pro $9.99/mo)
- **Stripe Integration** — Checkout, webhooks, customer portal
- **Text-to-Speech** — Native German pronunciation via Web Speech API

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14+ (App Router, TypeScript) |
| Styling | Tailwind CSS (custom design system) |
| Database & Auth | Supabase (PostgreSQL + RLS) |
| AI Backend | Google Gemini 2.5 Flash |
| Payments | Stripe (Subscriptions + Webhooks) |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
cd deutsch-tutor
npm install
```

### 2. Set Up Environment

```bash
cp .env.example .env.local
# Fill in all required keys (see below)
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste the contents of `supabase/schema.sql` → Run
3. Enable **Google OAuth** in Authentication → Providers (optional)
4. Copy your project URL and keys to `.env.local`

### 4. Set Up Stripe

1. Create a [Stripe account](https://stripe.com)
2. Create a **Product** called "DeutschMeister Pro" with two prices:
   - Monthly: $9.99/month → copy Price ID → `STRIPE_PRO_MONTHLY_PRICE_ID`
   - Yearly: $89/year → copy Price ID → `STRIPE_PRO_YEARLY_PRICE_ID`
3. For webhooks locally:
```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# Copy the webhook signing secret → STRIPE_WEBHOOK_SECRET
```

### 5. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com)
2. Create an API key → `GEMINI_API_KEY`

### 6. Run Locally

```bash
npm run dev
# → http://localhost:3000
```

---

## 📁 Project Structure

```
deutsch-tutor/
├── app/
│   ├── (auth)/login + signup     ← Auth pages
│   ├── (app)/dashboard           ← Streak, goals, progress
│   ├── (app)/tutor               ← AI Chat interface
│   ├── (app)/settings            ← User settings
│   ├── pricing/                  ← Pricing page
│   ├── api/chat/                 ← Gemini streaming endpoint
│   ├── api/stripe/               ← Checkout + portal
│   ├── api/webhooks/stripe/      ← Subscription sync
│   └── auth/callback/            ← OAuth callback
├── components/
│   ├── chat/ChatInterface.tsx    ← Full chat UI + MessageBubble
│   ├── layout/AppNav.tsx         ← Navigation
│   ├── pricing/PricingPageClient.tsx
│   └── settings/SettingsForm.tsx
├── lib/
│   ├── supabase/client+server    ← Supabase clients
│   ├── gemini.ts                 ← Gemini API wrapper
│   ├── stripe.ts                 ← Stripe client + plan config
│   └── subscription.ts          ← Daily limit checks
├── middleware.ts                 ← Route protection
├── supabase/schema.sql           ← Database migration
└── scripts/test-message-limit.ts
```

---

## 🧪 Running Tests

```bash
# Make sure the app is running first
npm run dev &

# Run the limit enforcement test
npx ts-node scripts/test-message-limit.ts
```

The test verifies:
- Unauthenticated requests → 401
- Messages 1-10 allowed for free users
- Message 11+ blocked → 429
- Pro users bypass limit
- CEFR level restrictions (Free = A1 only)

---

## 🔑 Required Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (secret!) |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_PRO_MONTHLY_PRICE_ID` | Stripe Price ID for $9.99/mo |
| `STRIPE_PRO_YEARLY_PRICE_ID` | Stripe Price ID for $89/yr |
| `NEXT_PUBLIC_APP_URL` | Your app URL (localhost or production) |

---

## 🚢 Deployment (Vercel)

```bash
vercel
# Add all env vars in Vercel dashboard
# Update NEXT_PUBLIC_APP_URL to your production URL
# Update Stripe webhook URL to https://yourdomain.com/api/webhooks/stripe
```

---

## 📜 License

MIT — Build something amazing! 🇩🇪
