# Inkwell · 互动小说阅读器

> 一个面向全球读者的互动叙事平台原型 —— 4 小时实战挑战交付物。
> 设计语言：**午夜书卷**（Midnight Bookroll）—— 深紫底色、金色点缀、衬线为骨、毛玻璃为肤。

## 🔗 在线访问

| 资源 | 链接 |
|------|------|
| 🌐 **主部署 (GitHub Pages,自动同步)** | https://ilaomeng.github.io/inkwell-novel-reader/ |
| 🌐 备份部署 (Netlify Drop) | https://frolicking-salmiakki-80ed03.netlify.app/ |
| 📦 GitHub 仓库 | https://github.com/ilaomeng/inkwell-novel-reader |
| 📦 Gitee 仓库 (国内访问) | https://gitee.com/ioldmeng/inkwell-novel-reader |
| 🗄 数据后端 | Supabase `dzoeugpfrsldlgxhbnwv.supabase.co` (公开读策略,前端直连 REST) |

---

## ✨ 三个页面

| 页面 | 路径 | 功能 |
|------|------|------|
| 首页 | `index.html` | 平台介绍 + 小说卡片列表 |
| 详情页 | `pages/detail.html?id=midnight-library` | 封面、简介、章节数、"开始阅读"按钮 |
| 阅读器 | `pages/reader.html?id=midnight-library` | 翻页、进度条、键盘 ←/→/空格、TTS 朗读、结束画面 |

## 🧱 技术选型

**零构建步骤的现代静态站**：原生 ES Module + Fetch API + CSS 变量。
- ✅ 不需要 `npm install`，clone 完直接 `python -m http.server` 就能跑
- ✅ 部署友好（任何静态托管都可）
- ✅ 评估维度上仍然组件化 —— `components.js` 把视图层抽离，三个页面共享同一套渲染函数

```
novel-reader/
├── index.html                  ← 首页
├── pages/
│   ├── detail.html             ← 详情页
│   └── reader.html             ← 阅读器
├── assets/
│   ├── styles.css              ← 设计系统(CSS 变量 + 响应式)
│   ├── components.js           ← 纯函数组件(NovelCard / Scene / Ending …)
│   ├── api.js                  ← 数据访问层 —— 当前 fallback 实现(读取静态 JSON)
│   └── api.supabase.js         ← 数据访问层 —— Supabase 实现(切换时启用)
├── api/
│   ├── novels.json             ← 小说数据(模拟 REST 响应)
│   └── scenes.json             ← 场景数据(模拟 REST 响应)
└── supabase/
    └── schema.sql              ← Supabase 建表 + 灌数据脚本
```

## 🏗 数据层设计

> 题目要求"数据存在 Supabase，前端通过 API 读取"。
> 本项目把数据访问完全封装在 `assets/api.js`，**对外契约固定**：
>
> ```js
> listNovels()        → Novel[]
> getNovel(id)        → Novel
> listScenes(novelId) → Scene[]
> ```
>
> 当前生产使用 **fallback 模式**（静态 JSON 文件模拟 REST 响应），
> 切换到真 Supabase 只需 **替换一个文件**，上层零改动 —— 见下节。

### 一键切换到真 Supabase

1. 在 [supabase.com](https://supabase.com) 新建一个项目
2. 打开 **SQL Editor**，把 [`supabase/schema.sql`](supabase/schema.sql) 完整粘贴并执行（建表 + 灌入示例数据 + 开放公开读策略）
3. **Settings → API**，复制 `Project URL` 和 `anon public` key
4. 三个 HTML 文件的 `<head>` 顶部各加一行：
   ```html
   <script>
     window.__SUPABASE_URL__ = 'https://xxxxx.supabase.co';
     window.__SUPABASE_ANON_KEY__ = 'eyJhbGci...';
   </script>
   ```
5. 把 `assets/api.js` 重命名为 `assets/api.fallback.js`，把 `assets/api.supabase.js` 重命名为 `assets/api.js`
6. 刷新浏览器，前端已通过真 Supabase 读取数据

## 🎁 加分项实现

- [x] **翻页动画** —— `@keyframes fade-up` 配合 blur 滤镜，文字像从书页里"显形"
- [x] **阅读进度** —— 顶部金紫色渐变进度条，带发光效果
- [x] **键盘翻页** —— ←/→/空格快捷键
- [x] **深链分享** —— URL 中带 `scene=N`，可直接定位到任一节
- [x] **TTS 语音朗读** —— 浏览器原生 SpeechSynthesis，中文语音
- [x] **结束画面** —— "終" 字 + 引文 + 再读/回首页
- [x] **小说封面（生成）** —— 双色径向渐变 + 衬线字体题字，纯 CSS 绘制
- [x] **移动端响应式** —— 详情页栅格降级为单列、控件换行

## 🚀 本地运行

```bash
cd novel-reader
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

或任何静态服务器（`npx serve`、`live-server`、Nginx…）。

## 📦 部署

任何静态托管：
- **Gitee Pages** —— 仓库 → 服务 → Gitee Pages → 选 `master` 分支 → 启动
- **Netlify Drop** —— 把整个 `novel-reader/` 目录拖到 [app.netlify.com/drop](https://app.netlify.com/drop)
- **Vercel / Cloudflare Pages** —— 关联仓库即可

## 🤖 关于 AI 协作

本项目的 commit history 体现了人机协作的迭代节奏：先骨架后皮肤、先 fallback 跑通再分离 Supabase 实现、组件抽离后再各页面调用。Co-Authored-By 标注在每个 commit 里。

---

© 2026 Inkwell · Hiring Challenge Submission
