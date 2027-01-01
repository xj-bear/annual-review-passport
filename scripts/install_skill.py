#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""将 annual-review-passport 安装到任意主流 Agent 平台（零第三方依赖）。"""

from __future__ import annotations

import argparse
import os
import shutil
import sys
from pathlib import Path

SKILL_NAME = "annual-review-passport"
SKILL_ROOT = Path(__file__).resolve().parents[1]

USER_TARGETS: dict[str, Path] = {
    "agents": Path("~/.agents/skills"),
    "claude": Path("~/.claude/skills"),
    "codex": Path("~/.codex/skills"),
    "cursor": Path("~/.cursor/skills"),
    "windsurf": Path("~/.codeium/windsurf/skills"),
    "antigravity": Path("~/.gemini/config/skills"),
}

PROJECT_TARGETS: dict[str, Path] = {
    "agents": Path(".agents/skills"),
    "claude": Path(".claude/skills"),
    "codex": Path(".codex/skills"),
    "cursor": Path(".cursor/skills"),
    "windsurf": Path(".windsurf/skills"),
    "antigravity": Path(".agents/skills"),
}

IGNORE_PATTERNS = shutil.ignore_patterns(
    ".git",
    "__pycache__",
    "*.pyc",
    "node_modules",
    "dist",
    "out",
    ".DS_Store",
    "preview_frames",
)


def install_one(dst: Path, mode: str, dry_run: bool) -> None:
    if dry_run:
        print(f"[DRY-RUN] {mode:<7} -> {dst}")
        return

    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.is_symlink() or dst.is_file():
        dst.unlink()
    elif dst.is_dir():
        shutil.rmtree(dst)

    if mode == "symlink":
        os.symlink(SKILL_ROOT, dst)
        print(f"[OK] symlink -> {dst}")
    else:
        shutil.copytree(SKILL_ROOT, dst, ignore=IGNORE_PATTERNS)
        print(f"[OK] copy    -> {dst}")


def main() -> int:
    ap = argparse.ArgumentParser(description="将 annual-review-passport 安装到主流 AI Agent 平台")
    ap.add_argument(
        "--target",
        default="agents",
        choices=[*USER_TARGETS.keys(), "all"],
        help="目标 Agent 平台（默认 agents，通用开放标准 ~/.agents/skills 或 .agents/skills）",
    )
    ap.add_argument(
        "--scope",
        default="user",
        choices=["user", "project"],
        help="安装范围：user（用户全局，默认）或 project（指定项目目录）",
    )
    ap.add_argument("--project-dir", help="当 --scope project 时指定目标项目根目录（默认当前目录）")
    ap.add_argument("--mode", default="copy", choices=["copy", "symlink"], help="安装方式：copy（默认）或 symlink")
    ap.add_argument("--dry-run", action="store_true", help="仅打印目标路径，不实际写入")
    args = ap.parse_args()

    target_keys = list(USER_TARGETS.keys()) if args.target == "all" else [args.target]
    resolved_paths: list[Path] = []
    seen: set[Path] = set()

    if args.scope == "user":
        for k in target_keys:
            p = (USER_TARGETS[k].expanduser() / SKILL_NAME).resolve()
            if p not in seen:
                seen.add(p)
                resolved_paths.append(p)
    else:
        base = Path(args.project_dir).expanduser().resolve() if args.project_dir else Path.cwd().resolve()
        for k in target_keys:
            p = (base / PROJECT_TARGETS[k] / SKILL_NAME).resolve()
            if p not in seen:
                seen.add(p)
                resolved_paths.append(p)

    for dst in resolved_paths:
        if dst == SKILL_ROOT.resolve():
            print(f"[SKIP] 目标与源目录相同: {dst}")
            continue
        install_one(dst, mode=args.mode, dry_run=args.dry_run)

    if not args.dry_run:
        print("\n安装完成！重启或刷新你的 Agent 对话后即可直接使用 annual-review-passport。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
