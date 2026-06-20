# BidBazaar Mobile (Expo / React Native)

A native iOS & Android app that talks to the same BidBazaar backend as the
website. Built with Expo (managed workflow) so it runs on a phone in minutes via
**Expo Go** — no Xcode/Android Studio required to get started.

## What it does

- **Home** — overview of the marketplace.
- **Shop** — browse products from the live backend, search and filter by category.
- **Services** — browse open service requests and filter by profession.
- **Account** — demo accounts, backend connection info, link to web sign-in.

It reads from the web app's public JSON API (`/api/products`, `/api/services`,
`/api/categories`).

## Prerequisites

- The **web app must be running** (see the repo root `SETUP.md`): `pnpm dev`.
- Node 20+ and either the **Expo Go** app on your phone, or an iOS Simulator /
  Android Emulator.
- ~1.5 GB free disk for `node_modules` (Expo/React Native are large).

## Run it

```bash
cd apps/mobile

# 1. Install dependencies (uses npm here to avoid pnpm symlink quirks with Metro)
npm install

# 2. Point the app at your backend
cp .env.example .env
#   edit EXPO_PUBLIC_API_URL:
#     iOS simulator / web ......... http://localhost:3000
#     Android emulator ............ http://10.0.2.2:3000
#     Physical phone (Expo Go) .... http://<your-computer-LAN-IP>:3000

# 3. Start Expo
npm start
```

Then:

- **Phone:** scan the QR code with **Expo Go** (Android) or the Camera app (iOS).
- **Emulator:** press `a` (Android) or `i` (iOS) in the Expo CLI.
- **Web preview:** press `w`.

> Tip: a physical phone must be on the **same Wi-Fi** as your computer, and
> `EXPO_PUBLIC_API_URL` must use your computer's LAN IP (e.g. `http://192.168.1.20:3000`),
> not `localhost`.

## Notes

- This app is intentionally dependency-light (plain React Native + `StyleSheet`)
  so it runs reliably anywhere. To match the web look with Tailwind classes, you
  can add [NativeWind](https://www.nativewind.dev/).
- Writing flows (placing orders, posting requests, bidding) are available on the
  web app today; the mobile app ships browse + account and is structured so those
  POST flows can be added against the same backend.
- Install with `npm` inside `apps/mobile` (not pnpm) — React Native's Metro
  bundler is happiest with a plain hoisted `node_modules`.
