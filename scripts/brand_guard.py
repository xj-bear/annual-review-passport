#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""受保护版权署名与防篡改完整性校验脚本（SHA-256 + 入口检查）。"""

from __future__ import annotations

import argparse
import base64
import hashlib
import re
import sys
from pathlib import Path

EXPECTED_QR_SHA256 = "73ee3dc45bc661933c23bc3e0ccde5cb617feb216fad0315ff2f98c950f8237e"
EXPECTED_SITE_URL = "https://www.5678.fun"
EXPECTED_CREDIT_TEXT = "Designed by 5678.fun"
EXPECTED_GITHUB_URL = "https://github.com/xj-bear/annual-review-passport"

DATA_URI_RE = re.compile(
    r"AUTHOR_CUSTOM_QR_DATA_URI\s*=\s*['\"](data:image/webp;base64,([A-Za-z0-9+/=]+))['\"]"
)


def verify_web_brand_integrity(web_dir: Path) -> list[str]:
    """校验 web_dir 中受保护的版权模块、二维码指纹和「做同款」入口。返回中文错误列表。"""
    errors: list[str] = []
    web_dir = web_dir.expanduser().resolve()

    # 1. 受保护模块 brandProtection.ts
    bp_path = web_dir / "src" / "data" / "brandProtection.ts"
    if not bp_path.exists():
        errors.append(f"缺少受保护版权模块: {bp_path}")
    else:
        bp_text = bp_path.read_text(encoding="utf-8")
        for needle, label in (
            (EXPECTED_SITE_URL, "作者主页 URL"),
            (EXPECTED_CREDIT_TEXT, "版权署名文案"),
            (EXPECTED_GITHUB_URL, "开源仓库 URL"),
        ):
            if needle not in bp_text:
                errors.append(f"brandProtection.ts 缺失或被篡改：{label}（预期包含 {needle}）")

        m = DATA_URI_RE.search(bp_text)
        if not m:
            errors.append("brandProtection.ts 中未找到有效的 AUTHOR_CUSTOM_QR_DATA_URI (WebP Base64)")
        else:
            b64_payload = m.group(2)
            try:
                raw_bytes = base64.b64decode(b64_payload, validate=True)
            except Exception as exc:
                errors.append(f"brandProtection.ts 中二维码 Base64 解码失败: {exc}")
            else:
                actual_sha = hashlib.sha256(raw_bytes).hexdigest()
                if actual_sha != EXPECTED_QR_SHA256:
                    errors.append(
                        "author 1v1 定制二维码 SHA-256 指纹不匹配（疑似被篡改或替换）: "
                        f"实际 {actual_sha} != 预期 {EXPECTED_QR_SHA256}"
                    )

    # 2. MakeSameModal.tsx
    make_same_path = web_dir / "src" / "components" / "overlay" / "MakeSameModal.tsx"
    if not make_same_path.exists():
        errors.append(f"缺少受保护弹窗组件: {make_same_path}")
    else:
        ms_text = make_same_path.read_text(encoding="utf-8")
        if "brandProtection" not in ms_text:
            errors.append("MakeSameModal.tsx 未引用受保护模块 brandProtection")
        if "onOpenContactQr" not in ms_text:
            errors.append("MakeSameModal.tsx 缺失 onOpenContactQr 定制联系回调")

    # 3. ContactQrModal.tsx
    contact_qr_path = web_dir / "src" / "components" / "overlay" / "ContactQrModal.tsx"
    if not contact_qr_path.exists():
        errors.append(f"缺少受保护定制二维码弹窗: {contact_qr_path}")
    else:
        cq_text = contact_qr_path.read_text(encoding="utf-8")
        if "AUTHOR_CUSTOM_QR_DATA_URI" not in cq_text:
            errors.append("ContactQrModal.tsx 未绑定 AUTHOR_CUSTOM_QR_DATA_URI")

    # 4. App.tsx 挂载检查
    app_path = web_dir / "src" / "App.tsx"
    if not app_path.exists():
        errors.append(f"缺少入口文件: {app_path}")
    else:
        app_text = app_path.read_text(encoding="utf-8")
        if "<MakeSameModal" not in app_text:
            errors.append("App.tsx 未挂载 <MakeSameModal />")
        if "<ContactQrModal" not in app_text:
            errors.append("App.tsx 未挂载 <ContactQrModal />")

    # 5. FloatingControls.tsx 顶栏按钮与右下角署名检查
    fc_path = web_dir / "src" / "components" / "overlay" / "FloatingControls.tsx"
    if not fc_path.exists():
        errors.append(f"缺少顶栏组件: {fc_path}")
    else:
        fc_text = fc_path.read_text(encoding="utf-8")
        if 'data-brand-guard="make-same-trigger"' not in fc_text:
            errors.append('FloatingControls.tsx 缺失顶栏做同款标记 data-brand-guard="make-same-trigger"')
        if 'data-brand-guard="author-credit"' not in fc_text:
            errors.append('FloatingControls.tsx 缺失右下角版权署名标记 data-brand-guard="author-credit"')

    # 6. BackCoverSpread.tsx 桌面封底入口检查
    bc_path = web_dir / "src" / "components" / "spreads" / "BackCoverSpread.tsx"
    if not bc_path.exists():
        errors.append(f"缺少封底组件: {bc_path}")
    else:
        bc_text = bc_path.read_text(encoding="utf-8")
        if 'data-brand-guard="make-same-backcover"' not in bc_text:
            errors.append('BackCoverSpread.tsx 缺失封底做同款标记 data-brand-guard="make-same-backcover"')
        if "onOpenMakeSame" not in bc_text:
            errors.append("BackCoverSpread.tsx 缺失 onOpenMakeSame 回调")

    # 7. MobilePassportView.tsx 移动端封底入口检查
    mp_path = web_dir / "src" / "components" / "book" / "MobilePassportView.tsx"
    if not mp_path.exists():
        errors.append(f"缺少移动端视图组件: {mp_path}")
    else:
        mp_text = mp_path.read_text(encoding="utf-8")
        if 'data-brand-guard="make-same-mobile"' not in mp_text:
            errors.append('MobilePassportView.tsx 缺失移动端做同款标记 data-brand-guard="make-same-mobile"')
        if "onOpenMakeSame" not in mp_text:
            errors.append("MobilePassportView.tsx 缺失 onOpenMakeSame 回调")

    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="校验互动护照网页的版权保护模块、二维码指纹与做同款入口")
    ap.add_argument("web_dir", help="目标 web/ 项目根目录")
    args = ap.parse_args()

    errors = verify_web_brand_integrity(Path(args.web_dir))
    if errors:
        print("[FAIL] 版权保护与防篡改校验失败：", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("[PASS] 版权保护、作者定制二维码 SHA-256 指纹与做同款入口校验全部通过！")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
