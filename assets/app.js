(function () {
  "use strict";
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $("#app");
  const SITE = window.SITE || {};
  const POSTS = (window.POSTS || []).slice().sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- 工具函数 ---------- */
  function esc(str) {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(str).replace(/[&<>"']/g, c => map[c]);
  }
  function safeUrl(url) {
    try {
      const u = new URL(url, location.href);
      return ["http:", "https:"].includes(u.protocol) ? u.href : "#";
    } catch (e) { return "#"; }
  }
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem("lumen:" + key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) { localStorage.setItem("lumen:" + key, JSON.stringify(value)); }
  };

  /* ---------- 简易 Markdown ---------- */
  function inline(text) {
    return esc(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }
  function markdown(src) {
    const lines = String(src).split(/\r?\n/);
    let html = "", list = null;
    const closeList = () => { if (list) { html += "</" + list + ">"; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      let m;
      if ((m = line.match(/^(#{2,4})\s+(.*)$/))) {
        closeList(); const level = m[1].length; html += "<h" + level + ">" + inline(m[2]) + "</h" + level + ">";
      } else if ((m = line.match(/^>\s+(.*)$/))) {
        closeList(); html += "<blockquote>" + inline(m[1]) + "</blockquote>";
      } else if ((m = line.match(/^\d+\.\s+(.*)$/))) {
        if (list !== "ol") { closeList(); list = "ol"; html += "<ol>"; }
        html += "<li>" + inline(m[1]) + "</li>";
      } else if ((m = line.match(/^[-*]\s+(.*)$/))) {
        if (list !== "ul") { closeList(); list = "ul"; html += "<ul>"; }
        html += "<li>" + inline(m[1]) + "</li>";
      } else if (line === "") {
        closeList();
      } else {
        closeList(); html += "<p>" + inline(line) + "</p>";
      }
    }
    closeList();
    return html;
  }

  /* ---------- 中控台组件 ---------- */
  function clockWidget(el) {
    const tick = () => {
      const now = new Date();
      const pad = n => String(n).padStart(2, "0");
      const time = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
      const days = ["日", "一", "二", "三", "四", "五", "六"];
      const date = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " 周" + days[now.getDay()];
      el.innerHTML = "<div class=\"clock-time\">" + time + "</div><div class=\"clock-date\">" + date + "</div>";
    };
    tick();
    const id = setInterval(tick, 1000);
    window.addEventListener("hashchange", () => clearInterval(id), { once: true });
  }

  function todoWidget(el) {
    const render = () => {
      const items = store.get("todos", []);
      const list = items.map((t, i) =>
        "<li class=\"" + (t.done ? "done" : "") + "\">" +
        "<label><input type=\"checkbox\" data-i=\"" + i + "\"" + (t.done ? " checked" : "") + "> " +
        "<span>" + esc(t.text) + "</span></label>" +
        "<button class=\"del\" data-i=\"" + i + "\" aria-label=\"删除\">×</button></li>"
      ).join("");
      el.innerHTML =
        "<form class=\"todo-form\"><input id=\"todo-in\" maxlength=\"120\" placeholder=\"添加待办，回车确认\" autocomplete=\"off\"></form>" +
        "<ul class=\"todo-list\">" + (list || "<li class=\"empty\">暂无待办</li>") + "</ul>";
      const form = $(".todo-form", el);
      form.addEventListener("submit", e => {
        e.preventDefault();
        const input = $("#todo-in", el);
        const text = input.value.trim();
        if (!text) return;
        items.push({ text, done: false });
        store.set("todos", items); render();
      });
      el.querySelectorAll("input[type=checkbox]").forEach(cb =>
        cb.addEventListener("change", () => { items[+cb.dataset.i].done = cb.checked; store.set("todos", items); render(); }));
      el.querySelectorAll(".del").forEach(btn =>
        btn.addEventListener("click", () => { items.splice(+btn.dataset.i, 1); store.set("todos", items); render(); }));
    };
    render();
  }

  function bookmarkWidget(el) {
    const render = () => {
      let items = store.get("bookmarks", null);
      if (items === null) { items = (SITE.defaultLinks || []).slice(); store.set("bookmarks", items); }
      const list = items.map((b, i) =>
        "<li><a href=\"" + safeUrl(b.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(b.name) + "</a>" +
        "<button class=\"del\" data-i=\"" + i + "\" aria-label=\"删除\">×</button></li>"
      ).join("");
      el.innerHTML =
        "<form class=\"bm-form\"><input id=\"bm-name\" maxlength=\"40\" placeholder=\"名称\" autocomplete=\"off\">" +
        "<input id=\"bm-url\" maxlength=\"300\" placeholder=\"https://\" autocomplete=\"off\">" +
        "<button type=\"submit\">添加</button></form>" +
        "<ul class=\"bm-list\">" + (list || "<li class=\"empty\">暂无书签</li>") + "</ul>";
      $(".bm-form", el).addEventListener("submit", e => {
        e.preventDefault();
        const name = $("#bm-name", el).value.trim();
        const url = $("#bm-url", el).value.trim();
        if (!name || !url) return;
        if (safeUrl(url) === "#") { alert("请输入 http(s) 开头的网址"); return; }
        items.push({ name, url }); store.set("bookmarks", items); render();
      });
      el.querySelectorAll(".del").forEach(btn =>
        btn.addEventListener("click", () => { items.splice(+btn.dataset.i, 1); store.set("bookmarks", items); render(); }));
    };
    render();
  }

  function noteWidget(el) {
    const ta = document.createElement("textarea");
    ta.className = "note-area";
    ta.maxLength = 5000;
    ta.placeholder = "随手记，自动保存在本地…";
    ta.value = store.get("note", "");
    ta.addEventListener("input", () => store.set("note", ta.value));
    el.innerHTML = "";
    el.appendChild(ta);
  }

  /* ---------- 视图 ---------- */
  function card(title, bodyId, cls) {
    return "<section class=\"card " + (cls || "") + "\"><h2>" + esc(title) + "</h2><div id=\"" + bodyId + "\"></div></section>";
  }

  function viewHome() {
    app.innerHTML =
      "<section class=\"hero\"><h1>你好，欢迎来到 " + esc(SITE.title || "Lumen Hub") + "</h1>" +
      "<p>" + esc(SITE.bio || "") + "</p></section>" +
      "<div class=\"grid\">" +
      card("此刻", "w-clock", "clock") +
      card("待办", "w-todo") +
      card("常用书签", "w-bm") +
      card("速记", "w-note") +
      "</div>";
    clockWidget($("#w-clock"));
    todoWidget($("#w-todo"));
    bookmarkWidget($("#w-bm"));
    noteWidget($("#w-note"));
  }

  function viewBlog(query) {
    const q = (query || "").trim().toLowerCase();
    const matched = POSTS.filter(p =>
      !q || p.title.toLowerCase().includes(q) || p.tags.join(" ").toLowerCase().includes(q));
    const cards = matched.map(p =>
      "<a class=\"post-card\" href=\"#/post/" + esc(p.slug) + "\">" +
      "<time>" + esc(p.date) + "</time><h2>" + esc(p.title) + "</h2>" +
      "<p class=\"tags\">" + p.tags.map(t => "<span>" + esc(t) + "</span>").join("") + "</p></a>"
    ).join("");
    app.innerHTML =
      "<section class=\"page-head\"><h1>博客</h1>" +
      "<input id=\"search\" type=\"search\" maxlength=\"80\" placeholder=\"搜索标题或标签\" value=\"" + esc(query || "") + "\"></section>" +
      "<div class=\"post-list\">" + (cards || "<p class=\"empty\">没有匹配的文章</p>") + "</div>";
    $("#search").addEventListener("input", e => {
      const next = e.target.value.trim();
      history.replaceState(null, "", next ? "#/blog?q=" + encodeURIComponent(next) : "#/blog");
      viewBlog(next);
      const box = $("#search"); box.focus(); box.setSelectionRange(box.value.length, box.value.length);
    });
  }

  function viewPost(slug) {
    const post = POSTS.find(p => p.slug === slug);
    if (!post) { app.innerHTML = "<section class=\"page\"><h1>找不到这篇文章</h1><p><a href=\"#/blog\">返回博客</a></p></section>"; return; }
    app.innerHTML =
      "<article class=\"page post\">" +
      "<p class=\"back\"><a href=\"#/blog\">← 返回博客</a></p>" +
      "<time>" + esc(post.date) + "</time><h1>" + esc(post.title) + "</h1>" +
      "<p class=\"tags\">" + post.tags.map(t => "<span>" + esc(t) + "</span>").join("") + "</p>" +
      "<div class=\"content\">" + markdown(post.content) + "</div></article>";
  }

  function viewAbout() {
    app.innerHTML =
      "<section class=\"page\"><h1>关于</h1>" +
      "<p>" + esc(SITE.title || "Lumen Hub") + " 是一个零依赖的个人博客与中控台，作者 " + esc(SITE.owner || "") + "。</p>" +
      "<p>文章写在 assets/posts.js，站点信息写在 assets/config.js。待办、书签和速记只保存在当前浏览器。</p>" +
      "<p>开源协议：MIT。</p></section>";
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    const saved = store.get("theme", null);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#theme-toggle");
    if (btn) btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("theme", next);
    });
  }

  /* ---------- 路由 ---------- */
  function setActiveNav(name) {
    document.querySelectorAll("nav a[data-nav]").forEach(a =>
      a.classList.toggle("active", a.getAttribute("data-nav") === name));
  }

  function router() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = hash.split("?");
    const parts = path.split("/").filter(Boolean);
    window.scrollTo(0, 0);
    if (parts[0] === "post" && parts[1]) {
      viewPost(decodeURIComponent(parts[1])); setActiveNav("blog");
    } else if (parts[0] === "blog") {
      const params = new URLSearchParams(qs || "");
      viewBlog(params.get("q") || ""); setActiveNav("blog");
    } else if (parts[0] === "about") {
      viewAbout(); setActiveNav("about");
    } else {
      viewHome(); setActiveNav("home");
    }
    if (app && app.focus) app.focus({ preventScroll: true });
  }

  /* ---------- 启动 ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  initTheme();
  window.addEventListener("hashchange", router);
  router();
})();
