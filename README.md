# Z1 — Arc'teryx Bird Head Toque (Landing Page DZ)

Bilingual (**Arabic / Darja RTL** + **French LTR**) minimal editorial storefront for **Z1**, built for fast mobile conversion across all **58 Algerian wilayas** with exact **World Express (Djelfa)** COD rates, a **10% next-order promo code system**, visitor attribution, and multi-recipient **Telegram Bot** order alerts (`/api/order`).

## Pricing & Promo Codes
- **1 piece:** `2 800 DA`
- **2 pieces:** `5 200 DA` (saves `400 DA` + 1 delivery fee)
- **10% Promo Codes:** Applied to product subtotal only (never shipping).
  - Built-in static codes: `Z1VIP10`, `Z1NEXT10`, `ARC10` (add custom codes via `PROMO_CODES` env var, comma-separated).
  - After every order, the buyer receives a unique **`Z1-10-XXXX`** code (also logged in the Telegram alert so you can write it on the box thank-you card).

## Contact Links
- **WhatsApp:** `0663 09 73 69` (`https://wa.me/213663097369`)
- **Instagram:** `@zstore.arc` (`https://www.instagram.com/zstore.arc`)

## Visitor Tracking & Analytics
Every order sent to Telegram automatically includes first-touch **Source** (Instagram, TikTok, Facebook, WhatsApp, Google, UTM, or Direct), **Time on page**, and **Device** (`Mobile` / `Desktop`).

For **full site-wide visitor counts & engagement time** (free, zero speed impact):
1. **Cloudflare Web Analytics** (free, privacy-friendly): enable it in your Cloudflare Pages dashboard (or paste the beacon token into `data/config.js`).
2. **GA4 / Meta Pixel / TikTok Pixel:** paste your public ID into [data/config.js](data/config.js). Scripts load lazily after page load (`requestIdleCallback`) so they never slow down mobile LCP, and automatically fire `ViewContent`, `InitiateCheckout`, and `Purchase` (`value` in `DZD`).

## Telegram Setup
Set these environment variables in your host (Cloudflare Pages / Vercel) or local `.env.local`:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID` (one ID or multiple comma-separated IDs, e.g. `id1,id2`)
- `PROMO_CODES` *(optional)* — extra comma-separated 10% promo codes

## Local Dev & Deploy
```bash
node dev-server.mjs
```
Open `http://127.0.0.1:4173`. Works out of the box on **Cloudflare Pages** (`functions/api/order.js`) and **Vercel** (`api/order.js`) with build command empty and output directory `.`.
