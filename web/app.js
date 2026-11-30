"use strict";

const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
  );

// Render a service icon value: "ti:NAME" -> Tabler font icon, else emoji/text.
function iconHTML(icon) {
  if (!icon) return '<i class="ti ti-link"></i>';
  if (icon.slice(0, 3) === "ti:") return `<i class="ti ti-${esc(icon.slice(3))}"></i>`;
  return esc(icon);
}

// Curated picker sets.
const ICON_EMOJIS = ["🔗","🐙","▲","📐","✉️","📅","📝","💹","📈","📉","💰","🪙","🛒","🌐","🏠","⚙️","🔍","⭐","❤️","🔖","📁","☁️","⬇️","⬆️","💻","🧠","🤖","🚀","🔥","🏆","💼","🏦","✈️","🚗","🎵","🎬","📷","📚","📰","💬","📞","🔔","🔒","🔑","🎮","🎨","☕","🍔","🌙","☀️"];
const ICON_TABLER = ["brand-github","brand-google","brand-x","brand-twitter","brand-youtube","brand-instagram","brand-facebook","brand-linkedin","brand-tiktok","brand-figma","brand-notion","brand-slack","brand-discord","brand-telegram","brand-wechat","brand-spotify","brand-apple","brand-windows","brand-android","brand-chrome","brand-firefox","brand-vercel","brand-openai","brand-vscode","brand-docker","brand-git","brand-npm","brand-python","brand-golang","brand-react","mail","calendar","clock","home","settings","user","users","search","star","heart","bookmark","file","folder","cloud","download","upload","terminal","code","database","server","chart-bar","chart-line","wallet","coin","currency-dollar","building-bank","shopping-cart","world","map-pin","camera","photo","music","video","book","news","message-circle","phone","bell","lock","key","rocket","bulb","flame","trophy","briefcase","plane","car","robot","brain","device-laptop","device-desktop","device-mobile","link","external-link","calendar-event","checklist","notes","mail-opened","credit-card"];

function buildIconPanel(panel, item, onPick) {
  const search = el("input", "icon-search");
  search.type = "text";
  search.placeholder = "搜索图标（英文名）…";
  const grid = el("div", "icon-grid");
  const all = ICON_EMOJIS.map((e) => ({ tok: e, html: e, kw: "" }))
    .concat(ICON_TABLER.map((n) => ({ tok: "ti:" + n, html: `<i class="ti ti-${n}"></i>`, kw: n })));
  function render(filter) {
    const f = (filter || "").trim().toLowerCase();
    grid.innerHTML = "";
    all.filter((o) => !f || o.kw.indexOf(f) >= 0).slice(0, 300).forEach((o) => {
      const b = el("button", "icon-opt" + (item.icon === o.tok ? " sel" : ""), o.html);
      b.type = "button";
      b.title = o.kw || o.tok;
      b.onclick = () => {
        item.icon = o.tok;
        grid.querySelectorAll(".icon-opt").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        onPick();
        panel.hidden = true;
      };
      grid.appendChild(b);
    });
  }
  search.oninput = () => render(search.value);
  panel.appendChild(search);
  panel.appendChild(grid);
  render("");
}

function iconField(item) {
  const wrap = el("div", "set-field full");
  wrap.appendChild(el("label", null, "图标"));
  const preview = el("button", "icon-pick");
  preview.type = "button";
  const renderPreview = () => {
    preview.innerHTML = `<span class="icon-pick-ico">${iconHTML(item.icon)}</span><span class="icon-pick-cap">点击选择 · 支持 emoji 与图标库</span>`;
  };
  renderPreview();
  const panel = el("div", "icon-panel");
  panel.hidden = true;
  let built = false;
  preview.onclick = () => {
    if (!built) { buildIconPanel(panel, item, renderPreview); built = true; }
    panel.hidden = !panel.hidden;
  };
  wrap.appendChild(preview);
  wrap.appendChild(panel);
  return wrap;
}

const TAURI_GET_COMMANDS = {
  "/api/meta": "get_meta",
  "/api/projects": "get_projects",
  "/api/services": "get_services",
  "/api/stocks": "get_stocks",
  "/api/news": "get_news",
  "/api/config": "get_config",
  "/api/reload": "reload_config",
};

function tauriInvoke() {
  return window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke;
}

async function getJSON(url) {
  const invoke = tauriInvoke();
  if (invoke && TAURI_GET_COMMANDS[url]) {
    return invoke(TAURI_GET_COMMANDS[url]);
  }
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(url + " -> " + r.status);
  return r.json();
}

