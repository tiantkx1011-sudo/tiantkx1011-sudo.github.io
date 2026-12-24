/* ================= 数据层 ================= */
const $ = (s) => document.querySelector(s);
const KEY = "mynav.v1";
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const state = {
  mine: [],          // [{id,name,url,desc}]
  recCollapsed: false
};

const GRADS = [
  "linear-gradient(140deg,#4a63ff,#8b5cf6)", "linear-gradient(140deg,#00b3a4,#22c55e)",
  "linear-gradient(140deg,#f97316,#ec4899)", "linear-gradient(140deg,#6366f1,#0ea5e9)",
  "linear-gradient(140deg,#ff5a1f,#fbbf24)", "linear-gradient(140deg,#0ea5e9,#14b8a6)",
  "linear-gradient(140deg,#ec4899,#8b5cf6)", "linear-gradient(140deg,#24292f,#57606a)"
];
function gradOf(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return GRADS[h % GRADS.length];
}
function maskOf(name) { return (name || "?").trim().slice(0, 1).toUpperCase(); }

function normUrl(raw) {
  let u = String(raw || "").trim();
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  return u;
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }

/* 内置推荐站点 */
const DATA = [
  { key: "search", name: "搜索常用", color: "linear-gradient(140deg,#4a63ff,#8b5cf6)", items: [
    { name: "百度", url: "https://www.baidu.com", desc: "中文搜索，资讯与百科一站直达" },
    { name: "必应", url: "https://cn.bing.com", desc: "干净的国际搜索，图片质量高" },
    { name: "Google", url: "https://www.google.com", desc: "全球信息检索与学术查证" },
    { name: "知乎", url: "https://www.zhihu.com", desc: "问题讨论与经验长文" },
    { name: "微博热搜", url: "https://s.weibo.com/top/summary", desc: "实时热点榜单一屏看完" },
    { name: "小红书", url: "https://www.xiaohongshu.com", desc: "生活方式与真实测评" }
  ]},
  { key: "ai", name: "AI 工具", color: "linear-gradient(140deg,#00b3a4,#4a63ff)", items: [
    { name: "豆包", url: "https://www.doubao.com", desc: "对话、写作、图片与文件处理" },
    { name: "DeepSeek", url: "https://chat.deepseek.com", desc: "推理与代码能力强的国产模型" },
    { name: "Kimi", url: "https://kimi.moonshot.cn", desc: "超长文档阅读与资料整理" },
    { name: "通义千问", url: "https://tongyi.aliyun.com", desc: "阿里系全能助手，办公场景多" },
    { name: "即梦 AI", url: "https://jimeng.jianying.com", desc: "AI 绘图与视频生成" },
    { name: "秘塔 AI 搜索", url: "https://metaso.cn", desc: "带来源引用的研究型搜索" }
  ]},
  { key: "dev", name: "开发技术", color: "linear-gradient(140deg,#24292f,#57606a)", items: [
    { name: "GitHub", url: "https://github.com", desc: "全球代码托管与开源项目" },
    { name: "MDN 文档", url: "https://developer.mozilla.org/zh-CN/", desc: "Web 前端权威文档" },
    { name: "Stack Overflow", url: "https://stackoverflow.com", desc: "技术难题问答与报错排查" },
    { name: "npm", url: "https://www.npmjs.com", desc: "JS 包检索与版本查询" },
    { name: "菜鸟教程", url: "https://www.runoob.com", desc: "入门语法快速查阅" },
    { name: "Gitee", url: "https://gitee.com", desc: "国内代码托管，访问更快" }
  ]},
  { key: "design", name: "设计素材", color: "linear-gradient(140deg,#f97316,#ec4899)", items: [
    { name: "站酷", url: "https://www.zcool.com.cn", desc: "国内设计师作品与灵感社区" },
    { name: "花瓣", url: "https://huaban.com", desc: "图片采集与灵感画板" },
    { name: "iconfont", url: "https://www.iconfont.cn", desc: "矢量图标库，可直接下载配色" },
    { name: "Dribbble", url: "https://dribbble.com", desc: "全球 UI 与视觉设计趋势" },
    { name: "Unsplash", url: "https://unsplash.com", desc: "免费高清可商用图片" },
    { name: "Figma", url: "https://www.figma.com", desc: "在线协作设计稿与原型" }
  ]},
  { key: "media", name: "影音娱乐", color: "linear-gradient(140deg,#fb7299,#ff7a45)", items: [
    { name: "哔哩哔哩", url: "https://www.bilibili.com", desc: "学习区与兴趣区都在这" },
    { name: "腾讯视频", url: "https://v.qq.com", desc: "剧集、综艺与体育赛事" },
    { name: "爱奇艺", url: "https://www.iqiyi.com", desc: "独播剧与电影片库" },
    { name: "网易云音乐", url: "https://music.163.com", desc: "歌单、评论与私人推荐" },
    { name: "QQ 音乐", url: "https://y.qq.com", desc: "曲库覆盖最全的听歌平台" },
    { name: "豆瓣电影", url: "https://movie.douban.com", desc: "评分与口碑，选片不踩坑" }
  ]},
  { key: "work", name: "效率办公", color: "linear-gradient(140deg,#00a3ff,#22c55e)", items: [
    { name: "飞书", url: "https://www.feishu.cn", desc: "文档、表格、会议与审批一体" },
    { name: "腾讯文档", url: "https://docs.qq.com", desc: "在线表格与协作收集" },
    { name: "语雀", url: "https://www.yuque.com", desc: "知识库与团队文档沉淀" },
    { name: "Notion", url: "https://www.notion.so", desc: "笔记、数据库与项目管理" },
    { name: "WPS", url: "https://www.wps.cn", desc: "云端 Office 与海量模板" },
    { name: "石墨文档", url: "https://shimo.im", desc: "轻量实时协作文档" }
  ]},
  { key: "learn", name: "学习阅读", color: "linear-gradient(140deg,#6366f1,#0ea5e9)", items: [
    { name: "微信读书", url: "https://weread.qq.com", desc: "书库庞大，划线笔记好整理" },
    { name: "中国大学 MOOC", url: "https://www.icourse163.org", desc: "高校课程系统学习" },
    { name: "得到", url: "https://www.dedao.cn", desc: "通识课程与电子书" },
    { name: "维基百科", url: "https://zh.wikipedia.org", desc: "词条溯源与基础事实核对" },
    { name: "arXiv", url: "https://arxiv.org", desc: "最新预印本论文原文" },
    { name: "Coursera", url: "https://www.coursera.org", desc: "海外名校公开课与证书" }
  ]},
  { key: "life", name: "购物生活", color: "linear-gradient(140deg,#ff5a1f,#fbbf24)", items: [
    { name: "淘宝", url: "https://www.taobao.com", desc: "全品类购物与比价" },
    { name: "京东", url: "https://www.jd.com", desc: "自营配送快，数码家电首选" },
    { name: "美团", url: "https://www.meituan.com", desc: "外卖、到店与本地服务" },
    { name: "携程", url: "https://www.ctrip.com", desc: "机票酒店与行程预订" },
    { name: "12306", url: "https://www.12306.cn", desc: "火车票官方购票入口" },
    { name: "高德地图", url: "https://ditu.amap.com", desc: "路线规划与实时路况" }
  ]}
];
const ENGINE_LIST = [
  { name: "百度", url: "https://www.baidu.com/s?wd=" },
  { name: "必应", url: "https://cn.bing.com/search?q=" },
  { name: "Google", url: "https://www.google.com/search?q=" },
  { name: "知乎", url: "https://www.zhihu.com/search?type=content&q=" },
  { name: "B 站", url: "https://search.bilibili.com/all?keyword=" }
];
let engineIndex = 0;

