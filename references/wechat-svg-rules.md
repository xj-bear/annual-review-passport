# 微信公众号 SVG 合规白名单与一键复制说明

`scripts/build_wechat_svg.py` 已内置自动合规扫描（`audit_wechat_svg`），如果你手动定制或扩展了 SVG 画面，必须严格遵守以下微信实测规则：

## 绝对禁止（微信保存/群发时会直接删掉）

- **禁止任何 `id` 属性**：微信编辑器会剥离 SVG 内所有 `id`。
- **禁止 `xlink:href`**：图片必须使用标准 `href="..."`。
- **禁止 `fill-opacity` 动画**：透明度动画统一使用 `attributeName="opacity"`。
- **禁止标签**：`<filter>`、`<linearGradient>`、`<radialGradient>`、`<mask>`、`<clipPath>`、`<defs>`、`<style>`、`<script>`、`<mpvoice>`。
- **禁止 `@font-face`**：全部文字走系统安全字体栈（`PingFang SC` / `Hiragino Sans GB` / `Noto Sans SC` / `Microsoft YaHei`）。

## 体积与结构安全线

- **体积上限**：微信单篇 HTML 上限 `1024 KB`，本工具以 **`600 KB`** 作为安全报警线。
- **渐进生长机制**：采用「零高长图容器（`height:0;overflow:visible`）+ 底层空画布 `animate width` 逐段撑高」方案，全篇只允许一个撑高画布。
- **点击互动**：仅使用微信保留的 `begin="click;Ns"` 自动兜底写法（用户不点也会在 `N` 秒后自动展开）。

## 双版本产物与一键复制无裂图机制

运行 `build_wechat_svg.py` 会同时生成并审计两份 HTML：

1. **`article-copy.html`（纯矢量一键排版版 · 默认复制源）**：
   - 将所有本地相对路径图片自动降级为纯 SVG 手帐矢量卡片与徽章（`<image>` 数量为 0，除非你填了 `http(s)://` 线上图片 URL）；
   - 复制粘贴到微信公众号编辑器后 **100% 完整保留全部动态效果，0 裂图、无需配置微信 API**。
2. **`article.html`（含本地图预览版）**：
   - 保留本地 `assets/*` 照片与贴纸，供在 `preview.html` 里对比效果或后续自行在公众号编辑器内补传照片。

## 启动本地预览与复制台

推荐使用 `--serve --open` 启动本地 HTTP 服务，避免浏览器在 `file://` 协议下限制剪贴板 API：

```bash
python3 scripts/build_wechat_svg.py path/to/review.json --out out/wechat --serve --open
```

`preview.html` 内置双引擎富文本复制（优先 `navigator.clipboard.write`，自动回退到离屏 `contenteditable` + `execCommand('copy')`），并附带**标题**和**摘要（含 54 字计数）**快捷复制按钮。
