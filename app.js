/* ================= 我的导航中心 · 逻辑 ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const KEY = "navcenter.v1";

const GROUPS = [
  { key: "sys",     name: "常用系统入口",   icon: "★", grad: "linear-gradient(140deg,#4d7cfe,#7c5cff)" },
  { key: "devops",  name: "DevOps / 运维",  icon: "⚙", grad: "linear-gradient(140deg,#0ea5e9,#22c55e)" },
  { key: "monitor", name: "监控 / 日志",    icon: "◈", grad: "linear-gradient(140deg,#f59e0b,#ef4444)" },
  { key: "data",    name: "数据 / BI",      icon: "▤", grad: "linear-gradient(140deg,#8b5cf6,#ec4899)" },
  { key: "ext",     name: "外部公开资源",   icon: "↗", grad: "linear-gradient(140deg,#0891b2,#22d3ee)" }
];

const ENVS = [
  { key: "dev",  label: "开发",  short: "DEV",  color: "#38bdf8" },
  { key: "test", label: "测试",  short: "TEST", color: "#f59e0b" },
  { key: "uat",  label: "验收",  short: "UAT",  color: "#a78bfa" },
  { key: "prod", label: "生产",  short: "PROD", color: "#22c55e" }
];

const MODES = [
  { key: "local", name: "本站" },
  { key: "baidu", name: "百度", url: "https://www.baidu.com/s?wd=" },
  { key: "bing",  name: "必应", url: "https://cn.bing.com/search?q=" },
  { key: "google",name: "Google", url: "https://www.google.com/search?q=" }
];

const GRADS = [
  "linear-gradient(140deg,#4d7cfe,#7c5cff)","linear-gradient(140deg,#0ea5e9,#22c55e)",
  "linear-gradient(140deg,#f59e0b,#ef4444)","linear-gradient(140deg,#8b5cf6,#ec4899)",
  "linear-gradient(140deg,#14b8a6,#0ea5e9)","linear-gradient(140deg,#6366f1,#0ea5e9)"
];

const DEMO = [
  { name: "CRM 客户中心", desc: "客户资料与跟进记录", group: "sys",  envs: { prod: "https://crm.example.com", test: "https://crm-test.example.com" } },
  { name: "ERP 运营平台", desc: "订单、库存与财务",   group: "sys",  envs: { dev: "https://erp-dev.example.com", test: "https://erp-test.example.com", uat: "https://erp-uat.example.com", prod: "https://erp.example.com" } },
  { name: "OA 协同办公",  desc: "审批、考勤与公告",   group: "sys",  envs: { prod: "https://oa.example.com" } },
  { name: "BI 数据看板",  desc: "经营指标与报表",     group: "data", envs: { prod: "https://bi.example.com", test: "https://bi-test.example.com" } },
  { name: "GitLab",       desc: "代码仓库与 MR",      group: "devops", envs: { prod: "https://gitlab.example.com" } },
  { name: "Jenkins",      desc: "持续集成与发布",     group: "devops", envs: { prod: "https://jenkins.example.com" } },
  { name: "Argo CD",      desc: "K8s 应用发布",       group: "devops", envs: { prod: "https://argo.example.com" } },
  { name: "Grafana",      desc: "指标看板与告警",     group: "monitor", envs: { prod: "https://grafana.example.com" } },
  { name: "Prometheus",   desc: "指标采集与查询",     group: "monitor", envs: { prod: "https://prom.example.com" } },
  { name: "Kibana",       desc: "日志检索",           group: "monitor", envs: { prod: "https://kibana.example.com" } },
  { name: "GitHub",       desc: "开源项目与代码托管", group: "ext", envs: { prod: "https://github.com" } },
  { name: "Google",       desc: "全球搜索",           group: "ext", envs: { prod: "https://www.google.com" } },
  { name: "DeepSeek",     desc: "推理与代码助手",     group: "ext", envs: { prod: "https://chat.deepseek.com" } },
  { name: "豆包",         desc: "对话、写作与文档",   group: "ext", envs: { prod: "https://www.doubao.com" } },
  { name: "MDN 文档",     desc: "Web 前端权威文档",   group: "ext", envs: { prod: "https://developer.mozilla.org/zh-CN/" } }
];

/* ---------- 状态 ---------- */
const state = {
  systems: [],
  mode: "local",
  cat: "all",
  query: "",
  selSys: null,
  selEnv: null,
  theme: "dark",
  tipClosed: false
};

