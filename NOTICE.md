# Third-Party Acknowledgments

本项目中的微信公众号渐进式 SVG 动态长图生成器（`scripts/build_wechat_svg.py`）与合规白名单规范（`references/wechat-svg-rules.md`），致谢并参考了开源项目：

- **xiaoer-wx-svg** (`https://github.com/Jane-xiaoer/xiaoer-wx-svg`)，MIT License，Copyright (c) 2026 Jane-xiaoer。
  - 参考其经过微信公众号实测验证的 SVG 标签白名单约束（禁用 `id`、`xlink:href`、`fill-opacity` 动画、渐变/滤镜/`clipPath` 等）；
  - 参考其「零高长图 + 底层空画布逐段撑高」渐进生长方案与本地预览/一键复制工作流。

本项目为独立的年度复盘手帐双端模板 Skill（互动护照网页 + 微信公众号动态 SVG 长图），不捆绑原仓库代码或任何个人账号信息。

## 模板署名说明

- 本仓库代码遵循根目录 `LICENSE`（MIT License）。
- 互动护照网页模板内置了「我也要做同款」入口与 `Designed by 5678.fun` 署名，敬请在使用模板生成作品时予以保留，感谢支持开源项目的持续维护。
- 使用者自己的个人或公众号二维码请配置在 `review.json` 的 `assets.qrCode` 字段中，与模板默认配置互不干扰。
