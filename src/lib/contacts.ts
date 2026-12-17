// Optional: store friends in PocketBase so the April 2027 launch broadcast has an audience.
// Collection "inovela_contacts": line_user_id (text, unique), lang (text), followed (bool).

export async function saveContact(userId: string, lang: string, followed: boolean) {
  const base = process.env.POCKETBASE_URL;
  const token = process.env.POCKETBASE_TOKEN;
  if (!base || !token) return;
  const headers = { Authorization: token, "Content-Type": "application/json" };
  const url = `${base}/api/collections/inovela_contacts/records`;
  try {
    const q = encodeURIComponent(`line_user_id="${userId}"`);
    const found = (await (await fetch(`${url}?filter=${q}&perPage=1`, { headers })).json()) as {
      items?: { id: string }[];
    };
    const body = JSON.stringify({ line_user_id: userId, lang, followed });
    if (found.items?.[0]) {
      await fetch(`${url}/${found.items[0].id}`, { method: "PATCH", headers, body });
    } else {
      await fetch(url, { method: "POST", headers, body });
    }
  } catch (e) {
    console.error("saveContact failed", e);
  }
}