/* ---------- 工具 ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const normUrl = (raw) => {
  let u = String(raw || "").trim();
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  return u;
};
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
const isDemo = (u) => /(^|\.)example\.com$/i.test(hostOf(u));
const gradOf = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return GRADS[h % GRADS.length]; };
const groupOf = (k) => GROUPS.find((g) => g.key === k) || GROUPS[0];
const envOf = (k) => ENVS.find((e) => e.key === k);
const envKeys = (sys) => ENVS.filter((e) => sys.envs && sys.envs[e.key]).map((e) => e.key);
const defaultEnv = (sys) => { const ks = envKeys(sys); return ["prod", "uat", "test", "dev"].find((k) => ks.includes(k)) || ks[0] || null; };

function storeGet(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2000);
}

/* ---------- 存取 ---------- */
function save() {
  const ok = storeSet(KEY, {
    systems: state.systems, mode: state.mode, theme: state.theme, tipClosed: state.tipClosed
  });
  if (!ok) toast("保存失败：浏览器存储不可用");
}
function load() {
  const raw = storeGet(KEY, null);
  if (raw && Array.isArray(raw.systems)) {
    state.systems = raw.systems.filter((s) => s && s.name).map((s) => ({
      id: s.id || uid(),
      name: String(s.name).slice(0, 20),
      desc: String(s.desc || "").slice(0, 30),
      group: groupOf(s.group).key,
      envs: s.envs || {}
    }));
    state.mode = MODES.some((m) => m.key === raw.mode) ? raw.mode : "local";
    state.theme = raw.theme === "light" ? "light" : "dark";
    state.tipClosed = !!raw.tipClosed;
  } else {
    state.systems = DEMO.map((d) => ({ id: uid(), name: d.name, desc: d.desc, group: d.group, envs: Object.assign({}, d.envs) }));
    state.theme = "dark";
  }
}

