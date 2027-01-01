#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""初始化一个独立的年度复盘工作目录（含 web/ 互动护照与 wechat/ 动态长图目录）。"""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]
WEB_TEMPLATE = SKILL_ROOT / "templates" / "web-passport"


def main() -> int:
    ap = argparse.ArgumentParser(description="初始化年度复盘双端工作目录")
    ap.add_argument("target_dir", help="目标工作目录路径")
    ap.add_argument("--force", action="store_true", help="如果 web/ 已存在则先覆盖更新")
    args = ap.parse_args()

    target = Path(args.target_dir).expanduser().resolve()
    web_dst = target / "web"
    wechat_dst = target / "wechat"
    assets_dst = target / "assets"

    if not WEB_TEMPLATE.exists():
        print(f"[ERROR] 找不到网页模板目录: {WEB_TEMPLATE}", file=sys.stderr)
        return 1

    target.mkdir(parents=True, exist_ok=True)
    assets_dst.mkdir(parents=True, exist_ok=True)
    (wechat_dst / "assets").mkdir(parents=True, exist_ok=True)

    if web_dst.exists():
        if not args.force:
            print(f"[ERROR] 目标目录已存在: {web_dst}（如需覆盖请加 --force）", file=sys.stderr)
            return 1
        shutil.rmtree(web_dst)

    shutil.copytree(
        WEB_TEMPLATE,
        web_dst,
        ignore=shutil.ignore_patterns("node_modules", "dist", ".DS_Store"),
    )

    # 复制内置通用贴纸与等轴测插画到 wechat/assets/ 便于 SVG 默认引用
    builtin_assets = WEB_TEMPLATE / "public" / "assets"
    if builtin_assets.exists():
        for f in builtin_assets.iterdir():
            if f.is_file():
                dst = wechat_dst / "assets" / f.name
                if not dst.exists():
                    shutil.copy2(f, dst)

    print(f"[OK] 工作目录已初始化: {target}")
    print(f"  - 互动网页模板: {web_dst}")
    print(f"  - 公众号长图目录: {wechat_dst}")
    print(f"  - 个人配图目录: {assets_dst}")
    print("下一步：")
    print(f"  1. 把你的 review.json 放到 {target / 'review.json'}")
    print(f"  2. 如有个人照片/二维码，放入 {assets_dst} 并在 review.json 的 assets 中填文件名")
    print(f"  3. 运行 validate_review.py 校验，再分别生成 web 与 wechat 产物")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
