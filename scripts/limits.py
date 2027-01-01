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
OPENING_HELLO_LINE_UNITS = 16.5
OPENING_HELLO_MAX_LINES = 4

OPENING_SUMMARY_NOTE_LINE_UNITS = 18.0
OPENING_SUMMARY_NOTE_MAX_LINES = 2

ORIGIN_STEP_DESC_LINE_UNITS = 13.5
ORIGIN_STEP_DESC_MAX_LINES = 2

SYSTEM_MANTRA_NOTE_LINE_UNITS = 23.0
SYSTEM_MANTRA_NOTE_MAX_LINES = 2

ARCHIVE_TAG_DESC_LINE_UNITS = 14.0
ARCHIVE_TAG_DESC_MAX_LINES = 2

# 统一字段视觉宽度阈值：{键名: (warn_limit, error_limit)}
FIELD_LIMITS: dict[str, tuple[float, float]] = {
    # meta / cover
    "meta.ownerName": (6.0, 9.0),
    "meta.ownerEn": (10.0, 14.0),
    "meta.passportNo": (9.5, 13.0),
    "cover.kicker": (18.0, 24.0),
    "cover.pill": (9.0, 12.0),
    "cover.subtitle": (18.0, 24.0),
    "cover.peekTop": (7.5, 10.5),
    "cover.peekSide": (3.0, 4.2),
    "cover.tapHint": (15.0, 20.0),
    "cover.tapSub": (22.0, 29.0),
    "cover.afterHint": (22.0, 29.0),
    # 通用章节胶囊（8 个章节 chapterLabel 共用）
    "chapterLabel": (14.0, 18.0),
    # 屏 1 opening
    "opening.title": (14.0, 18.5),
    "opening.helloTag": (14.0, 19.0),
    "opening.summaryNote": (34.0, 38.0),
    "opening.stampsTitle": (22.0, 28.0),
    "opening.stamps.code": (4.0, 6.0),
    # 网页端 72px 圆形印章实测 ≤ 5 汉字最佳；5.2 兼容 "读完18本书"(5.16)
    "opening.stamps.title": (5.2, 6.5),
    "opening.stamps.tag": (6.0, 8.5),
    # 屏 2 origin
    "origin.title": (11.5, 15.0),
    "origin.flapHeading": (20.0, 26.0),
    "origin.rightHeading": (19.0, 25.0),
    "origin.stampTop": (14.0, 18.0),
    "origin.stampMain": (9.0, 12.0),
    "origin.steps.step": (2.0, 3.0),
    "origin.steps.title": (7.0, 9.5),
    # 与 2 行 × 13.5 真实容量对齐，预留 1.5 单位词边界折行余量
    "origin.steps.desc": (13.0, 25.5),
    "origin.introLines": (13.0, 16.0),
    "origin.badges": (7.0, 9.0),
    # 屏 3 breakthrough
    "breakthrough.title": (16.0, 20.0),
    "breakthrough.receiptTitle": (10.5, 14.0),
    "breakthrough.receiptStamp": (4.5, 6.2),
    "breakthrough.receiptStampSub": (9.0, 12.0),
    "breakthrough.receiptItems.key": (9.5, 12.0),
    "breakthrough.receiptItems.val": (6.5, 8.5),
    "breakthrough.wechatMetrics.value": (5.0, 6.5),
    "breakthrough.wechatMetrics.label": (9.0, 12.0),
    "breakthrough.wechatMetrics.sub": (15.0, 19.0),
    "breakthrough.trackTitle": (16.0, 22.0),
    "breakthrough.leftFootnote": (28.0, 36.0),
    "breakthrough.nodes.meter": (6.0, 8.0),
    "breakthrough.nodes.title": (7.0, 9.0),
    "breakthrough.nodes.descLines": (8.0, 10.0),
    # 屏 4 system
    "system.title": (14.0, 18.5),
    "system.heroValue": (5.0, 6.8),
    "system.mantraNote": (44.0, 48.0),
    "system.visas.stampTop": (14.0, 18.0),
    "system.visas.title": (8.0, 10.0),
    "system.visas.subLines": (11.0, 14.0),
    # 屏 5 rhythm
    "rhythm.title": (16.0, 21.0),
    "rhythm.wechatStats.value": (5.0, 6.5),
    "rhythm.wechatStats.label": (8.5, 11.5),
    "rhythm.chartTitle": (20.0, 27.0),
    "rhythm.legendAuto": (5.5, 7.5),
    "rhythm.legendHuman": (9.0, 13.0),
    "rhythm.pipeline.label": (6.5, 8.5),
    "rhythm.pipeline.shortLabel": (4.0, 5.5),
    "rhythm.pipeline.sub": (8.0, 10.5),
    "rhythm.note": (26.0, 34.0),
    # 屏 6 life
    "life.title": (16.0, 21.0),
    "life.advisors.tag": (6.5, 8.5),
    "life.advisors.name": (9.0, 12.0),
    "life.advisors.lines": (14.0, 17.0),
    "life.happyTitle": (14.0, 18.5),
    "life.happyItems": (13.0, 16.0),
    "life.badgeBig": (4.5, 6.2),
    "life.badgeSub": (8.5, 11.5),
    # 屏 7 archive
    "archive.title": (15.0, 20.0),
    "archive.subtitle": (32.0, 40.0),
    "archive.stats.value": (5.0, 6.5),
    "archive.stats.label": (7.0, 9.0),
    "archive.stats.sub": (10.0, 13.0),
    "archive.tagsTitle": (22.0, 28.0),
    "archive.tags.tag": (11.0, 14.0),
    # 与 2 行 × 14.0 真实容量对齐，预留 1.5 单位词边界折行余量
    "archive.tags.desc": (13.5, 26.5),
    "archive.wechatBottomHint": (28.0, 36.0),
    # 屏 8 summary / backCover
    "summary.metrics.value": (4.5, 6.0),
    "summary.metrics.sub": (16.0, 20.0),
    "summary.metrics.pill": (7.0, 9.0),
    "summary.headline": (8.5, 10.5),
    "summary.exitStampMain": (6.5, 8.5),
    "summary.exitStampSub": (7.5, 10.0),
    "summary.waxStampTop": (5.0, 6.8),
    "summary.waxStampMain": (2.8, 3.8),
    "summary.closingTitle": (14.0, 19.0),
    "summary.closingLines": (19.0, 23.0),
    "backCover.eggFortunes.tag": (22.0, 28.0),
    "backCover.eggFortunes.lines": (18.0, 22.0),
    "backCover.eggCoverTitle": (18.0, 24.0),
    "backCover.eggCoverSub": (26.0, 34.0),
}