/* ---------- 主题 ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  $("#btnTheme").innerHTML = state.theme === "dark"
    ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.7v2M12 19.3v2M2.7 12h2M19.3 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4"/></svg>'
    : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>';
  storeSet("navcenter.theme", state.theme);
}

/* ---------- 时钟 ---------- */
const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
function tick() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  $("#clkTime").textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  $("#clkDate").textContent = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${WEEK[d.getDay()]}`;
}

/* ---------- 打开链接 ---------- */
function openUrl(url) {
  const u = normUrl(url);
  if (!u || !hostOf(u)) { toast("这个环境还没有填地址，先编辑一下"); return; }
  if (isDemo(u)) { toast("这是演示地址，请点卡片右上角铅笔改成你自己的系统"); return; }
  window.open(u, "_blank", "noopener");
}

/* ---------- 搜索模式 ---------- */
function renderModes() {
  $("#modes").innerHTML = MODES.map((m) =>
    `<button type="button" class="mode${m.key === state.mode ? " on" : ""}" data-mode="${m.key}">${esc(m.name)}</button>`
  ).join("");
  $("#searchBtn").textContent = state.mode === "local" ? "筛选" : "搜索";
  $("#q").placeholder = state.mode === "local"
    ? "搜索本站系统（名称、说明、域名都能搜）"
    : `用${MODES.find((m) => m.key === state.mode).name}搜索全网…`;
}
$("#modes").addEventListener("click", (e) => {
  const b = e.target.closest(".mode");
  if (!b) return;
  state.mode = b.dataset.mode;
  save(); renderModes();
  $("#q").focus();
});

/* ---------- 分类 tabs ---------- */
function renderTabs() {
  const total = state.systems.length;
  const items = [{ key: "all", name: "全部", n: total }].concat(
    GROUPS.map((g) => ({ key: g.key, name: g.name, n: state.systems.filter((s) => s.group === g.key).length }))
  );
  $("#tabs").innerHTML = items.map((t) =>
    `<button type="button" class="tab${state.cat === t.key ? " on" : ""}" data-cat="${t.key}">${esc(t.name)}<span style="opacity:.5;margin-left:5px">${t.n}</span></button>`
  ).join("");
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  state.cat = b.dataset.cat;
  renderTabs(); renderGroups();
  if (state.cat !== "all") {
    const sec = document.getElementById("g-" + state.cat);
    if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 20, behavior: "smooth" });
  }
});

/* ---------- 环境切换面板 ---------- */
function renderSwitcher() {
  const list = state.systems.filter((s) => envKeys(s).length);
  if (!state.selSys || !list.some((s) => s.id === state.selSys)) state.selSys = list.length ? list[0].id : null;

  $("#sysList").innerHTML = list.length
    ? list.map((s) => `<button type="button" class="sys-chip${s.id === state.selSys ? " on" : ""}" data-sys="${esc(s.id)}">${esc(s.name)}</button>`).join("")
    : `<span style="font-size:12px;color:var(--text-3)">还没有配置带地址的系统</span>`;

  const cur = list.find((s) => s.id === state.selSys);
  if (!cur) {
    $("#envBtns").innerHTML = ENVS.map((e) => `<button class="env-btn" disabled><span class="d"></span>${esc(e.label)}</button>`).join("");
    $("#swTarget").innerHTML = `<p class="t-hint">先在左侧选一个系统，<br>再选要进入的环境。</p>`;
    return;
  }
  const ks = envKeys(cur);
  if (!state.selEnv || !ks.includes(state.selEnv)) state.selEnv = defaultEnv(cur);

  $("#envBtns").innerHTML = ENVS.map((e) => {
    const has = ks.includes(e.key);
    return `<button type="button" class="env-btn${e.key === state.selEnv && has ? " on" : ""}" data-env="${e.key}" ${has ? "" : "disabled"}>
      <span class="d"></span>${esc(e.label)}</button>`;
  }).join("") + `<p class="env-tip">变灰的环境表示「${esc(cur.name)}」没有配置该环境地址。<br>选中后点右侧按钮直达。</p>`;

  const env = envOf(state.selEnv);
  const url = (cur.envs || {})[state.selEnv] || "";
  $("#swTarget").innerHTML = `
    <p class="t-name">${esc(cur.name)}</p>
    <p class="t-env">${env ? esc(env.label) : ""} · ${esc(url || "未配置地址")}</p>
    <button type="button" class="go-btn" id="goBtn" ${url ? "" : "disabled"}>打开系统 →</button>`;
  const gb = $("#goBtn");
  if (gb) gb.addEventListener("click", () => openUrl(url));
}

$("#sysList").addEventListener("click", (e) => {
  const b = e.target.closest(".sys-chip");
  if (!b) return;
  state.selSys = b.dataset.sys;
  state.selEnv = null;
  renderSwitcher();
});
$("#envBtns").addEventListener("click", (e) => {
  const b = e.target.closest(".env-btn");
  if (!b || b.disabled) return;
  state.selEnv = b.dataset.env;
  renderSwitcher();
});

/* ---------- 卡片 ---------- */
function matchQuery(sys) {
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  const hay = [sys.name, sys.desc, sys.group, ...Object.values(sys.envs || {})].join(" ").toLowerCase();
  return hay.includes(q);
}

function cardHTML(s) {
  const ks = envKeys(s);
  const tags = ks.length
    ? ks.map((k) => {
        const e = envOf(k);
        return `<button type="button" class="env-tag" data-env="${k}" data-sys="${esc(s.id)}" title="${esc(e.label)}环境：${esc(s.envs[k])}"><span class="d"></span>${esc(e.label)}</button>`;
      }).join("")
    : `<span class="env-tag empty"><span class="d"></span>未配置地址</span>`;
  return `<div class="card" data-id="${esc(s.id)}">
    <div class="card-ops">
      <button type="button" data-act="edit" title="编辑">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5Z"/></svg>
      </button>
      <button type="button" data-act="del" class="del" title="删除">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="card-top">
      <span class="card-ico" style="background:${gradOf(s.name)}">${esc(s.name.trim().slice(0, 1))}</span>
      <span class="card-meta"><b title="${esc(s.name)}">${esc(s.name)}</b><span>${esc(s.desc || hostOf((s.envs || {}).prod || "") || "未填写说明")}</span></span>
    </div>
    <div class="card-envs">${tags}</div>
  </div>`;
}

function renderGroups() {
  const wrap = $("#groups");
  const visible = GROUPS.filter((g) => state.cat === "all" || state.cat === g.key);
  let html = "";
  visible.forEach((g) => {
    const all = state.systems.filter((s) => s.group === g.key);
    const list = all.filter(matchQuery);
    if (state.query && !list.length) return;

    html += `<section class="group" id="g-${g.key}">
      <div class="group-head">
        <span class="ico" style="background:${g.grad}">${g.icon}</span>
        <h2>${esc(g.name)}</h2>
        <span class="num">${list.length} 个</span>
        <span class="line"></span>
        <button type="button" class="addg" data-add="${g.key}">＋ 添加系统</button>
      </div>`;
    if (!list.length) {
      html += `<div class="empty"><b>这个分组还是空的</b>点「＋ 添加系统」把常用的网址放进来，多环境系统可以一次配齐开发、测试、验收、生产四个地址。</div>`;
    } else {
      html += `<div class="cards">${list.map(cardHTML).join("")}
        <button type="button" class="add-card" data-add="${g.key}"><i>＋</i>添加系统</button>
      </div>`;
    }
    html += `</section>`;
  });

  if (!html) {
    html = `<div class="empty" style="margin-bottom:30px"><b>没有匹配的系统</b>换个关键词试试，或者把「${esc(state.mode === "local" ? "本站" : "")}」搜索切到外链搜索。</div>`;
  }
  wrap.innerHTML = html;
  $("#statLine").textContent = `共 ${state.systems.length} 个系统 · ${state.systems.filter((s) => envKeys(s).length > 1).length} 个支持多环境`;
}

/* 卡片交互（事件委托） */
$("#groups").addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) { const g = add.dataset.add; if (g) openEdit(null, g); return; }

  const tag = e.target.closest(".env-tag");
  if (tag) {
    e.preventDefault(); e.stopPropagation();
    const s = state.systems.find((x) => x.id === tag.dataset.sys);
    if (!s) return;
    const k = tag.dataset.env;
    const url = (s.envs || {})[k];
    if (!url) { openEdit(s); return; }
    openUrl(url);
    return;
  }

  const card = e.target.closest(".card");
  if (!card) return;
  const s = state.systems.find((x) => x.id === card.dataset.id);
  if (!s) return;

  const act = e.target.closest("[data-act]");
  if (act) {
    e.preventDefault(); e.stopPropagation();
    if (act.dataset.act === "edit") { openEdit(s); return; }
    if (act.dataset.act === "del") {
      if (!confirm(`删除「${s.name}」？`)) return;
      state.systems = state.systems.filter((x) => x.id !== s.id);
      if (state.selSys === s.id) { state.selSys = null; state.selEnv = null; }
      save(); renderAll(); toast("已删除");
    }
    return;
  }

  const k = defaultEnv(s);
  if (!k) { toast("这个系统还没有地址，先编辑一下"); openEdit(s); return; }
  openUrl((s.envs || {})[k]);
});

/* ---------- 编辑弹窗 ---------- */
let editingId = null;
function openEdit(sys, presetGroup) {
  editingId = sys ? sys.id : null;
  $("#mEditTitle").textContent = sys ? "编辑系统" : "添加系统";
  $("#eName").value = sys ? sys.name : "";
  $("#eDesc").value = sys ? (sys.desc || "") : "";
  $("#eGroup").value = sys ? sys.group : (presetGroup || GROUPS[0].key);
  ["dev", "test", "uat", "prod"].forEach((k) => {
    $("#e" + k.charAt(0).toUpperCase() + k.slice(1)).value = sys ? ((sys.envs || {})[k] || "") : "";
  });
  $("#mEdit").hidden = false;
  setTimeout(() => $("#eName").focus(), 60);
}
$("#eGroup").innerHTML = GROUPS.map((g) => `<option value="${g.key}">${esc(g.name)}</option>`).join("");

$("#fEdit").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#eName").value.trim();
  if (!name) { $("#eName").focus(); return; }
  const envs = {};
  let bad = false;
  ["dev", "test", "uat", "prod"].forEach((k) => {
    const raw = $("#e" + k.charAt(0).toUpperCase() + k.slice(1)).value.trim();
    if (!raw) return;
    const u = normUrl(raw);
    if (!hostOf(u)) { bad = true; return; }
    envs[k] = u;
  });
  if (bad) { toast("有地址格式不对，检查一下"); return; }

  const data = { name: name.slice(0, 20), desc: $("#eDesc").value.trim().slice(0, 30), group: $("#eGroup").value, envs: envs };
  if (editingId) {
    const s = state.systems.find((x) => x.id === editingId);
    if (s) Object.assign(s, data);
    toast("已保存");
  } else {
    state.systems.push(Object.assign({ id: uid() }, data));
    toast("已添加");
  }
  save(); $("#mEdit").hidden = true; editingId = null;
  renderAll();
});

/* ---------- 数据与备份 ---------- */
$("#btnData").addEventListener("click", () => { $("#mData").hidden = false; });
$("#bulkGo").addEventListener("click", () => {
  const raw = $("#bulkText").value.trim();
  if (!raw) { toast("先粘贴几行内容"); return; }
  let n = 0, bad = 0;
  raw.split(/\r?\n/).forEach((line) => {
    if (!line.trim()) return;
    const p = line.split(/\s*[|,，\t]\s*/).map((x) => x.trim()).filter(Boolean);
    if (!p.length) { bad++; return; }
    let group = "sys", name = "", envs = [];
    const gk = GROUPS.find((g) => g.key === p[0] || g.name === p[0]);
    if (gk) { group = gk.key; p.shift(); }
    if (!p.length) { bad++; return; }
    name = p[0];
    envs = p.slice(1).map(normUrl).filter((u) => hostOf(u));
    const map = {};
    if (envs.length === 1) map.prod = envs[0];
    else { ["prod", "test", "uat", "dev"].forEach((k, i) => { if (envs[i]) map[k] = envs[i]; }); }
    state.systems.push({ id: uid(), name: name.slice(0, 20), desc: "", group: group, envs: map });
    n++;
  });
  save(); renderAll(); $("#bulkText").value = "";
  toast(`导入 ${n} 条${bad ? `，跳过 ${bad} 行` : ""}`);
});

$("#expBtn").addEventListener("click", () => {
  const payload = { type: "navcenter", version: 1, exportedAt: new Date().toISOString(), systems: state.systems };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  const d = new Date();
  const st = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  a.href = URL.createObjectURL(blob);
  a.download = `导航中心备份-${st}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast(`已导出 ${state.systems.length} 个系统`);
});

