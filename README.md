# Z1 — Arc'teryx Bird Head Toque (Landing Page DZ)

Bilingual (**Arabic / Darja RTL** + **French LTR**) static landing page for **Z1**, built for fast mobile conversion across all **58 Algerian wilayas** with exact **World Express (Djelfa)** COD delivery rates and a secure serverless **Telegram Bot** order endpoint (`/api/order`).

## Features
- **Zero-build static frontend:** HTML + CSS + Vanilla ES Modules (`index.html`, `styles.css`, `app.js`, `data/catalog.js`)
- **6 colorways:** Orca, Dark Magic (Black/Gold), Navy/White, Charcoal/Black, Stone/White, Chalk/Grey with interactive gallery + Pack Duo mix-and-match picker
- **Exact pricing:** `2 900 DA` (1 piece) / `5 400 DA` (2 pieces — save `400 DA`)
- **58-Wilaya COD calculator:** Exact World Express Djelfa `Sans compte` rates for both **Stop Desk** and **Domicile** with delivery ETA
- **Secure Telegram order routing:** Bot token stays strictly in environment variables (never exposed in browser JS or Git)

## Quick Setup (Telegram Bot)
1. Open Telegram and send `/start` to `@Z1storebot` (or add the bot to your orders group and send a message).
2. Find your `TELEGRAM_CHAT_ID` via:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   ```
   Copy `result[0].message.chat.id`.
3. Configure environment variables:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID` (supports one ID or multiple comma-separated IDs, e.g. `id1,id2`, so every team member receives orders simultaneously — make sure each recipient has pressed `/start` on `@Z1storebot` at least once)

> If `TELEGRAM_CHAT_ID` is left empty, the backend tries to auto-discover the latest chat from `getUpdates`, but setting `TELEGRAM_CHAT_ID` explicitly is strongly recommended for production.

## Local Development
1. Copy `.env.example` to `.env.local` and fill in your credentials.
2. Run:
   ```bash
   node dev-server.mjs
   ```
3. Open `http://127.0.0.1:4173`.

## Deploy
This repo works out of the box on both **Cloudflare Pages** (`functions/api/order.js`) and **Vercel** (`api/order.js`):
1. Import the GitHub repo into Cloudflare Pages or Vercel.
2. Leave the build command empty and output directory as `.` (root).
3. Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in **Settings → Environment Variables**.
4. Deploy.