const REC = [];
DATA.forEach((c) => c.items.forEach((it) => REC.push(Object.assign({ cat: c.name, catKey: c.key }, it))));
const recByUrl = new Map(REC.map((i) => [i.url, i]));

/* ================= 持久化 ================= */
function loadAll() {
  const raw = store.get(KEY, null);
  if (raw && typeof raw === "object") {
    state.mine = Array.isArray(raw.mine) ? raw.mine.filter((x) => x && x.url) : [];
    state.recCollapsed = !!raw.recCollapsed;
  }
}
function saveAll() {
  const ok = store.set(KEY, { mine: state.mine, recCollapsed: state.recCollapsed });
  if (!ok) toast("保存失败：浏览器存储不可用或已满");
  return ok;
}

/* ================= toast ================= */
let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2200);
}

/* ================= 主题 ================= */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  $("#themeBtn").innerHTML = t === "dark"
    ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>';
  store.set("mynav.theme", t);
}
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(store.get("mynav.theme", prefersDark ? "dark" : "light"));
$("#themeBtn").addEventListener("click", () => {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

/* ================= 搜索 ================= */
$("#engines").innerHTML = ENGINE_LIST.map((e, i) =>
  `<button type="button" class="engine${i === 0 ? " on" : ""}" data-i="${i}">${esc(e.name)}</button>`).join("");
$("#engines").addEventListener("click", (e) => {
  const b = e.target.closest(".engine");
  if (!b) return;
  engineIndex = Number(b.dataset.i);
  document.querySelectorAll(".engine").forEach((el) => el.classList.toggle("on", el === b));
  $("#q").focus();
});
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = $("#q").value.trim();
  if (!raw) { $("#q").focus(); return; }
  const isUrl = /^(https?:\/\/|www\.)/i.test(raw) || (/^[\w-]+(\.[\w-]+)+([\/?#]\S*)?$/.test(raw) && !/\s/.test(raw));
  const target = isUrl ? normUrl(raw) : ENGINE_LIST[engineIndex].url + encodeURIComponent(raw);
  window.open(target, "_blank", "noopener");
});

/* ================= 我的链接渲染 ================= */
function myCardHTML(it, idx) {
  return `<div class="card" data-id="${esc(it.id)}">
    <span class="ico" style="background:${gradOf(it.name + it.url)}">${esc(maskOf(it.name))}</span>
    <span class="meta"><b title="${esc(it.name)}">${esc(it.name)}</b><em>${esc(it.desc || hostOf(it.url))}</em></span>
    <div class="ops">
      <button type="button" data-act="up" title="上移" ${idx === 0 ? "disabled" : ""}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg>
      </button>
      <button type="button" data-act="down" title="下移" ${idx === state.mine.length - 1 ? "disabled" : ""}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 10 6 6 6-6"/></svg>
      </button>
      <button type="button" data-act="edit" title="编辑">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5Z"/></svg>
      </button>
      <button type="button" data-act="del" class="del" title="删除">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
  </div>`;
}

function renderMine() {
  const grid = $("#myGrid"), empty = $("#myEmpty");
  $("#myCount").textContent = `共 ${state.mine.length} 个 · 仅本机保存`;
  if (!state.mine.length) {
    grid.innerHTML = "";
    grid.hidden = true;
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  grid.hidden = false;
  grid.innerHTML = state.mine.map((it, i) => myCardHTML(it, i)).join("") +
    `<button class="add-card" type="button" id="addCardInline"><span class="plus">＋</span>添加链接</button>`;
  syncStars();
}

/* 我的链接卡片交互 */
$("#myGrid").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  const addInline = e.target.closest("#addCardInline");
  if (addInline) { openModal(); return; }
  if (!card) return;
  const id = card.dataset.id;
  const idx = state.mine.findIndex((x) => x.id === id);
  const btn = e.target.closest("button[data-act]");

  if (!btn) {
    // 点卡片主体 → 打开链接
    if (idx < 0) return;
    window.open(state.mine[idx].url, "_blank", "noopener");
    return;
  }
  e.preventDefault();
  e.stopPropagation();
  const act = btn.dataset.act;
  if (act === "edit") { openModal(state.mine[idx]); return; }
  if (act === "del") {
    const item = state.mine[idx];
    if (!confirm(`删除「${item.name}」？`)) return;
    state.mine.splice(idx, 1);
    saveAll(); renderMine(); toast("已删除");
    return;
  }
  if (act === "up" && idx > 0) { [state.mine[idx - 1], state.mine[idx]] = [state.mine[idx], state.mine[idx - 1]]; saveAll(); renderMine(); }
  if (act === "down" && idx < state.mine.length - 1) { [state.mine[idx + 1], state.mine[idx]] = [state.mine[idx], state.mine[idx + 1]]; saveAll(); renderMine(); }
});

/* ================= 推荐站点渲染 ================= */
function recCardHTML(item) {
  const grad = (DATA.find((c) => c.key === item.catKey) || {}).color || GRADS[0];
  return `<a class="card" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
    <span class="ico" style="background:${grad}">${esc(maskOf(item.name))}</span>
    <span class="meta"><b title="${esc(item.name)}">${esc(item.name)}</b><em>${esc(item.desc)}</em></span>
    <button class="star" type="button" title="加入我的链接" aria-label="加入我的链接 ${esc(item.name)}" data-url="${esc(item.url)}">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
    </button>
  </a>`;
}

$("#boards").innerHTML = DATA.map((c) => {
  const items = c.items.map((it) => Object.assign({ catKey: c.key, cat: c.name }, it));
  return `<div class="board" id="board-${c.key}" data-key="${c.key}">
    <div class="board-head">
      <span class="ico" style="background:${c.color}">${esc(maskOf(c.name))}</span>
      <h3>${esc(c.name)}</h3><span class="count">${items.length} 个</span><span class="rule"></span>
    </div>
    <div class="grid">${items.map(recCardHTML).join("")}</div>
  </div>`;
}).join("");

$("#filters").innerHTML = `<button class="chip on" data-key="all"><span class="dot"></span>全部</button>` +
  DATA.map((c) => `<button class="chip" data-key="${c.key}"><span class="dot" style="background:${(c.color.match(/#[0-9a-fA-F]{6}/) || ["#4a63ff"])[0]}"></span>${esc(c.name)}</button>`).join("");

$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  const key = b.dataset.key;
  document.querySelectorAll(".chip").forEach((el) => el.classList.toggle("on", el === b));
  document.querySelectorAll(".board").forEach((sec) => { sec.hidden = key !== "all" && sec.dataset.key !== key; });
});

