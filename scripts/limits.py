#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""annual-review-passport 共享视觉宽度计算与防溢出阈值。

validate_review.py 与 build_wechat_svg.py 统一从这里读取阈值，
避免校验器阻断线与构建器实际折行容量不一致。
"""

from __future__ import annotations


def visual_units(s: str) -> float:
    """估算字符串在 SVG 卡片里的视觉宽度单位（汉字/全角=1.0，空格=0.32，其他半角=0.58）。"""
    total = 0.0
    for ch in s:
        if ord(ch) > 0x2E7F:
            total += 1.0
        elif ch == " ":
            total += 0.32
        else:
            total += 0.58
    return total


# 多行折行卡片容量（build_wechat_svg.py 直接使用）
ORIGIN_STEP_DESC_LINE_UNITS = 13.5
ORIGIN_STEP_DESC_MAX_LINES = 2

ARCHIVE_TAG_DESC_LINE_UNITS = 14.0
ARCHIVE_TAG_DESC_MAX_LINES = 2

# 统一字段视觉宽度阈值：{键名: (warn_limit, error_limit)}
FIELD_LIMITS: dict[str, tuple[float, float]] = {
    # 网页端 72px 圆形印章实测 ≤ 5 汉字最佳；5.2 兼容 "读完18本书"(5.16)
    "opening.stamps.title": (5.2, 6.5),
    "opening.stamps.tag": (6.0, 8.5),
    "origin.steps.title": (7.0, 9.5),
    # 与 2 行 × 13.5 真实容量对齐，预留 1.5 单位词边界折行余量
    "origin.steps.desc": (13.0, 25.5),
    "origin.introLines": (13.0, 16.0),
    "origin.badges": (7.0, 9.0),
    "breakthrough.receiptItems.key": (9.5, 12.0),
    "breakthrough.receiptItems.val": (6.5, 8.5),
    "breakthrough.wechatMetrics.label": (9.0, 12.0),
    "breakthrough.wechatMetrics.sub": (15.0, 19.0),
    "breakthrough.nodes.title": (7.0, 9.0),
    "breakthrough.nodes.descLines": (8.0, 10.0),
    "system.visas.title": (8.0, 10.0),
    "system.visas.subLines": (11.0, 14.0),
    "rhythm.pipeline.label": (6.5, 8.5),
    "rhythm.pipeline.shortLabel": (4.0, 5.5),
    "rhythm.pipeline.sub": (8.0, 10.5),
    "rhythm.note": (26.0, 34.0),
    "life.advisors.lines": (14.0, 17.0),
    "life.happyItems": (13.0, 16.0),
    "archive.stats.label": (7.0, 9.0),
    "archive.stats.sub": (10.0, 13.0),
    "archive.tags.tag": (11.0, 14.0),
    # 与 2 行 × 14.0 真实容量对齐，预留 1.5 单位词边界折行余量
    "archive.tags.desc": (13.5, 26.5),
    "summary.metrics.sub": (16.0, 20.0),
    "summary.metrics.pill": (7.0, 9.0),
    "summary.closingLines": (19.0, 23.0),
    "backCover.eggFortunes.lines": (18.0, 22.0),
}
