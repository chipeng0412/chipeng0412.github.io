# 黄旨鹏 (Zhipeng Huang) — 图解式学术申请主页 (`adit.io` 风格 · 中英双语)

这是一个**零第三方 npm 依赖、原生支持 Markdown 与离线 LaTeX 数学公式（MathML）、自带中英双语即时切换与完整多页面跳转**的学术个人主页，专为保研/直博联系导师及海外/港澳新研究生申请设计。

## 1. 本地预览与构建

```bash
# 启动本地开发预览服务器（修改 content/ 下的 .md 或 .json 会自动重编译）
npm run dev
# 浏览器访问 http://127.0.0.1:4321

# 生成纯静态网页到 dist/ 目录
npm run build
```

## 2. 如何新增一门「课程记录」或一篇「学科图解文章」？

无需改动任何前端代码！只需在对应文件夹下新建一个 `.md` 文件：

- **新增学科理解文章**：在 `content/disciplines/` 下新建 `your-topic.md`
- **新增课程学习笔记**：在 `content/courses/` 下新建 `your-course.md`
- **修改个人简历 / 科研项目 / 获奖**：编辑 `content/profile.json`

### Markdown 模板示例（支持公式与直觉提示框）

```markdown
---
slug: linear-systems-note
order: 6
module_zh: 控制核心课
module_en: Core Control
badge_zh: 持续更新
badge_en: Active Log
title_zh: 线性系统理论学习札记
title_en: Notes on Linear Systems Theory
summary_zh: 一句话概括这门课的核心收获。
summary_en: One-sentence summary of what you learned and built.
topics_zh: [状态空间, 能控性, 观测器]
topics_en: [State Space, Controllability, Observer]
---
<!-- lang:zh -->
## 1. 核心物理直觉

支持行内公式 $\dot{x} = Ax + Bu$ 与独立公式块：

$$x(k+1) = G x(k) + H u(k)$$

> [!INTUITION]
> 使用 `INTUITION`、`KEY`、`PITFALL` 或 `TA` 可以生成带配色的图解提示卡片！

<!-- lang:en -->
## 1. Core Physical Intuition

Write your English version here (if omitted, the Chinese note displays automatically in both modes).
```

## 3. 免费部署上线（发给导师点击访问）

本项目已内置 `.github/workflows/deploy.yml`：
1. 在你的 GitHub（`github.com/chipeng0412`）新建仓库 `chipeng0412.github.io`；
2. 将本目录代码推送到 `main` 分支，并在仓库 `Settings -> Pages -> Build and deployment` 选择 **GitHub Actions**；
3. 几十秒后即可通过 `https://chipeng0412.github.io` 全球访问！
