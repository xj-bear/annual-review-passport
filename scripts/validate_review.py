#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验统一数据源 review.json 的字段完整性、字数安全线与资源路径。"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any


def get_path(data: dict[str, Any], dotted: str) -> Any:
    cur: Any = data
    for key in dotted.split("."):
        if not isinstance(cur, dict) or key not in cur:
            return None
        cur = cur[key]
    return cur


def check_len(
    issues: list[tuple[str, str]],
    value: Any,
    limit: int,
    label: str,
    level: str = "WARN",
) -> None:
    if not isinstance(value, str):
        return
    if len(value) > limit:
        issues.append((level, f"{label} 长度为 {len(value)} 字，建议/上限为 {limit} 字（当前: {value[:24]}…）"))


def validate(data: dict[str, Any], assets_dir: Path | None = None) -> list[tuple[str, str]]:
    issues: list[tuple[str, str]] = []

    required_fields = [
        "meta.ownerName",
        "meta.ownerEn",
        "meta.year",
        "meta.nextYear",
        "meta.title",
        "meta.digest",
        "meta.oneLineSummary",
        "cover.kicker",
        "cover.titleLines",
        "cover.tagline",
        "opening.stamps",
        "origin.steps",
        "origin.pivotNotes",
        "breakthrough.compare.after",
        "breakthrough.compare.before",
        "breakthrough.nodes",
        "system.visas",
        "rhythm.pipeline",
        "life.advisors",
        "life.happyGroups",
        "summary.metrics",
        "summary.closingQuote",
        "archive.tags",
        "backCover.eggFortunes",
        "fullArticle.sections",
    ]
    for f in required_fields:
        val = get_path(data, f)
        if val is None or val == "" or val == []:
            issues.append(("ERROR", f"缺少必填字段或为空: {f}"))

    # 微信摘要硬上限
    digest = get_path(data, "meta.digest")
    if isinstance(digest, str):
        check_len(issues, digest, 54, "meta.digest（微信摘要）", level="ERROR")
    title = get_path(data, "meta.title")
    if isinstance(title, str):
        check_len(issues, title, 32, "meta.title（公众号标题）", level="WARN")

    theme = get_path(data, "meta.theme")
    palettes_file = Path(__file__).resolve().parents[1] / "themes" / "palettes.json"
    if theme and palettes_file.exists():
        valid_themes = list(json.loads(palettes_file.read_text(encoding="utf-8")).keys())
        if theme not in valid_themes:
            issues.append(("ERROR", f"meta.theme '{theme}' 不在支持列表内，可选: {', '.join(valid_themes)}"))

    # 关键槽位数量校验
    exact_counts = [
        ("opening.stamps", 12, "ERROR"),
        ("origin.steps", 6, "ERROR"),
        ("origin.pivotNotes", 2, "ERROR"),
        ("breakthrough.nodes", 4, "ERROR"),
        ("breakthrough.receiptItems", 4, "WARN"),
        ("breakthrough.wechatMetrics", 2, "WARN"),
        ("system.visas", 4, "ERROR"),
        ("rhythm.pipeline", 5, "ERROR"),
        ("life.happyGroups", 2, "ERROR"),
        ("life.happyItems", 4, "WARN"),
        ("summary.metrics", 3, "ERROR"),
        ("archive.stats", 3, "WARN"),
        ("archive.tags", 8, "ERROR"),
    ]
    for field, expected, lvl in exact_counts:
        arr = get_path(data, field)
        if isinstance(arr, list) and len(arr) != expected:
            issues.append((lvl, f"{field} 应有 {expected} 项，当前为 {len(arr)} 项"))

    advisors = get_path(data, "life.advisors")
    if isinstance(advisors, list) and not (2 <= len(advisors) <= 4):
        issues.append(("WARN", f"life.advisors 建议 2–4 项，当前为 {len(advisors)} 项"))

    fortunes = get_path(data, "backCover.eggFortunes")
    if isinstance(fortunes, list) and len(fortunes) < 1:
        issues.append(("ERROR", "backCover.eggFortunes 至少需要 1 条彩蛋签"))

    # 防溢出字数安全线
    stamps = get_path(data, "opening.stamps") or []
    for i, s in enumerate(stamps):
        check_len(issues, s.get("title"), 6, f"opening.stamps[{i}].title")
        check_len(issues, s.get("tag"), 8, f"opening.stamps[{i}].tag")

    visas = get_path(data, "system.visas") or []
    for i, v in enumerate(visas):
        check_len(issues, v.get("title"), 9, f"system.visas[{i}].title")

    pipeline = get_path(data, "rhythm.pipeline") or []
    for i, b in enumerate(pipeline):
        check_len(issues, b.get("shortLabel"), 5, f"rhythm.pipeline[{i}].shortLabel")
        check_len(issues, b.get("label"), 10, f"rhythm.pipeline[{i}].label")

    tags = get_path(data, "archive.tags") or []
    for i, tg in enumerate(tags):
        check_len(issues, tg.get("tag"), 14, f"archive.tags[{i}].tag")

    # 资源路径检查（可选，留空走矢量占位）
    assets = get_path(data, "assets") or {}
    photo_keys = ["portraitPhoto", "originPhoto", "writingPhoto", "lifePhoto", "qrCode", "footerBanner"]
    if assets_dir is not None:
        for k in photo_keys:
            val = assets.get(k, "")
            if not val:
                continue
            if val.startswith("http://") or val.startswith("https://"):
                continue
            p = assets_dir / Path(val).name
            if not p.exists():
                issues.append(("WARN", f"assets.{k} 指向的文件不存在: {p}（将自动降级为手帐矢量占位）"))

    return issues


