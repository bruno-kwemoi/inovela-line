import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.line.me/v2/bot";

function token(): string {
  const t = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!t) throw new Error("LINE_CHANNEL_ACCESS_TOKEN is not set");
  return t;
}

export function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const given = Buffer.from(signature, "base64");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

export type TextMessage = { type: "text"; text: string };

export async function reply(replyToken: string, messages: TextMessage[]) {
  const res = await call("/message/reply", {
    method: "POST",
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!res.ok) console.error("reply failed", res.status, await res.text());
}

export async function getProfileLanguage(userId: string): Promise<string | undefined> {
  const res = await call(`/profile/${userId}`);
  if (!res.ok) return undefined;
  const p = (await res.json()) as { language?: string };
  return p.language;
}

// Links the rich menu behind an alias to one user (per-user language menu).
export async function linkMenuByAlias(userId: string, alias: string): Promise<void> {
  const a = await call(`/richmenu/alias/${encodeURIComponent(alias)}`);
  if (!a.ok) {
    console.error("alias lookup failed", alias, a.status);
    return;
  }
  const { richMenuId } = (await a.json()) as { richMenuId: string };
  const res = await call(`/user/${userId}/richmenu/${richMenuId}`, { method: "POST" });
  if (!res.ok) console.error("link menu failed", res.status, await res.text());
}

export async function push(to: string, messages: TextMessage[]): Promise<boolean> {
  const res = await call("/message/push", {
    method: "POST",
    body: JSON.stringify({ to, messages }),
  });
  if (!res.ok) console.error("push failed", res.status, await res.text());
  return res.ok;
}