async function saveConfig(cfg) {
  const invoke = tauriInvoke();
  if (invoke) {
    return invoke("save_config", { config: cfg });
  }
  const r = await fetch("/api/config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cfg),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || "保存失败");
  return j;
}

async function reloadBackendConfig() {
  const invoke = tauriInvoke();
  if (invoke) {
    return invoke("reload_config").catch(() => {});
  }
  return fetch("/api/reload").catch(() => {});
}

function initDesktopChrome() {
  const invoke = tauriInvoke();
  if (!invoke) return;
  document.body.classList.add("is-desktop");
  const bar = $("#win-bar");
  if (bar) bar.hidden = false;

  const maxIcon = '<svg width="10" height="10" viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  const restoreIcon = '<svg width="10" height="10" viewBox="0 0 10 10"><rect x="1.5" y="3" width="5.5" height="5.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.15"/><path d="M3.2 3V2.2c0-.4.3-.7.7-.7h3.9c.4 0 .7.3.7.7v3.9c0 .4-.3.7-.7.7H7" fill="none" stroke="currentColor" stroke-width="1.15"/></svg>';

  const minBtn = $("#win-min");
  const maxBtn = $("#win-max");
  const closeBtn = $("#win-close");
  const toggleMax = () => {
    invoke("win_toggle_maximize").then((isMax) => {
      if (!maxBtn) return;
      maxBtn.innerHTML = isMax ? restoreIcon : maxIcon;
      maxBtn.title = isMax ? "还原" : "最大化";
    }).catch(() => {});
  };
  if (minBtn) minBtn.onclick = () => invoke("win_minimize").catch(() => {});
  if (maxBtn) maxBtn.onclick = toggleMax;
  if (closeBtn) closeBtn.onclick = () => invoke("win_close").catch(() => {});

  const isInteractive = (el) => !!(el && el.closest && el.closest("button, a, input, select, textarea"));
  [$("#win-drag"), $("#topbar")].forEach((zone) => {
    if (!zone) return;
    zone.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || isInteractive(e.target)) return;
      if (e.detail === 2) {
        toggleMax();
      } else {
        invoke("win_start_drag").catch(() => {});
      }
    });
  });
}

let STATE = { projects: [], services: [], stocks: [], news: [] };

// ---------- Skeleton loading markup ----------
const skLine = (w, h) => `<div class="skel sk-line" style="width:${w}${h ? ";height:" + h : ""}"></div>`;
const SKEL = {
  get projects() { return Array(3).fill(0).map(() => `<div class="sk-row">${skLine("38%")}${skLine("72%")}<div class="skel sk-bar"></div></div>`).join(""); },
  get services() { return `${skLine("22%", "10px")}<div class="sk-tiles">${Array(6).fill('<div class="skel sk-tile"></div>').join("")}</div>`; },
  get investments() { return `<div class="skel sk-num"></div>${skLine("42%")}${Array(3).fill(0).map(() => `<div class="sk-hold">${skLine("32%")}${skLine("20%")}</div>`).join("")}`; },
  get news() { return ["90%","74%","84%","68%","80%","60%"].map((w) => skLine(w)).join(""); },
};

// ---------- Clock ----------
function tickClock() {
  const d = new Date();
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const p = (n) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  const time = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  $("#clock").innerHTML =
    `<span class="c-num">${date}</span><span class="c-sep">·</span>` +
    `<span class="c-day">${days[d.getDay()]}</span><span class="c-sep">·</span>` +
    `<span class="c-num">${time}</span>`;
}

// ---------- Meta / greeting ----------
function greetingWord(h) {
  if (h >= 5 && h < 11) return "早上好";
  if (h >= 11 && h < 13) return "中午好";
  if (h >= 13 && h < 18) return "下午好";
  if (h >= 18 && h < 23) return "晚上好";
  return "夜深了";
}
const SUBLINES = [
  "从这里继续 →",
  "看看今天有什么进展",
  "新的一天，继续推进",
  "你关注的一切都在这里",
];
function applyStockColorScheme(scheme) {
  document.documentElement.dataset.stockColors = scheme === "us" ? "us" : "cn";
}
async function loadMeta() {
  let name = "";
  try {
    const m = await getJSON("/api/meta");
    name = m.name || "";
    document.title = m.title || "Dashboard";
    applyStockColorScheme(m.stock_color_scheme);
  } catch (e) {}
  const h = new Date().getHours();
  $("#title").textContent = greetingWord(h) + (name ? "，" + name : "");
  $("#subtitle").textContent = SUBLINES[Math.floor(Math.random() * SUBLINES.length)];
}

// ---------- Projects ----------
function timeAgo(iso) {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "";
  const s = (Date.now() - t) / 1000;
  if (s < 3600) return Math.round(s / 60) + " 分钟前";
  if (s < 86400) return Math.round(s / 3600) + " 小时前";
  return Math.round(s / 86400) + " 天前";
}

