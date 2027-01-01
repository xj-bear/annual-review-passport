# 统一数据源 `review.json` 字段与字数安全线

同一份 `review.json` 会同时驱动：
- 互动护照网页（`templates/web-passport/`，10 个跨页 + 19 张移动卡片）
- 微信公众号动态 SVG 长图（`scripts/build_wechat_svg.py`，8 或 9 屏）

完整可运行样例见：[sample-review.json](../examples/sample-review.json)。

---

## 顶层结构速览

| 顶层键 | 对应内容 | 关键数量要求 |
|---|---|---|
| `meta` | 作者信息、年份、标题、微信摘要、一句话总结、主页链接、配色 `theme` | `meta.digest` **≤ 54 字（硬上限）**；`meta.theme` 可选：`forest-passport` / `warm-journal` / `midnight-studio` / `editorial-mono` |
| `assets` | 全部图片路径（个人照片/二维码/贴纸均可选） | 留空自动降级为手帐矢量卡片 |
| `cover` | 封面烫银标题、副标题、侧边探头标签、边缘穿孔代号 | `titleLines` 固定 2 行 |
| `opening` | 01 故事开场：3 张身份卡 + MRZ 码 + 12 枚印章 | `stamps` 固定 **12 项** |
| `origin` | 02 起点与转弯：大数字 + 2 条转折便签 + 6 步折页清单 | `pivotNotes` **2 项**、`steps` **6 项** |
| `breakthrough` | 03 核心突破：踩坑小票 + 前后对比卡 + 4 步循环赛道 | `nodes` **4 项**、`receiptItems` **4 项** |
| `system` | 04 顺手工具箱：金句 + 2×2 锯齿签证贴 | `visas` **4 项** |
| `rhythm` | 05 写作与节奏：24h 时钟 + 连续数据 + 5 步柱状图 | `pipeline` **5 项**、`wechatStats` **3 项** |
| `life` | 06 生活与状态：支持角色 Tab + 4 件开心小事 | `advisors` **2–4 项**、`happyGroups` **2 组** |
| `summary` | 07 年度总结：3 个大数字横幅 + 寄语 + 双印章 | `metrics` **3 项** |
| `archive` | 08 个人档案/标签墙（可设 `enabled: false` 关闭 SVG 第 7 屏） | `stats` **3 项**、`tags` **8 项** |
| `backCover` | 09 封底：可选视频 URL + 点阵礼物盒彩蛋签 + 页脚 CTA | `eggFortunes` **≥ 1 项（建议 3 项）** |
| `fullArticle` | 完整原文抽屉（保留用户原话） | 任意段落数 |

---

## 各槽位防溢出字数安全线

| 字段 | 建议字数 | 超出后果 |
|---|---|---|
| `meta.title` | ≤ 32 字 | 公众号标题折行过长 |
| `meta.digest` | **≤ 54 字** | 微信草稿 API 直接拒绝 |
| `opening.stamps[i].title` | ≤ 6 字 | 圆形印章内折成三行 |
| `opening.stamps[i].tag` | ≤ 8 字符 | 英文胶囊溢边 |
| `origin.steps[i].title` | ≤ 8 字 | 路径节点卡标题缩小 |
| `system.visas[i].title` | ≤ 9 字 | 签证卡字号自动缩小 |
| `rhythm.pipeline[i].shortLabel` | ≤ 5 字 | 柱状图底部标签互相挤压 |
| `rhythm.pipeline[i].label` | ≤ 10 字 | SVG 柱状图下方文字变小 |
| `archive.tags[i].tag` | ≤ 14 字 | 标签折行不齐 |

---

## 配图降级规则（`assets`）

全部用户配图都是**可选的**：
- `portraitPhoto`（01 页肖像）
- `originPhoto`（02 页起点图）
- `writingPhoto`（05 页明信片图）
- `lifePhoto`（06 页生活图）
- `qrCode`（08 页二维码，仅网页端展示）
- `footerBanner`（公众号底部可选图片）

**放图方式**：把本地 `.jpg` / `.png` 放进 `<target_dir>/assets/`，在 `review.json` 写裸文件名（如 `"portrait.jpg"`）。留空 `""` 时，网页和公众号 SVG 两端都会自动画出风格一致的手帐矢量卡片，不会出现裂图。

**内置通用装饰**：`iso-archive.png`、`sticker-storybook.png`、`sticker-workflow.png`、`sticker-context.png` 已随模板自带，无需用户准备。

**视频彩蛋（`backCover.videoUrl`）**：留空 `""` 时，封底自动隐藏「动画故事」Tab，直接默认展示「互动点阵礼物盒 + 抽签彩蛋」。
