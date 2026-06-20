# BidBazaar — Setup & Run Guide

Everything you need to run BidBazaar **on another machine**, from zero to a
working web app (and the mobile app), plus how to switch the open-source
providers on for production.

- [1. Prerequisites](#1-prerequisites)
- [2. Get the code](#2-get-the-code)
- [3. One-command setup](#3-one-command-setup)
- [4. Run the web app](#4-run-the-web-app)
- [5. Run the mobile app](#5-run-the-mobile-app)
- [6. What `pnpm setup` does (manual steps)](#6-what-pnpm-setup-does-manual-steps)
- [7. Configuration reference](#7-configuration-reference)
- [8. Switching on FOSS providers](#8-switching-on-foss-providers)
- [9. Going to production](#9-going-to-production)
- [10. Troubleshooting](#10-troubleshooting)

---

## 1. Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| **Node.js** | 20 or newer | <https://nodejs.org> (Node 24 tested) |
| **pnpm** | 9+ | `corepack enable pnpm` (ships with Node) |
| **Git** | any | to clone the repo |
| Disk | ~1.5 GB free | for `node_modules` + build cache |

Optional (only for specific providers):

| Tool | For |
|------|-----|
| **Docker** | Postgres / Meilisearch / Ollama via `docker-compose.yml` |
| **Ollama** | local LLM AI (`AI_PROVIDER=ollama`) |
| **Expo Go** app | running the mobile app on a phone |

> **Windows note:** if `corepack enable pnpm` fails with `EPERM` (it can't write
> to `C:\Program Files\nodejs`), install pnpm into your user scope instead:
> `npm install -g pnpm`. Then `pnpm -v` should work.

Verify:

```bash
node -v      # v20+  (v24 fine)
pnpm -v      # 9+
```

---

## 2. Get the code

```bash
git clone <your-repo-url> bidbazaar
cd bidbazaar
```

(Or copy the `bidbazaar/` folder over — it's a self-contained monorepo.)

---

## 3. One-command setup

From the repo root:

```bash
pnpm setup
```

This will:

1. **Generate `.env` files** with a correct absolute database path (root,
   `apps/web`, `packages/db`).
2. **Install** all workspace dependencies.
3. **Generate** the Prisma client.
4. **Create** the SQLite database and apply the schema.
5. **Seed** demo data (categories, users, products, a request with bids).

You should see a table of demo accounts at the end. ✅

> No API keys are required. AI, OCR, search, WhatsApp and escrow all run locally
> with safe defaults.

---

## 4. Run the web app

```bash
pnpm dev
```

Open **<http://localhost:3000>**.

- Log in with a demo phone number (the dev OTP is shown on screen), or click a
  one-click demo account on the sign-in page.
- Production build instead of dev:
  ```bash
  pnpm build
  pnpm --filter @bidbazaar/web start
  ```

### Browse the database (optional)

```bash
pnpm db:studio        # opens Prisma Studio in your browser
```

---

## 5. Run the mobile app

The web app must be running first (the mobile app reads its API).

```bash
cd apps/mobile
npm install                 # use npm here (Metro prefers a plain node_modules)
cp .env.example .env        # then set EXPO_PUBLIC_API_URL (see below)
npm start                   # press a / i / w, or scan the QR with Expo Go
```

Set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`:

| Target | URL |
|--------|-----|
| iOS simulator / web preview | `http://localhost:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| Physical phone (Expo Go, same Wi-Fi) | `http://<your-computer-LAN-IP>:3000` |

More detail in [`apps/mobile/README.md`](./apps/mobile/README.md).

---

## 6. What `pnpm setup` does (manual steps)

If you'd rather run the steps yourself, or `pnpm setup` failed partway:

```bash
# 1. Create the .env files (absolute DB path so every tool agrees)
pnpm env            # === node scripts/setup-env.mjs

# 2. Install dependencies
pnpm install

# 3. Generate the Prisma client
pnpm db:generate

# 4. Create the DB + tables (SQLite)
pnpm db:push

# 5. Seed demo data
pnpm db:seed
```

---

## 7. Configuration reference

All configuration is in `.env` (generated from `.env.example`). Key variables:

```ini
DATABASE_URL          # SQLite file (dev) or postgresql:// (prod)
AUTH_SECRET           # signs JWT session cookies — change in prod!

AI_PROVIDER           # heuristic | ollama | openai
OLLAMA_BASE_URL       # http://localhost:11434
OLLAMA_MODEL          # llama3.2
OPENAI_API_KEY        # only for AI_PROVIDER=openai

OCR_PROVIDER          # tesseract
OCR_LANGS             # eng+urd

SEARCH_PROVIDER       # memory | meilisearch
MEILISEARCH_HOST      # http://localhost:7700
MEILISEARCH_API_KEY

WHATSAPP_PROVIDER     # link | cloud
WHATSAPP_PHONE_ID
WHATSAPP_TOKEN

PAYMENT_PROVIDER      # ledger | stripe
STRIPE_SECRET_KEY
```

> After editing `.env`, restart `pnpm dev`. The web app reads `apps/web/.env`;
> the Prisma CLI reads `packages/db/.env`; both are generated identically.

---

## 8. Switching on FOSS providers

### Local AI with Ollama (fully open source)

```bash
# install Ollama from https://ollama.com, then:
ollama pull llama3.2
ollama serve          # usually already running
```

In `apps/web/.env`:

```ini
AI_PROVIDER=ollama
OLLAMA_MODEL=llama3.2
```

Restart `pnpm dev`. Product/service classification and list parsing now use the
local LLM (it automatically falls back to the offline heuristic on any error).

### Meilisearch (FOSS search)

```bash
docker compose up -d meilisearch     # see docker-compose.yml
```

```ini
SEARCH_PROVIDER=meilisearch
MEILISEARCH_HOST=http://localhost:7700
```

### OCR languages

Tesseract downloads language data on first use. Set the languages you need:

```ini
OCR_LANGS=eng+urd        # add more, e.g. eng+urd+ara
```

### WhatsApp Cloud API (instead of click-to-chat links)

Create an app at [Meta for Developers](https://developers.facebook.com/), then:

```ini
WHATSAPP_PROVIDER=cloud
WHATSAPP_PHONE_ID=<your phone number id>
WHATSAPP_TOKEN=<permanent token>
```

### Stripe escrow

```ini
PAYMENT_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_live_or_test_...
```

Then implement the marked `holdFunds` / `releaseFunds` / `refundFunds` branches
in `packages/core/src/payments/escrow.ts` (Stripe PaymentIntents with manual
capture give you escrow-style holds). PayPal / JazzCash / Easypaisa plug in the
same way.

---

## 9. Going to production

### 1) Use PostgreSQL

Start one (or use a managed DB):

```bash
docker compose up -d postgres
```

Edit **`packages/db/prisma/schema.prisma`**:

```prisma
datasource db {
  provider = "postgresql"   // was "sqlite"
  url      = env("DATABASE_URL")
}
```

Set `DATABASE_URL` in every `.env` to your Postgres URL, then:

```bash
pnpm db:generate
pnpm db:push        # or: pnpm --filter @bidbazaar/db migrate   (for migrations)
pnpm db:seed        # optional
```

### 2) Harden config

- Set a strong random `AUTH_SECRET`.
- Set `NEXT_PUBLIC_API_URL` to your public URL.
- Turn on the providers you need (sections above).

### 3) Build & deploy

```bash
pnpm build
pnpm --filter @bidbazaar/web start    # or deploy apps/web to Vercel / a container
```

The web app is a standard Next.js app — deploy it anywhere that runs Node
(Vercel, Fly.io, Render, a VPS, Docker). Point it at your Postgres + (optional)
Meilisearch/Ollama.

---

## 10. Troubleshooting

**`pnpm` not found / `corepack` EPERM (Windows).**
Run `npm install -g pnpm` to install it into your user scope.

**Port 3000 already in use.**
`pnpm --filter @bidbazaar/web dev -- -p 3001` (and update `EXPO_PUBLIC_API_URL`).

**Prisma can't find the database / "table does not exist".**
Re-run `pnpm env` then `pnpm db:push && pnpm db:seed`. The env files pin an
**absolute** `DATABASE_URL` so the CLI and the running app always use the same
SQLite file. If you moved the repo, delete the three `.env` files and re-run
`pnpm env` to regenerate the path.

**First OCR scan is slow.**
Tesseract downloads the language model (a few MB) on first use, then caches it.
Pasting text instead of scanning is instant.

**Ollama/OpenAI errors.**
The AI layer falls back to the offline heuristic automatically, so the app keeps
working. Check `ollama serve` is running, or your `OPENAI_API_KEY`.

**Mobile app can't reach the backend.**
Use the right host for your target (table in §5). A physical phone needs your
computer's LAN IP and the same Wi-Fi network, not `localhost`.

**Reset everything.**
```bash
rm packages/db/prisma/dev.db          # delete the dev database
pnpm db:push && pnpm db:seed          # recreate + reseed
```
