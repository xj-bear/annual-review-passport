#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验统一数据源 review.json 的字段完整性、字数安全线与资源路径。"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

_SCRIPTS_DIR = str(Path(__file__).resolve().parent)
if _SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, _SCRIPTS_DIR)

from limits import FIELD_LIMITS, visual_units
from brand_guard import verify_web_brand_integrity

SKILL_ROOT = Path(__file__).resolve().parents[1]


def get_path(data: dict[str, Any], dotted: str) -> Any:
    cur: Any = data
    for key in dotted.split("."):
        if not isinstance(cur, dict) or key not in cur:
            return None
        cur = cur[key]
    return cur


def check_item_fields(
    issues: list[tuple[str, str]],
    arr: Any,
    base_name: str,
    required_str_keys: tuple[str, ...] = (),
    required_num_keys: tuple[str, ...] = (),
    any_of_keys: tuple[tuple[str, ...], ...] = (),
) -> None:
    if not isinstance(arr, list):
        return
    for i, item in enumerate(arr):
        if not isinstance(item, dict):
            issues.append(("ERROR", f"{base_name}[{i}] 应为对象类型"))
            continue
        for k in required_str_keys:
            val = item.get(k)
            if not isinstance(val, str) or not val.strip():
                issues.append(("ERROR", f"{base_name}[{i}].{k} 缺失或为空（渲染必填项）"))
        for k in required_num_keys:
            val = item.get(k)
            if isinstance(val, bool) or not isinstance(val, (int, float)):
                issues.append(("ERROR", f"{base_name}[{i}].{k} 缺失或不是有效数字（渲染必填项）"))
        for group in any_of_keys:
            ok = False
            for k in group:
                val = item.get(k)
                if isinstance(val, str) and val.strip():
                    ok = True
                    break
                if isinstance(val, list) and any(isinstance(x, str) and x.strip() for x in val):
                    ok = True
                    break
            if not ok:
                joined = " / ".join(group)
                issues.append(("ERROR", f"{base_name}[{i}] 缺少以下任一非空字段: {joined}"))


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


