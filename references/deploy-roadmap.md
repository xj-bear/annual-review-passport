# 本地预览与一键排版交付指南

当前版本专注于**先把作品高质量做出来，并提供零门槛的预览与公众号一键复制排版体验**，不耦合任何自动发布或 API 密钥配置。

## 1. 微信公众号动态 SVG 长图（`<target_dir>/wechat/`）

运行命令生成并自动打开预览排版台：

```bash
python3 <skill_dir>/scripts/build_wechat_svg.py <target_dir>/review.json --out <target_dir>/wechat --assets-dir <target_dir>/assets --serve --open
```

在浏览器 `http://127.0.0.1:8765/preview.html` 中按 **3 步一键排版**：
1. 拖动时间轴或点「一键展开全部」，检查每一屏动画节奏和文字是否挤压；
2. 点击**「一键复制正文到公众号」**（默认复制纯矢量零裂图版 `article-copy.html`），打开公众号后台 → 新建图文 → 点进正文区按 `Ctrl / ⌘ + V`；
3. 依次点击右侧栏的「复制标题」「复制摘要」填入对应栏位，发手机预览确认后自行决定发布时间。

> 如果在 `review.json` 中配置了本地照片，预览台右上角可随时在「纯矢量一键排版版（推荐）」与「含本地图预览版」之间切换对照。

## 2. 互动护照网页（`<target_dir>/web/`）

```bash
cd <target_dir>/web
npm install
npm run dev      # 本地预览 http://localhost:5173
npm run build    # 构建纯静态产物到 dist/
```

`dist/` 目录是纯静态站点，可随时按需拖入任何静态托管平台浏览。

### 关于分享卡片与微信转发的说明
- `generate_web_data.py` 已自动向 `index.html` 注入标准的 `og:*`、`itemprop` 与 `twitter:*` 分享卡片 Meta（在飞书、钉钉、QQ、X、Telegram 等平台发链接会直接显示卡片）。
- 微信对**无认证公众号 / 纯静态外链**屏蔽了 `og:image` 自动抓取，因此分享弹窗已内置**「一键生成微信转发海报图（含专属二维码）」**，方便在微信群和朋友圈直接发海报图。如需微信内原生外链小卡片，则需准备已微信认证的公众号并接入 JS-SDK 后端动态签名接口（如 Cloudflare Workers + KV）。

## 3. 后续可选升级：Cloudflare Pages 部署

等模板本身打磨满意后，后续可按需独立新增部署脚本，自动将 `dist/` 发布到 Cloudflare Pages 并把线上链接回填到 `review.json` 的 `meta.homeUrl` / `meta.sourceUrl` 中。当前阶段无需任何云端账号或环境变量。
