"""Generates assets/richmenu-ja.png and assets/richmenu-en.png (2500x1686, LINE full-size menu).
Layout: top tile = Order & Contact; bottom row = Instagram | Website | language switch.
Labels mirror src/lib/i18n.ts conventions; edit LABELS below to change the artwork.
Needs Pillow and a CJK font (Noto Sans CJK JP)."""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 2500, 1686
TOP_H = 843
FONT_CANDIDATES = [
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc",
    "C:/Windows/Fonts/YuGothB.ttc",
]
font_path = next((p for p in FONT_CANDIDATES if os.path.exists(p)), None)
if not font_path:
    raise SystemExit("No CJK font found; edit FONT_CANDIDATES.")

def font(size):
    return ImageFont.truetype(font_path, size, index=0)

BURGUNDY, CREAM, PINK, GOLD, INK = "#7A2038", "#FBF3EA", "#F6D9DF", "#F3D27A", "#3A1220"

LABELS = {
    "ja": {
        "top": ("ご注文・お問い合わせ", "Order & Contact"),
        "ig": ("公式Instagram", "最新情報をチェック"),
        "site": ("InoVela公式サイト", "商品の詳細はこちら"),
        "lang": ("English", "Switch language"),
    },
    "en": {
        "top": ("Order & Contact", "ご注文・お問い合わせ"),
        "ig": ("Official Instagram", "Latest updates"),
        "site": ("InoVela Website", "Product details"),
        "lang": ("日本語", "言語を切り替え"),
    },
}

def centered(d, box, lines, colors, sizes):
    x0, y0, x1, y1 = box
    heights = [d.textbbox((0, 0), t, font=font(s))[3] for t, s in zip(lines, sizes)]
    gap = 40
    total = sum(heights) + gap * (len(lines) - 1)
    y = y0 + (y1 - y0 - total) / 2
    for t, c, s, h in zip(lines, colors, sizes, heights):
        w = d.textbbox((0, 0), t, font=font(s))[2]
        d.text((x0 + (x1 - x0 - w) / 2, y), t, font=font(s), fill=c)
        y += h + gap

def build(lang):
    L = LABELS[lang]
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    tiles = {
        "top": ((0, 0, W, TOP_H), BURGUNDY, "white", "#F1D7DD", (150, 80)),
        "ig": ((0, TOP_H, 833, H), PINK, INK, "#7A5560", (82, 56)),
        "site": ((833, TOP_H, 1667, H), CREAM, INK, "#7A5560", (82, 56)),
        "lang": ((1667, TOP_H, W, H), GOLD, INK, "#6B5420", (96, 56)),
    }
    for key, (box, bg, fg, sub, (s1, s2)) in tiles.items():
        d.rectangle(box, fill=bg)
        centered(d, box, L[key], [fg, sub], [s1, s2])
    for box in [(0, 0, W - 1, H - 1)]:
        d.rectangle(box, outline=BURGUNDY, width=8)
    d.line([(0, TOP_H), (W, TOP_H)], fill=BURGUNDY, width=8)
    d.line([(833, TOP_H), (833, H)], fill=BURGUNDY, width=8)
    d.line([(1667, TOP_H), (1667, H)], fill=BURGUNDY, width=8)
    os.makedirs("assets", exist_ok=True)
    img.save(f"assets/richmenu-{lang}.png", optimize=True)

for lang in LABELS:
    build(lang)
print("wrote assets/richmenu-ja.png, assets/richmenu-en.png")