$("#impBtn").addEventListener("click", () => $("#impFile").click());
$("#impFile").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(String(r.result));
      const list = Array.isArray(d) ? d : (d.systems || []);
      let n = 0;
      list.forEach((x) => {
        if (!x || !x.name) return;
        state.systems.push({
          id: uid(), name: String(x.name).slice(0, 20), desc: String(x.desc || "").slice(0, 30),
          group: groupOf(x.group).key, envs: x.envs || {}
        });
        n++;
      });
      save(); renderAll(); toast(`导入完成，新增 ${n} 个`);
    } catch (err) { toast("文件不是有效的备份 JSON"); }
  };
  r.readAsText(f);
  e.target.value = "";
});

$("#resetBtn").addEventListener("click", () => {
  if (!confirm("用演示数据覆盖当前配置？现有内容会被替换。")) return;
  state.systems = DEMO.map((d) => ({ id: uid(), name: d.name, desc: d.desc, group: d.group, envs: Object.assign({}, d.envs) }));
  state.selSys = null; state.selEnv = null;
  save(); renderAll(); toast("已恢复演示数据");
});

$("#clrBtn").addEventListener("click", () => {
  if (!state.systems.length) { toast("已经是空的了"); return; }
  if (!confirm(`确认清空全部 ${state.systems.length} 个系统？建议先导出备份。`)) return;
  state.systems = []; state.selSys = null; state.selEnv = null;
  save(); renderAll(); toast("已清空");
});

