# InoVela LINE (clinic account)

LINE Official Account backend for InoVela (Wellna), a B2B channel for clinics. Next.js 14 App Router,
LINE Messaging API, Tailwind, optional PocketBase.

- Bilingual (JA default, EN) greeting, auto-reply, and rich menus with a one-tap language switch
- Rich menu: Order & Contact (clinic order page), Wellna Instagram, InoVela site, language switch
- Clinic order page (`/order?lang=ja|en`): sample request, pre-order on the Standard (10+ boxes) or
  Partner (30+ boxes) wholesale plan, or a consultation request. Each submission goes to staff as a LINE message
  and, optionally, to PocketBase. Staff follow up with terms, contract, and invoice; there is no online payment.
- Wholesale terms live in one place: `PLANS` in `src/lib/order-form.ts` (from the proposal deck, p.8).
  Change prices or minimums there and the form, validation, and staff message all follow.
- Strings live in `src/lib/i18n.ts` and `src/lib/order-form.ts`

## Setup
1. Create the account in LINE Official Account Manager, then enable the Messaging API
   (LINE Developers console). Copy the channel secret and a long-lived channel access token.
2. `cp .env.example .env.local` and fill in all values (`LINE_NOTIFY_USER_ID` is who receives requests).
3. `npm install`
4. Rich menus: `npm run richmenu:images` (optional, regenerates the PNGs; needs Pillow + a CJK font),
   then `npm run richmenu:setup` (Node 20.6+). Rerunning replaces the menus and deletes the old InoVela ones.
5. Deploy (Netlify: `netlify.toml` included; set the same env vars) and set the webhook URL to
   `https://YOUR_DOMAIN/api/line/webhook`, enable "Use webhook", then press "Verify".
6. In Official Account Manager, turn off the built-in greeting/auto-response so only this webhook replies.
7. `npm run launch:check` before announcing the account.

## Where requests go (set at least one)
- LINE push: `LINE_NOTIFY_USER_ID` (staff user ID or group ID).
- PocketBase collection `inovela_orders`: text fields `kind`, `clinic`, `name`, `role`, `email`, `phone`, `zip`,
  `address`, `timing`, `message`, `lang`, `status`; number `qty`; bool `promo`.
- With neither set, submissions are only logged (fine for local dev, not for production).

## Confirmation email (Resend)
Set `RESEND_API_KEY` and `MAIL_FROM` (a sender on a domain verified in Resend) and each submission emails the clinic a
summary ("pre-order received, no payment due yet"). `MAIL_REPLY_TO` is where clinic replies go; `MAIL_NOTIFY_TO` gets a
staff copy. Emails are plain text and best-effort: a mail failure never blocks the request.
Because the form emails whatever address is typed in, add bot protection (e.g. Cloudflare Turnstile) before heavy promotion.

## Status
Each PocketBase record has `status` (text): `received` on arrival, then staff set `confirmed` (terms agreed),
`preordered` (agreement signed), `delivered`. The list is `ORDER_STATUSES` in `src/lib/order-form.ts`.
Invoices come later: issue them from invoicing software at delivery (see notes below). Nothing here issues invoices.

## PocketBase friends list (optional)
Collection `inovela_contacts`: `line_user_id` (text, unique), `lang` (text), `followed` (bool).
Set `POCKETBASE_URL` and `POCKETBASE_TOKEN` to enable saving friends.

## Notes
- The page shows wholesale prices to anyone who has the link. If prices should be hidden until a clinic is
  vetted, remove the `planLine` display in `OrderForm.tsx`.
- Language: the order page is Japanese unless `?lang=en`; the English rich menu passes it.
- `/orders` redirects to `/order`.
- A consumer (D2C) Stripe checkout was built earlier and removed from this project; it is in the earlier zip if needed.
- Changing menu labels: edit `scripts/generate_richmenu_images.py`, regenerate, and rerun `richmenu:setup`.
- Product claims in any copy added here are subject to Japanese advertising rules for supplements.

## Merging into the existing LINE retail tool
Copy `src/lib/{line,i18n,contacts,orders,order-form,money}.ts`, the webhook and order routes, `scripts/`, and `assets/`.
Use a separate LINE channel (own env vars) for InoVela, and route by channel if sharing one deployment.