async function loadProjects() {
  const box = $("#projects");
  box.innerHTML = SKEL.projects;
  try {
    const list = await getJSON("/api/projects");
    STATE.projects = list || [];
    $("#projects-count").textContent = STATE.projects.length + " 个";
    box.innerHTML = "";
    if (!STATE.projects.length) { box.innerHTML = '<div class="empty">点右上角 ⚙ 添加项目。</div>'; return; }
    STATE.projects.forEach((p, i) => {
      const card = el("div", "project");
      const live = p.live || {};
      const subParts = [];
      if (live.last_commit_time) subParts.push(`最近提交 <b>${esc(timeAgo(live.last_commit_time))}</b>`);
      if (typeof live.open_issues === "number" && p.repo) subParts.push(`Issues <b>${live.open_issues}</b>`);
      if (typeof live.stars === "number" && p.repo) subParts.push(`★ <b>${live.stars}</b>`);
      const doneTodos = (p.todos || []).filter((t) => t.done).length;
      if ((p.todos || []).length) subParts.push(`待办 <b>${doneTodos}/${p.todos.length}</b>`);
      card.innerHTML =
        `<div class="project-top">
           <span class="project-name">${esc(p.name)}</span>
           ${p.status ? `<span class="project-status">${esc(p.status)}</span>` : ""}
         </div>
         ${p.description ? `<div class="project-desc">${esc(p.description)}</div>` : ""}
         <div class="bar"><i style="width:${Math.max(0, Math.min(100, p.progress || 0))}%"></i></div>
         <div class="project-sub">${subParts.join("")}</div>`;
      card.onclick = () => showProjectDetail(i);
      box.appendChild(card);
    });
  } catch (e) {
    box.innerHTML = '<div class="empty">加载失败。</div>';
  }
}

function showProjectDetail(i) {
  const p = STATE.projects[i];
  const live = p.live || {};
  const c = el("div");
  c.appendChild(el("h2", null, esc(p.name)));
  if (p.description) c.appendChild(el("p", "ov-sub", esc(p.description)));

  const row = el("div", "ov-row");
  const stat = (n, l) => `<div class="ov-stat"><div class="n">${n}</div><div class="l">${l}</div></div>`;
  let stats = stat((p.progress || 0) + "%", "进度");
  if (p.status) stats += stat(esc(p.status), "状态");
  if (p.repo) {
    if (typeof live.open_issues === "number") stats += stat(live.open_issues, "Open Issues");
    if (typeof live.stars === "number") stats += stat(live.stars, "Stars");
  }
  row.innerHTML = stats;
  c.appendChild(row);
  c.insertAdjacentHTML("beforeend", `<div class="ov-bar"><i style="width:${p.progress || 0}%"></i></div>`);

  if (p.repo && live.last_commit) {
    c.insertAdjacentHTML("beforeend",
      `<h3>最近提交 · ${esc(timeAgo(live.last_commit_time))}</h3>
       <div style="color:#ccc;font-size:14.5px">${esc(live.last_commit)}</div>`);
  }
  if (live.error) {
    c.insertAdjacentHTML("beforeend", `<div style="color:#ff6b6b;font-size:12px;margin-top:8px">GitHub: ${esc(live.error)}</div>`);
  }

  // Editable todos & milestones. View mode = check off only; edit mode = add /
  // delete / rename. Work on clones so STATE only updates after a save succeeds.
  const todos = (p.todos || []).map((t) => ({ text: t.text, done: !!t.done }));
  const miles = (p.milestones || []).map((m) => ({ label: m.label, done: !!m.done }));
  let editing = false;

  const head = el("div", "ck-head");
  head.appendChild(el("h3", null, "待办与里程碑"));
  const tools = el("div", "ck-tools");
  const status = el("span", "ov-save");
  const editBtn = el("button", "ck-edit");
  editBtn.type = "button";
  tools.append(status, editBtn);
  head.appendChild(tools);
  c.appendChild(head);

  const save = () => persistProjectMeta(i, todos, miles, status);

  const todoWrap = el("div");
  const mileWrap = el("div");
  c.append(todoWrap, mileWrap);

  function renderList(wrap, arr, key, label, placeholder) {
    wrap.innerHTML = "";
    wrap.appendChild(el("div", "ck-label", label));
    if (!arr.length && !editing) {
      wrap.appendChild(el("div", "ck-empty", "暂无，点「编辑」添加"));
      return;
    }
    arr.forEach((it, idx) => {
      const row = el("div", "ck-row");
      const box = el("button", "ck-box" + (it.done ? " done" : ""));
      box.type = "button";
      box.innerHTML = it.done ? '<i class="ti ti-check"></i>' : "";
      box.onclick = () => {
        it.done = !it.done;
        box.classList.toggle("done", it.done);
        box.innerHTML = it.done ? '<i class="ti ti-check"></i>' : "";
        const txt = row.querySelector(".ck-text");
        if (txt) txt.classList.toggle("done", it.done);
        save();
      };
      row.appendChild(box);
      if (editing) {
        const tx = el("input", "ck-input");
        tx.type = "text"; tx.value = it[key] || ""; tx.placeholder = placeholder;
        tx.oninput = () => { it[key] = tx.value; save(); };
        const del = el("button", "ck-del"); del.type = "button";
        del.innerHTML = '<i class="ti ti-trash"></i>';
        del.title = "删除";
        del.onclick = () => { arr.splice(idx, 1); renderAll(); save(); };
        row.append(tx, del);
      } else {
        row.appendChild(el("span", "ck-text" + (it.done ? " done" : ""), esc(it[key] || "")));
      }
      wrap.appendChild(row);
    });
    if (editing) {
      const add = el("button", "ck-add", "+ 添加");
      add.type = "button";
      add.onclick = () => { const o = { done: false }; o[key] = ""; arr.push(o); renderAll(); };
      wrap.appendChild(add);
    }
  }
  function renderAll() {
    editBtn.textContent = editing ? "完成" : "编辑";
    editBtn.classList.toggle("active", editing);
    renderList(todoWrap, todos, "text", "待办", "待办事项…");
    renderList(mileWrap, miles, "label", "里程碑", "里程碑…");
  }
  editBtn.onclick = () => { editing = !editing; renderAll(); };
  renderAll();

  if (p.url) c.insertAdjacentHTML("beforeend", `<a class="ov-link" href="${esc(p.url)}" target="_blank">打开项目 →</a>`);
  openOverlay(c);
}

