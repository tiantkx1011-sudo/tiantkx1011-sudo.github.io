/* ================= 我的网址导航 ================= */
const $ = (s, r) => (r || document).querySelector(s);
const KEY = "mynav.v2";
const TKEY = "mynav.theme";

const GROUPS = [
  { key: "home",  name: "常用", icon: "★", grad: "linear-gradient(140deg,#4d7cfe,#7c5cff)" },
  { key: "ai",    name: "AI 工具", icon: "✦", grad: "linear-gradient(140deg,#8b5cf6,#ec4899)" },
  { key: "dev",   name: "开发 / 技术", icon: "⌘", grad: "linear-gradient(140deg,#0ea5e9,#22c55e)" },
  { key: "media", name: "影音 / 娱乐", icon: "▶", grad: "linear-gradient(140deg,#f59e0b,#ef4444)" },
  { key: "other", name: "其他", icon: "⋯", grad: "linear-gradient(140deg,#64748b,#94a3b8)" }
];

const ENVS = [
  { key: "dev",  label: "开发", color: "#38bdf8" },
  { key: "test", label: "测试", color: "#f59e0b" },
  { key: "uat",  label: "验收", color: "#a78bfa" },
  { key: "prod", label: "正式", color: "#22c55e" }
];

const MODES = [
  { key: "local",  name: "本站" },
  { key: "baidu",  name: "百度", url: "https://www.baidu.com/s?wd=" },
  { key: "bing",   name: "必应", url: "https://cn.bing.com/search?q=" },
  { key: "google", name: "Google", url: "https://www.google.com/search?q=" }
];

const GRADS = [
  "linear-gradient(140deg,#4d7cfe,#7c5cff)", "linear-gradient(140deg,#0ea5e9,#22c55e)",
  "linear-gradient(140deg,#f59e0b,#ef4444)", "linear-gradient(140deg,#8b5cf6,#ec4899)",
  "linear-gradient(140deg,#14b8a6,#0ea5e9)", "linear-gradient(140deg,#6366f1,#0ea5e9)"
];

const DEMO = [
  { n: "百度",       u: "baidu.com",              g: "home" },
  { n: "淘宝",       u: "taobao.com",             g: "home" },
  { n: "京东",       u: "jd.com",                 g: "home" },
  { n: "微博",       u: "weibo.com",              g: "home" },
  { n: "豆包",       u: "doubao.com",             g: "ai" },
  { n: "DeepSeek",   u: "chat.deepseek.com",      g: "ai" },
  { n: "Kimi",       u: "kimi.moonshot.cn",       g: "ai" },
  { n: "通义千问",   u: "tongyi.aliyun.com",      g: "ai" },
  { n: "GitHub",     u: "github.com",             g: "dev" },
  { n: "MDN 文档",   u: "developer.mozilla.org",  g: "dev" },
  { n: "Stack Overflow", u: "stackoverflow.com",  g: "dev" },
  { n: "菜鸟教程",   u: "runoob.com",             g: "dev" },
  { n: "哔哩哔哩",   u: "bilibili.com",           g: "media" },
  { n: "抖音",       u: "douyin.com",             g: "media" },
  { n: "YouTube",    u: "youtube.com",            g: "media" },
  { n: "12306",      u: "12306.cn",               g: "other" },
  { n: "中国天气",   u: "weather.com.cn",         g: "other" },
  { n: "支付宝",     u: "alipay.com",             g: "other" }
];

const state = { items: [], mode: "local", cat: "all", q: "", theme: "dark", tipClosed: false, selSys: null, selEnv: null };

