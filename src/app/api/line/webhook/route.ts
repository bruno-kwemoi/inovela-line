import { NextRequest, NextResponse } from "next/server";
import { detectSwitch, pickLang, strings, type Lang } from "@/lib/i18n";
import { getProfileLanguage, linkMenuByAlias, reply, verifySignature } from "@/lib/line";
import { saveContact } from "@/lib/contacts";

export const runtime = "nodejs";

type LineEvent = {
  type: string;
  replyToken?: string;
  source?: { userId?: string };
  message?: { type: string; text?: string };
};

function alias(lang: Lang) {
  const key = lang === "ja" ? "RICHMENU_ALIAS_JA" : "RICHMENU_ALIAS_EN";
  const value = process.env[key];
  if (!value) throw new Error(`Missing env: ${key}`);
  return value;
}

async function handle(ev: LineEvent) {
  const userId = ev.source?.userId;
  if (!userId) return;

  if (ev.type === "follow" && ev.replyToken) {
    const lang = pickLang(await getProfileLanguage(userId));
    // Default menu is JA; non-Japanese users get the EN menu.
    if (lang === "en") await linkMenuByAlias(userId, alias("en"));
    // Bilingual greeting: user's language first.
    const other: Lang = lang === "ja" ? "en" : "ja";
    await reply(ev.replyToken, [
      { type: "text", text: strings[lang].greeting },
      { type: "text", text: strings[other].greeting },
    ]);
    await saveContact(userId, lang, true);
    return;
  }

  if (ev.type === "unfollow") {
    await saveContact(userId, "", false);
    return;
  }

  if (ev.type === "message" && ev.message?.type === "text" && ev.replyToken) {
    const text = ev.message.text ?? "";
    const switchTo = detectSwitch(text);
    if (switchTo) {
      await linkMenuByAlias(userId, alias(switchTo));
      await reply(ev.replyToken, [{ type: "text", text: strings[switchTo].switched }]);
      return;
    }
    // Auto-reply in both languages; a human follows up from LINE Official Account Manager.
    await reply(ev.replyToken, [
      { type: "text", text: `${strings.ja.autoReply}\n\n${strings.en.autoReply}` },
    ]);
  }
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-line-signature"))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  const { events } = JSON.parse(raw) as { events: LineEvent[] };
  await Promise.all(events.map((e) => handle(e).catch((err) => console.error(err))));
  return NextResponse.json({ ok: true });
}

// LINE's "Verify" button sends a POST with no events; GET is just a health check.
export async function GET() {
  return NextResponse.json({ service: "inovela-line" });
}
