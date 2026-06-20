# ▶️ Start here (resume after reboot)

Everything is already installed and the database is already seeded — you do **not**
need to re-run `pnpm setup` or `pnpm install`. Resuming is one command.

## 1. Start the web app

Open **PowerShell** and run:

```powershell
cd C:\Users\KhurramShahzad\bidbazaar
pnpm dev
```

Then open **http://localhost:3000**.

> If `pnpm` is "not recognized": `npm install -g pnpm` then retry.
> If port 3000 is busy: `pnpm --filter @bidbazaar/web dev -- -p 3001`.

## 2. Log in

Use a demo account — log in by **phone**, and the dev **OTP is shown on screen**
(or click a one-click demo account on the sign-in page). Every account is a
unified member (can buy, sell, hire and bid):

| Demo account | Phone |
|--------------|-------|
| Platform Admin | `+923000000000` |
| John Buyer | `+923001234567` |
| Seller A (FreshMart) | `+923009990001` |
| Sara Requester | `+923007654321` |
| Ali Khan (electrician) | `+923008880001` |

## 3. Where we left off

Done & verified:
- ✅ Simple, Google-style landing (one box: *"What do you need?"* → Find products / Hire a pro)
- ✅ Payments/escrow removed from the MVP (code kept dormant in `packages/core/payments`)
- ✅ Unified login — one account does everything (Admin is the only special role)
- ✅ README updated to match

## 4. Pending: switch to PostgreSQL (optional, was mid-setup)

The app runs fine on SQLite right now — Postgres is an optional upgrade we started.
It's blocked on enabling WSL2 + Docker. To continue:

1. Open **PowerShell as Administrator** and run:
   ```powershell
   Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All -NoRestart
   Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart
   ```
2. **Reboot.**
3. After reboot: `wsl --update`, then start **Docker Desktop** and wait for "running".
4. Then either re-engage Claude to finish it, or do it manually:
   ```powershell
   cd C:\Users\KhurramShahzad\bidbazaar
   docker compose up -d postgres
   # set DATABASE_URL in .env, apps/web/.env, packages/db/.env to:
   #   postgresql://bidbazaar:bidbazaar@localhost:5432/bidbazaar?schema=public
   # change provider in packages/db/prisma/schema.prisma to "postgresql", then:
   pnpm db:generate; pnpm db:push; pnpm db:seed
   pnpm dev
   ```

## 5. Run the mobile app (optional — needs ~1 GB free disk)

```powershell
cd C:\Users\KhurramShahzad\bidbazaar\apps\mobile
npm install
copy .env.example .env   # set EXPO_PUBLIC_API_URL (see apps/mobile/README.md)
npm start                # scan QR with Expo Go, or press a / i / w
```

## Useful commands

| Command (from repo root) | What it does |
|--------------------------|--------------|
| `pnpm dev` | Run the web app |
| `pnpm db:studio` | Browse the database (Prisma Studio) |
| `pnpm db:seed` | Re-seed demo data |
| `pnpm build` | Production build |

Full guide: **SETUP.md** · Overview: **README.md**
