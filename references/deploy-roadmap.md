# 交付指南与 Phase 2 发布路线图

## Phase 1（当前版本）：本地生成与手动交付

1. **互动护照网页（`<target_dir>/web/`）**
   - 本地调试：`cd <target_dir>/web && npm install && npm run dev`（访问 `http://localhost:5173`）
   - 静态产物构建：`npm run build`（生成纯静态 `<target_dir>/web/dist/`，可托管到任意静态平台：Cloudflare Pages、Vercel、GitHub Pages、Netlify 等）

2. **微信公众号动态 SVG 长图（`<target_dir>/wechat/`）**
   - 浏览器打开 `<target_dir>/wechat/preview.html`：
     - 可拖时间轴检查每一屏动画节奏；
     - 点击「一键展开全部」检查全部文字是否挤压或溢出；
     - 点击「复制到公众号」→ 粘贴进微信公众号后台正文区 → 填标题、摘要、封面 → 先发手机预览确认，再决定是否群发。

---

## Phase 2（后续迭代规划）：Cloudflare Pages 一键发布

后续版本计划在 `scripts/` 中新增独立部署脚本（与 Phase 1 完全解耦，按需启用）：

- `deploy_cloudflare_pages.py`：
  1. 检查本地 `wrangler` CLI 与账号登录态（或 `CLOUDFLARE_API_TOKEN` 环境变量）；
  2. 执行 `npm run build` 产出纯静态 `dist/`；
  3. 调用 `wrangler pages deploy dist --project-name <name>` 部署到 Cloudflare Pages；
  4. 自动提取返回的线上地址（如 `https://<project>.pages.dev`），可选回写到 `review.json` 的 `meta.sourceUrl` 与 `meta.homeUrl`；
  5. 重新生成公众号长图并在底部引导读者点击「阅读原文」直达互动网页版。

> 在 Phase 2 完成前，用户若已有域名或自行执行过 `wrangler pages deploy`，只需把线上 URL 填入 `review.json` 的 `meta.homeUrl` / `meta.sourceUrl` 即可生效。