/* 「加入我的链接」按钮（推荐区） */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".star");
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  const u = btn.dataset.url;
  const rec = recByUrl.get(u);
  const exist = state.mine.find((x) => x.url === u);
  if (exist) {
    state.mine = state.mine.filter((x) => x.url !== u);
    toast(`已从「我的链接」移除「${exist.name}」`);
  } else if (rec) {
    state.mine.push({ id: uid(), name: rec.name, url: rec.url, desc: rec.desc });
    toast(`已加入「我的链接」：${rec.name}`);
  }
  saveAll(); renderMine(); syncStars();
});
function syncStars() {
  const mineUrls = new Set(state.mine.map((x) => x.url));
  document.querySelectorAll(".star").forEach((s) => {
    const on = mineUrls.has(s.dataset.url);
    s.classList.toggle("on", on);
    s.title = on ? "已在「我的链接」中，点击移除" : "加入我的链接";
    s.innerHTML = on
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  });
}

/* 收起 / 展开推荐区 */
function applyCollapsed() {
  $("#recSec").classList.toggle("collapsed", state.recCollapsed);
  $("#toggleRec").textContent = state.recCollapsed ? "展开" : "收起";
}
$("#toggleRec").addEventListener("click", () => {
  state.recCollapsed = !state.recCollapsed;
  saveAll(); applyCollapsed();
});