/* ---------- 小工具 ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const groupOf = (k) => GROUPS.find((g) => g.key === k) || GROUPS[0];
const envOf = (k) => ENVS.find((e) => e.key === k);
const gradOf = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return GRADS[h % GRADS.length]; };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };

function normUrl(raw) {
  let u = String(raw || "").trim();
  if (!u) return "";
  if (/^\/\//.test(u)) u = "https:" + u;
  if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  return u;
}
function nameFromUrl(u) {
  const h = hostOf(u);
  if (!h) return "";
  const parts = h.split(".");
  const core = parts.length > 1 ? parts[parts.length - 2] : parts[0];
  return core.charAt(0).toUpperCase() + core.slice(1);
}
const envKeys = (it) => ENVS.filter((e) => it.envs && it.envs[e.key]).map((e) => e.key);
const mainEnv = (it) => ["prod", "uat", "test", "dev"].find((k) => (it.envs || {})[k]) || null;

/* ---------- 存取 ---------- */
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!raw || !Array.isArray(raw.items)) {
    let old = null;
    try { old = JSON.parse(localStorage.getItem("navcenter.v1") || "null"); } catch (e) {}
    if (old && Array.isArray(old.systems)) {
      state.items = old.systems.map((s) => ({ id: uid(), name: s.name, group: "home", envs: s.envs || {} }));
    } else {
      state.items = DEMO.map((d) => ({ id: uid(), name: d.n, group: d.g, envs: { prod: "https://" + d.u } }));
    }
  } else {
    state.items = raw.items.filter((i) => i && (i.envs || i.url)).map((i) => ({
      id: i.id || uid(),
      name: i.name || "",
      group: groupOf(i.group).key,
      envs: i.envs || (i.url ? { prod: i.url } : {})
    }));
    state.tipClosed = !!raw.tipClosed;
    state.mode = MODES.some((m) => m.key === raw.mode) ? raw.mode : "local";
  }
  try { state.theme = localStorage.getItem(TKEY) === "light" ? "light" : "dark"; } catch (e) {}
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items: state.items, tipClosed: state.tipClosed, mode: state.mode }));
  } catch (e) { toast("保存失败：浏览器存储不可用"); }
}

/* ---------- 主题 / 时钟 ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  $("#btnTheme").innerHTML = state.theme === "dark"
    ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.7v2M12 19.3v2M2.7 12h2M19.3 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4"/></svg>'
    : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>';
  try { localStorage.setItem(TKEY, state.theme); } catch (e) {}
}
const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
function tick() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  $("#clkTime").textContent = p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  $("#clkDate").textContent = (d.getMonth() + 1) + "月" + d.getDate() + "日 " + WEEK[d.getDay()];
}

let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2200);
}

function openUrl(u) {
  const url = normUrl(u);
  if (!url || !hostOf(url)) { toast("这个网址不对，检查一下"); return; }
  window.open(url, "_blank", "noopener");
}

/* ---------- 搜索模式 ---------- */
function renderModes() {
  $("#modes").innerHTML = MODES.map((m) =>
    '<button type="button" class="mode' + (m.key === state.mode ? " on" : "") + '" data-mode="' + m.key + '">' + esc(m.name) + "</button>"
  ).join("");
  $("#searchBtn").textContent = state.mode === "local" ? "筛选" : "搜索";
  $("#q").placeholder = state.mode === "local" ? "搜索我的网站（名称或网址）" : "输入关键词，用" + MODES.find((m) => m.key === state.mode).name + "搜全网";
}
$("#modes").addEventListener("click", (e) => {
  const b = e.target.closest(".mode");
  if (!b) return;
  state.mode = b.dataset.mode;
  save(); renderModes(); $("#q").focus();
});

/* ---------- 分组 tabs ---------- */
function renderTabs() {
  const items = [{ key: "all", name: "全部", n: state.items.length }].concat(
    GROUPS.map((g) => ({ key: g.key, name: g.name, n: state.items.filter((i) => i.group === g.key).length }))
  );
  $("#tabs").innerHTML = items.map((t) =>
    '<button type="button" class="tab' + (state.cat === t.key ? " on" : "") + '" data-cat="' + t.key + '">' + esc(t.name) + "<span>" + t.n + "</span></button>"
  ).join("");
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  state.cat = b.dataset.cat;
  renderTabs(); renderGroups();
});

/* ---------- 卡片 ---------- */
function matchQ(it) {
  const q = state.q.trim().toLowerCase();
  if (!q) return true;
  return [it.name, Object.values(it.envs || {}).join(" ")].join(" ").toLowerCase().indexOf(q) >= 0;
}

