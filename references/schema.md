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

## 各槽位防溢出字数安全线（全 9 屏）

> 宽度单位说明：汉字/全角字符算 `1.0` 单位，空格算 `0.32`，其他半角英文/数字算 `0.58`。**全部 SVG 渲染字段已 100% 绑定显式 `maxw` 与 `scripts/limits.py` 校验**（未传 `maxw` 会直接抛错），校验器与构建器共享同一份阈值。`validate_review.py` 按此单位校验：**超出推荐值报 `[WARN]`，超出校验阻断上限报 `[ERROR]`**。

下面列出最易踩坑的高频字段（完整 60+ 项阈值见 `scripts/limits.py`）：

| 所属屏 / 字段 | 推荐视觉宽度（`WARN` 线） | 校验阻断上限（`ERROR` 线） | 超出后果 / 兜底策略 |
|---|---|---|---|
| **meta** `meta.title` | ≤ 28 字 | —（> 36 字强提示 `WARN`） | 公众号标题折行过长 |
| **meta** `meta.digest` | **≤ 54 字** | **54 字（硬上限）** | 微信草稿后台截断或拒绝 |
| **通用** `*.chapterLabel` | ≤ 14 | ≤ 18 | 胶囊宽度上限 `680px` |
| **屏 1** `opening.stampsTitle` | ≤ 22 | ≤ 28 | 标题字号自动缩小 |
| **屏 1** `opening.stamps[i].title` | ≤ 5.2（网页 72px 圆章 ≤ 5 汉字最佳） | ≤ 6.5 | 网页端圆章易折三行、SVG 印章标题挤压 |
| **屏 1** `opening.stamps[i].tag` | ≤ 6 | ≤ 8.5 | 英文胶囊溢边 |
| **屏 2** `origin.introLines[i]` | ≤ 13 | ≤ 16 | 起点说明卡右缘逼近 |
| **屏 2** `origin.badges[i]` | ≤ 7 | ≤ 9 | 胶囊按钮内文字缩小 |
| **屏 2** `origin.steps[i].title` | ≤ 7 | ≤ 9.5 | 6 步路径卡片标题缩小 |
| **屏 2** `origin.steps[i].desc` | **≤ 13**（单行最佳） | **≤ 25.5**（与 2 行 × 13.5 容量对齐） | 按词边界自动折 2 行；超过 2 行截断加 `…` 并写入 `build-report.json` |
| **屏 3** `breakthrough.trackTitle` | ≤ 16 | ≤ 22 | 绑定 `maxw=720px`，避让右侧 `LOOP ↺` |
| **屏 3** `breakthrough.receiptItems[i][0]` | ≤ 9.5 | ≤ 12 | 小票左侧项目名挤压数值 |
| **屏 3** `breakthrough.receiptItems[i][1]` | ≤ 6.5 | ≤ 8.5 | 小票右侧数值溢边 |
| **屏 3** `breakthrough.wechatMetrics[i].label` | ≤ 9 | ≤ 12 | 指标卡标题字号缩小 |
| **屏 3** `breakthrough.wechatMetrics[i].sub` | ≤ 15 | ≤ 19 | 指标卡副标题过挤 |
| **屏 3** `breakthrough.nodes[i].title` | ≤ 7 | ≤ 9 | 4 步循环赛道卡标题缩小 |
| **屏 3** `breakthrough.nodes[i].descLines[j]` | ≤ 8 | ≤ 10 | 赛道小卡说明挤压 |
| **屏 4** `system.visas[i].title` | ≤ 8 | ≤ 10 | 签证卡标题字号缩小 |
| **屏 4** `system.visas[i].subLines[j]` | ≤ 11 | ≤ 14 | 签证卡说明折行/压边 |
| **屏 5** `rhythm.legendAuto` / `legendHuman` | ≤ 5.5 / ≤ 9 | ≤ 7.5 / ≤ 13 | 绑定 `126px` / `260px` 避让撞车 |
| **屏 5** `rhythm.pipeline[i].label` | ≤ 6.5 | ≤ 8.5 | 柱状图底部标签互相逼近 |
| **屏 5** `rhythm.pipeline[i].shortLabel` | ≤ 4 | ≤ 5.5 | 移动端/柱底短标签挤压 |
| **屏 5** `rhythm.pipeline[i].sub` | ≤ 8 | ≤ 10.5 | 柱状图副标签变小 |
| **屏 5** `rhythm.note` | ≤ 26 | ≤ 34 | 底部总结条文字缩得过小 |
| **屏 6** `life.advisors[i].tag` / `name` | ≤ 6.5 / ≤ 9 | ≤ 8.5 / ≤ 12 | 胶囊 `124px` / 暗卡标题防溢边 |
| **屏 6** `life.advisors[i].lines[j]` | ≤ 14 | ≤ 17 | 暗色卡片单行逼近右边框 |
| **屏 6** `life.happyItems[i][j]` | ≤ 13 | ≤ 16 | 勾选列表文字挤压 |
| **屏 7** `archive.tagsTitle` | ≤ 22 | ≤ 28 | 绑定 `maxw=880px` |
| **屏 7** `archive.stats[i].label` | ≤ 7 | ≤ 9 | 统计三联卡标题挤压 |
| **屏 7** `archive.stats[i].sub` | ≤ 10 | ≤ 13 | 统计三联卡副标题过挤 |
| **屏 7** `archive.tags[i].tag` | ≤ 11 | ≤ 14 | 标签卡标题折行不齐 |
| **屏 7** `archive.tags[i].desc` | **≤ 13.5**（单行最佳） | **≤ 26.5**（与 2 行 × 14.0 容量对齐） | 按词边界自动折 2 行；超过 2 行截断加 `…` 并写入 `build-report.json` |
| **屏 8** `summary.closingTitle` | ≤ 14 | ≤ 19 | 绑定 `maxw=852px` |
| **屏 8** `summary.metrics[i].sub` | ≤ 16 | ≤ 20 | 汇总横幅副文案挤压胶囊 |
| **屏 8** `summary.metrics[i].pill` | ≤ 7 | ≤ 9 | 右侧白色胶囊内文字缩小 |
| **屏 8** `summary.closingLines[i]` | ≤ 19 | ≤ 23 | 封底寄语过宽触发缩小 |
| **屏 8** `backCover.eggFortunes[i].lines[j]` | ≤ 18 | ≤ 22 | 彩蛋签卡片内文字逼近边框 |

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