let projSaveTimer = null;
function persistProjectMeta(i, todos, miles, statusEl) {
  if (statusEl) { statusEl.textContent = "保存中…"; statusEl.className = "ov-save"; }
  clearTimeout(projSaveTimer);
  projSaveTimer = setTimeout(async () => {
    try {
      const cfg = await getJSON("/api/config");
      if (!cfg.projects || !cfg.projects[i]) throw new Error("project not found");
      cfg.projects[i].todos = todos.filter((t) => (t.text || "").trim());
      cfg.projects[i].milestones = miles.filter((m) => (m.label || "").trim());
      await saveConfig(cfg);
      if (STATE.projects[i]) {
        STATE.projects[i].todos = cfg.projects[i].todos;
        STATE.projects[i].milestones = cfg.projects[i].milestones;
      }
      if (statusEl) { statusEl.textContent = "已保存"; statusEl.className = "ov-save ok"; setTimeout(() => { statusEl.textContent = ""; }, 1600); }
      loadProjects();
    } catch (e) {
      if (statusEl) { statusEl.textContent = "保存失败"; statusEl.className = "ov-save err"; }
    }
  }, 600);
}

// ---------- Services ----------
async function loadServices() {
  const box = $("#services");
  box.innerHTML = SKEL.services;
  try {
    const list = (await getJSON("/api/services")) || [];
    STATE.services = list;
    box.innerHTML = "";
    if (!list.length) { box.innerHTML = '<div class="empty">点右上角 ⚙ 添加服务入口。</div>'; return; }
    const groups = {};
    list.forEach((s) => { (groups[s.category || "其他"] = groups[s.category || "其他"] || []).push(s); });
    Object.keys(groups).forEach((cat) => {
      const g = el("div", "svc-group");
      g.appendChild(el("div", "svc-cat", esc(cat)));
      const tiles = el("div", "svc-tiles");
      groups[cat].forEach((s) => {
        const a = el("a", "svc");
        a.href = s.url; a.target = "_blank";
        a.innerHTML = `<span class="ico">${iconHTML(s.icon)}</span>
          <span class="txt"><b>${esc(s.name)}</b>${s.description ? `<span>${esc(s.description)}</span>` : ""}</span>`;
        tiles.appendChild(a);
      });
      g.appendChild(tiles);
      box.appendChild(g);
    });
  } catch (e) { box.innerHTML = '<div class="empty">加载失败。</div>'; }
}