function cardHTML(it) {
  const ks = envKeys(it);
  const main = mainEnv(it);
  const title = it.name || nameFromUrl((it.envs || {})[main] || "");
  const host = hostOf((it.envs || {})[main] || "");
  const tags = ks.length > 1
    ? '<div class="card-envs">' + ks.map((k) => {
        const e = envOf(k);
        return '<button type="button" class="env-tag" data-env="' + k + '" data-id="' + esc(it.id) + '"><span class="d"></span>' + esc(e.label) + "</button>";
      }).join("") + "</div>"
    : "";
  return '<div class="card" data-id="' + esc(it.id) + '">' +
    '<div class="card-ops">' +
      '<button type="button" data-act="edit" title="编辑"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5Z"/></svg></button>' +
      '<button type="button" data-act="del" class="del" title="删除"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    "</div>" +
    '<div class="card-top">' +
      '<span class="card-ico" style="background:' + gradOf(title) + '">' + esc(title.slice(0, 1)) + "</span>" +
      '<span class="card-meta"><b>' + esc(title) + "</b><span>" + esc(host) + "</span></span>" +
    "</div>" + tags +
  "</div>";
}

function renderGroups() {
  const visible = GROUPS.filter((g) => state.cat === "all" || state.cat === g.key);
  let html = "";
  visible.forEach((g) => {
    const list = state.items.filter((i) => i.group === g.key).filter(matchQ);
    if (state.q && !list.length) return;
    html += '<section class="group" id="g-' + g.key + '">' +
      '<div class="group-head">' +
        '<span class="ico" style="background:' + g.grad + '">' + g.icon + "</span>" +
        "<h2>" + esc(g.name) + '</h2><span class="num">' + list.length + " 个</span>" +
        '<span class="line"></span>' +
        '<button type="button" class="addg" data-add="' + g.key + '">＋ 添加</button>' +
      "</div>";
    if (!list.length) {
      html += '<div class="empty">这个分组还空着，点右上角「＋ 添加」把网站加进来。</div>';
    } else {
      html += '<div class="cards">' + list.map(cardHTML).join("") +
        '<button type="button" class="add-card" data-add="' + g.key + '"><i>＋</i>添加网址</button></div>';
    }
    html += "</section>";
  });
  if (!html) html = '<div class="empty big"><b>没找到「' + esc(state.q) + '」</b>换个词试试，或者把搜索切到百度、必应去全网找。</div>';
  $("#groups").innerHTML = html;
  $("#statLine").textContent = "共 " + state.items.length + " 个网站";
  renderSwitcher();
}

/* 卡片点击 */
$("#groups").addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) { openEdit(null, add.dataset.add); return; }

  const tag = e.target.closest(".env-tag");
  if (tag) {
    e.stopPropagation();
    const it = state.items.find((x) => x.id === tag.dataset.id);
    if (it) openUrl((it.envs || {})[tag.dataset.env]);
    return;
  }

  const card = e.target.closest(".card");
  if (!card) return;
  const it = state.items.find((x) => x.id === card.dataset.id);
  if (!it) return;

  const act = e.target.closest("[data-act]");
  if (act) {
    e.stopPropagation();
    if (act.dataset.act === "edit") { openEdit(it); return; }
    if (act.dataset.act === "del") {
      if (!confirm("删除「" + (it.name || hostOf((it.envs || {}).prod || "")) + "」？")) return;
      state.items = state.items.filter((x) => x.id !== it.id);
      save(); renderAll(); toast("已删除");
    }
    return;
  }
  openUrl((it.envs || {})[mainEnv(it)]);
});

