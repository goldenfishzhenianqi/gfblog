# goldenfish

goldenfish 的个人博客，使用 Next.js 16、MDX 与纯静态导出搭建，并部署在 GitHub Pages 上。

仓库地址：<https://github.com/goldenfishzhenianqi/gfblog>

部署后的地址：<https://goldenfishzhenianqi.github.io/gfblog/>

## 已包含的功能

- 首页、文章页、标签页、搜索页、关于页与自定义 404。
- Markdown / MDX 写作，frontmatter 管理标题、简介、日期、标签和草稿。
- 文章目录、当前章节高亮、阅读进度条与阅读时长。
- 站内搜索：支持标题、标签、简介和正文，权重排序，适合中文关键词。
- 深色模式：默认跟随系统，支持手动切换并在本地记住选择。
- RSS、sitemap、robots.txt 与基础 Open Graph / Twitter 元信息。
- 极简阅读风格，响应式布局，键盘操作与“减少动效”偏好支持。
- 桌面端文章页为三栏布局：左侧文章信息、中间正文、右侧目录。

## 环境要求

- Node.js 20.9 或更高版本（CI 使用 Node.js 22）。
- npm。

## 本地开发

```bash
npm install
npm run dev
```

打开 <http://localhost:3000>。

其他命令：

```bash
npm run build      # 生成纯静态站点到 out/
npm run lint       # ESLint 检查
npm run typecheck  # TypeScript 类型检查
```

## 写一篇文章

在 `content/posts/` 下新建 `.mdx`（也支持 `.md`）文件。文件名就是文章地址里的 slug，建议使用小写英文和连字符，例如 `a-quiet-morning.mdx`。

```mdx
---
title: "一篇文章的标题"
description: "出现在首页、搜索和社交分享里的简介。"
date: "2026-12-29"
tags: ["随笔", "阅读"]
draft: false
---

正文从这里开始。

## 二级标题会进入文章目录

### 三级标题也会进入文章目录
```

Frontmatter 字段：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题。 |
| `date` | 是 | 发布日期，格式为 `YYYY-MM-DD`，建议加引号。 |
| `description` | 否 | 文章简介；不填时自动截取正文开头。 |
| `tags` | 否 | 标签数组，会自动生成标签页并参与搜索。 |
| `draft` | 否 | 设为 `true` 后文章不会出现在页面、搜索、RSS 和 sitemap 里。 |

写作提示：

- 正文直接从 Markdown 开始，不要重复写一级标题；页面会用 frontmatter 中的 `title` 生成 `<h1>`。
- 二级、三级标题会自动生成右侧目录。标题文字请保持唯一，避免锚点冲突。
- 图片放在 `public/images/` 下，在文章中写 `![图片说明](/images/photo.jpg)`，构建时会自动补上 GitHub Pages 子路径。
- 站内链接写 `/posts/另一篇文章/` 时会自动经过 Next.js 的 `Link` 并带上子路径；外链会在新窗口打开。
- 把 `draft` 设为 `true` 可以写草稿，准备好后再改成 `false`。

仓库里自带三篇已标明“示例文章”的内容，发布前请到 `content/posts/` 中修改或删除。

## 修改个人信息

站点名称、标语、简介、导航、GitHub 地址等集中在 `lib/site.ts`。

关于页的正文在 `app/about/page.tsx`。目前没有填写邮箱、头像或更多社交账号：关于页使用了一个字母 `g` 的圆形标记，页脚只展示 GitHub 与 RSS。需要时可以在 `lib/site.ts` 和关于页补充。

颜色、字体与排版变量在 `app/globals.css` 顶部；改主题主要改这里的 CSS Custom Properties。

## 部署到 GitHub Pages

仓库已经包含 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)。

首次部署前，只需要在 GitHub 仓库里操作一次：

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment** 下，把 **Source** 选为 **GitHub Actions**。
3. 把代码推送到 `main` 分支，或在 **Actions** 页面手动运行一次 “Deploy to GitHub Pages”。

工作流会：

1. 用 Node.js 22 安装依赖并构建。
2. 调用 `actions/configure-pages` 自动读取站点地址与子路径。
3. 把 `.next` 的静态导出结果 `out/` 上传并部署到 Pages。

因为账号 `goldenfishzhenianqi` 下的仓库名是 `gfblog`，默认站点是：

<https://goldenfishzhenianqi.github.io/gfblog/>

如果仓库还没推送到远端，可以这样操作：

```bash
git init -b main
git add .
git commit -m "Initial goldenfish blog"
git remote add origin https://github.com/goldenfishzhenianqi/gfblog.git
git push -u origin main
```

> 如果 **Pages** 里还没有启用 Actions 部署，`actions/configure-pages` 步骤可能会先失败。请先完成上面的 Source 设置，再重新运行工作流。

### 自定义域名

在 **Settings → Pages → Custom domain** 中设置域名。`configure-pages` 会自动给出新的 `base_url` 和 `base_path`，构建时会写入 `NEXT_PUBLIC_SITE_URL` 与 `NEXT_PUBLIC_BASE_PATH`，一般不需要改代码。

如果手动部署到别的平台，请在构建前设置：

```bash
NEXT_PUBLIC_SITE_URL=https://你的域名/子路径
NEXT_PUBLIC_BASE_PATH=/子路径   # 根域名部署时留空
```

## 项目结构

```text
app/                 页面、布局、全局样式、RSS / sitemap / robots
components/          页头、页脚、文章列表、目录、搜索、主题切换等
content/posts/       MDX 文章
lib/                 site 配置、文章读取与 Markdown 解析、搜索、元信息
public/              静态资源（.nojekyll、文章图片等）
.github/workflows/   GitHub Pages 自动部署
```

文章读取与搜索索引都在构建时完成，没有数据库，也没有运行时服务。

## 说明

- 站点内容（示例文章、关于页、个人简介）目前都是可替换的初始内容。
- 搜索是客户端纯前端逻辑，数据随搜索页一起在构建期生成；文章数量很大时，后续可以拆成按需加载的 JSON 索引。
- 当前没有评论、访客统计或后台管理；这些可以在现有静态结构上按需追加。
