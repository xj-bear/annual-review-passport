#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""将 review.json 编译为互动护照网页的 src/data/reviewData.ts 并同步本地图片资源。"""

from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import sys
from pathlib import Path

_SCRIPTS_DIR = str(Path(__file__).resolve().parent)
if _SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, _SCRIPTS_DIR)

from limits import verify_template_integrity


def sync_asset(value: str, assets_dir: Path | None, web_assets_dir: Path) -> str:
    if not value:
        return ""
    if value.startswith(("http://", "https://", "data:")):
        return value
    clean_name = Path(value).name
    if assets_dir:
        src = assets_dir / clean_name
        if src.exists():
            web_assets_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, web_assets_dir / clean_name)
            return clean_name
    # 检查网页 template 自带的 public/assets/
    builtin = web_assets_dir / clean_name
    if builtin.exists():
        return clean_name
    return ""


def main() -> int:
    ap = argparse.ArgumentParser(description="生成网页端 reviewData.ts 并同步图片")
    ap.add_argument("review_json", help="review.json 文件路径")
    ap.add_argument("--web-dir", required=True, help="目标 web/ 项目根目录")
    ap.add_argument("--assets-dir", help="用户本地配图目录（可选）")
    args = ap.parse_args()

    json_path = Path(args.review_json).expanduser().resolve()
    web_dir = Path(args.web_dir).expanduser().resolve()
    assets_dir = Path(args.assets_dir).expanduser().resolve() if args.assets_dir else None

    if not json_path.exists():
        print(f"[ERROR] 找不到 review.json: {json_path}", file=sys.stderr)
        return 1
    if not (web_dir / "src" / "data").exists():
        print(f"[ERROR] 目标 web 目录结构不正确（缺少 src/data）: {web_dir}", file=sys.stderr)
        return 1

    integrity_errors = verify_template_integrity(web_dir)
    if integrity_errors:
        print("[ERROR] 模板结构完整性校验未通过：", file=sys.stderr)
        for err in integrity_errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    data = json.loads(json_path.read_text(encoding="utf-8"))
    web_assets = web_dir / "public" / "assets"

    assets = data.setdefault("assets", {})
    for key in ("portraitPhoto", "originPhoto", "writingPhoto", "lifePhoto", "qrCode", "footerBanner", "isoArchive"):
        if assets.get(key):
            assets[key] = sync_asset(str(assets[key]), assets_dir, web_assets)

    stickers = assets.get("stickers")
    if isinstance(stickers, dict):
        for sk in ("storybook", "workflow", "context"):
            if stickers.get(sk):
                stickers[sk] = sync_asset(str(stickers[sk]), assets_dir, web_assets)

    ts_content = (
        "import type { ReviewData } from './schema';\n\n"
        "export const REVIEW_DATA: ReviewData = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n\n"
        "export const TOTAL_PAGES = 10;\n\n"
        "export interface PageMeta {\n"
        "  index: number;\n"
        "  label: string;\n"
        "  shortTitle: string;\n"
        "}\n\n"
        "export const PAGE_METAS: PageMeta[] = [\n"
        "  { index: 0, label: '00 封面', shortTitle: '封面' },\n"
        "  { index: 1, label: REVIEW_DATA.opening.chapterLabel, shortTitle: REVIEW_DATA.opening.title },\n"
        "  { index: 2, label: REVIEW_DATA.origin.chapterLabel, shortTitle: REVIEW_DATA.origin.title },\n"
        "  { index: 3, label: REVIEW_DATA.breakthrough.chapterLabel, shortTitle: REVIEW_DATA.breakthrough.title },\n"
        "  { index: 4, label: REVIEW_DATA.system.chapterLabel, shortTitle: REVIEW_DATA.system.title },\n"
        "  { index: 5, label: REVIEW_DATA.rhythm.chapterLabel, shortTitle: REVIEW_DATA.rhythm.title },\n"
        "  { index: 6, label: REVIEW_DATA.life.chapterLabel, shortTitle: REVIEW_DATA.life.title },\n"
        "  { index: 7, label: REVIEW_DATA.summary.chapterLabel, shortTitle: REVIEW_DATA.summary.headlineLines.join('') },\n"
        "  { index: 8, label: REVIEW_DATA.archive.chapterLabel, shortTitle: REVIEW_DATA.archive.cardName },\n"
        "  { index: 9, label: '09 封底彩蛋', shortTitle: REVIEW_DATA.backCover.eggTabLabel },\n"
        "];\n\n"
        "export const FULL_ARTICLE_PLAIN_TEXT =\n"
        "  `一句话看懂：\\n${REVIEW_DATA.meta.oneLineSummary}\\n\\n` +\n"
        "  REVIEW_DATA.fullArticle.sections\n"
        "    .map((sec) => {\n"
        "      const body = sec.paragraphs.join('\\n\\n');\n"
        "      return sec.heading ? `## ${sec.heading}\\n\\n${body}` : body;\n"
        "    })\n"
        "    .join('\\n\\n');\n\n"
        "export function resolveAssetUrl(path?: string): string {\n"
        "  if (!path) return '';\n"
        "  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/') || path.startsWith('data:')) {\n"
        "    return path;\n"
        "  }\n"
        "  return `/assets/${path.replace(/^assets\\//, '')}`;\n"
        "}\n"
    )

    out_ts = web_dir / "src" / "data" / "reviewData.ts"
    out_ts.write_text(ts_content, encoding="utf-8")
    print(f"[OK] 已生成: {out_ts}")

    index_html = web_dir / "index.html"
    if index_html.exists():
        raw_html = index_html.read_text(encoding="utf-8")
        meta = data.get("meta", {})
        page_title = html.escape(str(meta.get("title") or "年度复盘手帐"), quote=True)
        page_desc = html.escape(
            str(meta.get("digest") or meta.get("oneLineSummary") or "互动 3D 翻页手帐护照年度复盘"),
            quote=True,
        )
        share_asset = (
            assets.get("portraitPhoto")
            or assets.get("originPhoto")
            or assets.get("isoArchive")
            or "iso-archive.png"
        )
        if isinstance(share_asset, str) and share_asset.startswith(("http://", "https://", "/")):
            share_img = share_asset
        else:
            share_img = f"/assets/{Path(str(share_asset)).name}"
        share_img_esc = html.escape(share_img, quote=True)

        new_html = re.sub(
            r"<title>.*?</title>",
            f"<title>{page_title}</title>",
            raw_html,
            count=1,
            flags=re.DOTALL,
        )
        meta_replacements = [
            (r'(<meta\s+name="description"\s+content=")[^"]*(")', rf'\g<1>{page_desc}\g<2>'),
            (r'(<meta\s+itemprop="name"\s+content=")[^"]*(")', rf'\g<1>{page_title}\g<2>'),
            (r'(<meta\s+itemprop="description"\s+content=")[^"]*(")', rf'\g<1>{page_desc}\g<2>'),
            (r'(<meta\s+itemprop="image"\s+content=")[^"]*(")', rf'\g<1>{share_img_esc}\g<2>'),
            (r'(<meta\s+property="og:title"\s+content=")[^"]*(")', rf'\g<1>{page_title}\g<2>'),
            (r'(<meta\s+property="og:description"\s+content=")[^"]*(")', rf'\g<1>{page_desc}\g<2>'),
            (r'(<meta\s+property="og:image"\s+content=")[^"]*(")', rf'\g<1>{share_img_esc}\g<2>'),
            (r'(<meta\s+name="twitter:title"\s+content=")[^"]*(")', rf'\g<1>{page_title}\g<2>'),
            (r'(<meta\s+name="twitter:description"\s+content=")[^"]*(")', rf'\g<1>{page_desc}\g<2>'),
            (r'(<meta\s+name="twitter:image"\s+content=")[^"]*(")', rf'\g<1>{share_img_esc}\g<2>'),
        ]
        for pattern, repl in meta_replacements:
            new_html = re.sub(pattern, repl, new_html, count=1)

        index_html.write_text(new_html, encoding="utf-8")
        print(f"[OK] 已更新页面标题与 OG/QQ/飞书分享 Meta: {page_title}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
