# annual-review-passport

> **在线效果预览（Live Demo）**：[https://2026.5678.fun](https://2026.5678.fun)（桌面端 3D 翻书 + 移动端卡片手帐真实成品演示）

把你的年度复盘，一键做成**「互动手帐护照网页 + 微信公众号渐进式动态 SVG 长图」**。

## 效果截图

![经典墨绿手帐 · 互动护照封面](docs/screenshots/web-cover-forest.jpg)

| 暖杏纸感 · 跨页手帐与 12 枚年度印章 | 午夜靛蓝 · 可展开 3D 实践清单折页 |
| :---: | :---: |
| ![暖杏纸感跨页](docs/screenshots/web-spread-warm.jpg) | ![午夜靛蓝 3D 折页](docs/screenshots/web-spread-midnight.jpg) |
| **极简黑白红 · 年度总结与双印章** | **微信公众号预览与一键复制排版台** |
| ![极简黑白红总结页](docs/screenshots/web-spread-editorial.jpg) | ![公众号一键复制排版台](docs/screenshots/wechat-workbench.jpg) |

**移动端可拖拽卡片视图（19 张卡片 · 4 套配色）：**

| 经典墨绿 · 封面 | 暖杏纸感 · 故事开场 | 午夜靛蓝 · 核心突破 | 极简黑白红 · 来年彩蛋 |
| :---: | :---: | :---: | :---: |
| ![移动端封面](docs/screenshots/web-mobile-1-cover.jpg) | ![移动端开场](docs/screenshots/web-mobile-2-opening.jpg) | ![移动端突破](docs/screenshots/web-mobile-3-breakthrough.jpg) | ![移动端彩蛋](docs/screenshots/web-mobile-4-egg.jpg) |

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

## 4 套内置配色主题（双端同源）

配色定义统一维护在 `themes/palettes.json`，**互动网页**与**公众号动态 SVG** 同步切换，网页端右上角还提供调色盘按钮支持实时预览换色：

| 主题 ID | 名称 | 视觉气质 | 适用复盘类型 |
|---|---|---|---|
| `forest-passport` | 经典墨绿手帐（默认） | 墨绿切割垫 + 藏青皮革 + 撞色纸页 | 职场 / AI / 工具流复盘 |
| `warm-journal` | 暖杏纸感 | 胡桃木桌面 + 酒红布纹 + 暖杏纸张 | 生活 / 读书 / 成长随笔 |
| `midnight-studio` | 午夜靛蓝 | 深海靛蓝底垫 + 曜夜封面 + 青蓝对比 | 工程师 / 独立开发者 / 产品 |
| `editorial-mono` | 极简黑白红 | 炭灰印刷台 + 哑光黑封面 + 朱砂红 | 设计师 / 写作者 / 极简杂志风 |

在 `review.json` 的 `meta.theme` 中填入对应 ID，或在生成公众号长图时传入 `--theme <id>`（运行 `python3 scripts/build_wechat_svg.py --list-themes` 可查看全部选项）。

## 跨平台安装（支持所有主流 Agent）

本 Skill 遵循通用的 `SKILL.md` 开放规范，不绑定单一平台：

### 方式 1：通用 CLI 一键安装（推荐）

```bash
npx skills add xj-bear/annual-review-passport
```

### 方式 2：使用内置零依赖安装脚本

先克隆仓库后执行 `scripts/install_skill.py`（支持用户全局或单项目安装、复制或软链）：

```bash
git clone https://github.com/xj-bear/annual-review-passport.git
cd annual-review-passport

# 安装到通用开放目录 ~/.agents/skills/
python3 scripts/install_skill.py --target agents

# 一键安装到全部主流 Agent 全局目录
python3 scripts/install_skill.py --target all

# 或指定单个平台（claude / codex / cursor / windsurf / antigravity / agents）
python3 scripts/install_skill.py --target claude
```

### 方式 3：各平台目录对照表

| Agent 平台 | 用户全局目录 | 项目级目录 |
|---|---|---|
| 通用开放标准 | `~/.agents/skills/annual-review-passport` | `.agents/skills/annual-review-passport` |
| Claude Code | `~/.claude/skills/annual-review-passport` | `.claude/skills/annual-review-passport` |
| OpenAI Codex | `~/.codex/skills/annual-review-passport` | `.codex/skills/annual-review-passport` |
| Cursor | `~/.cursor/skills/annual-review-passport` | `.cursor/skills/annual-review-passport` |
| Windsurf | `~/.codeium/windsurf/skills/annual-review-passport` | `.windsurf/skills/annual-review-passport` |
| Antigravity / Gemini | `~/.gemini/config/skills/annual-review-passport` | `.agents/skills/annual-review-passport` |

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
│   ├── install_skill.py     # 跨平台 Agent 一键安装脚本
│   ├── init_project.py      # 初始化用户独立工作目录
│   ├── validate_review.py   # 校验数据 + 导出事实确认清单
│   ├── generate_web_data.py # 生成网页 reviewData.ts + 同步本地图片
│   └── build_wechat_svg.py  # 生成公众号动态 SVG 长图 + 合规审计 + 预览台
├── themes/
│   └── palettes.json        # 4 套双端同源配色主题定义
└── templates/
    └── web-passport/        # 去个人化、无配音的 React + Vite 互动护照模板
```

## Roadmap

- [x] **Phase 1**：双端模板 Skill 化（访谈 / 文章导入 → `review.json` → 互动护照网页 + 公众号预览与一键复制排版台，纯矢量 0 裂图）
- [x] **Phase 2**：通用 Agent 跨平台安装支持 + 4 套双端同步配色主题预设（网页端支持实时换色）
- [ ] **Phase 3（后续可选升级）**：集成 Cloudflare Pages 一键发布流程（自动部署并回填公众号「阅读原文」链接）

## 致谢

微信公众号渐进式 SVG 方案致谢 [Jane-xiaoer/xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg)（MIT License），详见 [NOTICE.md](./NOTICE.md)。

## License

[MIT](./LICENSE)
