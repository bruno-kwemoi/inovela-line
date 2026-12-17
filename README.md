# InoVela LINE

LINE Official Account backend for InoVela (Wellna). Next.js 14 App Router, LINE Messaging API, optional PocketBase.

- Bilingual (JA/EN) greeting, auto-reply, and rich menus with a one-tap language switch
- Rich menu: Order & Contact, Wellna Instagram, InoVela LP, language switch
- Order page (`/order?lang=ja|en`): before launch it is a bilingual pre-registration/inquiry form; with `ORDERS_OPEN=true` it becomes a real shop with Stripe Checkout (`/contact` keeps the inquiry form for wholesale and questions)
- Paid orders trigger a LINE push to staff (and a PocketBase record), and `/legal` serves the 特定商取引法 page
- Language switching uses rich menu aliases + `richmenuswitch` actions (no server round trip)
- Strings live in `src/lib/i18n.ts` (single source of truth)

## Setup
1. Create the account in LINE Official Account Manager, then enable the Messaging API
   (LINE Developers console). Copy the channel secret and a long-lived channel access token.
2. `cp .env.example .env.local` and fill in the required values. If rich menus are
   already registered in LINE, use their existing alias IDs for `RICHMENU_ALIAS_JA` and
   `RICHMENU_ALIAS_EN`.
3. `npm install`
4. Rich menus: `npm run richmenu:images` (optional, regenerates the PNGs; needs Pillow + a CJK font),
   then `npm run richmenu:setup` (Node 20.6+).
5. Deploy (Netlify: `netlify.toml` included; set the same env vars). Make both alias
   variables available to Functions in each deploy context that handles the webhook.
   Set the webhook URL to
   `https://YOUR_DOMAIN/api/line/webhook`, enable "Use webhook", then press "Verify".
6. In Official Account Manager, turn off the built-in greeting/auto-response so only this webhook replies.

## Demo mode (placeholders)
Set `DEMO_MODE=true` to click through the full order flow with two placeholder products (marked ［仮］) and no Stripe keys:
`/order` shows the shop with a demo banner, checkout jumps to a demo thank-you page, and no order or payment is created.
`/legal` shows 【要記入】 for every field not yet set. Turn `DEMO_MODE` off for production; `npm run launch:check` fails while it is on.

## Real ordering (Stripe)
Stripe is the single source of truth for products and prices; nothing is hard-coded.

1. In the Stripe Dashboard create each product with a one-time price (JPY, tax-inclusive) and add product metadata:
   `channel = inovela` (required). Optional: `name_ja`, `name_en`, `desc_ja`, `desc_en`, `max_qty` (default 10), `sort`.
2. Optional: create a shipping rate and set `STRIPE_SHIPPING_RATE_ID`. Enable the payment methods you want
   (cards, konbini, ...) under Settings > Payment methods; Checkout picks them up automatically.
3. Add a webhook endpoint `https://YOUR_DOMAIN/api/stripe/webhook` with events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`; put its signing secret in `STRIPE_WEBHOOK_SECRET`.
4. Fill `LEGAL_*` (they feed `/legal`) and `PUBLIC_BASE_URL`, then run `npm run launch:check`.
5. Test in Stripe test mode first: `stripe listen --forward-to localhost:3000/api/stripe/webhook` and card `4242 4242 4242 4242`.
6. Launch day: set `ORDERS_OPEN=true` and redeploy. Until then `/order` shows the pre-registration form and `/api/checkout` returns 403.

How it behaves
- The server only accepts price IDs that are in the live catalog and enforces `max_qty`; the client cannot set prices.
- Staff are notified only when a session is actually paid. Konbini/bank transfers wait for `async_payment_succeeded`.
- With PocketBase configured, collection `inovela_sales` (`session_id` unique, `email`, `name`, `phone`, `amount` number,
  `currency`, `lang`, `items`, `address`) makes webhook retries idempotent. Without it, a retry can send a duplicate LINE message.
- Stripe sends the customer receipt/confirmation email (enable in Dashboard > Settings > Emails).

## Order page destinations (set at least one)
- LINE push: set `LINE_NOTIFY_USER_ID` to a staff user ID or group ID; each submission arrives as a LINE message.
- PocketBase: collection `inovela_orders` with text fields `type`, `name`, `org`, `email`, `phone`, `message`, `lang`.

With neither set, submissions are only logged (fine for local dev, not for production).

## PocketBase friends list (optional)
Create collection `inovela_contacts`: `line_user_id` (text, unique), `lang` (text), `followed` (bool).
Set `POCKETBASE_URL` and `POCKETBASE_TOKEN` to enable saving friends.

## Merging into the existing LINE retail tool
Copy `src/lib/{line,i18n,contacts}.ts`, the webhook route, `scripts/`, and `assets/`.
Use a separate LINE channel (own env vars) for InoVela, and route by channel if sharing one deployment.

## Notes
- Before launch the order page is the inquiry form; `ORDERS_OPEN=true` switches it to checkout with no menu change (the Order tile keeps pointing at `/order`).
- Supplement product copy (names, descriptions) is subject to Japanese advertising and labeling rules; have claims reviewed before they go into Stripe metadata or the LP.
- Customer order confirmations in LINE (instead of email) need LIFF login to capture the LINE user ID. Not built yet.
- Changing menu labels: edit `scripts/generate_richmenu_images.py`, regenerate, and rerun `richmenu:setup`.
