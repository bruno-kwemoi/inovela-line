// Creates the JA + EN rich menus, uploads images, registers aliases, sets JA as default.
// Usage: npm run richmenu:images && npm run richmenu:setup   (reads .env.local)
import { readFile } from "node:fs/promises";

const TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;
const INSTAGRAM_URL = process.env.INSTAGRAM_URL;
const SITE_URL = process.env.SITE_URL;
const ORDER_URL = process.env.ORDER_URL;
const ALIAS = {
  ja: process.env.RICHMENU_ALIAS_JA || "inovela-ja",
  en: process.env.RICHMENU_ALIAS_EN || "inovela-en",
};
for (const [k, v] of Object.entries({ LINE_CHANNEL_ACCESS_TOKEN: TOKEN, INSTAGRAM_URL, SITE_URL, ORDER_URL })) {
  if (!v) { console.error(`Missing env: ${k}`); process.exit(1); }
}

const CHAT_BAR = { ja: "メニュー", en: "Menu" };
const NAME = { ja: "InoVela menu (JA)", en: "InoVela menu (EN)" };

const api = (url, init = {}) =>
  fetch(url, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, ...(init.headers ?? {}) } });

async function must(res, what) {
  if (!res.ok) { console.error(`${what} failed:`, res.status, await res.text()); process.exit(1); }
  return res;
}

function menuBody(lang) {
  const other = lang === "ja" ? "en" : "ja";
  return {
    size: { width: 2500, height: 1686 },
    selected: true,
    name: NAME[lang],
    chatBarText: CHAT_BAR[lang],
    areas: [
      { bounds: { x: 0, y: 0, width: 2500, height: 843 }, action: { type: "uri", label: "Order", uri: `${ORDER_URL}${ORDER_URL.includes("?") ? "&" : "?"}lang=${lang}` } },
      { bounds: { x: 0, y: 843, width: 833, height: 843 }, action: { type: "uri", label: "Instagram", uri: INSTAGRAM_URL } },
      { bounds: { x: 833, y: 843, width: 834, height: 843 }, action: { type: "uri", label: "Website", uri: SITE_URL } },
      {
        bounds: { x: 1667, y: 843, width: 833, height: 843 },
        action: { type: "richmenuswitch", richMenuAliasId: ALIAS[other], data: `lang=${other}` },
      },
    ],
  };
}

async function createMenu(lang) {
  const res = await must(
    await api("https://api.line.me/v2/bot/richmenu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(menuBody(lang)),
    }),
    `create ${lang} menu`
  );
  const { richMenuId } = await res.json();
  const png = await readFile(new URL(`../assets/richmenu-${lang}.png`, import.meta.url));
  await must(
    await api(`https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`, {
      method: "POST",
      headers: { "Content-Type": "image/png" },
      body: png,
    }),
    `upload ${lang} image`
  );
  return richMenuId;
}

async function setAlias(lang, richMenuId) {
  const alias = ALIAS[lang];
  await api(`https://api.line.me/v2/bot/richmenu/alias/${alias}`, { method: "DELETE" }); // ignore 404
  await must(
    await api("https://api.line.me/v2/bot/richmenu/alias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ richMenuAliasId: alias, richMenuId }),
    }),
    `create alias ${alias}`
  );
}

// Remember existing InoVela menus so they can be removed once the new ones are live.
const listRes = await must(await api("https://api.line.me/v2/bot/richmenu/list"), "list menus");
const oldIds = (await listRes.json()).richmenus
  .filter((m) => Object.values(NAME).includes(m.name))
  .map((m) => m.richMenuId);

const ids = {};
for (const lang of ["ja", "en"]) {
  ids[lang] = await createMenu(lang);
  await setAlias(lang, ids[lang]);
  console.log(`${lang}: ${ids[lang]} (alias ${ALIAS[lang]})`);
}
await must(await api(`https://api.line.me/v2/bot/user/all/richmenu/${ids.ja}`, { method: "POST" }), "set default");
for (const id of oldIds) {
  const r = await api(`https://api.line.me/v2/bot/richmenu/${id}`, { method: "DELETE" });
  console.log(`removed old menu ${id} (${r.status})`);
}
console.log("Default rich menu set to JA. Done.");
