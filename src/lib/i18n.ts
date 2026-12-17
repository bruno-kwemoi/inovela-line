// Single source of truth for all user-facing strings (JA + EN).
// The rich menu images in assets/ are generated from the same labels
// (scripts/generate_richmenu_images.py), so keep them in sync.

export type Lang = "ja" | "en";

export const strings = {
  ja: {
    greeting: [
      "友だち追加ありがとうございます。",
      "国産40:1イノシトール「InoVela（イノベラ）」の公式アカウントです。",
      "商品情報・ご注文・お問い合わせは、下のメニューからどうぞ。",
    ].join("\n"),
    autoReply:
      "メッセージありがとうございます。担当より営業日2日以内にご返信いたします。",
    switched: "日本語メニューに切り替えました。",
    chatBar: "メニュー",
  },
  en: {
    greeting: [
      "Thanks for adding us!",
      "This is the official account of InoVela, a Japan-made 40:1 inositol supplement.",
      "Use the menu below for product info, orders, and inquiries.",
    ].join("\n"),
    autoReply:
      "Thank you for your message. We'll get back to you within 2 business days.",
    switched: "Switched to the English menu.",
    chatBar: "Menu",
  },
} as const;

export function pickLang(code?: string): Lang {
  return code && code.toLowerCase().startsWith("ja") ? "ja" : "en";
}

// Keywords a user can type to switch language.
export function detectSwitch(text: string): Lang | null {
  const t = text.trim().toLowerCase();
  if (["en", "english", "英語"].includes(t)) return "en";
  if (["ja", "jp", "日本語"].includes(t)) return "ja";
  return null;
}
