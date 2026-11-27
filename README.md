# my-blog · Lumen Hub

一个零依赖的个人博客与中控台，包含文章浏览、待办、书签、速记和深浅色主题。双击 `index.html` 即可使用，无需构建工具或后端。

仓库地址：<https://github.com/doudou11133444/my-blog>

## 预览

![首页截图](docs/home.png)

## 功能

- **中控台**：实时时钟、待办事项、常用书签、速记笔记，数据存在浏览器 localStorage
- **博客**：文章列表、标签搜索、简易 Markdown 渲染
- **深浅色切换**：跟随系统或手动切换，刷新后保持
- **纯静态**：全部代码在 `assets/` 下，无任何外部依赖

## 目录结构

```
index.html          主页面
assets/
  config.js         站点配置（标题、简介、默认书签）
  posts.js          博客文章数据
  app.js            路由、组件、渲染逻辑
  style.css         样式（含深色模式）
LICENSE             MIT
```

## 使用

1. 克隆仓库
2. 双击 `index.html` 或部署到任意静态托管（GitHub Pages、Netlify 等）
3. 编辑 `assets/config.js` 修改站点信息
4. 在 `assets/posts.js` 中添加新文章

## 部署到 GitHub Pages

1. 进入仓库 Settings > Pages
2. Source 选 `main` 分支根目录
3. 保存后等待几分钟即可访问

## 许可证

[MIT](LICENSE)

