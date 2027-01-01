#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""通用微信公众号渐进式动态 SVG 年度复盘长图生成器。

特点：
1. 直接读取统一的 review.json 数据源（与互动护照网页同源）
2. 零硬编码个人身份、零配音依赖、无图时自动优雅降级为纯 SVG 手帐矢量卡片
3. 严格遵守微信公众号 SVG 实测白名单（无 id、无 xlink:href、无渐变/滤镜/clipPath/JS）
4. 支持 archive.enabled=false 动态切换 8/9 屏
5. 输出 long.svg / article.html / preview.html（含一键复制到公众号）/ timeline.json / storyboard_text.md

用法：
  python3 build_wechat_svg.py path/to/review.json --out out/wechat [--assets-dir path/to/assets] [--speed 1.0]
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import re
import shutil
import sys
import webbrowser
from collections import Counter
from html import escape
from pathlib import Path
from typing import Any, Iterable

_SCRIPTS_DIR = str(Path(__file__).resolve().parent)
if _SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, _SCRIPTS_DIR)

from limits import (
    ARCHIVE_TAG_DESC_LINE_UNITS,
    ARCHIVE_TAG_DESC_MAX_LINES,
    OPENING_HELLO_LINE_UNITS,
    OPENING_HELLO_MAX_LINES,
    OPENING_SUMMARY_NOTE_LINE_UNITS,
    OPENING_SUMMARY_NOTE_MAX_LINES,
    ORIGIN_STEP_DESC_LINE_UNITS,
    ORIGIN_STEP_DESC_MAX_LINES,
    SYSTEM_MANTRA_NOTE_LINE_UNITS,
    SYSTEM_MANTRA_NOTE_MAX_LINES,
    visual_units,
)

SKILL_ROOT = Path(__file__).resolve().parents[1]
BUILTIN_ASSETS = SKILL_ROOT / "templates" / "web-passport" / "public" / "assets"
PALETTES_PATH = SKILL_ROOT / "themes" / "palettes.json"

# ==================== 画布与色彩 Token ====================

W = 1080
SCREEN = 1680
PAD_BOTTOM = 120

CN = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
MONO = "Menlo, 'SFMono-Regular', Consolas, monospace"

ALL_THEMES: dict[str, dict[str, Any]] = json.loads(PALETTES_PATH.read_text(encoding="utf-8"))
DEFAULT_THEME_ID = "forest-passport"
C: dict[str, str] = dict(ALL_THEMES[DEFAULT_THEME_ID]["svg"])


def apply_svg_theme(theme_id: str | None) -> tuple[str, str]:
    tid = theme_id if theme_id in ALL_THEMES else DEFAULT_THEME_ID
    info = ALL_THEMES[tid]
    C.clear()
    C.update(info["svg"])
    return tid, str(info["name"])

EASE = 'calcMode="spline" keyTimes="0;1" keySplines="0.42 0 0.58 1"'
POP_EASE = 'calcMode="spline" keyTimes="0;0.72;1" keySplines="0.28 0 0.35 1;0.5 0 0.5 1"'

overflow_warnings: list[str] = []


# ==================== 基础工具与 SMIL 积木 ====================

def n(v: float | int) -> str:
    if isinstance(v, bool):
        return "1" if v else "0"
    if isinstance(v, int):
        return str(v)
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return s or "0"


def anim(attr: str, frm: str | float, to: str | float, at: float, dur: float, ease: str = EASE) -> str:
    return (
        f'<animate attributeName="{attr}" values="{frm};{to}" '
        f'begin="{n(at)}s" dur="{n(dur)}s" fill="freeze" {ease}/>'
    )


def anim_tf(kind: str, frm: str, to: str, at: float, dur: float, ease: str = EASE) -> str:
    return (
        f'<animateTransform attributeName="transform" type="{kind}" values="{frm};{to}" '
        f'begin="{n(at)}s" dur="{n(dur)}s" fill="freeze" {ease}/>'
    )


def op(frm: float, to: float, at: float, dur: float = 0.55) -> str:
    return anim("opacity", n(frm), n(to), at, dur)


def fade(body: str, at: float, dur: float = 0.55, out: float | None = None) -> str:
    out_anim = op(1, 0, out, 0.4) if out is not None else ""
    return f'<g opacity="0">{op(0, 1, at, dur)}{out_anim}{body}</g>'


def rise(body: str, at: float, dur: float = 0.65, dist: float = 48) -> str:
    return (
        f'<g opacity="0">{op(0, 1, at, dur * 0.85)}'
        f'<g transform="translate(0 {n(dist)})">'
        f'{anim_tf("translate", f"0 {n(dist)}", "0 0", at, dur)}'
        f'{body}</g></g>'
    )


def slide_x(body: str, at: float, dx: float = -70, dur: float = 0.65) -> str:
    return (
        f'<g opacity="0">{op(0, 1, at, dur * 0.85)}'
        f'<g transform="translate({n(dx)} 0)">'
        f'{anim_tf("translate", f"{n(dx)} 0", "0 0", at, dur)}'
        f'{body}</g></g>'
    )


def pop(body: str, cx: float, cy: float, at: float, dur: float = 0.62, s0: float = 0.45, peak: float = 1.08) -> str:
    return (
        f'<g opacity="0">{op(0, 1, at, dur * 0.45)}'
        f'<g transform="translate({n(cx)} {n(cy)})">'
        f'<g transform="scale({n(s0)})">'
        f'<animateTransform attributeName="transform" type="scale" values="{n(s0)};{n(peak)};1" '
        f'begin="{n(at)}s" dur="{n(dur)}s" fill="freeze" {POP_EASE}/>'
        f'<g transform="translate({n(-cx)} {n(-cy)})">{body}</g>'
        f'</g></g></g>'
    )


def slam(body: str, cx: float, cy: float, at: float, dur: float = 0.38, s0: float = 2.0) -> str:
    return (
        f'<g opacity="0">{op(0, 1, at, dur * 0.55)}'
        f'<g transform="translate({n(cx)} {n(cy)})">'
        f'<g transform="scale({n(s0)})">'
        f'{anim_tf("scale", n(s0), "1", at, dur)}'
        f'<g transform="translate({n(-cx)} {n(-cy)})">{body}</g>'
        f'</g></g></g>'
    )


def float_loop(body: str, at: float, amp: float = 11, period: float = 2.9) -> str:
    return (
        f'<g><animateTransform attributeName="transform" type="translate" '
        f'values="0 0;0 {n(-amp)};0 0" begin="{n(at)}s" dur="{n(period)}s" '
        f'repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" '
        f'keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>{body}</g>'
    )


def draw_path(d: str, at: float, dur: float, color: str, width: float = 5, dash: str | None = None, opacity: float = 1) -> str:
    if dash is None:
        return (
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{n(width)}" '
            f'stroke-linecap="round" stroke-linejoin="round" opacity="{n(opacity)}" '
            f'pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">'
            f'{anim("stroke-dashoffset", "100", "0", at, dur)}</path>'
        )
    return (
        f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{n(width)}" '
        f'stroke-linecap="round" stroke-linejoin="round" opacity="0" stroke-dasharray="{dash}">'
        f'{op(0, opacity, at, dur)}</path>'
    )


def burst(cx: float, cy: float, at: float, color: str, r: float = 65, scale: float = 2.6, width: float = 5, dur: float = 0.85) -> str:
    return (
        f'<g transform="translate({n(cx)} {n(cy)})"><g transform="scale(1)">'
        f'<animateTransform attributeName="transform" type="scale" values="0.7;{n(scale)}" '
        f'begin="{n(at)}s" dur="{n(dur)}s" fill="freeze" {EASE}/>'
        f'<circle cx="0" cy="0" r="{n(r)}" fill="none" stroke="{color}" '
        f'stroke-width="{n(width)}" opacity="0">'
        f'<animate attributeName="opacity" values="0;0.85;0" keyTimes="0;0.15;1" '
        f'begin="{n(at)}s" dur="{n(dur)}s" fill="freeze"/></circle></g></g>'
    )


def tap_cover(body: str, auto_at: float) -> str:
    return (
        f'<g style="cursor:pointer;">'
        f'<animate attributeName="opacity" values="1;0" begin="click;{n(auto_at)}s" '
        f'dur="0.45s" fill="freeze" restart="never"/>'
        f'<g transform="translate(0 0)">'
        f'<animateTransform attributeName="transform" type="translate" values="0 0;3000 0" '
        f'begin="click+0.48s;{n(auto_at + 0.48)}s" dur="0.01s" fill="freeze" restart="never"/>'
        f'{body}</g></g>'
    )


def char_w(ch: str, size: float, font: str = CN) -> float:
    if font == MONO:
        return size * (1.0 if ord(ch) > 0x2E7F else 0.6)
    if ord(ch) > 0x2E7F:
        return size * 1.0
    if ch == " ":
        return size * 0.32
    return size * 0.56


def text_w(s: str, size: float, font: str = CN) -> float:
    return sum(char_w(c, size, font) for c in s)


NO_LINE_START = set("，。、；：！？）】》”’,.!?;:)]}")
_WRAP_TOKEN_RE = re.compile(r"[A-Za-z0-9]+(?:[._%+-][A-Za-z0-9]+)*|\s+|.")


def fit(
    s: str,
    size: float,
    maxw: float,
    font: str = CN,
    floor: float = 0.62,
    *,
    warn: bool = True,
) -> float:
    w = text_w(s, size, font)
    if w <= maxw or w == 0:
        return size
    target = size * maxw / w
    if target >= size * floor:
        return target
    min_fs = max(12.0, min(size, size * 0.5))
    min_fs = min(size, min_fs)
    fs = max(min_fs, target)
    actual_w = text_w(s, fs, font)
    if warn and actual_w > maxw + 0.5:
        snippet = s if len(s) <= 22 else s[:20] + "…"
        overflow_warnings.append(
            f"单行文字超出可读下限: 「{snippet}」（宽 {actual_w:.0f}px > 容器 {maxw:.0f}px，字号保底 {fs:.1f}px）"
        )
    return fs


def _truncate_to_width(s: str, fs: float, maxw: float, font: str = CN) -> str:
    ell = "…"
    ell_w = text_w(ell, fs, font)
    if ell_w >= maxw:
        return ell
    cur = s.rstrip()
    while cur and text_w(cur, fs, font) + ell_w > maxw:
        cur = cur[:-1]
    return cur.rstrip("，。；、,.; ") + ell


def _clamp_lines(text: str, max_units: float, max_lines: int, label: str) -> list[str]:
    text = str(text)
    lines = wrap_cn(text, max_units)
    if len(lines) <= max_lines:
        return lines
    kept = lines[:max_lines]
    orig_last = kept[-1]
    tokens = _WRAP_TOKEN_RE.findall(orig_last)
    while tokens and visual_units("".join(tokens).rstrip()) > max_units - 1.0:
        tokens.pop()
    last = "".join(tokens).rstrip()
    if not last and orig_last:
        last = orig_last
        while last and visual_units(last) > max_units - 1.0:
            last = last[:-1]
    kept[-1] = last.rstrip("，。；、,.; ") + "…"
    snippet = text if len(text) <= 22 else text[:20] + "…"
    overflow_warnings.append(f"{label} 超出 {max_lines} 行已截断: 「{snippet}」")
    return kept


def txt(
    x: float,
    y: float,
    s: str,
    size: float,
    color: str,
    weight: int = 400,
    anchor: str = "middle",
    font: str = CN,
    maxw: float | None = None,
    spacing: float | None = None,
    opacity: float | None = None,
) -> str:
    if maxw is None:
        raise ValueError("必须显式指定 maxw，禁止依赖隐式默认值")
    s = str(s)
    orig_w = text_w(s, size, font)
    fs = fit(s, size, maxw, font, warn=False)
    actual_w = text_w(s, fs, font)
    display_s = s
    if actual_w > maxw + 0.5:
        display_s = _truncate_to_width(s, fs, maxw, font)
        snippet = s if len(s) <= 22 else s[:20] + "…"
        overflow_warnings.append(
            f"单行文字超出可读下限已截断: 「{snippet}」（宽 {actual_w:.0f}px > 容器 {maxw:.0f}px，保底字号 {fs:.1f}px）"
        )
    elif orig_w > maxw and fs < size * 0.62 - 0.01:
        snippet = s if len(s) <= 22 else s[:20] + "…"
        overflow_warnings.append(
            f"单行文字强缩过小（<62%）: 「{snippet}」（原字号 {size:g}px 已压至 {fs:.1f}px）"
        )
    sp = f' letter-spacing="{n(spacing)}"' if spacing is not None else ""
    opa = f' opacity="{n(opacity)}"' if opacity is not None else ""
    return (
        f'<text x="{n(x)}" y="{n(y)}" font-size="{n(fs)}" fill="{color}" '
        f'font-weight="{weight}" text-anchor="{anchor}" font-family="{font}"{sp}{opa}>'
        f'{escape(display_s)}</text>'
    )


def wrap_cn(s: str, max_units: float) -> list[str]:
    """按词边界与避头尾规则折行：保留英文/数字词元完整、杜绝行首空格。"""
    s = str(s)
    if not s:
        return []
    lines: list[str] = []
    cur = ""
    w = 0.0
    for tok in _WRAP_TOKEN_RE.findall(s):
        if tok.isspace():
            if not cur:
                continue
            tw = visual_units(tok)
            if w + tw <= max_units:
                cur += tok
                w += tw
            else:
                lines.append(cur.rstrip())
                cur = ""
                w = 0.0
            continue

        tw = visual_units(tok)
        if len(tok) == 1 and tok in NO_LINE_START and cur:
            if w + tw <= max_units + 1.05:
                cur += tok
                w += tw
            else:
                lines.append(cur.rstrip())
                cur = tok
                w = tw
            continue

        if len(tok) > 1 and tok.isascii():
            if w + tw <= max_units:
                cur += tok
                w += tw
            else:
                if cur:
                    lines.append(cur.rstrip())
                    cur = ""
                    w = 0.0
                if tw <= max_units:
                    cur = tok
                    w = tw
                else:
                    for ch in tok:
                        cw = visual_units(ch)
                        if w + cw > max_units and cur:
                            lines.append(cur.rstrip())
                            cur = ch
                            w = cw
                        else:
                            cur += ch
                            w += cw
            continue

        if w + tw > max_units and cur:
            lines.append(cur.rstrip())
            cur = tok
            w = tw
        else:
            cur += tok
            w += tw
    if cur.rstrip():
        lines.append(cur.rstrip())
    return lines