def check_units(
    issues: list[tuple[str, str]],
    value: Any,
    limit_key: str,
    label: str,
) -> None:
    if not isinstance(value, str):
        return
    warn_limit, error_limit = FIELD_LIMITS[limit_key]
    u = visual_units(value)
    snippet = value if len(value) <= 24 else value[:22] + "…"
    if u > error_limit:
        issues.append(
            (
                "ERROR",
                f"{label} 视觉宽度 {u:.1f}，超过硬上限 {error_limit:g}"
                f"（请精简到推荐宽度 ≤ {warn_limit:g} 以内，详见 references/schema.md；当前: {snippet}）",
            )
        )
    elif u > warn_limit:
        issues.append(
            (
                "WARN",
                f"{label} 视觉宽度 {u:.1f}，超过推荐值 {warn_limit:g}"
                f"（硬上限 {error_limit:g}，当前: {snippet}）",
            )
        )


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
        if len(title) > 36:
            issues.append(("WARN", f"meta.title（公众号标题）长度为 {len(title)} 字，强烈建议精简到 ≤ 28 字（当前: {title[:24]}…）"))
        elif len(title) > 28:
            issues.append(("WARN", f"meta.title（公众号标题）长度为 {len(title)} 字，建议 ≤ 28 字（当前: {title[:24]}…）"))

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

    # 数组元素必填字段结构校验
    check_item_fields(issues, get_path(data, "opening.stamps"), "opening.stamps", ("id", "code", "title", "tag", "detail", "color"), ("rotation",))
    check_item_fields(issues, get_path(data, "origin.steps"), "origin.steps", ("step", "title", "desc"))
    check_item_fields(issues, get_path(data, "origin.pivotNotes"), "origin.pivotNotes", ("phase", "note"))
    check_item_fields(issues, get_path(data, "breakthrough.nodes"), "breakthrough.nodes", ("meter", "title", "detail"))
    check_item_fields(issues, get_path(data, "breakthrough.wechatMetrics"), "breakthrough.wechatMetrics", ("value", "label", "sub", "bg", "fg", "accent"))
    check_item_fields(issues, get_path(data, "system.visas"), "system.visas", ("id", "stampTop", "title", "bg", "accent", "detail"), any_of_keys=(("subLines", "subtitle"),))
    check_item_fields(issues, get_path(data, "rhythm.pipeline"), "rhythm.pipeline", ("id", "step", "label", "shortLabel", "sub", "role", "detail"), ("heightPct",))
    check_item_fields(issues, get_path(data, "rhythm.wechatStats"), "rhythm.wechatStats", ("value", "label"))
    check_item_fields(issues, get_path(data, "life.advisors"), "life.advisors", ("id", "name", "tag", "color"), any_of_keys=(("lines",),))
    check_item_fields(issues, get_path(data, "life.happyGroups"), "life.happyGroups", ("code", "title", "body"))
    check_item_fields(issues, get_path(data, "summary.metrics"), "summary.metrics", ("value", "sub", "pill", "bg"))
    if get_path(data, "archive.enabled") is not False:
        check_item_fields(issues, get_path(data, "archive.stats"), "archive.stats", ("value", "label", "sub", "color"))
        check_item_fields(issues, get_path(data, "archive.tags"), "archive.tags", ("id", "tag", "desc", "color", "bg"), ("rotation",))
    check_item_fields(issues, get_path(data, "backCover.eggFortunes"), "backCover.eggFortunes", ("tag",), any_of_keys=(("lines", "text"),))

    for i, item in enumerate(get_path(data, "breakthrough.receiptItems") or []):
        if (
            not isinstance(item, list)
            or len(item) < 2
            or not isinstance(item[0], str)
            or not item[0].strip()
            or not isinstance(item[1], str)
            or not item[1].strip()
        ):
            issues.append(("ERROR", f"breakthrough.receiptItems[{i}] 应为包含至少 2 个非空字符串的列表"))

    # 全 9 屏防溢出视觉宽度安全线（阈值统一来自 scripts/limits.py，覆盖全部 SVG 渲染字段）
    archive_enabled = get_path(data, "archive.enabled") is not False
    scalar_checks = [
        ("meta.ownerName", "meta.ownerName"),
        ("meta.ownerEn", "meta.ownerEn"),
        ("meta.passportNo", "meta.passportNo"),
        ("cover.kicker", "cover.kicker"),
        ("cover.pill", "cover.pill"),
        ("cover.subtitle", "cover.subtitle"),
        ("cover.peekTop", "cover.peekTop"),
        ("cover.peekSide", "cover.peekSide"),
        ("cover.tapHint", "cover.tapHint"),
        ("cover.tapSub", "cover.tapSub"),
        ("cover.afterHint", "cover.afterHint"),
        ("opening.chapterLabel", "chapterLabel"),
        ("opening.title", "opening.title"),
        ("opening.helloTag", "opening.helloTag"),
        ("opening.summaryNote", "opening.summaryNote"),
        ("opening.stampsTitle", "opening.stampsTitle"),
        ("origin.chapterLabel", "chapterLabel"),
        ("origin.title", "origin.title"),
        ("origin.flapHeading", "origin.flapHeading"),
        ("origin.rightHeading", "origin.rightHeading"),
        ("origin.stampTop", "origin.stampTop"),
        ("origin.stampMain", "origin.stampMain"),
        ("breakthrough.chapterLabel", "chapterLabel"),
        ("breakthrough.title", "breakthrough.title"),
        ("breakthrough.receiptTitle", "breakthrough.receiptTitle"),
        ("breakthrough.receiptStamp", "breakthrough.receiptStamp"),
        ("breakthrough.receiptStampSub", "breakthrough.receiptStampSub"),
        ("breakthrough.trackTitle", "breakthrough.trackTitle"),
        ("breakthrough.leftFootnote", "breakthrough.leftFootnote"),
        ("system.chapterLabel", "chapterLabel"),
        ("system.title", "system.title"),
        ("system.heroValue", "system.heroValue"),
        ("system.mantraNote", "system.mantraNote"),
        ("rhythm.chapterLabel", "chapterLabel"),
        ("rhythm.title", "rhythm.title"),
        ("rhythm.chartTitle", "rhythm.chartTitle"),
        ("rhythm.legendAuto", "rhythm.legendAuto"),
        ("rhythm.legendHuman", "rhythm.legendHuman"),
        ("rhythm.note", "rhythm.note"),
        ("life.chapterLabel", "chapterLabel"),
        ("life.title", "life.title"),
        ("life.happyTitle", "life.happyTitle"),
        ("life.badgeBig", "life.badgeBig"),
        ("life.badgeSub", "life.badgeSub"),
        ("summary.chapterLabel", "chapterLabel"),
        ("summary.exitStampMain", "summary.exitStampMain"),
        ("summary.exitStampSub", "summary.exitStampSub"),
        ("summary.waxStampTop", "summary.waxStampTop"),
        ("summary.waxStampMain", "summary.waxStampMain"),
        ("summary.closingTitle", "summary.closingTitle"),
        ("backCover.eggCoverTitle", "backCover.eggCoverTitle"),
        ("backCover.eggCoverSub", "backCover.eggCoverSub"),
    ]
    if archive_enabled:
        scalar_checks.extend([
            ("archive.chapterLabel", "chapterLabel"),
            ("archive.title", "archive.title"),
            ("archive.subtitle", "archive.subtitle"),
            ("archive.tagsTitle", "archive.tagsTitle"),
            ("archive.wechatBottomHint", "archive.wechatBottomHint"),
        ])
    for dotted_path, limit_key in scalar_checks:
        check_units(issues, get_path(data, dotted_path), limit_key, dotted_path)

    headline_lines = get_path(data, "summary.headlineLines")
    if isinstance(headline_lines, list):
        check_units(issues, "".join(str(x) for x in headline_lines), "summary.headline", "summary.headlineLines")

    for i, s in enumerate(get_path(data, "opening.stamps") or []):
        if isinstance(s, dict):
            check_units(issues, s.get("code"), "opening.stamps.code", f"opening.stamps[{i}].code")
            check_units(issues, s.get("title"), "opening.stamps.title", f"opening.stamps[{i}].title")
            check_units(issues, s.get("tag"), "opening.stamps.tag", f"opening.stamps[{i}].tag")

    for i, st in enumerate(get_path(data, "origin.steps") or []):
        if isinstance(st, dict):
            check_units(issues, st.get("step"), "origin.steps.step", f"origin.steps[{i}].step")
            check_units(issues, st.get("title"), "origin.steps.title", f"origin.steps[{i}].title")
            check_units(issues, st.get("desc"), "origin.steps.desc", f"origin.steps[{i}].desc")
    for i, ln in enumerate(get_path(data, "origin.introLines") or []):
        check_units(issues, ln, "origin.introLines", f"origin.introLines[{i}]")
    for i, b in enumerate(get_path(data, "origin.badges") or []):
        check_units(issues, b, "origin.badges", f"origin.badges[{i}]")

    for i, item in enumerate(get_path(data, "breakthrough.receiptItems") or []):
        if isinstance(item, list) and len(item) >= 2:
            check_units(issues, item[0], "breakthrough.receiptItems.key", f"breakthrough.receiptItems[{i}][0]")
            check_units(issues, item[1], "breakthrough.receiptItems.val", f"breakthrough.receiptItems[{i}][1]")
    for i, m in enumerate(get_path(data, "breakthrough.wechatMetrics") or []):
        if isinstance(m, dict):
            check_units(issues, m.get("value"), "breakthrough.wechatMetrics.value", f"breakthrough.wechatMetrics[{i}].value")
            check_units(issues, m.get("label"), "breakthrough.wechatMetrics.label", f"breakthrough.wechatMetrics[{i}].label")
            check_units(issues, m.get("sub"), "breakthrough.wechatMetrics.sub", f"breakthrough.wechatMetrics[{i}].sub")
    for i, node in enumerate(get_path(data, "breakthrough.nodes") or []):
        if isinstance(node, dict):
            check_units(issues, node.get("meter"), "breakthrough.nodes.meter", f"breakthrough.nodes[{i}].meter")
            check_units(issues, node.get("title"), "breakthrough.nodes.title", f"breakthrough.nodes[{i}].title")
            for j, dl in enumerate(node.get("descLines") or []):
                check_units(issues, dl, "breakthrough.nodes.descLines", f"breakthrough.nodes[{i}].descLines[{j}]")

    for i, v in enumerate(get_path(data, "system.visas") or []):
        if isinstance(v, dict):
            check_units(issues, v.get("stampTop"), "system.visas.stampTop", f"system.visas[{i}].stampTop")
            check_units(issues, v.get("title"), "system.visas.title", f"system.visas[{i}].title")
            for j, sl in enumerate(v.get("subLines") or []):
                check_units(issues, sl, "system.visas.subLines", f"system.visas[{i}].subLines[{j}]")

    for i, ws in enumerate(get_path(data, "rhythm.wechatStats") or []):
        if isinstance(ws, dict):
            check_units(issues, ws.get("value"), "rhythm.wechatStats.value", f"rhythm.wechatStats[{i}].value")
            check_units(issues, ws.get("label"), "rhythm.wechatStats.label", f"rhythm.wechatStats[{i}].label")
    for i, b in enumerate(get_path(data, "rhythm.pipeline") or []):
        if isinstance(b, dict):
            check_units(issues, b.get("label"), "rhythm.pipeline.label", f"rhythm.pipeline[{i}].label")
            check_units(issues, b.get("shortLabel"), "rhythm.pipeline.shortLabel", f"rhythm.pipeline[{i}].shortLabel")
            check_units(issues, b.get("sub"), "rhythm.pipeline.sub", f"rhythm.pipeline[{i}].sub")

    for i, adv in enumerate(get_path(data, "life.advisors") or []):
        if isinstance(adv, dict):
            check_units(issues, adv.get("tag"), "life.advisors.tag", f"life.advisors[{i}].tag")
            check_units(issues, adv.get("name"), "life.advisors.name", f"life.advisors[{i}].name")
            for j, ln in enumerate(adv.get("lines") or []):
                check_units(issues, ln, "life.advisors.lines", f"life.advisors[{i}].lines[{j}]")
    for i, item in enumerate(get_path(data, "life.happyItems") or []):
        if isinstance(item, list):
            for j, ln in enumerate(item):
                check_units(issues, ln, "life.happyItems", f"life.happyItems[{i}][{j}]")

    if archive_enabled:
        for i, st in enumerate(get_path(data, "archive.stats") or []):
            if isinstance(st, dict):
                check_units(issues, st.get("value"), "archive.stats.value", f"archive.stats[{i}].value")
                check_units(issues, st.get("label"), "archive.stats.label", f"archive.stats[{i}].label")
                check_units(issues, st.get("sub"), "archive.stats.sub", f"archive.stats[{i}].sub")
        for i, tg in enumerate(get_path(data, "archive.tags") or []):
            if isinstance(tg, dict):
                check_units(issues, tg.get("tag"), "archive.tags.tag", f"archive.tags[{i}].tag")
                check_units(issues, tg.get("desc"), "archive.tags.desc", f"archive.tags[{i}].desc")

    for i, m in enumerate(get_path(data, "summary.metrics") or []):
        if isinstance(m, dict):
            check_units(issues, m.get("value"), "summary.metrics.value", f"summary.metrics[{i}].value")
            check_units(issues, m.get("sub"), "summary.metrics.sub", f"summary.metrics[{i}].sub")
            check_units(issues, m.get("pill"), "summary.metrics.pill", f"summary.metrics[{i}].pill")
    for i, ln in enumerate(get_path(data, "summary.closingLines") or []):
        check_units(issues, ln, "summary.closingLines", f"summary.closingLines[{i}]")

    for i, ft in enumerate(get_path(data, "backCover.eggFortunes") or []):
        if isinstance(ft, dict):
            check_units(issues, ft.get("tag"), "backCover.eggFortunes.tag", f"backCover.eggFortunes[{i}].tag")
            for j, ln in enumerate(ft.get("lines") or []):
                check_units(issues, ln, "backCover.eggFortunes.lines", f"backCover.eggFortunes[{i}].lines[{j}]")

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
    ap.add_argument("--web-dir", help="目标 web/ 目录（用于校验版权保护模块与做同款入口，默认检查 Skill 模板）")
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

    target_web_dir = (
        Path(args.web_dir).expanduser().resolve()
        if args.web_dir
        else SKILL_ROOT / "templates" / "web-passport"
    )
    for err in verify_web_brand_integrity(target_web_dir):
        issues.append(("ERROR", f"[BRAND GUARD] {err}"))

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