function showAllServices() {
  const c = el("div", "launcher");
  const head = el("div", "launch-head");
  head.appendChild(el("h2", null, "服务入口"));
  const search = el("input", "launch-search");
  search.type = "text";
  search.placeholder = "搜索…";
  head.appendChild(search);

  // category chips ("全部" + each distinct category)
  const cats = ["全部"];
  (STATE.services || []).forEach((s) => {
    const cat = s.category || "其他";
    if (!cats.includes(cat)) cats.push(cat);
  });
  let activeCat = "全部";
  const chipBar = el("div", "launch-chips");
  head.appendChild(chipBar);
  c.appendChild(head);

  const grid = el("div", "launch-grid");
  c.appendChild(grid);

  function renderGrid() {
    const f = (search.value || "").trim().toLowerCase();
    grid.innerHTML = "";
    const list = (STATE.services || []).filter((s) => {
      const catOk = activeCat === "全部" || (s.category || "其他") === activeCat;
      const textOk = !f || (s.name || "").toLowerCase().includes(f) || (s.category || "").toLowerCase().includes(f);
      return catOk && textOk;
    });
    if (!list.length) { grid.innerHTML = '<div class="empty">没有匹配的入口。</div>'; return; }
    list.forEach((s) => {
      const a = el("a", "launch-item");
      a.href = s.url; a.target = "_blank";
      a.innerHTML =
        `<span class="launch-ico">${iconHTML(s.icon)}</span>` +
        `<span class="launch-name">${esc(s.name)}</span>`;
      grid.appendChild(a);
    });
  }
  function renderChips() {
    chipBar.innerHTML = "";
    cats.forEach((cat) => {
      const b = el("button", "launch-chip" + (cat === activeCat ? " active" : ""), esc(cat));
      b.type = "button";
      b.onclick = () => { activeCat = cat; renderChips(); renderGrid(); };
      chipBar.appendChild(b);
    });
  }
  search.oninput = renderGrid;
  renderChips();
  renderGrid();
  openOverlay(c);
  setTimeout(() => search.focus(), 50);
}

// ---------- Stocks ----------
function fmtPrice(v, cur) {
  const n = Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sym = cur === "USD" ? "$" : "";
  return `${sym}${n}${cur && cur !== "USD" ? " " + cur : ""}`;
}
async function loadStocks() {
  const box = $("#stocks");
  box.innerHTML = SKEL.investments;
  try {
    const list = (await getJSON("/api/stocks")) || [];
    STATE.stocks = list;
    $("#stocks-updated").textContent = "更新于 " + new Date().toLocaleTimeString();
    box.innerHTML = "";
    if (!list.length) { box.innerHTML = '<div class="empty">点右上角 ⚙ 添加股票代码。</div>'; return; }
    let anyErr = "";
    list.forEach((q) => {
      const up = q.change_percent >= 0;
      const c = up ? "pos" : "neg";
      const sign = up ? "+" : "";
      const r = el("div", "holding");
      if (!q.live && q.error) { anyErr = q.error; r.title = q.error; }
      r.innerHTML =
        `<div class="h-name">${esc(q.symbol)}<span>${esc(q.name || "")}${q.live ? '<i class="live-dot" title="实时"></i>' : ""}</span></div>
         <div class="h-right">
           <div class="h-val">${q.live ? fmtPrice(q.price, q.currency) : "—"}</div>
           <div class="h-pnl ${c}">${q.live ? sign + q.change_percent.toFixed(2) + "%" : (q.error ? "获取失败" : "")}</div>
         </div>`;
      box.appendChild(r);
    });
    if (anyErr) {
      console.warn("stocks error:", anyErr);
      const note = el("div", "stocks-err", "部分行情获取失败：" + esc(anyErr));
      box.appendChild(note);
    }
  } catch (e) { box.innerHTML = '<div class="empty">加载失败。</div>'; }
}

// ---------- News ----------
async function loadNews() {
  const box = $("#news");
  box.innerHTML = SKEL.news;
  try {
    const list = (await getJSON("/api/news")) || [];
    STATE.news = list;
    box.innerHTML = "";
    if (!list.length) { box.innerHTML = '<div class="empty">点右上角 ⚙ 添加 RSS 源。</div>'; return; }
    list.slice(0, 7).forEach((n) => box.appendChild(newsRow(n)));
  } catch (e) { box.innerHTML = '<div class="empty">加载失败。</div>'; }
}
function newsRow(n) {
  const a = el("a", "news-item");
  a.href = n.link; a.target = "_blank";
  a.innerHTML = `<div class="news-title">${esc(n.title)}</div>
    <div class="news-meta">${esc(n.source)}${n.date ? " · " + esc(n.date) : ""}</div>`;
  return a;
}
function showAllNews() {
  const c = el("div");
  c.appendChild(el("h2", null, "最新消息"));
  c.appendChild(el("p", "ov-sub", STATE.news.length + " 条来自你关注的源"));
  STATE.news.forEach((n) => {
    const a = el("a", "ov-news");
    a.href = n.link; a.target = "_blank";
    a.innerHTML = `<div class="ovn-title">${esc(n.title)}</div>
      <div class="ovn-meta">${esc(n.source)}${n.date ? " · " + esc(n.date) : ""}</div>`;
    c.appendChild(a);
  });
  openOverlay(c);
}