/* ================= 弹窗 / 表单 ================= */
let editingId = null;
function openModal(item) {
  editingId = item ? item.id : null;
  $("#modalTitle").textContent = item ? "编辑链接" : "添加链接";
  $("#fName").value = item ? item.name : "";
  $("#fUrl").value = item ? item.url : "";
  $("#fDesc").value = item ? (item.desc || "") : "";
  $("#modal").hidden = false;
  setTimeout(() => $("#fName").focus(), 60);
}
function closeModal() { $("#modal").hidden = true; editingId = null; }

$("#linkForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim();
  const url = normUrl($("#fUrl").value);
  const desc = $("#fDesc").value.trim();
  if (!name) { $("#fName").focus(); return; }
  if (!hostOf(url)) { toast("网址格式看起来不对，请检查"); $("#fUrl").focus(); return; }

  if (editingId) {
    const it = state.mine.find((x) => x.id === editingId);
    if (it) { it.name = name; it.url = url; it.desc = desc; }
    toast("已保存修改");
  } else {
    state.mine.push({ id: uid(), name: name, url: url, desc: desc });
    toast("已添加");
  }
  saveAll(); renderMine(); closeModal();
});

/* 通用关闭 */
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) {
    const m = e.target.closest(".modal");
    if (m) { m.hidden = true; if (m.id === "modal") editingId = null; }
  }
  if (e.target.classList && e.target.classList.contains("modal")) {
    e.target.hidden = true;
    if (e.target.id === "modal") editingId = null;
  }
});
document.addEventListener("keydown", (e) => {
  const openModalEl = document.querySelector(".modal:not([hidden])");
  if (e.key === "Escape") {
    if (openModalEl) { openModalEl.hidden = true; editingId = null; return; }
    if (document.activeElement === $("#q")) $("#q").blur();
  }
  const typing = /^(input|textarea)$/i.test((e.target.tagName || "")) || e.target.isContentEditable;
  if (e.key === "/" && !typing && !openModalEl) { e.preventDefault(); $("#q").focus(); $("#q").select(); }
});