/* ---------- 多环境面板 ---------- */
function renderSwitcher() {
  const multi = state.items.filter((i) => envKeys(i).length > 1);
  const box = $("#switcher");
  if (!multi.length) { box.hidden = true; return; }
  box.hidden = false;
  if (!state.selSys || !multi.some((i) => i.id === state.selSys)) state.selSys = multi[0].id;
  const cur = multi.find((i) => i.id === state.selSys);
  const ks = envKeys(cur);
  if (!state.selEnv || ks.indexOf(state.selEnv) < 0) state.selEnv = ks[0];

  $("#sysList").innerHTML = multi.map((i) =>
    '<button type="button" class="sys-chip' + (i.id === state.selSys ? " on" : "") + '" data-sys="' + esc(i.id) + '">' + esc(i.name || hostOf(i.envs.prod || "")) + "</button>"
  ).join("");

  $("#envBtns").innerHTML = ENVS.map((e) =>
    '<button type="button" class="env-btn' + (e.key === state.selEnv ? " on" : "") + '" data-env="' + e.key + '" ' + (ks.indexOf(e.key) < 0 ? "disabled" : "") + '><span class="d"></span>' + esc(e.label) + "</button>"
  ).join("");

  const url = cur.envs[state.selEnv] || "";
  $("#swTarget").innerHTML = '<p class="t-name">' + esc(cur.name || hostOf(url)) + "</p>" +
    '<p class="t-env">' + esc(envOf(state.selEnv).label) + " · " + esc(hostOf(url)) + "</p>" +
    '<button type="button" class="go-btn" id="goBtn">打开 →</button>';
  $("#goBtn").addEventListener("click", () => openUrl(url));
}
$("#sysList").addEventListener("click", (e) => {
  const b = e.target.closest(".sys-chip");
  if (!b) return;
  state.selSys = b.dataset.sys; state.selEnv = null; renderSwitcher();
});
$("#envBtns").addEventListener("click", (e) => {
  const b = e.target.closest(".env-btn");
  if (!b || b.disabled) return;
  state.selEnv = b.dataset.env; renderSwitcher();
});

/* ---------- 添加 / 编辑 ---------- */
let editingId = null;
let pickGroup = "home";

function renderGroupChips() {
  $("#eGroupChips").innerHTML = GROUPS.map((g) =>
    '<button type="button" class="chip' + (g.key === pickGroup ? " on" : "") + '" data-g="' + g.key + '">' + esc(g.name) + "</button>"
  ).join("");
}
$("#eGroupChips").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  pickGroup = b.dataset.g;
  renderGroupChips();
});

function openEdit(it, presetGroup) {
  editingId = it ? it.id : null;
  pickGroup = it ? it.group : (presetGroup || (state.cat !== "all" ? state.cat : "home"));
  $("#mEditTitle").textContent = it ? "编辑网址" : "添加网址";
  const envs = (it && it.envs) || {};
  $("#eUrl").value = envs.prod || envs.dev || "";
  $("#eName").value = it ? (it.name || "") : "";
  $("#eDev").value = envs.dev || "";
  $("#eTest").value = envs.test || "";
  $("#eUat").value = envs.uat || "";
  $("#eProd").value = envs.prod || "";
  $("#btnDelete").hidden = !it;
  $("#advBox").open = !!(envs.dev || envs.test || envs.uat);
  renderGroupChips();
  $("#mEdit").hidden = false;
  setTimeout(() => $("#eUrl").focus(), 60);
}
$("#btnAdd").addEventListener("click", () => openEdit(null));

$("#fEdit").addEventListener("submit", (e) => {
  e.preventDefault();
  let raw = $("#eUrl").value.trim();
  let name = $("#eName").value.trim();

  // 允许把“名称 网址”整段粘进网址框
  if (/\s/.test(raw)) {
    const parts = raw.split(/\s+/);
    const last = parts[parts.length - 1];
    if (/[a-z0-9-]+\.[a-z]{2,}/i.test(last)) {
      raw = last;
      if (!name) name = parts.slice(0, -1).join(" ");
    }
  }

  const url = normUrl(raw);
  if (!raw || !hostOf(url)) { toast("请填一个正确的网址，例如 baidu.com"); $("#eUrl").focus(); return; }

  const envs = { prod: url };
  [["dev", "#eDev"], ["test", "#eTest"], ["uat", "#eUat"], ["prod", "#eProd"]].forEach((pair) => {
    const v = $(pair[1]).value.trim();
    if (!v) return;
    const nu = normUrl(v);
    if (hostOf(nu)) envs[pair[0]] = nu;
  });

  const data = { name: name.slice(0, 16) || nameFromUrl(envs.prod), group: pickGroup, envs: envs };
  if (editingId) {
    const it = state.items.find((x) => x.id === editingId);
    if (it) Object.assign(it, data);
    toast("已保存");
  } else {
    state.items.push(Object.assign({ id: uid() }, data));
    toast("已添加「" + data.name + "」");
    state.cat = "all"; state.q = ""; $("#q").value = "";
  }
  save(); $("#mEdit").hidden = true; editingId = null;
  renderAll();
});