// ---------- Overlay ----------
let overlayDismissable = true;
function openOverlay(node, dismissable = true) {
  overlayDismissable = dismissable;
  const content = $("#overlay-content");
  content.innerHTML = "";
  content.appendChild(node);
  $("#overlay").hidden = false;
  $("#overlay").scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function closeOverlay() {
  $("#overlay").hidden = true;
  document.body.style.overflow = "";
}

// ================= Settings =================
let CFG = null;

function field(obj, key, label, opts) {
  opts = opts || {};
  const f = el("div", "set-field" + (opts.full ? " full" : ""));
  f.appendChild(el("label", null, label));
  let input;
  if (opts.type === "select") {
    input = el("select");
    (opts.options || []).forEach((o) => {
      const op = el("option");
      const val = typeof o === "object" && o !== null ? o.value : o;
      const text = typeof o === "object" && o !== null ? o.label : o;
      op.value = val; op.textContent = text;
      if ((obj[key] || "") === val) op.selected = true;
      input.appendChild(op);
    });
  } else {
    input = el("input");
    input.type = opts.type || "text";
    input.value = obj[key] != null ? obj[key] : "";
    if (opts.placeholder) input.placeholder = opts.placeholder;
  }
  input.oninput = () => {
    obj[key] = opts.type === "number" ? (parseFloat(input.value) || 0) : input.value;
  };
  f.appendChild(input);
  return f;
}

// mini editor for todos / milestones
function miniList(arr, key, title, placeholder, onChange) {
  const fire = () => { if (typeof onChange === "function") onChange(); };
  const block = el("div", "sub-block");
  block.appendChild(el("div", "sub-h", title));
  const list = el("div");
  function render() {
    list.innerHTML = "";
    arr.forEach((it, idx) => {
      const r = el("div", "mini-row");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = !!it.done;
      cb.onchange = () => { it.done = cb.checked; fire(); };
      const tx = el("input"); tx.type = "text"; tx.value = it[key] || ""; tx.placeholder = placeholder;
      tx.oninput = () => { it[key] = tx.value; fire(); };
      const del = el("button", "row-del", "×");
      del.onclick = () => { arr.splice(idx, 1); render(); fire(); };
      r.append(cb, tx, del);
      list.appendChild(r);
    });
  }
  render();
  const add = el("button", "btn btn-add", "+ 添加");
  add.onclick = () => { const o = { done: false }; o[key] = ""; arr.push(o); render(); fire(); };
  block.append(list, add);
  return block;
}

// generic repeatable-item section
function listSection(title, arr, fields, makeBlank, extra) {
  const sec = el("div", "set-section");
  if (title) sec.appendChild(el("h3", null, title));
  const cont = el("div");
  function render() {
    cont.innerHTML = "";
    arr.forEach((item, idx) => {
      const card = el("div", "set-item");
      const del = el("button", "row-del", "×"); del.title = "删除";
      del.onclick = () => { arr.splice(idx, 1); render(); };
      card.appendChild(del);
      const grid = el("div", "set-item-grid");
      fields.forEach((sp) => grid.appendChild(field(item, sp.key, sp.label, sp)));
      card.appendChild(grid);
      if (extra) extra(item, card);
      cont.appendChild(card);
    });
  }
  render();
  const add = el("button", "btn btn-add", "+ 添加");
  add.onclick = () => { arr.push(makeBlank()); render(); };
  sec.append(cont, add);
  return sec;
}

function buildSettings() {
  const root = el("div");
  root.appendChild(el("h2", null, "设置"));
  root.appendChild(el("p", "ov-sub", "在这里配置各类数据源，保存后立即生效。"));

  // --- basic ---
  const basic = el("div", "set-section");
  const bg = el("div", "set-grid");
  bg.appendChild(field(CFG, "name", "称呼（用于问候语）", { placeholder: "gameKnife" }));
  bg.appendChild(field(CFG, "title", "页面标题", { placeholder: "我的工作台" }));
  bg.appendChild(field(CFG, "github_token", "GitHub Token（可选，提高拉取上限）", { full: true, placeholder: "ghp_..." }));
  basic.appendChild(bg);

  // --- projects ---
  const projects = listSection(
    "",
    CFG.projects,
    [
      { key: "name", label: "名称" },
      { key: "status", label: "状态（如 In Progress）" },
      { key: "description", label: "描述", full: true },
      { key: "repo", label: "GitHub 仓库 owner/name（可选，实时）" },
      { key: "url", label: "链接" },
      { key: "progress", label: "进度 0-100", type: "number" },
    ],
    () => ({ name: "", description: "", repo: "", url: "", status: "", progress: 0, todos: [], milestones: [] })
  );

  // --- services ---
  const services = listSection(
    "",
    CFG.services,
    [
      { key: "name", label: "名称" },
      { key: "url", label: "链接", full: true },
      { key: "category", label: "分类（如 开发/日常）" },
      { key: "description", label: "简介" },
    ],
    () => ({ name: "", url: "", description: "", category: "其他", icon: "ti:link" }),
    (item, card) => {
      const grid = card.querySelector(".set-item-grid");
      card.insertBefore(iconField(item), grid);
    }
  );

  // --- stocks ---
  const stocks = listSection(
    "",
    CFG.stocks.symbols,
    [
      { key: "symbol", label: "代码" },
      { key: "name", label: "显示名" },
    ],
    () => ({ symbol: "", name: "" })
  );
  const stockColorWrap = el("div", "set-grid");
  stockColorWrap.appendChild(
    field(CFG.stocks, "color_scheme", "涨跌配色", {
      type: "select",
      options: [
        { value: "cn", label: "红涨绿跌（中国）" },
        { value: "us", label: "绿涨红跌（美股/国际）" },
      ],
    })
  );
  stocks.insertBefore(stockColorWrap, stocks.firstChild);
  stocks.insertBefore(el("p", "set-hint", "行情来自 Yahoo Finance。代码示例：美股 AAPL、加密 BTC-USD、美指 ^GSPC；A股沪市 000001.SS / 600519.SS，深市 399006.SZ / 000001.SZ；港股 0700.HK。显示名留空会自动获取。"), stocks.firstChild);

  // --- news ---
  const news = listSection(
    "",
    CFG.news.feeds,
    [
      { key: "name", label: "名称" },
      { key: "url", label: "RSS / Atom 地址", full: true },
    ],
    () => ({ name: "", url: "" })
  );
  const maxWrap = el("div", "set-grid");
  maxWrap.appendChild(field(CFG.news, "max_items", "最多显示条数", { type: "number" }));
  news.insertBefore(maxWrap, news.firstChild);

  // --- tabs ---
  const tabs = [
    { label: "基本", node: basic },
    { label: "项目", node: projects },
    { label: "服务入口", node: services },
    { label: "股票", node: stocks },
    { label: "新闻源", node: news },
  ];
  const tabBar = el("div", "set-tabs");
  const panel = el("div", "set-panel");
  tabs.forEach((t, i) => {
    const b = el("button", "set-tab", t.label);
    b.onclick = () => {
      panel.innerHTML = "";
      panel.appendChild(t.node);
      tabBar.querySelectorAll(".set-tab").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
    };
    if (i === 0) { b.classList.add("active"); panel.appendChild(t.node); }
    tabBar.appendChild(b);
  });
  root.appendChild(tabBar);
  root.appendChild(panel);

  // --- save bar ---
  const bar = el("div", "set-actions");
  const save = el("button", "btn-save", "保存");
  const status = el("span", "set-status");
  save.onclick = async () => {
    status.className = "set-status"; status.textContent = "保存中…";
    try {
      await saveConfig(CFG);
      status.className = "set-status ok"; status.textContent = "已保存 ✓";
      loadMeta(); refreshAll();
      setTimeout(closeOverlay, 700);
    } catch (e) {
      status.className = "set-status err"; status.textContent = e.message;
    }
  };
  const cancel = el("button", "btn", "取消");
  cancel.onclick = closeOverlay;
  bar.append(save, cancel, status);
  root.appendChild(bar);

  return root;
}

async function openSettings() {
  try { CFG = await getJSON("/api/config"); }
  catch (e) { CFG = {}; }
  CFG.projects = CFG.projects || [];
  CFG.services = CFG.services || [];
  CFG.stocks = CFG.stocks || { color_scheme: "cn", symbols: [] };
  CFG.stocks.color_scheme = CFG.stocks.color_scheme === "us" ? "us" : "cn";
  CFG.stocks.symbols = CFG.stocks.symbols || [];
  CFG.news = CFG.news || { feeds: [], max_items: 20 };
  CFG.news.feeds = CFG.news.feeds || [];
  openOverlay(buildSettings(), false);
}

// ---------- Boot ----------
async function refreshAll() {
  const btn = $("#reload");
  btn.classList.add("spin");
  await Promise.allSettled([loadProjects(), loadServices(), loadStocks(), loadNews()]);
  setTimeout(() => btn.classList.remove("spin"), 800);
}

function init() {
  tickClock();
  setInterval(tickClock, 1000);
  loadMeta();
  refreshAll();
  $("#reload").onclick = async () => { await reloadBackendConfig(); loadMeta(); refreshAll(); };
  if (tauriInvoke()) {
    initDesktopChrome();
    document.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (/^(https?:|mailto:)/i.test(href)) {
        e.preventDefault();
        tauriInvoke()("open_external", { url: href }).catch(() => {});
      }
    });
  }
  $("#settings").onclick = openSettings;
  $("#news-expand").onclick = showAllNews;
  $("#svc-expand").onclick = showAllServices;
  $("#overlay-close").onclick = closeOverlay;
  $("#overlay").onclick = (e) => { if (e.target.id === "overlay" && overlayDismissable) closeOverlay(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeOverlay(); });
  setInterval(() => { loadStocks(); loadNews(); loadProjects(); }, 5 * 60 * 1000);
}
document.addEventListener("DOMContentLoaded", init);

