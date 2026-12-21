# Z1 — Arc'teryx Bird Head Toque (Storefront + Telegram Bot)

Bilingual (**Arabic / Darja RTL** + **French LTR**) minimal editorial storefront for **Z1**, with exact **58-wilaya World Express (Djelfa)** COD pricing, a **10% next-order coupon system**, **D1-backed visitor analytics**, **automated nightly Telegram reports**, and on-demand **`📊 Stats` / `📦 Show Orders`** bot commands.

## Pricing & Promo Codes
- **1 piece:** `2 800 DA`
- **2 pieces:** `5 200 DA` (saves `400 DA` + 1 delivery fee)
- **10% Coupons:** Applied to product subtotal only (never shipping).
  - Built-in codes: `Z1VIP10`, `Z1NEXT10`, `ARC10` (plus extra comma-separated codes in `PROMO_CODES`).
  - Every order auto-generates a unique **`Z1-10-XXXX`** code for the buyer's next order, shown on screen AND embedded inside the pre-filled **WhatsApp confirmation link** in Telegram.

## Contact Links
- **WhatsApp:** `0663 09 73 69` (`https://wa.me/213663097369`)
- **Instagram:** `@zstore.arc` (`https://www.instagram.com/zstore.arc`)

## Telegram Bot Features
- **Real-time order cards** with pre-filled Darja/FR WhatsApp confirmation message including their `-10%` next-order coupon code.
- **No individual visitor spam:** `/api/visit` silently aggregates visitors & time-on-page into daily buckets (`daily_stats`).
- **Nightly summary cron (`0 22 * * *` UTC = 23:00 DZ):** automatically sends **Today vs Yesterday**, **7 Days vs Previous 7 Days**, and **All-Time** visitor counts + average time + deltas.
- **Interactive admin keyboard (`/start`):**
  - `📊 Stats` — instant on-demand stats snapshot
  - `📦 Show Orders` — clean numbered order list (Name, Phone, Date/Hour, `Z1-10-XXXX` coupon) with **Prev / Next** pagination buttons.

## Deploy on Cloudflare Workers + D1 (Free Tier)
```bash
# 1. Create D1 database and paste database_id into wrangler.jsonc
npx wrangler d1 create z1-store-db
npx wrangler d1 execute z1-store-db --remote --file=./migrations/0001_init.sql

# 2. Set secrets
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler secret put TELEGRAM_WEBHOOK_SECRET

# 3. Deploy
npx wrangler deploy

# 4. Register Telegram webhook (replace <URL> and <SECRET>)
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://<URL>/api/telegram-webhook","secret_token":"<SECRET>"}'
```

## Local Development
```bash
node dev-server.mjs
```
Uses a gitignored local JSON store (`.z1-local-store.json`) automatically when `env.DB` is absent.