/* 添加入口 */
["#addBtn", "#addBtn2", "#addBtn3"].forEach((sel) => {
  const el = $(sel);
  if (el) el.addEventListener("click", () => openModal());
});

/* ================= 备份 / 批量 ================= */
function openData() { $("#dataModal").hidden = false; setTimeout(() => $("#bulkText").focus(), 60); }
$("#dataBtn").addEventListener("click", openData);
$("#bulkBtn2").addEventListener("click", openData);

$("#bulkGo").addEventListener("click", () => {
  const lines = $("#bulkText").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) { toast("先粘贴几行链接吧"); return; }
  let added = 0, skipped = 0;
  lines.forEach((line) => {
    // 支持 "名称 网址" / "名称,网址" / "名称 | 网址" / 仅网址
    let name = "", urlRaw = "";
    const bySep = line.split(/\s*[|,，\t]\s*|\s+(?=https?:\/\/|www\.)/i);
    if (bySep.length >= 2) {
      name = bySep[0].trim();
      urlRaw = bySep.slice(1).join(" ").trim();
    } else {
      const m = line.match(/^(.*?)\s*(https?:\/\/\S+|www\.\S+|[\w-]+(\.[\w-]+)+(\/\S*)?)$/i);
      if (m) { name = (m[1] || "").trim(); urlRaw = m[2]; }
    }
    const url = normUrl(urlRaw);
    if (!hostOf(url)) { skipped++; return; }
    if (state.mine.some((x) => x.url === url)) { skipped++; return; }
    state.mine.push({ id: uid(), name: name || hostOf(url), url: url, desc: "" });
    added++;
  });
  saveAll(); renderMine();
  $("#bulkText").value = "";
  toast(`已添加 ${added} 条${skipped ? `，跳过 ${skipped} 条（重复或格式不对）` : ""}`);
});

$("#exportBtn").addEventListener("click", () => {
  const payload = { type: "mynav", version: 1, exportedAt: new Date().toISOString(), mine: state.mine };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  a.href = URL.createObjectURL(blob);
  a.download = `我的导航备份-${stamp}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast(`已导出 ${state.mine.length} 条链接`);
});

$("#importBtn").addEventListener("click", () => $("#importFile").click());
$("#importFile").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      const list = Array.isArray(data) ? data : (data.mine || []);
      let added = 0;
      list.forEach((x) => {
        const url = normUrl(x && x.url);
        if (!hostOf(url)) return;
        if (state.mine.some((m) => m.url === url)) return;
        state.mine.push({ id: uid(), name: (x.name || hostOf(url)).toString().slice(0, 26), url: url, desc: (x.desc || "").toString().slice(0, 42) });
        added++;
      });
      if (Array.isArray(data.pinned)) {
        data.pinned.forEach((u) => {
          const rec = recByUrl.get(u);
          if (rec && !state.mine.some((m) => m.url === u)) state.mine.push({ id: uid(), name: rec.name, url: rec.url, desc: rec.desc });
        });
      }
      saveAll(); renderMine(); syncStars();
      toast(`导入完成，新增 ${added} 条`);
    } catch (err) {
      toast("文件不是有效的备份 JSON");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

$("#clearBtn").addEventListener("click", () => {
  if (!state.mine.length) { toast("还没有自己的链接"); return; }
  if (!confirm(`确认清空「我的链接」里的 ${state.mine.length} 条？建议先导出备份。`)) return;
  state.mine = [];
  saveAll(); renderMine();
  toast("已清空");
});

/* ================= 启动 ================= */
loadAll();
renderMine();
syncStars();
applyCollapsed();