def txt_block(
    x: float,
    y: float,
    lines: list[str],
    size: float,
    line_h: float,
    color: str,
    weight: int = 400,
    anchor: str = "middle",
    font: str = CN,
    maxw: float | None = None,
) -> str:
    if maxw is None:
        raise ValueError("必须显式指定 maxw，禁止依赖隐式默认值")
    return "".join(
        txt(x, y + i * line_h, ln, size, color, weight, anchor, font, maxw=maxw)
        for i, ln in enumerate(lines)
    )


def typed(
    x: float,
    y: float,
    s: str,
    size: float,
    at: float,
    color: str,
    step: float = 0.09,
    weight: int = 900,
    font: str = CN,
    maxw: float | None = None,
) -> str:
    if maxw is None:
        raise ValueError("必须显式指定 maxw，禁止依赖隐式默认值")
    s = str(s)
    orig_w = text_w(s, size, font)
    fs = fit(s, size, maxw, font, warn=False)
    actual_w = text_w(s, fs, font)
    display_s = s
    if actual_w > maxw + 0.5:
        display_s = _truncate_to_width(s, fs, maxw, font)
        snippet = s if len(s) <= 22 else s[:20] + "…"
        overflow_warnings.append(
            f"打字机标题超出可读下限已截断: 「{snippet}」（宽 {actual_w:.0f}px > 容器 {maxw:.0f}px，保底字号 {fs:.1f}px）"
        )
    elif orig_w > maxw and fs < size * 0.62 - 0.01:
        snippet = s if len(s) <= 22 else s[:20] + "…"
        overflow_warnings.append(
            f"打字机标题强缩过小（<62%）: 「{snippet}」（原字号 {size:g}px 已压至 {fs:.1f}px）"
        )
    total = text_w(display_s, fs, font)
    cur_x = x - total / 2
    out = []
    for i, ch in enumerate(display_s):
        cw = char_w(ch, fs, font)
        out.append(
            f'<text x="{n(cur_x + cw / 2)}" y="{n(y)}" font-size="{n(fs)}" fill="{color}" '
            f'font-weight="{weight}" text-anchor="middle" font-family="{font}" opacity="0">'
            f'<animate attributeName="opacity" values="0;1" begin="{n(at + i * step)}s" '
            f'dur="0.16s" fill="freeze"/>{escape(ch)}</text>'
        )
        cur_x += cw
    return "".join(out)


# ==================== 手帐视觉组件 ====================

def cutting_mat_bg(num_screens: int, total_h: int, owner_en: str, year: str) -> str:
    out = [f'<rect x="0" y="0" width="{W}" height="{total_h}" fill="{C["mat"]}"/>']
    out.append(f'<rect x="0" y="0" width="22" height="{total_h}" fill="{C["mat_dark"]}" opacity="0.55"/>')
    out.append(f'<rect x="{W - 22}" y="0" width="22" height="{total_h}" fill="{C["mat_dark"]}" opacity="0.55"/>')

    step = 90
    fine_d = []
    major_d = []
    for gx in range(0, W + 1, step):
        (major_d if gx % (step * 2) == 0 else fine_d).append(f"M{gx} 0V{total_h}")
    for gy in range(0, total_h + 1, step):
        (major_d if gy % (step * 2) == 0 else fine_d).append(f"M0 {gy}H{W}")

    out.append(f'<path d="{"".join(fine_d)}" stroke="{C["mat_line"]}" stroke-width="1" opacity="0.11" fill="none"/>')
    out.append(f'<path d="{"".join(major_d)}" stroke="{C["mat_line"]}" stroke-width="1.5" opacity="0.20" fill="none"/>')

    marks = []
    for gx in range(0, W + 1, step * 2):
        for gy in range(0, total_h + 1, step * 4):
            marks.append(f"M{gx - 7} {gy}H{gx + 7}M{gx} {gy - 7}V{gy + 7}")
    out.append(f'<path d="{"".join(marks)}" stroke="{C["mat_line"]}" stroke-width="2" opacity="0.28" fill="none"/>')

    for s_idx in range(num_screens):
        y0 = s_idx * SCREEN
        out.append(txt(56, y0 + 180, f"S{s_idx:02d}", 18, C["mat_line"], 700, "start", MONO, maxw=90, opacity=0.42))
        out.append(txt(W - 56, y0 + SCREEN - 60, f"{(s_idx + 1):02d}/{num_screens:02d}", 18, C["mat_line"], 700, "end", MONO, maxw=110, opacity=0.38))

    out.append(txt(540, total_h - 58, f"{owner_en} STUDIO · {year} ANNUAL REVIEW MAT", 20, C["mat_line"], 700, font=MONO, maxw=960, opacity=0.5, spacing=2))
    return "".join(out)