// ================= Background palettes =================
// v1 style: dark base radial gradient + four colored blobs (screen blend).
// base = 3 dark gradient stops, c = four blob colors. Random on open; 🎨 rotates.
const PALETTES = [
  { name: "蔚蓝", night: true, base: ["#0d2a6b", "#081640", "#04060f"], c: ["#1e6bff", "#5fd0ff", "#3aa0ff", "#2b5bff"] },
  { name: "珊瑚", base: ["#4a1a0a", "#2a0e06", "#0a0604"], c: ["#ff6b3d", "#ff9a5f", "#ffb88a", "#ff7e5f"] },
  { name: "青碧", night: true, base: ["#063b34", "#04201d", "#04080c"], c: ["#10c9ad", "#3fe0c8", "#7af0dd", "#1fb6a0"] },
  { name: "天青", base: ["#123a5c", "#0a2236", "#04080f"], c: ["#4f9fe0", "#7ec8e3", "#a8def0", "#6fb4e8"] },
  { name: "霞紫", night: true, base: ["#3a1450", "#200a30", "#08060f"], c: ["#a855f7", "#c77dff", "#e89aff", "#8b5cf6"] },
  { name: "暮粉", base: ["#4a1030", "#28081c", "#0a0408"], c: ["#ff5fa2", "#ff8fc0", "#ffb3d6", "#f76fb0"] },
  { name: "翠绿", base: ["#14401a", "#0a2410", "#040a06"], c: ["#3fce5f", "#7ee88a", "#b0f0b8", "#2fb84f"] },
  { name: "暖阳", base: ["#4a3408", "#281c04", "#0a0804"], c: ["#ffb020", "#ffd060", "#ffe79a", "#ff9e2f"] },
  { name: "靛蓝", night: true, base: ["#1a1a55", "#0e0e2e", "#05060f"], c: ["#5b6cff", "#8a9bff", "#b0c0ff", "#6d7dff"] },
];
let curPalette = -1;