def export_checklist(data: dict[str, Any]) -> str:
    meta = data.get("meta", {})
    lines = [
        f"# 事实核对清单 · {meta.get('ownerName', '')} 的 {meta.get('year', '')} 年度复盘",
        "",
        "请逐条确认以下事实、数字与表述均真实准确（确认后再生成最终网页和公众号长图）：",
        "",
        f"- **标题**：{meta.get('title', '')}",
        f"- **摘要（≤54字）**：{meta.get('digest', '')}（{len(meta.get('digest', ''))} 字）",
        f"- **一句话总结**：{meta.get('oneLineSummary', '')}",
        "",
        "## 核心量化结果",
    ]
    for m in get_path(data, "summary.metrics") or []:
        lines.append(f"- `{m.get('value', '')}` — {m.get('pill', '')}（{m.get('sub', '')}）")

    lines.extend(["", "## 12 个年度片段（印章）"])
    for s in get_path(data, "opening.stamps") or []:
        lines.append(f"- **{s.get('code')} {s.get('title')}**（{s.get('tag')}）：{s.get('detail')}")

    lines.extend(["", "## 起点与 6 步实践"])
    for st in get_path(data, "origin.steps") or []:
        lines.append(f"- {st.get('step')} **{st.get('title')}**：{st.get('desc')}")

    lines.extend(["", "## 突破前后对比"])
    for k, label in [("before", "之前"), ("after", "之后")]:
        card = get_path(data, f"breakthrough.compare.{k}") or {}
        lines.append(f"- **{label}**：{card.get('big', '')} — {card.get('sub', '')}")

    lines.extend(["", "## 4 个系统模块 & 5 步流水线"])
    for v in get_path(data, "system.visas") or []:
        lines.append(f"- 模块「{v.get('title')}」：{v.get('detail')}")
    for p in get_path(data, "rhythm.pipeline") or []:
        role = "人工把关" if p.get("role") == "human" else "流程辅助"
        lines.append(f"- 流水线 {p.get('step')}「{p.get('label')}」（{role}）：{p.get('detail')}")

    lines.extend(["", "## 开心小事与档案统计"])
    for g in get_path(data, "life.happyGroups") or []:
        lines.append(f"- **{g.get('title')}**：{g.get('body')}")
    if get_path(data, "archive.enabled"):
        for st in get_path(data, "archive.stats") or []:
            lines.append(f"- 档案指标 `{st.get('value')}` {st.get('label')}（{st.get('sub')}）")

    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="校验年度复盘 review.json")
    ap.add_argument("review_json", help="review.json 文件路径")
    ap.add_argument("--assets-dir", help="用户本地配图目录（用于核验文件名是否存在）")
    ap.add_argument("--checklist", action="store_true", help="输出 Markdown 事实核对清单")
    ap.add_argument("--checklist-out", help="将事实核对清单写入指定文件")
    args = ap.parse_args()

    json_path = Path(args.review_json).expanduser().resolve()
    if not json_path.exists():
        print(f"[ERROR] 文件不存在: {json_path}", file=sys.stderr)
        return 1

    data = json.loads(json_path.read_text(encoding="utf-8"))
    assets_dir = Path(args.assets_dir).expanduser().resolve() if args.assets_dir else None
    issues = validate(data, assets_dir=assets_dir)

    errors = [m for lvl, m in issues if lvl == "ERROR"]
    warns = [m for lvl, m in issues if lvl == "WARN"]

    for msg in errors:
        print(f"[ERROR] {msg}")
    for msg in warns:
        print(f"[WARN]  {msg}")

    if not errors and not warns:
        print("[PASS] review.json 结构与字数全部通过！")
    elif not errors:
        print(f"[PASS] 无阻断错误（0 ERROR / {len(warns)} WARN）")
    else:
        print(f"[FAIL] 共发现 {len(errors)} 个 ERROR / {len(warns)} 个 WARN")

    if args.checklist or args.checklist_out:
        md = export_checklist(data)
        if args.checklist_out:
            out_path = Path(args.checklist_out).expanduser().resolve()
            out_path.write_text(md, encoding="utf-8")
            print(f"[OK] 已导出事实核对清单: {out_path}")
        else:
            print("\n" + md)

    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