def card(x: float, y: float, w: float, h: float, fill: str, rx: float = 34, stroke: str | None = None, sw: float = 2, shadow: bool = True, grid_paper: bool = False) -> str:
    out = []
    if shadow:
        out.append(f'<rect x="{n(x + 10)}" y="{n(y + 14)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{C["shadow"]}" opacity="0.30"/>')
        out.append(f'<rect x="{n(x + 4)}" y="{n(y + 6)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{C["shadow"]}" opacity="0.16"/>')
    st = f' stroke="{stroke}" stroke-width="{n(sw)}"' if stroke else ""
    out.append(f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{fill}"{st}/>')
    if grid_paper:
        gd = []
        gs = 44
        for gx in range(int(x + gs), int(x + w - 10), gs):
            gd.append(f"M{gx} {n(y + 18)}V{n(y + h - 18)}")
        for gy in range(int(y + gs), int(y + h - 10), gs):
            gd.append(f"M{n(x + 18)} {gy}H{n(x + w - 18)}")
        out.append(f'<path d="{"".join(gd)}" stroke="{C["grid_ink"]}" stroke-width="1" opacity="0.065" fill="none"/>')
    return "".join(out)


def binding_stitches(x: float, y: float, w: float, count: int = 7) -> str:
    out = []
    gap = w / (count + 1)
    for i in range(count):
        sx = x + gap * (i + 1)
        out.append(f'<circle cx="{n(sx)}" cy="{n(y)}" r="7" fill="{C["mat_dark"]}" opacity="0.35"/>')
        out.append(f'<rect x="{n(sx - 3)}" y="{n(y - 16)}" width="6" height="24" rx="3" fill="{C["white"]}"/>')
    return "".join(out)


def tape(cx: float, cy: float, w: float, h: float, color: str, rot: float = -6, opacity: float = 0.82) -> str:
    x, y = cx - w / 2, cy - h / 2
    teeth_l = "".join(
        f"L{n(x - (4 if k % 2 else 0))} {n(y + h * (k + 1) / 4)}" for k in range(4)
    )
    teeth_r = "".join(
        f"L{n(x + w + (4 if k % 2 else 0))} {n(y + h - h * (k + 1) / 4)}" for k in range(4)
    )
    d = f"M{n(x)} {n(y)}H{n(x + w)}{teeth_r}H{n(x)}{teeth_l}Z"
    return (
        f'<g transform="rotate({n(rot)} {n(cx)} {n(cy)})">'
        f'<path d="{d}" fill="{color}" opacity="{n(opacity)}"/>'
        f'<path d="M{n(x + 8)} {n(y + 5)}H{n(x + w - 8)}" stroke="#FFFFFF" stroke-width="1.5" opacity="0.28"/>'
        f'</g>'
    )


def img_tag(src: str, x: float, y: float, w: float, h: float, mode: str = "meet") -> str:
    if not src:
        return ""
    return (
        f'<image href="{escape(src)}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" '
        f'preserveAspectRatio="xMidYMid {mode}"/>'
    )


def polaroid(
    x: float,
    y: float,
    img_w: float,
    img_h: float,
    src: str,
    caption: str,
    rot: float = -3,
    tape_color: str = "#F1CA54",
    tape_rot: float = -8,
    placeholder_big: str = "",
    placeholder_sub: str = "",
    accent_color: str = "#27346E",
) -> str:
    pad = 16
    foot = 58
    pw, ph = img_w + pad * 2, img_h + pad + foot
    cx, cy = x + pw / 2, y + ph / 2
    if src:
        media = img_tag(src, x + pad, y + pad, img_w, img_h, mode="slice")
    else:
        media = (
            f'<rect x="{n(x + pad)}" y="{n(y + pad)}" width="{n(img_w)}" height="{n(img_h)}" rx="6" fill="{accent_color}"/>'
            f'<rect x="{n(x + pad + 18)}" y="{n(y + pad + 18)}" width="{n(img_w - 36)}" height="{n(img_h - 36)}" rx="10" fill="none" stroke="{C["white"]}" stroke-width="2" stroke-dasharray="10 8" opacity="0.55"/>'
            + txt(cx, y + pad + img_h * 0.48, placeholder_big or caption[:4], min(82, img_w * 0.3), C["gold"], 900, maxw=img_w - 48)
            + (txt(cx, y + pad + img_h * 0.68, placeholder_sub, 22, C["foil"], 700, font=MONO, maxw=img_w - 48) if placeholder_sub else "")
        )
    return (
        f'<g transform="rotate({n(rot)} {n(cx)} {n(cy)})">'
        f'<rect x="{n(x + 8)}" y="{n(y + 12)}" width="{n(pw)}" height="{n(ph)}" rx="8" fill="#17191E" opacity="0.24"/>'
        f'<rect x="{n(x)}" y="{n(y)}" width="{n(pw)}" height="{n(ph)}" rx="8" fill="{C["white"]}" stroke="{C["line"]}" stroke-width="1.5"/>'
        + media
        + txt(cx, y + img_h + pad + 38, caption, 22, C["muted"], 700, font=MONO, maxw=img_w)
        + tape(cx, y + 2, 118, 28, tape_color, rot=tape_rot)
        + '</g>'
    )


def chapter_pill(x: float, y: float, label: str, bg: str = "#27346E", fg: str = "#FAF8F3") -> str:
    w = min(680, max(210, text_w(label, 22, MONO) + 52))
    return (
        f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="46" rx="23" fill="{bg}"/>'
        + txt(x + w / 2, y + 31, label, 22, fg, 700, font=MONO, maxw=w - 28)
    )


def scalloped_visa(x: float, y: float, w: float, h: float, bg: str, accent: str, top: str, title: str, sub: str | list[str]) -> str:
    out = [
        f'<rect x="{n(x + 6)}" y="{n(y + 8)}" width="{n(w)}" height="{n(h)}" rx="16" fill="#17191E" opacity="0.14"/>',
        f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="16" fill="{bg}" stroke="{accent}" stroke-width="3" stroke-dasharray="10 7"/>',
        f'<rect x="{n(x + 12)}" y="{n(y + 12)}" width="{n(w - 24)}" height="{n(h - 24)}" rx="10" fill="none" stroke="{accent}" stroke-width="1.5" opacity="0.45"/>',
        txt(x + 28, y + 54, top, 19, accent, 800, "start", MONO, maxw=w - 130),
        f'<rect x="{n(x + w - 98)}" y="{n(y + 28)}" width="74" height="30" rx="15" fill="{accent}"/>',
        txt(x + w - 61, y + 49, "OK", 17, C["white"], 800, font=MONO, maxw=60),
        txt(x + 28, y + 122, title, 40, C["ink"], 900, "start", maxw=w - 56),
    ]
    lines = sub if isinstance(sub, list) else [sub]
    out.append(txt_block(x + 28, y + 172, lines, 24, 36, C["ink"], 500, "start", maxw=w - 56))
    return "".join(out)


# ==================== 屏构建器（全部从 review.json 读取） ====================

def screen_0_cover(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    meta, cov = sb["meta"], sb["cover"]
    out: list[str] = []
    peek_top = (
        f'<g transform="rotate(-5 350 {n(y0 + 185)})">'
        f'<rect x="190" y="{n(y0 + 140)}" width="290" height="110" rx="14" fill="{C["coral"]}" stroke="{C["white"]}" stroke-width="5"/>'
        + txt(335, y0 + 190, cov["peekTop"], 26, C["white"], 800, maxw=220)
        + '</g>'
    )
    peek_side = (
        f'<g transform="rotate(7 944 {n(y0 + 520)})">'
        f'<rect x="898" y="{n(y0 + 430)}" width="112" height="176" rx="22" fill="{C["royal"]}" stroke="{C["white"]}" stroke-width="5"/>'
        + txt(956, y0 + 530, cov["peekSide"], 32, C["white"], 900, font=MONO, maxw=86)
        + '</g>'
    )
    out.append(rise(peek_top, t + 0.55, 0.7, 60))
    out.append(slide_x(peek_side, t + 0.75, -50, 0.65))

    px, py, pw, ph = 135, y0 + 205, 810, 1120
    cover_shadow = (
        f'<rect x="{px + 20}" y="{py + 26}" width="{pw}" height="{ph}" rx="42" fill="{C["shadow"]}" opacity="0.45"/>'
        f'<rect x="{px + 8}" y="{py + 12}" width="{pw}" height="{ph}" rx="42" fill="{C["shadow"]}" opacity="0.28"/>'
    )
    cover_base = (
        f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="42" fill="{C["navy"]}"/>'
        f'<rect x="{px}" y="{py}" width="42" height="{ph}" rx="20" fill="{C["navy_dark"]}"/>'
        f'<rect x="{px + 40}" y="{py + 14}" width="6" height="{ph - 28}" fill="{C["navy_edge"]}" opacity="0.6"/>'
        f'<rect x="{px + 26}" y="{py + 26}" width="{pw - 52}" height="{ph - 52}" rx="30" fill="none" '
        f'stroke="{C["foil"]}" stroke-width="2" stroke-dasharray="10 8" opacity="0.42"/>'
        + txt(px + pw / 2 + 12, py + 110, f"{meta['year']} {cov['kicker']}", 28, C["foil"], 700, font=MONO, spacing=4, opacity=0.92, maxw=680)
        + f'<path d="M{px + 120} {py + 140}H{px + pw - 96}" stroke="{C["foil"]}" stroke-width="2" opacity="0.35"/>'
    )
    out.append(pop(cover_shadow + cover_base, px + pw / 2, py + ph / 2, t + 0.15, 0.72, 0.92, 1.02))

    gx, gy, gr = px + pw / 2 + 12, py + 390, 145
    yr2 = meta["year"][-2:]
    globe_svg = (
        draw_path(f"M{gx - gr} {gy}A{gr} {gr} 0 1 0 {gx + gr} {gy}A{gr} {gr} 0 1 0 {gx - gr} {gy}", t + 0.9, 0.95, C["foil"], 5, opacity=0.88)
        + draw_path(f"M{gx} {gy - gr}A{int(gr * 0.55)} {gr} 0 1 0 {gx} {gy + gr}A{int(gr * 0.55)} {gr} 0 1 0 {gx} {gy - gr}", t + 1.1, 0.85, C["foil"], 3.5, opacity=0.72)
        + draw_path(f"M{gx - gr} {gy}H{gx + gr}M{gx - gr + 26} {gy - 66}H{gx + gr - 26}M{gx - gr + 26} {gy + 66}H{gx + gr - 26}", t + 1.25, 0.75, C["foil"], 3, opacity=0.65)
        + fade(f'<circle cx="{gx}" cy="{gy}" r="30" fill="{C["navy"]}" stroke="{C["gold"]}" stroke-width="5"/>' + txt(gx, gy + 11, yr2, 30, C["gold"], 900, font=MONO, maxw=48), t + 1.7, 0.45)
    )
    out.append(globe_svg)

    cover_title = f"{meta['ownerName']}的{meta['year']}年总结"
    out.append(typed(px + pw / 2 + 12, py + 650, cover_title, 68, t + 1.45, C["white"], step=0.11, weight=900, maxw=690))

    pill_svg = (
        f'<rect x="{px + pw / 2 - 190 + 12}" y="{py + 706}" width="380" height="72" rx="36" fill="{C["gold"]}"/>'
        + txt(px + pw / 2 + 12, py + 754, cov["pill"], 34, C["ink"], 900, spacing=2, maxw=330)
    )
    out.append(pop(pill_svg, px + pw / 2 + 12, py + 742, t + 2.45, 0.55, 0.55, 1.1))

    mrz_cover = f"P<CHN{meta['ownerEn']}<<ANNUAL<REVIEW<{meta['year']}<<<<<<<<<<<<<<"[:46]
    foot_svg = (
        txt(px + pw / 2 + 12, py + 862, cov["subtitle"], 30, C["foil"], 600, maxw=660)
        + f'<path d="M{px + 120} {py + 920}H{px + pw - 96}" stroke="{C["foil"]}" stroke-width="1.5" opacity="0.28"/>'
        + txt(px + 120, py + 980, meta["ownerEn"], 28, C["foil"], 800, "start", MONO, maxw=340, spacing=3)
        + txt(px + pw - 96, py + 980, meta["passportNo"], 24, C["gold"], 700, "end", MONO, maxw=240)
        + txt(px + pw / 2 + 12, py + 1044, mrz_cover, 19, C["foil"], 400, font=MONO, opacity=0.45, maxw=660)
    )
    out.append(fade(foot_svg, t + 2.85, 0.6))

    ay = y0 + 1415
    under_guide = fade(
        f'<g>{float_loop(txt(540, ay + 48, "↓", 48, C["gold"], 900, maxw=80), t + 4.3, amp=10, period=1.8)}</g>'
        + txt(540, ay + 108, cov["afterHint"], 28, C["mat_line"], 700, maxw=760),
        t + 4.1, 0.55
    )
    out.append(under_guide)

    cover_btn = (
        f'<g transform="rotate(-1.2 540 {ay + 44})">'
        f'<rect x="190" y="{ay - 8}" width="700" height="126" rx="22" fill="{C["shadow"]}" opacity="0.35"/>'
        f'<rect x="180" y="{ay - 18}" width="700" height="126" rx="22" fill="{C["mustard"]}" stroke="{C["white"]}" stroke-width="5"/>'
        f'<circle cx="242" cy="{ay + 44}" r="12" fill="{C["coral"]}">'
        f'<animate attributeName="opacity" values="1;0.3;1" begin="{n(t + 1.0)}s" dur="1.3s" repeatCount="indefinite"/></circle>'
        + txt(562, ay + 36, cov["tapHint"], 34, C["ink"], 900, maxw=560)
        + txt(562, ay + 78, cov["tapSub"], 22, "#59430B", 700, maxw=580)
        + tape(540, ay - 20, 140, 26, C["coral"], rot=-3, opacity=0.88)
        + '</g>'
    )
    out.append(tap_cover(fade(cover_btn, t + 1.6, 0.55), t + 4.2))
    return out, 7.6


def screen_1_opening(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    meta, opd = sb["meta"], sb["opening"]
    out: list[str] = []
    px, py, pw, ph = 54, y0 + 54, 972, 1572
    out.append(rise(card(px, py, pw, ph, C["cream"], 36, C["line"], 2, grid_paper=True) + binding_stitches(px, py + 18, pw, 7), t, 0.65, 50))
    out.append(fade(chapter_pill(px + 44, py + 62, opd["chapterLabel"], C["navy"], C["white"]) + txt(px + 44, py + 182, opd["title"], 58, C["ink"], 900, "start", maxw=880), t + 0.35, 0.6))

    photo_src = img_map.get("portraitPhoto", "")
    out.append(pop(
        polaroid(
            px + 46, py + 236, 280, 373, photo_src,
            f"{meta['ownerEn']} · {meta['year']}", rot=-3, tape_color=C["mustard"], tape_rot=-8,
            placeholder_big=meta["ownerName"][:1], placeholder_sub=meta["passportNo"], accent_color=C["navy"],
        ),
        px + 202, py + 455, t + 0.85, 0.65, 0.72, 1.05
    ))

    rx, ry, rw, rh = px + 394, py + 242, 534, 412
    hello_src = meta["oneLineSummary"]
    if len(wrap_cn(hello_src, OPENING_HELLO_LINE_UNITS)) > OPENING_HELLO_MAX_LINES and meta.get("digest"):
        hello_src = meta["digest"]
    hello_lines = _clamp_lines(hello_src, OPENING_HELLO_LINE_UNITS, OPENING_HELLO_MAX_LINES, "屏1 Hello主文案")
    summary_note_lines = _clamp_lines(
        opd["summaryNote"],
        OPENING_SUMMARY_NOTE_LINE_UNITS,
        OPENING_SUMMARY_NOTE_MAX_LINES,
        "屏1 opening.summaryNote",
    )
    hello_card = (
        card(rx, ry, rw, rh, C["white"], 24, C["line"], 2, shadow=False)
        + f'<rect x="{rx}" y="{ry}" width="{rw}" height="74" rx="22" fill="{C["coral"]}"/>'
        + f'<rect x="{rx}" y="{ry + 50}" width="{rw}" height="24" fill="{C["coral"]}"/>'
        + txt(rx + rw / 2, ry + 50, opd["helloTag"], 30, C["white"], 900, spacing=2, maxw=rw - 40)
        + txt_block(rx + 36, ry + 132, hello_lines, 27, 44, C["ink"], 600, "start", maxw=rw - 72)
        + f'<path d="M{rx + 36} {ry + 318}H{rx + rw - 36}" stroke="{C["line"]}" stroke-width="2" stroke-dasharray="8 8"/>'
        + txt_block(rx + 36, ry + 356, summary_note_lines, 23, 34, C["muted"], 500, "start", maxw=rw - 72)
    )
    out.append(slide_x(hello_card, t + 1.2, 60, 0.65))

    out.append(fade(txt(px + 44, py + 744, opd["stampsTitle"], 32, C["navy"], 900, "start", maxw=880) + f'<path d="M{px + 44} {py + 768}H{px + pw - 44}" stroke="{C["navy"]}" stroke-width="2" opacity="0.22"/>', t + 1.8, 0.5))

    cols, sw, sh, gx, gy = 4, 206, 212, 20, 26
    sx0, sy0 = px + 44, py + 804
    for idx, st in enumerate(opd["stamps"][:12]):
        r, c = divmod(idx, cols)
        x = sx0 + c * (sw + gx)
        y = sy0 + r * (sh + gy)
        cx, cy = x + sw / 2, y + sh / 2
        stamp_svg = (
            f'<g transform="rotate({n(st["rotation"])} {n(cx)} {n(cy)})">'
            f'<rect x="{n(x + 4)}" y="{n(y + 6)}" width="{sw}" height="{sh}" rx="18" fill="#17191E" opacity="0.09"/>'
            f'<rect x="{n(x)}" y="{n(y)}" width="{sw}" height="{sh}" rx="18" fill="{C["white"]}" stroke="{st["color"]}" stroke-width="3.5" stroke-dasharray="10 6"/>'
            f'<rect x="{n(x + 12)}" y="{n(y + 12)}" width="{sw - 24}" height="{sh - 24}" rx="12" fill="none" stroke="{st["color"]}" stroke-width="1.5" opacity="0.45"/>'
            + txt(cx, y + 54, st["code"], 22, st["color"], 900, font=MONO, maxw=sw - 40)
            + f'<circle cx="{cx}" cy="{y + 104}" r="30" fill="{st["color"]}" opacity="0.14"/>'
            + txt(cx, y + 114, st["title"], 28, C["ink"], 900, maxw=sw - 28)
            + f'<rect x="{cx - 60}" y="{y + 148}" width="120" height="36" rx="18" fill="{st["color"]}"/>'
            + txt(cx, y + 173, st["tag"], 19, C["white"], 800, font=MONO, maxw=108)
            + '</g>'
        )
        out.append(slam(stamp_svg, cx, cy, t + 2.2 + idx * 0.22, 0.34, 1.55))
    return out, 9.6


def screen_2_origin(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    og = sb["origin"]
    out: list[str] = []
    tx, ty, tw, th = 54, y0 + 56, 972, 650
    out.append(rise(card(tx, ty, tw, th, C["coral"], 36, None), t, 0.65, 50))
    out.append(fade(chapter_pill(tx + 44, ty + 52, og["chapterLabel"], C["ink"], C["white"]) + txt(tx + 44, ty + 162, og["title"], 56, C["white"], 900, "start", maxw=660), t + 0.35, 0.55))

    stk_src = img_map.get("sticker_storybook", "")
    if stk_src:
        stk = img_tag(stk_src, tx + tw - 224, ty + 20, 200, 196)
        out.append(float_loop(pop(stk, tx + tw - 124, ty + 118, t + 0.75, 0.65, 0.3, 1.15), t + 1.45, amp=10, period=3.0))
    else:
        scx, scy = tx + tw - 124, ty + 118
        badge = (
            f'<g transform="rotate(8 {scx} {scy})">'
            f'<circle cx="{scx + 6}" cy="{scy + 8}" r="76" fill="{C["shadow"]}" opacity="0.22"/>'
            f'<circle cx="{scx}" cy="{scy}" r="76" fill="{C["white"]}" stroke="{C["mustard"]}" stroke-width="6"/>'
            f'<circle cx="{scx}" cy="{scy}" r="60" fill="{C["cream"]}" stroke="{C["navy"]}" stroke-width="2" stroke-dasharray="8 6"/>'
            + f'<path d="M{scx} {scy - 42}L{scx + 11} {scy - 15}L{scx + 39} {scy - 15}L{scx + 17} {scy + 2}L{scx + 25} {scy + 28}L{scx} {scy + 12}L{scx - 25} {scy + 28}L{scx - 17} {scy + 2}L{scx - 39} {scy - 15}L{scx - 11} {scy - 15}Z" fill="{C["mustard"]}" stroke="{C["navy"]}" stroke-width="2.5"/>'
            + f'<rect x="{scx - 44}" y="{scy + 24}" width="88" height="24" rx="12" fill="{C["navy"]}"/>'
            + txt(scx, scy + 42, "ORIGIN", 14, C["white"], 800, font=MONO, maxw=76)
            + '</g>'
        )
        out.append(float_loop(pop(badge, scx, scy, t + 0.75, 0.65, 0.3, 1.15), t + 1.45, amp=9, period=3.0))

    out.append(pop(
        polaroid(
            tx + 46, ty + 214, 340, 340, img_map.get("originPhoto", ""),
            og["photoDate"], rot=-2.5, tape_color=C["mint"], tape_rot=-5,
            placeholder_big=og["heroNumber"], placeholder_sub=og["photoCaption"], accent_color=C["navy"],
        ),
        tx + 232, ty + 420, t + 0.9, 0.65, 0.78, 1.05
    ))

    info_x, info_y = tx + 454, ty + 232
    badges = og["badges"]
    info_svg = (
        card(info_x, info_y, 472, 346, C["white"], 26, None, shadow=False)
        + txt_block(info_x + 36, info_y + 72, og["introLines"][:3], 30, 56, C["ink"], 800, "start", maxw=404)
        + f'<rect x="{info_x + 36}" y="{info_y + 242}" width="186" height="58" rx="29" fill="{C["navy"]}"/>'
        + txt(info_x + 129, info_y + 280, badges[0], 25, C["white"], 800, maxw=166)
        + f'<rect x="{info_x + 238}" y="{info_y + 242}" width="200" height="58" rx="29" fill="{C["mustard"]}"/>'
        + txt(info_x + 338, info_y + 280, badges[1] if len(badges) > 1 else "", 25, C["ink"], 900, maxw=178)
    )
    out.append(slide_x(info_svg, t + 1.25, 60, 0.65))

    bx, by, bw, bh = 54, y0 + 748, 972, 876
    out.append(rise(card(bx, by, bw, bh, C["cream"], 36, C["line"], 2, grid_paper=True), t + 1.5, 0.65, 45))
    out.append(fade(txt(bx + 44, by + 76, og["flapHeading"], 38, C["ink"], 900, "start", maxw=880), t + 1.8, 0.5))

    coords = [
        (bx + 258, by + 206),
        (bx + 714, by + 206),
        (bx + 714, by + 392),
        (bx + 258, by + 392),
        (bx + 258, by + 578),
        (bx + 714, by + 578),
    ]
    path_d = "M" + "L".join(f"{cx} {cy}" for cx, cy in coords)
    out.append(draw_path(path_d, t + 2.2, 2.2, C["coral"], 7))

    node_colors = [C["coral"], C["navy"], C["mint_dark"], C["royal"], C["gold_deep"], C["coral_dark"]]
    for i, (step, (cx, cy)) in enumerate(zip(og["steps"][:6], coords)):
        nc = node_colors[i]
        cw, ch = 404, 140
        desc_lines = _clamp_lines(
            step["desc"],
            ORIGIN_STEP_DESC_LINE_UNITS,
            ORIGIN_STEP_DESC_MAX_LINES,
            f"屏2 origin.steps[{i}].desc",
        )
        if len(desc_lines) <= 1:
            text_body = (
                txt(cx - cw / 2 + 104, cy - 10, step["title"], 32, C["ink"], 900, "start", maxw=276)
                + txt(cx - cw / 2 + 104, cy + 32, desc_lines[0] if desc_lines else "", 22, C["muted"], 600, "start", maxw=276)
            )
        else:
            text_body = (
                txt(cx - cw / 2 + 104, cy - 22, step["title"], 30, C["ink"], 900, "start", maxw=276)
                + txt_block(cx - cw / 2 + 104, cy + 14, desc_lines[:2], 20, 28, C["muted"], 600, "start", maxw=274)
            )
        card_node = (
            f'<rect x="{cx - cw / 2 + 5}" y="{cy - ch / 2 + 7}" width="{cw}" height="{ch}" rx="22" fill="#17191E" opacity="0.10"/>'
            f'<rect x="{cx - cw / 2}" y="{cy - ch / 2}" width="{cw}" height="{ch}" rx="22" fill="{C["white"]}" stroke="{nc}" stroke-width="3.5"/>'
            f'<circle cx="{cx - cw / 2 + 52}" cy="{cy}" r="32" fill="{nc}"/>'
            + txt(cx - cw / 2 + 52, cy + 10, step["step"], 26, C["white"], 900, font=MONO, maxw=52)
            + text_body
        )
        out.append(pop(card_node, cx, cy, t + 2.25 + i * 0.42, 0.5, 0.65, 1.08))

    stx, sty = bx + bw - 220, by + bh - 118
    out.append(fade(txt(bx + 54, by + bh - 106, og["rightHeading"], 24, C["muted"], 700, "start", maxw=480), t + 4.9, 0.55))
    end_stamp = (
        f'<g transform="rotate(-5 {stx} {sty})">'
        f'<rect x="{stx - 165}" y="{sty - 44}" width="330" height="88" rx="14" fill="{C["navy"]}" stroke="{C["gold"]}" stroke-width="4"/>'
        + txt(stx, sty - 12, og["stampTop"], 18, C["gold"], 800, font=MONO, maxw=296, spacing=2)
        + txt(stx, sty + 24, og["stampMain"], 30, C["white"], 900, maxw=296)
        + '</g>'
    )
    out.append(slam(end_stamp, stx, sty, t + 5.2, 0.4, 1.75))
    out.append(burst(stx, sty, t + 5.5, C["royal"], r=60, scale=2.2, width=4, dur=0.75))
    return out, 8.8


def screen_3_breakthrough(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    bt = sb["breakthrough"]
    out: list[str] = []
    hx, hy, hw, hh = 54, y0 + 54, 972, 232
    rx, ry, rw, rh = 54, y0 + 340, 466, 610

    slot_back = f'<rect x="{rx - 14}" y="{ry - 26}" width="{rw + 28}" height="38" rx="19" fill="#0F1318"/>'
    out.append(fade(slot_back, t + 0.5, 0.35))

    zig = "".join(f"L{rx + rw - (k + 0.5) * rw / 13:.0f} {ry + rh + (16 if k % 2 == 0 else 0)}" for k in range(13))
    receipt_body = (
        f'<path d="M{rx} {ry}H{rx + rw}V{ry + rh}{zig}L{rx} {ry + rh}Z" fill="{C["white"]}" stroke="{C["line"]}" stroke-width="2"/>'
        f'<rect x="{rx + 2}" y="{ry}" width="{rw - 4}" height="14" fill="{C["ink"]}" opacity="0.10"/>'
        + txt(rx + rw / 2, ry + 78, bt["receiptTitle"], 34, C["ink"], 900, maxw=rw - 60)
        + f'<path d="M{rx + 36} {ry + 108}H{rx + rw - 36}" stroke="#8A8075" stroke-width="2.5" stroke-dasharray="10 8"/>'
    )
    for i, item in enumerate(bt["receiptItems"][:4]):
        k_txt, v_txt = item[0], item[1]
        iy = ry + 178 + i * 76
        receipt_body += txt(rx + 38, iy, k_txt, 27, C["ink"], 700, "start", maxw=270)
        receipt_body += txt(rx + rw - 38, iy, v_txt, 25, C["coral_dark"], 800, "end", MONO, maxw=150)
    receipt_body += f'<path d="M{rx + 36} {ry + 452}H{rx + rw - 36}" stroke="#8A8075" stroke-width="2.5" stroke-dasharray="10 8"/>'
    receipt_body += txt_block(rx + 38, ry + 506, ["理顺流程后，", "返工明显减少"], 23, 34, C["muted"], 700, "start", maxw=175)

    extrude_dist = 300
    out.append(
        f'<g opacity="0">{op(0, 1, t + 0.75, 0.35)}'
        f'<g transform="translate(0 {-extrude_dist})">'
        f'{anim_tf("translate", f"0 {-extrude_dist}", "0 0", t + 0.75, 1.65)}'
        f'{receipt_body}</g></g>'
    )

    mask_x, mask_w = 34, rw + 48
    mask_y0 = y0
    mat_mask = (
        f'<rect x="{mask_x}" y="{mask_y0}" width="{mask_w}" height="{ry - mask_y0}" fill="{C["mat"]}"/>'
        + f'<path d="'
        + "".join(f"M{gx} {mask_y0}V{ry}" for gx in (90, 180, 270, 360, 450, 540))
        + f'M{mask_x} {y0 + 360}H{mask_x + mask_w}" stroke="{C["mat_line"]}" stroke-width="1" opacity="0.11" fill="none"/>'
        + f'<path d="M180 {mask_y0}V{ry}M540 {mask_y0}V{ry}M{mask_x} {y0 + 360}H{mask_x + mask_w}" '
        + f'stroke="{C["mat_line"]}" stroke-width="1.5" opacity="0.20" fill="none"/>'
    )
    out.append(mat_mask)

    out.append(rise(card(hx, hy, hw, hh, C["mint"], 34, None), t, 0.6, 40))
    out.append(fade(chapter_pill(hx + 44, hy + 42, bt["chapterLabel"], C["ink"], C["white"]) + txt(hx + 44, hy + 168, bt["title"], 48, C["ink"], 900, "start", maxw=680), t + 0.35, 0.55))
    stk_src = img_map.get("sticker_workflow", "")
    if stk_src:
        stk = img_tag(stk_src, hx + hw - 224, hy + 12, 198, 211)
        out.append(float_loop(pop(stk, hx + hw - 125, hy + 118, t + 0.7, 0.65, 0.35, 1.14), t + 1.4, amp=9, period=2.8))
    else:
        scx, scy = hx + hw - 125, hy + 118
        badge = (
            f'<g transform="rotate(-7 {scx} {scy})">'
            f'<rect x="{scx - 74 + 6}" y="{scy - 74 + 8}" width="148" height="148" rx="34" fill="{C["shadow"]}" opacity="0.22"/>'
            f'<rect x="{scx - 74}" y="{scy - 74}" width="148" height="148" rx="34" fill="{C["white"]}" stroke="{C["navy"]}" stroke-width="5"/>'
            f'<rect x="{scx - 60}" y="{scy - 60}" width="120" height="120" rx="24" fill="{C["navy"]}"/>'
            + f'<path d="M{scx + 8} {scy - 44}L{scx - 24} {scy + 2}H{scx - 2}L{scx - 10} {scy + 36}L{scx + 26} {scy - 10}H{scx + 4}Z" fill="{C["gold"]}" stroke="{C["white"]}" stroke-width="2"/>'
            + f'<rect x="{scx - 42}" y="{scy + 28}" width="84" height="24" rx="12" fill="{C["coral"]}"/>'
            + txt(scx, scy + 45, "FLOW", 14, C["white"], 900, font=MONO, maxw=72)
            + '</g>'
        )
        out.append(float_loop(pop(badge, scx, scy, t + 0.7, 0.65, 0.35, 1.14), t + 1.4, amp=8, period=2.8))

    slot_front = (
        f'<path d="M{rx - 14} {ry - 10}A16 16 0 0 1 {rx + 2} {ry - 26}H{rx + rw - 2}'
        f'A16 16 0 0 1 {rx + rw + 14} {ry - 10}V{ry + 2}H{rx - 14}Z" fill="{C["charcoal"]}"/>'
        f'<rect x="{rx + 2}" y="{ry - 20}" width="{rw - 4}" height="4" rx="2" fill="#4B5563" opacity="0.55"/>'
        f'<rect x="{rx - 4}" y="{ry - 4}" width="{rw + 8}" height="6" rx="3" fill="#0A0C0F"/>'
    )
    out.append(fade(slot_front, t + 0.5, 0.35))

    scx, scy = rx + rw - 118, ry + rh - 82
    fix_stamp = (
        f'<g transform="rotate(-9 {scx} {scy})">'
        f'<rect x="{scx - 104}" y="{scy - 52}" width="208" height="104" rx="16" fill="{C["cream"]}" stroke="{C["coral_dark"]}" stroke-width="5.5" opacity="0.96"/>'
        + txt(scx, scy - 2, bt["receiptStamp"], 38, C["coral_dark"], 900, maxw=186)
        + txt(scx, scy + 34, bt["receiptStampSub"], 19, C["coral_dark"], 800, maxw=186)
        + '</g>'
    )
    out.append(slam(fix_stamp, scx, scy, t + 2.85, 0.4, 1.85))
    out.append(burst(scx, scy, t + 3.15, C["coral"], r=58, scale=2.1, width=4))

    mx, mw, mh = 560, 466, 286
    for i, m in enumerate(bt["wechatMetrics"][:2]):
        my = y0 + 340 + i * 324
        m_card = (
            card(mx, my, mw, mh, m["bg"], 30, None)
            + txt(mx + 38, my + 62, m["label"], 28, m["fg"], 700, "start", opacity=0.9, maxw=mw - 76)
            + txt(mx + 38, my + 186, m["value"], 92, m["accent"], 900, "start", maxw=mw - 76)
            + txt(mx + 38, my + 244, m["sub"], 24, m["fg"], 600, "start", opacity=0.92, maxw=mw - 76)
        )
        out.append(slide_x(m_card, t + 1.6 + i * 0.65, 70, 0.65))

    tx, ty, tw, th = 54, y0 + 1006, 972, 616
    out.append(rise(card(tx, ty, tw, th, C["cream"], 36, C["line"], 2, grid_paper=True), t + 2.9, 0.65, 45))
    out.append(fade(txt(tx + 44, ty + 78, bt["trackTitle"], 38, C["ink"], 900, "start", maxw=720) + txt(tx + tw - 44, ty + 78, "LOOP ↺", 24, C["mint_dark"], 800, "end", MONO, maxw=130), t + 3.2, 0.5))

    cw, gap = 204, 28
    left0 = tx + 36
    p_x0 = left0 + cw / 2
    p_x1 = left0 + 3 * (cw + gap) + cw / 2
    p_y = ty + 236
    out.append(fade(f'<rect x="{p_x0 - 20}" y="{p_y - 22}" width="{p_x1 - p_x0 + 40}" height="44" rx="22" fill="#E5DFD2"/>', t + 3.3, 0.5))
    out.append(draw_path(f"M{p_x0} {p_y}H{p_x1}", t + 3.55, 1.4, C["mint_dark"], 10))
    loop_d = f"M{p_x1} {p_y + 28}V{p_y + 308}H{p_x0}V{p_y + 34}"
    out.append(draw_path(loop_d, t + 4.9, 1.2, C["mint_dark"], 4, dash="12 10", opacity=0.55))
    out.append(fade(txt(tx + tw / 2, ty + 572, bt["leftFootnote"], 24, C["mint_dark"], 800, maxw=840), t + 5.3, 0.5))

    runner = (
        f'<g opacity="0"><animate attributeName="opacity" values="0;1" begin="{n(t + 4.7)}s" dur="0.3s" fill="freeze"/>'
        f'<g><animateTransform attributeName="transform" type="translate" '
        f'values="0 0;{p_x1 - p_x0} 0;0 0" begin="{n(t + 4.7)}s" dur="4.4s" repeatCount="indefinite" '
        f'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>'
        f'<circle cx="{p_x0}" cy="{p_y}" r="18" fill="{C["coral"]}" stroke="{C["white"]}" stroke-width="5"/></g></g>'
    )
    out.append(runner)

    for i, node in enumerate(bt["nodes"][:4]):
        card_x = left0 + i * (cw + gap)
        nx = card_x + cw / 2
        card_y, ch = ty + 294, 198
        desc_lines = node.get("descLines") or wrap_cn(node.get("detail", ""), 7.5)
        n_svg = (
            f'<circle cx="{n(nx)}" cy="{p_y}" r="16" fill="{C["white"]}" stroke="{C["navy"]}" stroke-width="5"/>'
            + txt(nx, p_y - 38, node["meter"], 24, C["navy"], 900, font=MONO, maxw=cw)
            + f'<path d="M{n(nx)} {p_y + 16}V{card_y}" stroke="{C["navy"]}" stroke-width="3" opacity="0.35"/>'
            + f'<rect x="{n(card_x)}" y="{n(card_y)}" width="{cw}" height="{ch}" rx="20" fill="{C["white"]}" stroke="{C["mint_dark"]}" stroke-width="3"/>'
            + f'<rect x="{n(card_x + 28)}" y="{n(card_y + 18)}" width="{cw - 56}" height="8" rx="4" fill="{C["mint"]}"/>'
            + txt(nx, card_y + 78, node["title"], 26, C["ink"], 900, maxw=cw - 24)
            + txt_block(nx, card_y + 124, desc_lines[:2], 21, 32, C["muted"], 600, "middle", maxw=cw - 26)
        )
        out.append(pop(n_svg, nx, card_y + 60, t + 3.6 + i * 0.36, 0.52, 0.65, 1.08))
    return out, 9.6


def screen_4_system(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    sy = sb["system"]
    out: list[str] = []
    px, py, pw, ph = 54, y0 + 54, 972, 1572
    out.append(rise(card(px, py, pw, ph, C["mustard"], 36, None), t, 0.65, 50))
    out.append(fade(chapter_pill(px + 44, py + 56, sy["chapterLabel"], C["ink"], C["white"]) + txt(px + 44, py + 178, sy["title"], 58, C["ink"], 900, "start", maxw=880), t + 0.35, 0.6))

    stage_x, stage_y, stage_w, stage_h = px + 44, py + 230, pw - 88, 456
    out.append(fade(card(stage_x, stage_y, stage_w, stage_h, C["white"], 30, C["ink"], 3, shadow=False), t + 0.6, 0.55))

    iso_src = img_map.get("isoArchive", "")
    iso_w, iso_h = 460, 345
    iso_x, iso_y = stage_x + 124, stage_y + 82
    if iso_src:
        out.append(pop(img_tag(iso_src, iso_x, iso_y, iso_w, iso_h), iso_x + iso_w / 2, iso_y + iso_h / 2, t + 0.9, 0.72, 0.75, 1.05))
    else:
        stack = (
            f'<rect x="{iso_x + 60}" y="{iso_y + 210}" width="320" height="72" rx="14" fill="{C["navy"]}"/>'
            f'<rect x="{iso_x + 90}" y="{iso_y + 130}" width="260" height="72" rx="14" fill="{C["royal"]}"/>'
            f'<rect x="{iso_x + 120}" y="{iso_y + 52}" width="200" height="72" rx="14" fill="{C["coral"]}"/>'
            + txt(iso_x + 220, iso_y + 98, sy["heroValue"], 34, C["white"], 900, maxw=180)
        )
        out.append(pop(stack, iso_x + 220, iso_y + 180, t + 0.9, 0.72, 0.75, 1.05))

    doc_colors = [C["coral"], C["royal"], C["mint_dark"], C["gold_deep"], C["navy"]]
    for i, dc in enumerate(doc_colors):
        dx = iso_x + 65 + i * 78
        dy0 = stage_y + 28
        drop_dist = 96 + (i % 2) * 28
        b = t + 1.5 + i * 0.48
        doc = (
            f'<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.78;1" '
            f'begin="{n(b)}s" dur="2.6s" repeatCount="indefinite"/>'
            f'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 {drop_dist}" '
            f'begin="{n(b)}s" dur="2.6s" repeatCount="indefinite"/>'
            f'<rect x="{dx - 18}" y="{dy0}" width="36" height="44" rx="5" fill="{dc}" stroke="{C["white"]}" stroke-width="2"/>'
            f'<path d="M{dx - 10} {dy0 + 16}H{dx + 10}M{dx - 10} {dy0 + 26}H{dx + 6}" stroke="{C["white"]}" stroke-width="2.5"/></g></g>'
        )
        out.append(doc)

    stk_src = img_map.get("sticker_context", "")
    if stk_src:
        stk = img_tag(stk_src, stage_x + stage_w - 238, stage_y + 124, 212, 262)
        out.append(float_loop(pop(stk, stage_x + stage_w - 132, stage_y + 255, t + 1.15, 0.65, 0.4, 1.12), t + 1.85, amp=11, period=2.7))
    else:
        scx, scy = stage_x + stage_w - 132, stage_y + 245
        badge = (
            f'<g transform="rotate(6 {scx} {scy})">'
            f'<rect x="{scx - 74 + 5}" y="{scy - 86 + 7}" width="148" height="172" rx="22" fill="{C["shadow"]}" opacity="0.18"/>'
            f'<rect x="{scx - 74}" y="{scy - 86}" width="148" height="172" rx="22" fill="{C["cream"]}" stroke="{C["ink"]}" stroke-width="4"/>'
            f'<path d="M{scx - 36} {scy - 86}V{scy - 26}L{scx - 16} {scy - 42}L{scx + 4} {scy - 26}V{scy - 86}" fill="{C["coral"]}"/>'
            f'<circle cx="{scx}" cy="{scy + 4}" r="30" fill="{C["white"]}" stroke="{C["royal"]}" stroke-width="6"/>'
            f'<path d="M{scx + 22} {scy + 26}L{scx + 42} {scy + 46}" stroke="{C["navy"]}" stroke-width="8" stroke-linecap="round"/>'
            + txt(scx, scy + 68, "DOCS", 18, C["navy"], 900, font=MONO, maxw=120)
            + '</g>'
        )
        out.append(float_loop(pop(badge, scx, scy, t + 1.15, 0.65, 0.4, 1.12), t + 1.85, amp=10, period=2.7))

    vw, vh, vx_gap, vy_gap = 426, 268, 32, 34
    vx0, vy0 = px + 44, py + 740
    for i, v in enumerate(sy["visas"][:4]):
        r, c = divmod(i, 2)
        vx = vx0 + c * (vw + vx_gap)
        vy = vy0 + r * (vh + vy_gap)
        sub = v.get("subLines") or v.get("subtitle", "")
        visa_svg = scalloped_visa(vx, vy, vw, vh, v["bg"], v["accent"], v["stampTop"], v["title"], sub)
        out.append(slide_x(visa_svg, t + 2.0 + i * 0.45, -70 if c == 0 else 70, 0.62))

    qy = py + 1356
    mantra_lines = _clamp_lines(
        sy["mantraNote"],
        SYSTEM_MANTRA_NOTE_LINE_UNITS,
        SYSTEM_MANTRA_NOTE_MAX_LINES,
        "屏4 system.mantraNote",
    )
    quote_box = (
        card(px + 44, qy, pw - 88, 166, C["ink"], 24, None, shadow=False)
        + f'<rect x="{px + 76}" y="{qy + 36}" width="10" height="94" rx="5" fill="{C["mustard"]}"/>'
        + txt_block(px + 108, qy + 72, mantra_lines, 29, 46, C["white"], 800, "start", maxw=pw - 176)
    )
    out.append(rise(quote_box, t + 4.1, 0.65, 40))
    return out, 8.8


def screen_5_rhythm(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    ry = sb["rhythm"]
    out: list[str] = []
    tx, ty, tw, th = 54, y0 + 54, 972, 668
    out.append(rise(card(tx, ty, tw, th, C["royal"], 36, None), t, 0.65, 50))
    out.append(fade(chapter_pill(tx + 44, ty + 52, ry["chapterLabel"], C["gold"], C["ink"]) + txt(tx + 44, ty + 162, ry["title"], 52, C["white"], 900, "start", maxw=880), t + 0.35, 0.55))

    out.append(pop(
        polaroid(
            tx + 48, ty + 214, 286, 381, img_map.get("writingPhoto", ""),
            ry["postcardDate"][:18], rot=-2.5, tape_color=C["coral"], tape_rot=6,
            placeholder_big=f"{ry['streakValue']}{ry['streakUnit']}", placeholder_sub=ry["postcardTitle"], accent_color=C["navy_dark"],
        ),
        tx + 206, ty + 436, t + 0.85, 0.65, 0.78, 1.05
    ))

    sx = tx + 422
    stripe_colors = [C["coral"], C["mustard"], C["mint"]]
    for i, st in enumerate(ry["wechatStats"][:3]):
        sy_pos = ty + 228 + i * 134
        s_box = (
            card(sx, sy_pos, 504, 112, C["white"], 22, None, shadow=False)
            + f'<rect x="{sx}" y="{sy_pos}" width="18" height="112" rx="9" fill="{stripe_colors[i]}"/>'
            + txt(sx + 44, sy_pos + 72, st["value"], 54, C["navy"], 900, "start", maxw=220)
            + txt(sx + 468, sy_pos + 68, st["label"], 26, C["muted"], 700, "end", maxw=210)
        )
        out.append(slide_x(s_box, t + 1.15 + i * 0.32, 65, 0.58))

    bx, by, bw, bh = 54, y0 + 762, 972, 862
    out.append(rise(card(bx, by, bw, bh, C["cream"], 36, C["line"], 2, grid_paper=True), t + 1.85, 0.65, 45))
    out.append(fade(txt(bx + 44, by + 76, ry["chartTitle"], 36, C["ink"], 900, "start", maxw=880), t + 2.1, 0.5))

    legend_svg = (
        f'<rect x="{bx + 44}" y="{by + 108}" width="26" height="18" rx="5" fill="{C["royal"]}"/>'
        + txt(bx + 80, by + 124, ry["legendAuto"], 22, C["muted"], 700, "start", maxw=126)
        + f'<rect x="{bx + 216}" y="{by + 108}" width="26" height="18" rx="5" fill="{C["coral"]}"/>'
        + txt(bx + 252, by + 124, ry["legendHuman"], 22, C["coral_dark"], 800, "start", maxw=260)
    )
    out.append(fade(legend_svg, t + 2.25, 0.45))

    base_y = by + 602
    max_bar_h = 410
    bar_w, gap, start_x = 136, 40, bx + 66
    out.append(fade(f'<path d="M{bx + 44} {base_y}H{bx + bw - 44}" stroke="{C["ink"]}" stroke-width="3" opacity="0.25"/>', t + 2.3, 0.4))

    for i, bar in enumerate(ry["pipeline"][:5]):
        x = start_x + i * (bar_w + gap)
        h = round(max_bar_h * bar["heightPct"] / 100)
        y_top = base_y - h
        col = C["coral"] if bar["role"] == "human" else C["royal"]
        badge_txt = "★ 把关" if bar["role"] == "human" else "流"
        at = t + 2.55 + i * 0.34
        bar_rect = (
            f'<rect x="{x}" y="{base_y - 10}" width="{bar_w}" height="10" rx="14" fill="{col}">'
            f'{anim("y", base_y - 10, y_top, at, 0.72)}'
            f'{anim("height", 10, h, at, 0.72)}</rect>'
            + fade(
                f'<rect x="{x + 18}" y="{y_top + 18}" width="{bar_w - 36}" height="38" rx="19" fill="{C["white"]}" opacity="0.92"/>'
                + txt(x + bar_w / 2, y_top + 45, badge_txt, 20, col, 900, maxw=bar_w - 44)
                + txt(x + bar_w / 2, y_top - 18, f"0{bar['step']}", 24, col, 900, font=MONO, maxw=bar_w),
                at + 0.55, 0.38
            )
            + fade(
                txt(x + bar_w / 2, base_y + 44, bar["label"], 25, C["ink"], 900, maxw=bar_w + 24)
                + txt(x + bar_w / 2, base_y + 80, bar["sub"], 19, C["muted"], 600, maxw=bar_w + 24),
                at + 0.25, 0.45
            )
        )
        out.append(bar_rect)

    out.append(rise(
        card(bx + 44, by + 728, bw - 88, 92, C["white"], 22, C["royal"], 2.5, shadow=False)
        + txt(bx + bw / 2, by + 784, ry["note"], 27, C["navy"], 800, maxw=bw - 130),
        t + 4.9, 0.6, 36
    ))
    return out, 9.2


def screen_6_life(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    lf = sb["life"]
    out: list[str] = []
    tx, ty, tw, th = 54, y0 + 54, 972, 668
    out.append(rise(card(tx, ty, tw, th, C["charcoal"], 36, "#343B48", 2), t, 0.65, 50))
    out.append(fade(chapter_pill(tx + 44, ty + 52, lf["chapterLabel"], C["coral"], C["white"]) + txt(tx + 44, ty + 162, lf["title"], 52, C["white"], 900, "start", maxw=880), t + 0.35, 0.55))

    for i, adv in enumerate(lf["advisors"][:2]):
        ax = tx + 44 + i * 458
        ay, aw, ah = ty + 216, 426, 304
        a_card = (
            card(ax, ay, aw, ah, C["charcoal_card"], 26, adv["color"], 2.5, shadow=False)
            + f'<rect x="{ax + 28}" y="{ay + 28}" width="142" height="36" rx="18" fill="{adv["color"]}" opacity="0.22"/>'
            + txt(ax + 99, ay + 53, adv["tag"], 18, adv["color"], 800, font=MONO, maxw=124)
            + txt(ax + 28, ay + 114, adv["name"], 34, C["white"], 900, "start", maxw=aw - 56)
            + f'<path d="M{ax + 28} {ay + 138}H{ax + aw - 28}" stroke="{adv["color"]}" stroke-width="2" opacity="0.35"/>'
            + txt_block(ax + 28, ay + 184, adv["lines"][:3], 25, 44, "#D7DCE5", 600, "start", maxw=aw - 56)
        )
        out.append(slide_x(a_card, t + 0.85 + i * 0.45, -50 if i == 0 else 50, 0.6))

    wave_y = ty + 592
    heights = [18, 34, 52, 40, 62, 36, 48, 28, 56, 38, 22]
    colors = [C["coral"], C["mustard"], C["mint"], "#7AA2F7"]
    wave_bars = []
    for k, bh_val in enumerate(heights):
        wx = tx + 210 + k * 54
        wc = colors[k % len(colors)]
        wave_bars.append(
            f'<g transform="translate({wx} {wave_y})"><g>'
            f'<animateTransform attributeName="transform" type="scale" values="1 0.32;1 1;1 0.48;1 0.92;1 0.32" '
            f'begin="{n(t + 1.4 + k * 0.09)}s" dur="{n(1.5 + (k % 3) * 0.25)}s" repeatCount="indefinite"/>'
            f'<rect x="-8" y="{-bh_val // 2}" width="16" height="{bh_val}" rx="8" fill="{wc}"/></g></g>'
        )
    out.append(fade(txt(tx + 120, wave_y + 8, "RHYTHM", 20, "#9CA3AF", 800, "start", MONO, maxw=110) + "".join(wave_bars) + txt(tx + tw - 54, wave_y + 8, "STEADY", 20, C["mint"], 800, "end", MONO, maxw=110), t + 1.35, 0.5))

    bx, by, bw, bh = 54, y0 + 762, 972, 862
    out.append(rise(card(bx, by, bw, bh, C["cream"], 36, C["line"], 2, grid_paper=True), t + 1.7, 0.65, 45))
    out.append(fade(txt(bx + 44, by + 84, lf["happyTitle"], 40, C["ink"], 900, "start", maxw=600), t + 2.0, 0.5))

    out.append(pop(
        polaroid(
            bx + 586, by + 178, 310, 310, img_map.get("lifePhoto", ""),
            lf["photoDate"], rot=2.5, tape_color=C["mustard"], tape_rot=-6,
            placeholder_big=lf["badgeBig"], placeholder_sub=lf["badgeSub"], accent_color=C["mint_dark"],
        ),
        bx + 757, by + 365, t + 2.15, 0.65, 0.78, 1.05
    ))

    badge_svg = (
        f'<g transform="rotate(-6 {bx + 760} {by + 650})">'
        f'<rect x="{bx + 622}" y="{by + 584}" width="276" height="132" rx="66" fill="{C["mint"]}" stroke="{C["mint_dark"]}" stroke-width="4"/>'
        + txt(bx + 760, by + 648, lf["badgeBig"], 52, C["ink"], 900, maxw=240)
        + txt(bx + 760, by + 690, lf["badgeSub"], 24, C["mint_dark"], 900, maxw=230)
        + '</g>'
    )
    out.append(pop(badge_svg, bx + 760, by + 650, t + 4.4, 0.55, 0.5, 1.12))

    for i, item in enumerate(lf["happyItems"][:4]):
        iy = by + 186 + i * 150
        at = t + 2.4 + i * 0.52
        item_lines = item if isinstance(item, list) else wrap_cn(item, 13)
        row_box = (
            f'<rect x="{bx + 44}" y="{iy - 34}" width="504" height="122" rx="22" fill="{C["white"]}" stroke="{C["line"]}" stroke-width="2"/>'
            f'<rect x="{bx + 72}" y="{iy + 2}" width="44" height="44" rx="12" fill="{C["cream"]}" stroke="{C["mint_dark"]}" stroke-width="3.5"/>'
            + txt_block(bx + 136, iy + 18, item_lines[:2], 25, 38, C["ink"], 700, "start", maxw=386)
        )
        out.append(rise(row_box, at, 0.5, 28))
        out.append(draw_path(f"M{bx + 82} {iy + 25}L{bx + 92} {iy + 36}L{bx + 109} {iy + 13}", at + 0.35, 0.36, C["mint_dark"], 6))
    return out, 9.2


def screen_7_archive(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    ar = sb["archive"]
    out: list[str] = []
    px, py, pw, ph = 54, y0 + 54, 972, 1572
    out.append(rise(card(px, py, pw, ph, C["cream"], 36, C["line"], 2, grid_paper=True) + binding_stitches(px, py + 18, pw, 7), t, 0.65, 50))
    out.append(fade(chapter_pill(px + 44, py + 62, ar["chapterLabel"], C["royal"], C["white"]) + txt(px + 44, py + 182, ar["title"], 54, C["ink"], 900, "start", maxw=880) + txt(px + 44, py + 234, ar["subtitle"], 26, C["muted"], 600, "start", maxw=880), t + 0.35, 0.6))

    cw, gap = 278, 25
    sx0, sy0 = px + 44, py + 278
    for i, st in enumerate(ar["stats"][:3]):
        x = sx0 + i * (cw + gap)
        s_card = (
            card(x, sy0, cw, 224, C["white"], 26, st["color"], 3.5, shadow=False)
            + f'<rect x="{x}" y="{sy0}" width="{cw}" height="14" rx="7" fill="{st["color"]}"/>'
            + txt(x + cw / 2, sy0 + 98, st["value"], 58, st["color"], 900, maxw=cw - 24)
            + txt(x + cw / 2, sy0 + 150, st["label"], 26, C["ink"], 900, maxw=cw - 24)
            + txt(x + cw / 2, sy0 + 190, st["sub"], 20, C["muted"], 600, maxw=cw - 24)
        )
        out.append(pop(s_card, x + cw / 2, sy0 + 112, t + 0.85 + i * 0.28, 0.56, 0.65, 1.09))

    out.append(fade(txt(px + 44, py + 586, ar["tagsTitle"], 34, C["navy"], 900, "start", maxw=880) + f'<path d="M{px + 44} {py + 610}H{px + pw - 44}" stroke="{C["navy"]}" stroke-width="2" opacity="0.22"/>', t + 1.85, 0.5))

    tw_tag, th_tag, tx_gap, ty_gap = 426, 178, 32, 34
    tx0, ty0 = px + 44, py + 658
    origin_x, origin_y = px + pw / 2, ty0 + 360
    for i, tag in enumerate(ar["tags"][:8]):
        r, c = divmod(i, 2)
        x = tx0 + c * (tw_tag + tx_gap)
        y = ty0 + r * (th_tag + ty_gap)
        cx, cy = x + tw_tag / 2, y + th_tag / 2
        dx, dy = origin_x - cx, origin_y - cy
        at = t + 2.2 + i * 0.16
        desc_text = str(tag["desc"])
        if visual_units(desc_text) > ARCHIVE_TAG_DESC_LINE_UNITS:
            desc_lines = _clamp_lines(
                desc_text,
                ARCHIVE_TAG_DESC_LINE_UNITS,
                ARCHIVE_TAG_DESC_MAX_LINES,
                f"屏7 archive.tags[{i}].desc",
            )
            tag_text_body = (
                txt(x + 56, y + 66, tag["tag"], 32, tag["color"], 900, "start", maxw=tw_tag - 78)
                + txt_block(x + 56, y + 108, desc_lines[:2], 22, 30, C["ink"], 600, "start", maxw=tw_tag - 78)
            )
        else:
            tag_text_body = (
                txt(x + 56, y + 78, tag["tag"], 32, tag["color"], 900, "start", maxw=tw_tag - 78)
                + txt(x + 56, y + 128, desc_text, 24, C["ink"], 600, "start", maxw=tw_tag - 78)
            )
        tag_svg = (
            f'<g transform="rotate({n(tag["rotation"])} {n(cx)} {n(cy)})">'
            f'<rect x="{n(x + 6)}" y="{n(y + 8)}" width="{tw_tag}" height="{th_tag}" rx="22" fill="#17191E" opacity="0.11"/>'
            f'<rect x="{n(x)}" y="{n(y)}" width="{tw_tag}" height="{th_tag}" rx="22" fill="{tag["bg"]}" stroke="{tag["color"]}" stroke-width="3"/>'
            f'<rect x="{n(x + 20)}" y="{n(y + 20)}" width="14" height="{th_tag - 40}" rx="7" fill="{tag["color"]}" opacity="0.72"/>'
            + tag_text_body
            + '</g>'
        )
        out.append(
            f'<g opacity="0">{op(0, 1, at, 0.35)}'
            f'<g transform="translate({n(dx)} {n(dy)})">'
            f'{anim_tf("translate", f"{n(dx)} {n(dy)}", "0 0", at, 0.72, EASE)}'
            f'<g transform="translate({n(cx)} {n(cy)})"><g transform="scale(0.35)">'
            f'{anim_tf("scale", "0.35", "1", at, 0.72, EASE)}'
            f'<g transform="translate({n(-cx)} {n(-cy)})">{tag_svg}</g></g></g></g></g>'
        )

    out.append(fade(txt(px + pw / 2, py + 1520, ar["wechatBottomHint"], 25, C["muted"], 700, maxw=860), t + 4.3, 0.55))
    return out, 8.6


def screen_8_ending(sb: dict, y0: float, t: float, img_map: dict[str, str]) -> tuple[list[str], float]:
    sm, bc = sb["summary"], sb["backCover"]
    out: list[str] = []
    tx, ty, tw, th = 54, y0 + 54, 972, 742
    out.append(rise(card(tx, ty, tw, th, C["cream"], 36, C["line"], 2, grid_paper=True), t, 0.65, 50))
    out.append(fade(chapter_pill(tx + 44, ty + 52, sm["chapterLabel"], C["ink"], C["white"]), t + 0.3, 0.5))

    for i, m in enumerate(sm["metrics"][:3]):
        my = ty + 132 + i * 116
        pill = (
            f'<rect x="{tx + 44}" y="{my}" width="{tw - 88}" height="96" rx="48" fill="{m["bg"]}"/>'
            + txt(tx + 96, my + 63, m["value"], 48, C["ink"], 900, "start", maxw=180)
            + txt(tx + 286, my + 58, m["sub"], 25, C["ink"], 700, "start", maxw=430)
            + f'<rect x="{tx + tw - 252}" y="{my + 22}" width="184" height="52" rx="26" fill="{C["white"]}"/>'
            + txt(tx + tw - 160, my + 56, m["pill"], 23, C["ink"], 900, maxw=160)
        )
        out.append(slide_x(pill, t + 0.6 + i * 0.35, -60, 0.6))

    headline = "".join(sm["headlineLines"])
    out.append(pop(txt(tx + 44, ty + 622, headline, 78, C["coral_dark"], 900, "start", maxw=510), tx + 290, ty + 600, t + 1.9, 0.6, 0.72, 1.06))

    ex, ey = tx + tw - 284, ty + 606
    exit_stamp = (
        f'<g transform="rotate(-11 {ex} {ey})">'
        f'<rect x="{ex - 106}" y="{ey - 52}" width="212" height="104" rx="14" fill="none" stroke="{C["ink"]}" stroke-width="6"/>'
        f'<rect x="{ex - 94}" y="{ey - 40}" width="188" height="80" rx="8" fill="none" stroke="{C["ink"]}" stroke-width="2"/>'
        + txt(ex, ey - 2, sm["exitStampMain"], 25, C["ink"], 900, font=MONO, maxw=172)
        + txt(ex, ey + 28, sm["exitStampSub"], 20, C["ink"], 800, font=MONO, maxw=172)
        + '</g>'
    )
    out.append(slam(exit_stamp, ex, ey, t + 2.55, 0.38, 1.85))
    out.append(burst(ex, ey, t + 2.85, C["ink"], r=54, scale=1.9, width=3.5))

    gx, gy = tx + tw - 104, ty + 604
    gold_stamp = (
        f'<g transform="rotate(9 {gx} {gy})">'
        f'<circle cx="{gx}" cy="{gy}" r="64" fill="{C["gold"]}" stroke="{C["gold_deep"]}" stroke-width="5"/>'
        f'<circle cx="{gx}" cy="{gy}" r="50" fill="none" stroke="{C["ink"]}" stroke-width="2" stroke-dasharray="6 4"/>'
        + txt(gx, gy - 8, sm["waxStampTop"], 16, C["ink"], 900, font=MONO, maxw=84)
        + txt(gx, gy + 26, sm["waxStampMain"], 32, C["ink"], 900, font=MONO, maxw=90)
        + '</g>'
    )
    out.append(slam(gold_stamp, gx, gy, t + 3.05, 0.38, 1.8))
    out.append(burst(gx, gy, t + 3.35, C["gold"], r=60, scale=2.2, width=4))

    bx, by, bw, bh = 54, y0 + 836, 972, 788
    out.append(rise(card(bx, by, bw, bh, C["navy"], 36, C["navy_edge"], 3), t + 3.3, 0.65, 45))
    out.append(fade(
        txt(bx + bw / 2, by + 98, sm["closingTitle"], 48, C["gold"], 900, maxw=bw - 120)
        + f'<path d="M{bx + 180} {by + 132}H{bx + bw - 180}" stroke="{C["foil"]}" stroke-width="2" opacity="0.32"/>'
        + txt_block(bx + bw / 2, by + 202, sm["closingLines"][:4], 30, 56, C["white"], 600, "middle", maxw=bw - 120),
        t + 3.65, 0.65
    ))

    fortune = bc["eggFortunes"][0]
    fortune_lines = fortune.get("lines") or wrap_cn(fortune.get("text", ""), 20)
    ex0, ey0, ew, eh = bx + 96, by + 448, bw - 192, 268
    egg_inner = (
        card(ex0, ey0, ew, eh, C["cream"], 24, C["gold"], 4, shadow=False)
        + tape(ex0 + ew / 2, ey0 + 2, 160, 28, C["coral"], rot=-2)
        + txt(ex0 + ew / 2, ey0 + 66, fortune["tag"], 24, C["coral_dark"], 900, font=MONO, maxw=ew - 72)
        + txt_block(ex0 + ew / 2, ey0 + 128, fortune_lines[:3], 28, 48, C["ink"], 800, "middle", maxw=ew - 72)
    )
    out.append(fade(egg_inner, t + 4.1, 0.45))

    egg_cover = (
        f'<rect x="{ex0}" y="{ey0}" width="{ew}" height="{eh}" rx="24" fill="{C["mustard"]}" stroke="{C["white"]}" stroke-width="6"/>'
        f'<path d="M{ex0 + 22} {ey0 + 22}L{ex0 + ew / 2} {ey0 + 108}L{ex0 + ew - 22} {ey0 + 22}" fill="none" stroke="{C["gold_deep"]}" stroke-width="4" opacity="0.48"/>'
        + txt(ex0 + ew / 2, ey0 + 148, bc["eggCoverTitle"], 36, C["ink"], 900, maxw=ew - 60)
        + txt(ex0 + ew / 2, ey0 + 198, bc["eggCoverSub"], 23, "#59430B", 700, maxw=ew - 60)
        + tape(ex0 + ew / 2, ey0 + 2, 148, 26, C["royal"], rot=3)
    )
    out.append(tap_cover(fade(egg_cover, t + 4.2, 0.45), t + 6.5))
    return out, 9.6


# ==================== 组装 HTML 与合规检查 ====================

def build_footer_html(sb: dict, footer_img_src: str) -> str:
    bc = sb["backCover"]
    img_block = (
        f'<img src="{escape(footer_img_src)}" style="width:100%;max-width:520px;display:block;'
        f'margin:0 auto;border-radius:12px;" alt="footer"/>'
        if footer_img_src
        else ""
    )
    return (
        f'<section style="background-color:{C["mat"]};padding:12px 18px 28px;text-align:center;'
        f'font-family:-apple-system,BlinkMacSystemFont,PingFang SC,Microsoft YaHei,sans-serif;line-height:1.5;">'
        f'<section style="background-color:{C["cream"]};border-radius:16px;padding:18px 16px 16px;'
        f'border:2px solid {C["line"]};max-width:520px;margin:0 auto 14px;">'
        f'<p style="margin:0 0 8px;line-height:1.4;">'
        f'<span style="display:inline-block;background-color:{C["coral"]};color:#FFFFFF;'
        f'font-size:11px;font-weight:800;letter-spacing:1.5px;padding:3px 10px;border-radius:99px;">'
        f'{escape(bc["footerCtaBadge"])}</span></p>'
        f'<p style="margin:0 0 6px;font-size:15px;color:{C["ink"]};font-weight:800;line-height:1.55;">'
        f'{escape(bc["footerCtaTitle"])}</p>'
        f'<p style="margin:0;font-size:13px;color:{C["muted"]};font-weight:600;line-height:1.5;">'
        f'{escape(bc["footerCtaSub"])}</p>'
        f'</section>{img_block}</section>'
    )


def scale_times(svg_text: str, k: float) -> str:
    def repl_num(m: re.Match[str]) -> str:
        return f"{float(m.group(1)) * k:.3f}".rstrip("0").rstrip(".") + "s"

    svg_text = re.sub(
        r'(begin=")([^"]+)(")',
        lambda m: m.group(1) + re.sub(r"([0-9]*\.?[0-9]+)s", repl_num, m.group(2)) + m.group(3),
        svg_text,
    )
    svg_text = re.sub(r'dur="([0-9]*\.?[0-9]+)s"', lambda m: 'dur="' + repl_num(m) + '"', svg_text)
    return svg_text


def build_all(sb: dict, img_map: dict[str, str], speed: float = 1.0, theme_id: str | None = None) -> tuple[str, str, dict]:
    overflow_warnings.clear()
    resolved_tid, theme_name = apply_svg_theme(theme_id or sb.get("meta", {}).get("theme"))
    builders = [
        screen_0_cover,
        screen_1_opening,
        screen_2_origin,
        screen_3_breakthrough,
        screen_4_system,
        screen_5_rhythm,
        screen_6_life,
    ]
    if sb.get("archive", {}).get("enabled", True):
        builders.append(screen_7_archive)
    builders.append(screen_8_ending)

    num_screens = len(builders)
    total_h = num_screens * SCREEN + PAD_BOTTOM

    els: list[str] = [cutting_mat_bg(num_screens, total_h, sb["meta"]["ownerEn"], sb["meta"]["year"])]
    t = 0.0
    timeline_screens: list[dict] = []
    reveals: list[tuple[float, float]] = []

    for idx, fn in enumerate(builders):
        y0 = idx * SCREEN
        screen_els, dur = fn(sb, y0, t, img_map)
        els.extend(screen_els)
        timeline_screens.append({"screen": idx, "start": round(t, 2), "settle": round(t + dur - 1.5, 2), "end": round(t + dur, 2)})
        if idx < num_screens - 1:
            reveal_at = t + max(4.6, dur - 1.6)
            target_h = (idx + 2) * SCREEN
            reveals.append((reveal_at, target_h))
        t += dur

    footer_reveal_at_raw = t - 0.8
    footer_extra = 820 if img_map.get("footerBanner") else 220
    reveals.append((footer_reveal_at_raw, total_h + footer_extra))

    total_dur = round(max(t, footer_reveal_at_raw + 1.5), 2)
    long_svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {total_h}" '
        f'style="display:block;width:100%;line-height:0;">'
        f'{"".join(els)}</svg>'
    )

    prev_pct = 100.0
    reveal_anims = []
    for rt, target_h in reveals:
        pct = round(target_h / SCREEN * 100, 3)
        reveal_anims.append(
            f'<animate attributeName="width" values="{n(prev_pct)}%;{n(pct)}%" '
            f'begin="{n(rt)}s" dur="1.05s" fill="freeze" restart="never" {EASE}/>'
        )
        prev_pct = pct
    canvas_svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {SCREEN}" width="100%" '
        f'style="display:block;max-width:none!important;pointer-events:none;">'
        f'{"".join(reveal_anims)}</svg>'
    )

    if speed != 1.0:
        long_svg = scale_times(long_svg, speed)
        canvas_svg = scale_times(canvas_svg, speed)
        total_dur = round(total_dur * speed, 2)

    footer_html = build_footer_html(sb, img_map.get("footerBanner", ""))
    article_html = (
        f'<section style="overflow:hidden;line-height:0;text-align:center;background-color:{C["mat"]};">'
        f'<section style="height:0;overflow:visible;line-height:0;width:100%;">{long_svg}{footer_html}</section>'
        f'{canvas_svg}</section>'
    )

    meta = {
        "width": W,
        "height": total_h,
        "screen_height": SCREEN,
        "num_screens": num_screens,
        "screens": timeline_screens,
        "footer_reveal_at": round(footer_reveal_at_raw * speed, 2),
        "total_duration": total_dur,
        "speed": speed,
        "theme": resolved_tid,
        "theme_name": theme_name,
        "overflow_warnings": list(overflow_warnings),
    }
    return long_svg, article_html, meta


def render_preview_html(
    title: str,
    author: str,
    digest: str,
    copy_article_html: str,
    local_article_html: str,
    has_local_images: bool,
    total_dur: float,
    theme_name: str = "",
    out_dir_label: str = "",
) -> str:
    safe_copy = copy_article_html.replace("</template", "<\\/template")
    safe_local = local_article_html.replace("</template", "<\\/template")
    title_len = len(title)
    digest_len = len(digest)
    mode_switch_html = (
        '<div class="mode-toggle" role="group" aria-label="预览模式切换">'
        '<button id="btnModePure" class="mode-btn is-active" onclick="setMode(\'pure\')">纯矢量一键排版版（推荐）</button>'
        '<button id="btnModeLocal" class="mode-btn" onclick="setMode(\'local\')">含本地图预览版</button>'
        '</div>'
        if has_local_images
        else '<span class="pure-badge">纯矢量零外链 · 粘贴即完整保留</span>'
    )
    guide_tip = (
        '点击「一键复制正文到公众号」默认复制<strong>纯矢量零裂图版</strong>，粘贴进公众号编辑器后 100% 保留全部动态排版；如需使用个人照片，请切换到“含本地图预览版”参考位置后在编辑器内补传。'
        if has_local_images
        else '当前已是<strong>纯矢量零裂图版</strong>，复制粘贴到微信公众号编辑器后即可直接生效，无需手动传图。'
    )
    return f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>{escape(title)} · 公众号预览与一键排版台</title>
  <style>
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; background: #e8ece9; font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; color: #17191e; }}
    .bar {{
      position: sticky; top: 0; z-index: 30;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 14px; background: rgba(255,255,255,0.96); border-bottom: 1px solid #d5dcd7;
      backdrop-filter: blur(10px);
    }}
    .group {{ display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }}
    button {{
      font-size: 13px; font-weight: 600; padding: 7px 12px; border-radius: 8px;
      border: 1px solid #c6cec9; background: #fff; color: #17191e; cursor: pointer;
      transition: transform 0.12s ease, background 0.15s ease;
    }}
    button:hover {{ background: #f4f6f5; }}
    button:active {{ transform: scale(0.98); }}
    button.primary {{ background: #27346e; color: #fff; border-color: #27346e; padding: 7px 15px; }}
    button.primary:hover {{ background: #1e2959; }}
    button.ghost {{ background: #f4f0e6; border-color: #dcd4c2; }}
    .mode-toggle {{ display: inline-flex; background: #edf1ee; padding: 3px; border-radius: 9px; border: 1px solid #d3dad5; }}
    .mode-btn {{ border: none; background: transparent; padding: 5px 10px; font-size: 12px; border-radius: 6px; color: #47504b; }}
    .mode-btn.is-active {{ background: #23664c; color: #fff; }}
    .pure-badge {{ font-size: 12px; color: #23664c; background: #e1f2ea; padding: 5px 10px; border-radius: 99px; font-weight: 600; }}
    .scrub-wrap {{ display: flex; align-items: center; gap: 6px; font-size: 12px; font-family: Menlo, monospace; color: #3d4842; }}
    input[type=range] {{ width: 132px; accent-color: #27346e; }}
    .layout {{
      max-width: 860px; margin: 18px auto 48px; padding: 0 16px;
      display: grid; grid-template-columns: minmax(280px, 375px) minmax(240px, 1fr); gap: 22px; align-items: start;
    }}
    @media (max-width: 780px) {{
      .layout {{ grid-template-columns: 1fr; justify-items: center; }}
      .side {{ width: 100%; max-width: 420px; position: static !important; }}
    }}
    .phone {{
      width: 375px; max-width: 100%; background: #fff;
      box-shadow: 0 12px 38px rgba(23, 35, 29, 0.16); border-radius: 14px; overflow: hidden;
    }}
    .phone-head {{ padding: 16px 16px 10px; background: #fff; }}
    .phone-head h1 {{ margin: 0 0 6px; font-size: 19px; line-height: 1.35; }}
    .phone-head .meta {{ font-size: 12px; color: #7f8782; }}
    .phone-foot {{ padding: 16px; font-size: 12px; text-align: center; color: #7f8782; background: #fff; }}
    .side {{ position: sticky; top: 76px; display: flex; flex-direction: column; gap: 14px; }}
    .panel {{
      background: #fff; border: 1px solid #d5dcd7; border-radius: 12px; padding: 16px;
      box-shadow: 0 6px 20px rgba(23, 35, 29, 0.06);
    }}
    .panel h2 {{ margin: 0 0 10px; font-size: 15px; color: #17191e; }}
    .steps {{ margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.7; color: #363d39; }}
    .field-label {{ display: flex; justify-content: space-between; font-size: 12px; color: #5b635e; margin: 10px 0 4px; font-weight: 600; }}
    .field-box {{
      background: #f6f8f7; border: 1px solid #dfe5e1; border-radius: 8px;
      padding: 8px 10px; font-size: 13px; line-height: 1.5; color: #17191e; word-break: break-word;
    }}
    .tip {{ margin-top: 12px; font-size: 12px; line-height: 1.6; color: #4d5550; background: #faf5e6; border: 1px solid #eadcb4; border-radius: 8px; padding: 10px 12px; }}
    .btn-block {{ width: 100%; margin-top: 10px; }}
    .path-note {{ font-size: 11px; line-height: 1.5; color: #67706b; word-break: break-all; font-family: Menlo, monospace; margin-top: 10px; padding-top: 8px; border-top: 1px dashed #d5dcd7; }}
    .toast {{
      position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
      background: #17191e; color: #fff; padding: 10px 18px; border-radius: 99px;
      font-size: 13px; font-weight: 600; box-shadow: 0 10px 28px rgba(0,0,0,0.22);
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease, transform 0.2s ease; z-index: 60;
    }}
    .toast.is-show {{ opacity: 1; transform: translateX(-50%) translateY(-4px); }}
  </style>
</head>
<body>
  <div class="bar">
    <div class="group">
      <button onclick="replay()">重播</button>
      <button id="toggleBtn" onclick="togglePlay()">暂停</button>
      <div class="scrub-wrap">
        <input id="scrub" type="range" min="0" max="{total_dur:.1f}" step="0.1" value="0" oninput="seekTo(this.value)"/>
        <span id="timeTxt">0.0 / {total_dur:.1f}s</span>
      </div>
      <button onclick="expandAll()">一键展开全部</button>
    </div>
    <div class="group">
      {mode_switch_html}
      <button class="primary" onclick="copyWechat()">一键复制正文到公众号</button>
    </div>
  </div>

  <div class="layout">
    <div class="phone">
      <div class="phone-head">
        <h1>{escape(title)}</h1>
        <div class="meta">{escape(author)} · {escape(theme_name)} · 动态 SVG 预览（约 {total_dur:.0f} 秒）</div>
      </div>
      <div id="art"></div>
      <div class="phone-foot">预览结束 · 打开后自动按时间轴生长</div>
    </div>

    <aside class="side">
      <div class="panel">
        <h2>3 步一键排版到公众号</h2>
        <ol class="steps">
          <li>点上方或下方<strong>「一键复制正文到公众号」</strong>；</li>
          <li>打开公众号后台 → 新建图文 → 点进正文区按 <strong>Ctrl / ⌘ + V</strong>；</li>
          <li>分别复制标题和摘要填入对应栏位，发手机预览确认即可。</li>
        </ol>
        <button class="primary btn-block" onclick="copyWechat()">一键复制正文到公众号（推荐纯矢量版）</button>
        <div class="tip">{guide_tip}</div>
      </div>

      <div class="panel">
        <h2>发布栏位快捷复制</h2>
        <div class="field-label"><span>文章标题</span><span>{title_len} 字</span></div>
        <div class="field-box" id="titleText">{escape(title)}</div>
        <button class="ghost btn-block" onclick="copyPlain('titleText', '已复制文章标题')">复制标题</button>

        <div class="field-label"><span>摘要（微信上限 54 字）</span><span>{digest_len} / 54 字</span></div>
        <div class="field-box" id="digestText">{escape(digest)}</div>
        <button class="ghost btn-block" onclick="copyPlain('digestText', '已复制文章摘要')">复制摘要</button>
        {f'<div class="path-note">输出目录：{escape(out_dir_label)}</div>' if out_dir_label else ''}
      </div>
    </aside>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <template id="src-pure">{safe_copy}</template>
  <template id="src-local">{safe_local}</template>
  <script>
    const srcPure = document.getElementById('src-pure').innerHTML;
    const srcLocal = document.getElementById('src-local').innerHTML;
    const total = {total_dur:.2f};
    const scrub = document.getElementById('scrub');
    const timeTxt = document.getElementById('timeTxt');
    const toggleBtn = document.getElementById('toggleBtn');
    const toastEl = document.getElementById('toast');
    let currentMode = 'pure';
    let paused = false;
    let toastTimer = null;

    function showToast(text) {{
      toastEl.textContent = text;
      toastEl.classList.add('is-show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 3200);
    }}
    function activeHtml() {{
      return currentMode === 'local' ? srcLocal : srcPure;
    }}
    function svgs() {{ return Array.from(document.querySelectorAll('#art svg')); }}
    function syncUi() {{
      const list = svgs();
      if (list.length) {{
        try {{
          const t = Math.min(total, Math.max(0, list[0].getCurrentTime()));
          if (!paused) {{
            scrub.value = t.toFixed(1);
            timeTxt.textContent = `${{t.toFixed(1)}} / ${{total.toFixed(1)}}s`;
          }}
        }} catch (e) {{}}
      }}
      requestAnimationFrame(syncUi);
    }}
    function replay() {{
      const art = document.getElementById('art');
      const html = activeHtml();
      art.innerHTML = '';
      paused = false;
      toggleBtn.textContent = '暂停';
      requestAnimationFrame(() => {{
        art.innerHTML = html;
        scrub.value = 0;
        timeTxt.textContent = `0.0 / ${{total.toFixed(1)}}s`;
      }});
    }}
    function setMode(mode) {{
      currentMode = mode;
      const bp = document.getElementById('btnModePure');
      const bl = document.getElementById('btnModeLocal');
      if (bp) bp.classList.toggle('is-active', mode === 'pure');
      if (bl) bl.classList.toggle('is-active', mode === 'local');
      replay();
      showToast(mode === 'pure' ? '已切换为纯矢量一键排版版' : '已切换为含本地图预览版');
    }}
    function togglePlay() {{
      paused = !paused;
      svgs().forEach(s => {{ try {{ paused ? s.pauseAnimations() : s.unpauseAnimations(); }} catch (e) {{}} }});
      toggleBtn.textContent = paused ? '继续' : '暂停';
    }}
    function seekTo(val) {{
      const t = parseFloat(val);
      paused = true;
      toggleBtn.textContent = '继续';
      svgs().forEach(s => {{ try {{ s.pauseAnimations(); s.setCurrentTime(t); }} catch (e) {{}} }});
      timeTxt.textContent = `${{t.toFixed(1)}} / ${{total.toFixed(1)}}s`;
    }}
    function expandAll() {{
      seekTo(total);
      scrub.value = total.toFixed(1);
    }}
    function fallbackCopyHtml(html) {{
      const box = document.createElement('div');
      box.setAttribute('contenteditable', 'true');
      box.style.position = 'fixed';
      box.style.left = '-9999px';
      box.style.top = '0';
      box.innerHTML = html;
      document.body.appendChild(box);
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(box);
      sel.removeAllRanges();
      sel.addRange(range);
      const ok = document.execCommand('copy');
      sel.removeAllRanges();
      document.body.removeChild(box);
      return ok;
    }}
    async function copyWechat() {{
      // 一键复制始终默认输出纯矢量零外链版，确保粘进公众号 0 裂图
      const html = srcPure;
      try {{
        if (navigator.clipboard && window.ClipboardItem) {{
          await navigator.clipboard.write([new ClipboardItem({{
            'text/html': new Blob([html], {{ type: 'text/html' }}),
            'text/plain': new Blob([html], {{ type: 'text/plain' }})
          }})]);
        }} else if (!fallbackCopyHtml(html)) {{
          throw new Error('fallback failed');
        }}
        showToast('已复制！打开公众号后台新建图文，在正文区按 Ctrl/⌘ + V 即可完成排版');
      }} catch (e) {{
        if (fallbackCopyHtml(html)) {{
          showToast('已复制！打开公众号后台新建图文，在正文区按 Ctrl/⌘ + V 即可完成排版');
        }} else {{
          showToast('自动复制受限，建议加 --serve 启动本地预览后再点复制');
        }}
      }}
    }}
    async function copyPlain(elId, okMsg) {{
      const text = document.getElementById(elId).textContent || '';
      try {{
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
      }} catch (e) {{
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? okMsg : '复制失败，请手动选中复制');
      }}
    }}
    replay();
    syncUi();
  </script>
</body>
</html>
"""


def extract_all_text(obj: Any) -> Iterable[str]:
    skip_keys = {"color", "bg", "fg", "accent", "rotation", "heightPct", "role", "step", "assets", "peakHours", "secondaryHours"}
    if isinstance(obj, str):
        if obj.startswith(("#", "http://", "https://", "assets/")):
            return
        yield obj
    elif isinstance(obj, list):
        for item in obj:
            yield from extract_all_text(item)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k in skip_keys:
                continue
            yield from extract_all_text(v)


def audit_wechat_svg(html: str, warnings: list[str] | None = None) -> list[str]:
    issues = []
    svg_blocks = re.findall(r"<svg[\s\S]*?</svg>", html, flags=re.IGNORECASE)
    svg_text = "\n".join(svg_blocks)

    forbidden_checks = [
        (r'\bid\s*=\s*"', "SVG 内存在 id 属性（微信会删除）"),
        (r"xlink:href", "SVG 内存在 xlink:href（微信会删除，应使用 href）"),
        (r'attributeName\s*=\s*"fill-opacity"', "SVG 内存在 fill-opacity 动画（微信会删除）"),
        (r"<\s*(filter|linearGradient|radialGradient|mask|clipPath|defs|style|script|mpvoice)\b", "SVG 内存在微信禁止标签"),
        (r"@font-face", "存在 @font-face（微信会删除）"),
    ]
    for pattern, msg in forbidden_checks:
        hits = re.findall(pattern, svg_text, flags=re.IGNORECASE)
        if hits:
            issues.append(f"{msg}（命中 {len(hits)} 处）")

    size_kb = len(html.encode("utf-8")) / 1024
    if size_kb > 600:
        issues.append(f"article.html 体积 {size_kb:.1f} KB，超过 600 KB 安全线")

    counts = Counter(t.lower() for t in re.findall(r"<([a-zA-Z]+)[\s>/]", svg_text))
    print("=== 微信 SVG 合规审计 ===")
    print(f"体积: {size_kb:.1f} KB / 600 KB 安全线（微信上限 1024 KB）")
    for tag in ("svg", "animate", "animatetransform", "set", "text", "rect", "circle", "path", "image"):
        print(f"  <{tag}>: {counts.get(tag, 0)}")
    if issues:
        for i in issues:
            print(f"[FAIL] {i}")
    else:
        print("[PASS] 0 违规，完全符合微信公众号 SVG 白名单")
    warn_list = overflow_warnings if warnings is None else warnings
    if warn_list:
        print(f"[WARN] 排版防溢出告警 {len(warn_list)} 处（建议精简 review.json 文案后重跑）：")
        for w in warn_list:
            print(f"  - {w}")
    else:
        print("[PASS] 0 越界/截断，所有文字均在卡片安全区内")
    return issues


def resolve_local_assets(sb: dict, out_dir: Path, assets_dir: Path | None) -> dict[str, str]:
    """将 review.json 中的素材映射为 out_dir/assets/<name>（不存在则留空触发纯矢量降级）。"""
    out_assets = out_dir / "assets"
    out_assets.mkdir(parents=True, exist_ok=True)
    raw_assets = sb.get("assets", {})
    stickers = raw_assets.get("stickers", {}) if isinstance(raw_assets.get("stickers"), dict) else {}

    mapping_spec = {
        "portraitPhoto": raw_assets.get("portraitPhoto", ""),
        "originPhoto": raw_assets.get("originPhoto", ""),
        "writingPhoto": raw_assets.get("writingPhoto", ""),
        "lifePhoto": raw_assets.get("lifePhoto", ""),
        "footerBanner": raw_assets.get("footerBanner", ""),
        "isoArchive": raw_assets.get("isoArchive", ""),
        "sticker_storybook": stickers.get("storybook", ""),
        "sticker_workflow": stickers.get("workflow", ""),
        "sticker_context": stickers.get("context", ""),
    }

    resolved: dict[str, str] = {}
    for key, val in mapping_spec.items():
        if not val:
            resolved[key] = ""
            continue
        if isinstance(val, str) and val.startswith(("http://", "https://")):
            resolved[key] = val
            continue
        fname = Path(str(val)).name
        candidates = []
        if assets_dir:
            candidates.append(assets_dir / fname)
        candidates.append(out_assets / fname)
        candidates.append(BUILTIN_ASSETS / fname)
        found = next((c for c in candidates if c.exists()), None)
        if found:
            dst = out_assets / fname
            if found.resolve() != dst.resolve():
                shutil.copy2(found, dst)
            resolved[key] = f"assets/{fname}"
        else:
            resolved[key] = ""
    return resolved


def main() -> int:
    ap = argparse.ArgumentParser(description="生成微信公众号渐进式动态 SVG 年度复盘长图（本地预览 + 一键复制排版）")
    ap.add_argument("review_json", nargs="?", help="review.json 路径")
    ap.add_argument("--out", help="输出目录（将生成 preview.html / article-copy.html / article.html / long.svg 等）")
    ap.add_argument("--assets-dir", help="用户本地配图目录（可选）")
    ap.add_argument("--theme", choices=list(ALL_THEMES.keys()), help="覆盖 review.json 中的配色主题")
    ap.add_argument("--list-themes", action="store_true", help="列出全部内置配色主题并退出")
    ap.add_argument("--speed", type=float, default=1.0, help="动画时间轴缩放（>1 变慢，<1 变快）")
    ap.add_argument("--serve", action="store_true", help="生成后启动本地 HTTP 预览服务（推荐，避免 file:// 剪贴板限制）")
    ap.add_argument("--port", type=int, default=8765, help="本地预览服务端口（默认 8765）")
    ap.add_argument("--open", action="store_true", help="生成或启动服务后自动在浏览器打开 preview.html")
    args = ap.parse_args()

    if args.list_themes:
        print("内置配色主题列表：")
        for tid, info in ALL_THEMES.items():
            mark = "（默认）" if tid == DEFAULT_THEME_ID else ""
            print(f"  - {tid:<16} {info['name']}{mark} — {info['desc']}")
        return 0

    if not args.review_json or not args.out:
        ap.error("请同时提供 review_json 和 --out 参数（或使用 --list-themes 查看配色）")

    json_path = Path(args.review_json).expanduser().resolve()
    out_dir = Path(args.out).expanduser().resolve()
    assets_dir = Path(args.assets_dir).expanduser().resolve() if args.assets_dir else None

    if not json_path.exists():
        print(f"[ERROR] 文件不存在: {json_path}", file=sys.stderr)
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    sb = json.loads(json_path.read_text(encoding="utf-8"))
    img_map = resolve_local_assets(sb, out_dir, assets_dir)
    # 纯矢量一键复制版：仅保留 http(s) 线上图片，本地相对路径全部降级为纯 SVG 矢量元素，粘进公众号 0 裂图
    pure_img_map = {
        k: (v if isinstance(v, str) and v.startswith(("http://", "https://")) else "")
        for k, v in img_map.items()
    }
    has_local_images = any(isinstance(v, str) and v.startswith("assets/") for v in img_map.values())

    # 导出按模块汇总的纯文本供审稿检查
    sections_md = [f"# {sb['meta']['title']}\n\n{sb['meta']['digest']}"]
    for sec_key in ("cover", "opening", "origin", "breakthrough", "system", "rhythm", "life", "summary", "archive", "backCover"):
        if sec_key in sb:
            items = [t.strip() for t in extract_all_text(sb[sec_key]) if t.strip()]
            sections_md.append(f"## {sec_key}\n\n" + "\n".join(f"- {x}" for x in items))
    (out_dir / "storyboard_text.md").write_text("\n\n".join(sections_md) + "\n", encoding="utf-8")

    long_svg, article_html, meta = build_all(sb, img_map, speed=args.speed, theme_id=args.theme)
    local_warnings = list(meta.get("overflow_warnings", []))
    _, copy_article_html, copy_meta = build_all(sb, pure_img_map, speed=args.speed, theme_id=args.theme)
    copy_warnings = list(copy_meta.get("overflow_warnings", []))
    (out_dir / "long.svg").write_text(long_svg, encoding="utf-8")
    (out_dir / "article.html").write_text(article_html, encoding="utf-8")
    (out_dir / "article-copy.html").write_text(copy_article_html, encoding="utf-8")
    (out_dir / "timeline.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    preview_path = out_dir / "preview.html"
    preview_path.write_text(
        render_preview_html(
            title=sb["meta"]["title"],
            author=sb["meta"].get("author", sb["meta"]["ownerName"]),
            digest=sb["meta"].get("digest", ""),
            copy_article_html=copy_article_html,
            local_article_html=article_html,
            has_local_images=has_local_images,
            total_dur=meta["total_duration"],
            theme_name=meta["theme_name"],
            out_dir_label=str(out_dir),
        ),
        encoding="utf-8",
    )

    print("[审计 1/2] 本地预览版 article.html")
    issues_local = audit_wechat_svg(article_html, warnings=local_warnings)
    print("[审计 2/2] 一键复制纯矢量版 article-copy.html")
    issues_copy = audit_wechat_svg(copy_article_html, warnings=copy_warnings)

    all_warnings = list(dict.fromkeys(local_warnings + copy_warnings))
    if issues_local or issues_copy:
        report_status = "fail"
    elif all_warnings:
        report_status = "warn"
    else:
        report_status = "pass"
    report = {
        "status": report_status,
        "out_dir": str(out_dir),
        "theme": meta["theme"],
        "theme_name": meta["theme_name"],
        "num_screens": meta["num_screens"],
        "total_duration": meta["total_duration"],
        "local": {
            "size_kb": round(len(article_html.encode("utf-8")) / 1024, 1),
            "violations": issues_local,
            "warnings": local_warnings,
        },
        "pure": {
            "size_kb": round(len(copy_article_html.encode("utf-8")) / 1024, 1),
            "violations": issues_copy,
            "warnings": copy_warnings,
        },
        "warnings": all_warnings,
    }
    report_path = out_dir / "build-report.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"已生成: {out_dir}")
    print(f"配色主题: {meta['theme_name']} ({meta['theme']})")
    print(f"总屏数: {meta['num_screens']} | 总时长: {meta['total_duration']}s | 总尺寸: {meta['width']}x{meta['height']}")
    for s in meta["screens"]:
        print(f"  屏 {s['screen']}: start={s['start']:>5.2f}s  settle={s['settle']:>5.2f}s  end={s['end']:>5.2f}s")
    print(f"构建报告: {report_path} (status={report_status})")
    print(f"预览与一键排版台: {preview_path}")

    if issues_local or issues_copy:
        return 1

    if args.serve:
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out_dir))
        server = None
        bound_port = args.port
        for offset in range(10):
            candidate = args.port + offset
            try:
                server = http.server.ThreadingHTTPServer(("127.0.0.1", candidate), handler)
                bound_port = candidate
                break
            except OSError:
                continue
        if server is None:
            print(
                f"[ERROR] 端口 {args.port}–{args.port + 9} 均已被占用，请用 --port 指定其他空闲端口后重试。",
                file=sys.stderr,
            )
            return 1
        if bound_port != args.port:
            print(f"[SERVE] 端口 {args.port} 已被占用，已自动切换到 {bound_port}")
        url = f"http://127.0.0.1:{bound_port}/preview.html"
        print(f"\n[SERVE] 本地预览已启动: {url} （输出目录: {out_dir}，按 Ctrl+C 停止）", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止预览服务。")
        finally:
            server.server_close()
    elif args.open:
        webbrowser.open(preview_path.as_uri())

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