/* ---------- 通用弹窗关闭 ---------- */
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-close]");
  if (c) { const m = c.closest(".modal"); if (m) m.hidden = true; editingId = null; return; }
  if (e.target.classList && e.target.classList.contains("modal")) {
    e.target.hidden = true; editingId = null;
  }
});

/* ---------- 键盘 ---------- */
document.addEventListener("keydown", (e) => {
  const opened = $(".modal:not([hidden])");
  if (e.key === "Escape") {
    if (opened) { opened.hidden = true; editingId = null; return; }
    if (document.activeElement === $("#q")) $("#q").blur();
  }
  const typing = /^(input|textarea|select)$/i.test(e.target.tagName || "") || e.target.isContentEditable;
  if (e.key === "/" && !typing && !opened) { e.preventDefault(); $("#q").focus(); $("#q").select(); }
});

/* ---------- 搜索提交 ---------- */
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = $("#q").value.trim();
  if (state.mode === "local") {
    if (!raw) { state.query = ""; renderGroups(); return; }
    state.query = raw; renderGroups();
    const first = $("#groups .card");
    if (first && $("#groups").querySelectorAll(".card").length === 1) {
      const s = state.systems.find((x) => x.id === first.dataset.id);
      const k = s && defaultEnv(s);
      if (k) openUrl(s.envs[k]);
    }
    return;
  }
  if (!raw) { $("#q").focus(); return; }
  const m = MODES.find((x) => x.key === state.mode);
  window.open(m.url + encodeURIComponent(raw), "_blank", "noopener");
});

$("#q").addEventListener("input", () => {
  if (state.mode !== "local") return;
  state.query = $("#q").value.trim();
  renderGroups();
});

/* ---------- 提示条 ---------- */
if (state.tipClosed) $("#tip").style.display = "none";
$("#tipClose").addEventListener("click", () => {
  $("#tip").style.display = "none";
  state.tipClosed = true; save();
});

/* ---------- 启动 ---------- */
function renderAll() {
  renderTabs();
  renderSwitcher();
  renderGroups();
}

load();
applyTheme();
renderModes();
renderAll();
tick();
setInterval(tick, 1000);

$("#btnTheme").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme(); save();
});
