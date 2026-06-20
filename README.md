# 🛒 BidBazaar

**An open-source marketplace & service exchange platform — web + mobile.**

BidBazaar connects **product buyers ↔ sellers** and **service requesters ↔
professionals** in one platform — all from **one unified account**, so anyone can
buy, sell, request services and bid. It automates list scanning (OCR), AI
categorization, seller matching, quotations, WhatsApp ordering, bidding, and
contracts.

Built entirely on a **free & open-source** stack and designed to run with **zero
paid API keys** out of the box, then scale up to FOSS or cloud services in
production.

> _"Buy anything. Hire anyone. Bid the best deal."_

---

## ✨ Features

| Area | What's included |
|------|-----------------|
| 🔐 **Auth** | One-time passcode (OTP) login. **One unified account** — every member can buy, sell, request services and bid; Admin is the only special role. Dev OTP shown on screen. JWT cookie sessions. |
| 📷 **OCR** | Scan shopping lists from images (English + Urdu) via **Tesseract.js** — fully local, no API. |
| ✨ **AI** | Parse lists, classify products & services, and auto-generate new categories. Pluggable: offline heuristic (default) → **Ollama** (local LLM) → OpenAI. |
| 🛍️ **Product marketplace** | Tell us what you need → categorize → **rank sellers** (price 40% · rating 30% · delivery 30%) → compare offers → order → WhatsApp → deliver → confirm. |
| 🛠️ **Service exchange** | Post a job → AI routes to the right profession → notify pros on WhatsApp → bids → compare → **contract** → complete → approve. |
| 💬 **WhatsApp** | Click-to-chat `wa.me` links by default; Meta Cloud API when configured. |
| 🔎 **Search** | In-memory ranked search by default; **Meilisearch** (FOSS) when enabled. |
| 🛡️ **Payments** | _Not in the MVP._ Escrow + payment rails (Stripe / PayPal / JazzCash / Easypaisa) are scaffolded in `packages/core/payments` for a later phase. |
| 🧑‍💼 **Admin** | Category review queue (approve AI-generated categories) and user management. |
| 📱 **Mobile** | Native iOS/Android app (Expo) sharing the same backend. |

---

## 🧱 Tech stack (100% open source)

- **Web:** Next.js 15 (App Router, React 19, Server Actions) · Tailwind CSS v4
- **Mobile:** Expo / React Native
- **Backend:** Next.js API + Server Actions · Prisma ORM
- **Database:** SQLite for dev (zero-install) · PostgreSQL for production
- **OCR:** Tesseract.js · **AI:** Ollama / heuristic · **Search:** Meilisearch
- **Monorepo:** pnpm workspaces

---

## 📂 Monorepo layout

```
bidbazaar/
├─ apps/
│  ├─ web/                  Next.js web app (UI + API + server actions)
│  └─ mobile/               Expo React Native app
├─ packages/
│  ├─ db/                   Prisma schema, client & seed (shared)
│  └─ core/                 Pluggable adapters (shared business logic)
│     └─ src/{ai,ocr,search,messaging,payments,ranking}
├─ scripts/                 setup-env, smoke test
├─ docker-compose.yml       Optional prod services (Postgres, Meili, Ollama)
├─ .env.example             All config (with safe defaults)
├─ SETUP.md                 ← Full run-on-another-machine guide
└─ README.md
```

---

## 🚀 Quick start

> Full, detailed instructions (including another machine, troubleshooting and
> production) are in **[SETUP.md](./SETUP.md)**.

**Prerequisites:** Node 20+ and [pnpm](https://pnpm.io) (`corepack enable pnpm`).

```bash
# from the repo root
pnpm setup     # generates .env files, installs deps, creates & seeds the DB
pnpm dev       # starts the web app at http://localhost:3000
```

That's it — open <http://localhost:3000>. The database is seeded with demo data,
and AI/OCR/WhatsApp all work locally with **no API keys**.

### Demo accounts

Every account is a **unified member** that can buy, sell, hire and bid. The seeded
accounts keep distinct names so you can play both sides of a flow (post a request
from one, bid from another). Log in by phone (dev OTP shown on screen), or use
one-click demo login on the sign-in page:

| Demo account | Phone |
|--------------|-------|
| Platform Admin _(also opens the Admin console)_ | `+923000000000` |
| John Buyer | `+923001234567` |
| Seller A — FreshMart | `+923009990001` |
| Sara Requester | `+923007654321` |
| Ali Khan — electrician | `+923008880001` |

### Try the flagship flows (from any account)

- **Buy:** _Tell us what you need_ → paste `2kg Rice / 1kg Sugar / 5 Milk Packs`
  → AI categorizes, ranks sellers, and generates WhatsApp orders.
- **Hire:** _Post a request_ → "Need AC repair for office" → AI routes it to
  **HVAC Technician** and notifies matching pros, who then bid.
- **Supply side:** list items under _Sell_, or bid on open jobs under _Services_.
- **Admin:** the Platform Admin account also gets the AI category review queue.

---

## 🔌 Switching providers (FOSS → production)

Everything is controlled by environment variables (see `.env.example`). Defaults
need no keys; flip them when you're ready:

| Capability | Default (no key) | Production options |
|-----------|------------------|--------------------|
| `AI_PROVIDER` | `heuristic` | `ollama` (local LLM), `openai` |
| `OCR_PROVIDER` | `tesseract` | (local; languages via `OCR_LANGS`) |
| `SEARCH_PROVIDER` | `memory` | `meilisearch` |
| `WHATSAPP_PROVIDER` | `link` | `cloud` (Meta WhatsApp Cloud API) |
| `DATABASE_URL` | SQLite file | PostgreSQL |

> 💳 **Payments are intentionally out of the MVP.** The escrow ledger and
> Stripe/PayPal/JazzCash/Easypaisa hooks live in `packages/core/payments` and can be
> re-enabled later; no payment step is part of any current flow.

See **[SETUP.md → Going to production](./SETUP.md#going-to-production)** and
`docker-compose.yml` for spinning up Postgres + Meilisearch + Ollama.

---

## 🗺️ PRD → implementation map

| PRD use case | Where it lives |
|--------------|----------------|
| UC-01 Registration / OTP | `apps/web/src/app/login` |
| UC-02 Upload list + OCR | `app/shop/upload`, `app/api/ocr`, `core/ocr` |
| UC-03 Product categorization | `core/ai`, persisted to `Category` (admin review) |
| UC-04 Seller matching & ranking | `core/ranking`, `app/shop/actions.ts` |
| UC-05 Compare offers | `app/shop/upload` wizard |
| UC-06 WhatsApp order | `core/messaging`, `app/shop/actions.ts` |
| UC-08 Delivery confirmation | `app/orders` |
| UC-10–13 Seller catalog & orders | `app/seller`, `app/seller/orders` |
| UC-20–23 Pro registration, posting, routing | `app/services`, `app/services/new` |
| UC-24–27 Bids, compare, contract | `app/services/[id]` |
| UC-29 Work completion + approval | `app/services/[id]` |
| Admin | `app/admin` |

---

## 🧰 Useful scripts (run from repo root)

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run the web app (dev) |
| `pnpm build` | Build packages + web app |
| `pnpm db:studio` | Open Prisma Studio (browse the DB) |
| `pnpm db:seed` | Re-seed demo data |
| `pnpm db:push` | Apply schema changes to the DB |
| `pnpm mobile` | Start the Expo mobile app |

---

## 📄 License

MIT — see [LICENSE](./LICENSE). Use it, fork it, ship it.
