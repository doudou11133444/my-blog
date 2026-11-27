/* 博客文章：新增一篇就往数组里加一个对象，content 支持简易 Markdown */
window.POSTS = [
  {
    slug: "hello-lumen",
    title: "你好，Lumen Hub",
    date: "2026-11-27",
    tags: ["随笔", "建站"],
    content: `## 为什么要做这个站

我想要一个**打开就能用**的个人主页：既能写博客，也能当每天的起始页。

- 不需要构建工具，双击 index.html 就能运行
- 数据存在浏览器 localStorage 里，不依赖后端
- 可以直接部署到 GitHub Pages

> 先做出来，再慢慢改。`
  },
  {
    slug: "frontend-notes",
    title: "原生 JavaScript 写单页应用的笔记",
    date: "2026-11-20",
    tags: ["前端", "笔记"],
    content: `## 路由

用 \`hashchange\` 事件监听地址栏 # 后面的变化，再根据路径渲染不同视图。

## 状态

小项目直接用 \`localStorage\` 保存待办、书签和便签，读写时做一次 JSON 解析即可。

## 安全

渲染用户输入前先转义 HTML，避免 XSS。`
  },
  {
    slug: "weekly-plan",
    title: "我的每周计划方法",
    date: "2026-11-12",
    tags: ["效率"],
    content: `## 三件事原则

每周只定三件最重要的事，写进中控台的待办里。

1. 周一列计划
2. 周三检查进度
3. 周日复盘

做完一件划掉一件，比列一长串清单更容易坚持。`
  }
];