$("#btnDelete").addEventListener("click", () => {
  if (!editingId) return;
  const it = state.items.find((x) => x.id === editingId);
  if (!confirm("删除「" + ((it && it.name) || "这个网站") + "」？")) return;
  state.items = state.items.filter((x) => x.id !== editingId);
  save(); $("#mEdit").hidden = true; editingId = null;
  renderAll(); toast("已删除");
});

/* ---------- 备份 ---------- */
$("#btnData").addEventListener("click", () => { $("#mData").hidden = false; });
$("#expBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ type: "mynav", version: 2, items: state.items }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  a.href = URL.createObjectURL(blob);
  a.download = "网址备份-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + ".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast("已导出 " + state.items.length + " 个网址");
});
$("#impBtn").addEventListener("click", () => $("#impFile").click());
$("#impFile").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(String(r.result));
      const list = Array.isArray(d) ? d : (d.items || d.systems || []);
      let n = 0;
      list.forEach((x) => {
        const envs = x.envs || (x.url ? { prod: x.url } : {});
        if (!Object.keys(envs).length) return;
        state.items.push({ id: uid(), name: x.name || x.n || nameFromUrl(envs.prod), group: groupOf(x.group || x.g).key, envs: envs });
        n++;
      });
      save(); renderAll(); toast("恢复完成，新增 " + n + " 个");
    } catch (err) { toast("文件不对，不是这个站的备份"); }
  };
  r.readAsText(f);
  e.target.value = "";
});
$("#demoBtn").addEventListener("click", () => {
  if (!confirm("恢复成默认的那批网站？现在的内容会被替换。")) return;
  state.items = DEMO.map((d) => ({ id: uid(), name: d.n, group: d.g, envs: { prod: "https://" + d.u } }));
  save(); renderAll(); toast("已恢复默认");
});
$("#clrBtn").addEventListener("click", () => {
  if (!state.items.length) { toast("已经是空的了"); return; }
  if (!confirm("清空全部 " + state.items.length + " 个网址？建议先导出备份。")) return;
  state.items = []; save(); renderAll(); toast("已清空");
});

/* ---------- 弹窗关闭 / 快捷键 ---------- */
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) {
    const m = e.target.closest(".modal");
    if (m) m.hidden = true;
    editingId = null; return;
  }
  if (e.target.classList && e.target.classList.contains("modal")) {
    e.target.hidden = true; editingId = null;
  }
});
document.addEventListener("keydown", (e) => {
  const open = $(".modal:not([hidden])");
  if (e.key === "Escape" && open) { open.hidden = true; editingId = null; return; }
  const typing = /^(input|textarea|select)$/i.test(e.target.tagName || "");
  if (e.key === "/" && !typing && !open) { e.preventDefault(); $("#q").focus(); $("#q").select(); }
});

/* ---------- 搜索 ---------- */
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = $("#q").value.trim();
  if (state.mode === "local") {
    state.q = raw; renderGroups();
    const cards = document.querySelectorAll("#groups .card");
    if (cards.length === 1) cards[0].click();
    return;
  }
  if (!raw) { $("#q").focus(); return; }
  window.open(MODES.find((m) => m.key === state.mode).url + encodeURIComponent(raw), "_blank", "noopener");
});
$("#q").addEventListener("input", () => {
  if (state.mode !== "local") return;
  state.q = $("#q").value.trim();
  renderGroups();
});

/* ---------- 提示条 ---------- */
$("#tipClose").addEventListener("click", () => {
  $("#tip").style.display = "none";
  state.tipClosed = true; save();
});

/* ---------- 启动 ---------- */
function renderAll() { renderTabs(); renderGroups(); }

load();
applyTheme();
renderModes();
if (state.tipClosed) $("#tip").style.display = "none";
renderAll();
tick();
setInterval(tick, 1000);

$("#btnTheme").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
});