// Time-aware pool: at night (19:00–06:00) only the deeper / cooler palettes;
// daytime uses all of them.
function palettePool() {
  const h = new Date().getHours();
  const night = h >= 19 || h < 6;
  const pool = [];
  PALETTES.forEach((p, i) => { if (!night || p.night) pool.push(i); });
  return pool.length ? pool : PALETTES.map((_, i) => i);
}
function randomFromPool() {
  const pool = palettePool();
  return pool[Math.floor(Math.random() * pool.length)];
}

function setPaletteVars(p) {
  const s = document.documentElement.style;
  s.setProperty("--p-base1", p.base[0]);
  s.setProperty("--p-base2", p.base[1]);
  s.setProperty("--p-base3", p.base[2]);
  s.setProperty("--p-c1", p.c[0]);
  s.setProperty("--p-c2", p.c[1]);
  s.setProperty("--p-c3", p.c[2]);
  s.setProperty("--p-c4", p.c[3]);
  // theme accent follows the palette
  s.setProperty("--accent", p.c[0]);
  s.setProperty("--accent2", p.c[1]);
}

function applyPalette(i, animate) {
  curPalette = i;
  const p = PALETTES[i];
  const bg = document.querySelector(".bg");
  if (animate && bg) {
    bg.classList.add("swap");
    setTimeout(() => { setPaletteVars(p); bg.classList.remove("swap"); }, 300);
  } else {
    setPaletteVars(p);
  }
}

function nextPalette() {
  const pool = palettePool();
  let i = curPalette;
  if (pool.length > 1) {
    while (i === curPalette) i = pool[Math.floor(Math.random() * pool.length)];
  } else { i = pool[0]; }
  applyPalette(i, true);
}

document.addEventListener("DOMContentLoaded", () => {
  applyPalette(randomFromPool(), false);
  const b = document.getElementById("palette");
  if (b) b.onclick = nextPalette;
});
