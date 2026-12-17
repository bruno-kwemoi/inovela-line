// Pre-launch checklist: env, Stripe catalog, LINE token and rich menus. Usage: npm run launch:check
const env = process.env;
let failed = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m) => { failed++; console.log(`  FAIL ${m}`); };

console.log("Environment");
const required = [
  "LINE_CHANNEL_SECRET", "LINE_CHANNEL_ACCESS_TOKEN", "INSTAGRAM_URL", "SITE_URL", "ORDER_URL",
  "PUBLIC_BASE_URL", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "LINE_NOTIFY_USER_ID", "PRIVACY_URL",
  "LEGAL_SELLER", "LEGAL_REPRESENTATIVE", "LEGAL_ADDRESS", "LEGAL_PHONE", "LEGAL_EMAIL", "LEGAL_PRICES",
  "LEGAL_EXTRA_FEES", "LEGAL_PAYMENT_METHODS", "LEGAL_PAYMENT_TIMING", "LEGAL_DELIVERY", "LEGAL_RETURNS",
];
for (const k of required) (env[k]?.trim() ? ok : bad)(k);
if (!env.POCKETBASE_URL || !env.POCKETBASE_TOKEN) console.log("  note PocketBase not configured (optional; no sales/contact history saved)");
if (env.ORDER_URL && !env.ORDER_URL.replace(/\/$/, "").endsWith("/order")) bad("ORDER_URL should end with /order");
if (env.PUBLIC_BASE_URL && !env.PUBLIC_BASE_URL.startsWith("https://")) bad("PUBLIC_BASE_URL must be https");
if (env.DEMO_MODE === "true") bad("DEMO_MODE=true (placeholder catalog, no real orders): must be off for launch");
console.log(`  info ORDERS_OPEN=${env.ORDERS_OPEN ?? "(unset)"} (set to true on launch day)`);

async function get(url, token) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  return { res, body: await res.json().catch(() => ({})) };
}

if (env.STRIPE_SECRET_KEY) {
  console.log("Stripe");
  console.log(`  info key mode: ${env.STRIPE_SECRET_KEY.startsWith("sk_live") || env.STRIPE_SECRET_KEY.startsWith("rk_live") ? "LIVE" : "test"}`);
  const { res, body } = await get("https://api.stripe.com/v1/prices?active=true&type=one_time&limit=100&expand[]=data.product", env.STRIPE_SECRET_KEY);
  if (!res.ok) bad(`Stripe API: ${body.error?.message ?? res.status}`);
  else {
    const items = body.data.filter((p) => p.product?.active && p.product?.metadata?.channel === "inovela" && p.unit_amount != null);
    (items.length ? ok : bad)(`${items.length} product price(s) with metadata channel=inovela`);
    for (const p of items) console.log(`       ${p.product.name}: ${p.unit_amount} ${p.currency}`);
  }
  if (env.STRIPE_SHIPPING_RATE_ID) {
    const r = await get(`https://api.stripe.com/v1/shipping_rates/${env.STRIPE_SHIPPING_RATE_ID}`, env.STRIPE_SECRET_KEY);
    (r.res.ok ? ok : bad)("STRIPE_SHIPPING_RATE_ID resolves");
  } else console.log("  note no STRIPE_SHIPPING_RATE_ID (shipping fee not added at checkout)");
}

if (env.LINE_CHANNEL_ACCESS_TOKEN) {
  console.log("LINE");
  const info = await get("https://api.line.me/v2/bot/info", env.LINE_CHANNEL_ACCESS_TOKEN);
  (info.res.ok ? ok : bad)(info.res.ok ? `channel token valid (${info.body.displayName})` : "channel access token rejected");
  for (const a of [env.RICHMENU_ALIAS_JA || "inovela-ja", env.RICHMENU_ALIAS_EN || "inovela-en"]) {
    const r = await get(`https://api.line.me/v2/bot/richmenu/alias/${a}`, env.LINE_CHANNEL_ACCESS_TOKEN);
    (r.res.ok ? ok : bad)(`rich menu alias ${a}`);
  }
}

console.log(failed ? `\n${failed} problem(s). Fix before launch.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
