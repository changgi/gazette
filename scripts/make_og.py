#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Gazette 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
TRACK = (233, 228, 214)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
AMBER = (125, 98, 8)
GREEN = (28, 92, 70)

FONT_DIRS = [
    pathlib.Path("/workspace/.fonts"),
    pathlib.Path("/usr/share/fonts"),
    pathlib.Path("/workspace/.tmp-fonts"),
]


def _font(names, size):
    for base in FONT_DIRS:
        if not base.exists():
            continue
        for name in names:
            for p in base.rglob(name):
                try:
                    return ImageFont.truetype(str(p), size)
                except Exception:
                    pass
    return ImageFont.load_default()


def serif(size):
    return _font(["NotoSerifKR-Bold.otf", "NotoSerifKR-Regular.otf", "NanumMyeongjoBold.ttf", "DejaVuSerif-Bold.ttf"], size)


def serif_b(size):
    return _font(["NotoSerifKR-Bold.otf", "NanumMyeongjoBold.ttf", "DejaVuSerif-Bold.ttf"], size)


def sans(size):
    return _font(["NotoSansKR-Regular.otf", "NanumGothic.ttf", "DejaVuSans.ttf"], size)


def sans_b(size):
    return _font(["NotoSansKR-Bold.otf", "NanumGothicBold.ttf", "DejaVuSans-Bold.ttf"], size)


def mono(size):
    return _font(["JetBrainsMono-Regular.ttf", "D2Coding.ttf", "DejaVuSansMono.ttf"], size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Gazette">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="15" y="11" width="27" height="38" rx="3" fill="#f6f3e9"/>\n'
    '<path d="M21 20h15M21 26h15M21 32h10" stroke="#22304d" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<circle cx="43" cy="43" r="9.5" fill="#a13f26"/>\n'
    '<path d="M43 38v5.6l3.4 2" stroke="#f6f3e9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([15 * s, 11 * s, 42 * s, 49 * s], radius=max(1, int(3 * s)), fill=(246, 243, 233))
        for yy, ln in ((20, 15), (26, 15), (32, 10)):
            d.line([(21 * s, yy * s), ((21 + ln) * s, yy * s)], fill=NAVY, width=max(1, int(2.4 * s)))
        d.ellipse([33.5 * s, 33.5 * s, 52.5 * s, 52.5 * s], fill=SIGNAL)
        d.line([(43 * s, 38 * s), (43 * s, 43.6 * s)], fill=(246, 243, 233), width=max(1, int(2.2 * s)))
        d.line([(43 * s, 43.6 * s), (46.4 * s, 45.6 * s)], fill=(246, 243, 233), width=max(1, int(2.2 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([77, 67, 105, 95], radius=3, fill=(246, 243, 233))
    for yy in (74, 80, 86):
        d.line([(83, yy), (99, yy)], fill=NAVY, width=2)
    d.ellipse([93, 81, 111, 99], fill=SIGNAL)
    d.line([(102, 86), (102, 90)], fill=(246, 243, 233), width=2)
    d.line([(102, 90), (104.4, 91.6)], fill=(246, 243, 233), width=2)
    d.text((136, 50), "Gazette", font=serif_b(40), fill=INK)
    d.text((138, 106), "공고 기간 판정 · notice period check", font=sans(17), fill=MUT)

    d.text((64, 168), "이 공고는", font=serif_b(50), fill=INK)
    d.text((64, 234), "기간을 채웠나", font=serif_b(52), fill=INK)
    d.text((64, 330), "법정 기간·게시 매체·의견 창구·마감일을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 견주어, 짧은 공고를 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 공고 대장 2026", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((794, 206), "B", font=serif_b(40), fill=AMBER)
    d.text((866, 196), "76.6", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.72, "bad"), (2, 0.88, "ok"), (3, 0.49, "bad"), (4, 0.86, "ok"),
            (5, 0.66, "mid"), (6, 0.82, "mid"), (7, 0.41, "bad"), (8, 0.94, "ok")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 14], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 14], radius=4, fill=col)
        y += 24
    d.text((770, 474), "공고 8 · 마감 지남 6 · 7일 안 마감 1", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/gazette · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png")
