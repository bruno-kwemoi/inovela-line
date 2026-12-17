# InoVela LINE

LINE Official Account backend for InoVela (Wellna). Next.js 14 App Router, LINE Messaging API, optional PocketBase.

- Bilingual (JA/EN) greeting, auto-reply, and rich menus with a one-tap language switch
- Rich menu: Order & Contact, Wellna Instagram, InoVela LP, language switch
- Language switching uses rich menu aliases + `richmenuswitch` actions (no server round trip)
- Strings live in `src/lib/i18n.ts` (single source of truth)

## Setup
1. Create the account in LINE Official Account Manager, then enable the Messaging API
   (LINE Developers console). Copy the channel secret and a long-lived channel access token.
2. `cp .env.example .env.local` and fill in the required values there, including
   the three rich menu URLs. Keep `.env.example` blank and don't commit populated
   dotenv files. If rich menus are
   already registered in LINE, use their existing alias IDs for `RICHMENU_ALIAS_JA` and
   `RICHMENU_ALIAS_EN`.
3. `npm install`
4. Rich menus: `npm run richmenu:images` (optional, regenerates the PNGs; needs Pillow + a CJK font),
   then `npm run richmenu:setup` (Node 20.6+).
5. Deploy (Netlify: `netlify.toml` included). Set the LINE channel credentials and
   both rich menu aliases in Netlify's environment settings for Functions in each
   deploy context that handles the webhook. The rich menu URLs are used by the
   local setup script, not by the deployed webhook.
   Set the webhook URL to
   `https://YOUR_DOMAIN/api/line/webhook`, enable "Use webhook", then press "Verify".
6. In Official Account Manager, turn off the built-in greeting/auto-response so only this webhook replies.

## PocketBase (optional)
Create collection `inovela_contacts`: `line_user_id` (text, unique), `lang` (text), `followed` (bool).
Set `POCKETBASE_URL` and `POCKETBASE_TOKEN` to enable saving friends.

## Merging into the existing LINE retail tool
Copy `src/lib/{line,i18n,contacts}.ts`, the webhook route, `scripts/`, and `assets/`.
Use a separate LINE channel (own env vars) for InoVela, and route by channel if sharing one deployment.

## Notes
- Before launch (April 2027) point `ORDER_URL` at a waitlist/inquiry form; switch to the LP order page after launch.
- Changing menu labels: edit `scripts/generate_richmenu_images.py`, regenerate, and rerun `richmenu:setup`.
