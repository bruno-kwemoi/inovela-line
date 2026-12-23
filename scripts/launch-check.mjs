// Pre-launch checklist: env, LINE token, rich menu aliases. Usage: npm run launch:check
const env = process.env;
let failed = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m) => { failed++; console.log(`  FAIL ${m}`); };

console.log("Environment");
for (const k of [
  "LINE_CHANNEL_SECRET", "LINE_CHANNEL_ACCESS_TOKEN", "INSTAGRAM_URL", "SITE_URL", "ORDER_URL",
  "LINE_NOTIFY_USER_ID", "PRIVACY_URL",
]) (env[k]?.trim() ? ok : bad)(k);
if (!env.POCKETBASE_URL || !env.POCKETBASE_TOKEN) {
  console.log("  note PocketBase not configured (optional; requests only reach LINE, no saved history)");
}
if (env.RESEND_API_KEY && !env.MAIL_FROM) bad("MAIL_FROM is required when RESEND_API_KEY is set");
else if (!env.RESEND_API_KEY) console.log("  note RESEND_API_KEY not set: clinics get no confirmation email");
else ok("email confirmation configured");
if (env.ORDER_URL && !env.ORDER_URL.replace(/\/$/, "").endsWith("/order")) bad("ORDER_URL should end with /order");

async function get(url, token) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  return { res, body: await res.json().catch(() => ({})) };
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
