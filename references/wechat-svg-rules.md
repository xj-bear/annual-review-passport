# 微信公众号 SVG 合规白名单与踩坑指南

`scripts/build_wechat_svg.py` 已内置自动扫描（`audit_wechat_svg`），如果你手动定制或扩展了 SVG 画面，必须严格遵守以下微信实测规则：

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

## 本地图片与公众号粘贴提醒

- 在本地打开 `preview.html` 时，`assets/*.png` / `*.jpg` 能正常显示。
- 通过 `preview.html` 的「复制到公众号」按钮粘贴到微信编辑器时，**本地相对路径图片无法自动带入微信服务器**：
  - 方案 1（零配置）：先粘贴主体 SVG，再在编辑器中手动补传或替换个人配图；
  - 方案 2（无图最省心）：将 `review.json` 中 `assets` 的图片字段留空，生成纯矢量手帐版，粘贴后 100% 原样保留；
  - 方案 3（进阶）：配置微信图床上传脚本将 `assets/*` 替换为 `https://mmbiz.qpic.cn/...` 永久链接后再导入草稿箱。
