# annual-review-passport

> **在线效果预览（Live Demo）**：[https://2026.5678.fun](https://2026.5678.fun)（桌面端 3D 翻书 + 移动端卡片手帐真实成品演示）

把你的年度复盘，一键做成**「互动手帐护照网页 + 微信公众号渐进式动态 SVG 长图」**。

无需写代码、无需录音配音、无需配置任何发布密钥——通过 **4 轮轻松访谈** 或 **直接粘贴你的年度总结文章**，AI 就会帮你把内容整理进统一模板，同时输出**互动网页**和**公众号一键复制排版台**。

## 作品包含什么？

1. **互动护照网页（`templates/web-passport/`）**
   - 墨绿切割垫桌面舞台 + 藏青皮革烫银封面 + 10 个跨页 3D 物理翻书动画
   - 第 02 页带可展开 3D 实践清单折页，封底带互动点阵礼物盒与来年彩蛋抽签
   - 移动端自动切换为 19 张可左右拖拽的卡片叠堆视图
   - 自带原文阅读抽屉、导出当前跨页 PNG、直达链接分享、树影开关与纯 WebAudio 翻纸音效（零音频文件依赖）

2. **微信公众号动态 SVG 预览与一键排版台（`scripts/build_wechat_svg.py`）**
   - 严格遵循微信公众号 SVG 实测白名单（无 `id`、无 `xlink:href`、无渐变/滤镜/JS）
   - 打开文章后逐屏自动生长，末尾支持点击揭开来年特别签
   - 同时生成**纯矢量零外链版**（`article-copy.html`，粘进公众号 0 裂图）与**含本地图预览版**（`article.html`）
   - 内置 `preview.html` 一键排版台：手机模拟框、时间轴拖拽、重播、模式切换、双引擎剪贴板复制正文、以及标题/摘要快捷复制（带字数提示）

3. **统一数据源（`review.json`）**
   - 一份 JSON 同时驱动网页与公众号长图，改一次文案双端同步更新

## 快速安装为 Agent Skill

```bash
git clone https://github.com/xj-bear/annual-review-passport.git ~/.gemini/config/skills/annual-review-passport
```

或复制到其他支持 `SKILL.md` 的 Agent 目录：
- **Antigravity**：`~/.gemini/config/skills/annual-review-passport` 或工作区 `.agents/skills/annual-review-passport`
- **Claude Code / Codex 等工具**：放到对应的 `skills/annual-review-passport` 目录

安装后直接对 AI 说：

- “帮我用 `annual-review-passport` 通过访谈做一份我的 2026 年度复盘”
- “我写好年度总结文章了，帮我套用护照复盘模板做成网页和公众号 SVG 长图”

## 命令行手动体验（示例数据）

只需 Python 3（脚本零第三方依赖）和 Node.js 18+（构建网页端）：

```bash
# 1. 校验示例数据并导出事实核对清单
python3 scripts/validate_review.py examples/sample-review.json --checklist

# 2. 初始化独立工作目录
python3 scripts/init_project.py ./my-2026-review

# 3. 编译网页端数据并构建
python3 scripts/generate_web_data.py examples/sample-review.json --web-dir ./my-2026-review/web
cd ./my-2026-review/web && npm install && npm run build && cd -

# 4. 生成微信公众号动态 SVG 长图、执行双版本合规审计并启动本地预览排版台
python3 scripts/build_wechat_svg.py examples/sample-review.json --out ./my-2026-review/wechat --serve --open
```

浏览器打开 `http://127.0.0.1:8765/preview.html` 后，点击**「一键复制正文到公众号」**，再粘贴到微信公众号编辑器即可完成排版。

## 目录结构

```text
annual-review-passport/
├── SKILL.md                 # Skill 主流程指令
├── README.md                # 本文件
├── LICENSE                  # MIT License
├── NOTICE.md                # 开源致谢
├── examples/
│   └── sample-review.json   # 通用示范数据（林墨 · 2026 年度复盘）
├── references/
│   ├── interview-guide.md   # 访谈式 & 文章导入式采集手册
│   ├── schema.md            # review.json 完整字段与字数安全线
│   ├── wechat-svg-rules.md  # 微信公众号 SVG 合规白名单
│   └── deploy-roadmap.md    # 本地交付与 Cloudflare Pages 发布规划
├── scripts/
│   ├── init_project.py      # 初始化用户独立工作目录
│   ├── validate_review.py   # 校验数据 + 导出事实确认清单
│   ├── generate_web_data.py # 生成网页 reviewData.ts + 同步本地图片
│   └── build_wechat_svg.py  # 生成公众号动态 SVG 长图 + 合规审计
└── templates/
    └── web-passport/        # 去个人化、无配音的 React + Vite 互动护照模板
```

## Roadmap

- [x] **Phase 1**：双端模板 Skill 化（访谈 / 文章导入 → `review.json` → 互动护照网页 + 公众号预览与一键复制排版台，纯矢量 0 裂图）
- [ ] **Phase 2（后续可选升级）**：集成 Cloudflare Pages 一键发布流程（自动部署并回填公众号「阅读原文」链接）
- [ ] **Phase 3**：多套主题配色预设（墨绿复古 / 暖杏纸感 / 极简黑白）

## 致谢

微信公众号渐进式 SVG 方案致谢 [Jane-xiaoer/xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg)（MIT License），详见 [NOTICE.md](./NOTICE.md)。

## License

[MIT](./LICENSE)
