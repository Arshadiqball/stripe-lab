# Stripe Key Compromise Lab

Educational security simulator that demonstrates what an attacker can do when they obtain a Stripe secret key (`sk_live_...`, `sk_test_...`, or `rk_...`).

**Use only keys you own. Prefer test keys (`sk_test_...`) for practice.**

## What this lab does

Paste a victim's Stripe secret key and execute real API calls against their account to understand the blast radius of a key leak:

| Category | Actions |
|----------|---------|
| **Reconnaissance** | Verify key, list products/prices, review API events |
| **Data Access** | List/export customers, payment intents, charges, subscriptions, invoices |
| **Financial Actions** | View balance & payouts, create customers, create invoices |
| **Abuse Scenarios** | Create payment intents, generate payment links, issue refunds, cancel/create subscriptions |
| **Stripe Connect** | List connected accounts |

Destructive actions against **live keys** require explicit confirmation.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Get a test key from [Stripe Dashboard → Developers → API keys](https://dashboard.stripe.com/test/apikeys).

## Architecture

```
src/
├── app/
│   ├── api/lab/route.ts   # Proxies actions to Stripe (key never stored)
│   └── page.tsx           # Main lab UI
├── components/
│   ├── ActionPanel.tsx    # Action categories & execution
│   ├── ActivityLog.tsx    # Real-time API response log
│   └── KeyInput.tsx       # Key entry with type detection
└── lib/
    ├── actions.ts         # Action definitions
    ├── handlers.ts        # Stripe API implementations
    └── stripe.ts          # Key classification utilities
```

- Keys are sent to your **local** Next.js server only — never persisted to disk or a database.
- All API calls go directly to Stripe using the provided key.
- Activity log shows raw API responses for incident-response training.

## Safety

- **Do not** use this against accounts you don't own.
- **Do not** commit real keys to git.
- If a live key is exposed in production: rotate immediately, review API logs, audit refunds/subscriptions/customers.

## Common leak vectors this lab helps you understand

- Frontend bundles (Next.js client, React, mobile apps)
- GitHub repositories
- Server logs and screenshots
- CI/CD secrets
- `.env` files committed to version control
