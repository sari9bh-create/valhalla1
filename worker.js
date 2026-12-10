function renderDashboardHtml() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>لوحة تحكم التحالف — فالهالا</title>
<style>
  :root {
    --bg: #070b14;
    --panel: #0f172a;
    --card: #162033;
    --card-2: #111a2b;
    --border: #26344d;
    --border-soft: #1e293b;
    --text: #f8fafc;
    --muted: #94a3b8;
    --accent: #3b82f6;
    --accent-2: #6366f1;
    --green: #10b981;
    --red: #ef4444;
    --amber: #f59e0b;
  }
  * { box-sizing: border-box; }
  body {
    font-family: Tahoma, "Segoe UI", Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    margin: 0;
    padding: 14px;
    line-height: 1.55;
  }
  .wrap { max-width: 1220px; margin: 0 auto; }
  .panel {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 16px;
    margin-bottom: 14px;
  }
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 14px;
    margin-bottom: 12px;
  }
  h1, h2, h3, h4 { margin: 0 0 8px; font-weight: 700; }
  .muted { color: var(--muted); font-size: 13px; }
  .err-box {
    color: #fca5a5;
    background: rgba(239, 68, 68, 0.14);
    border: 1px solid rgba(239, 68, 68, 0.4);
    border-radius: 10px;
    padding: 8px 12px;
    margin-top: 10px;
    font-size: 13px;
    display: none;
  }
  input, select, textarea, button {
    font-family: inherit;
    border-radius: 10px;
    border: 1px solid var(--border);
    padding: 9px 12px;
    background: var(--bg);
    color: var(--text);
    font-size: 13px;
  }
  textarea { width: 100%; min-height: 110px; resize: vertical; }
  button {
    cursor: pointer;
    background: var(--accent);
    border: none;
    font-weight: 700;
    padding: 9px 15px;
  }
  button.green { background: var(--green); }
  button.red { background: var(--red); }
  button.amber { background: var(--amber); color: #0b1120; }
  button.gray { background: #334155; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 8px; }
  .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; background: var(--panel); padding: 8px; border-radius: 14px; border: 1px solid var(--border); }
  .tab-btn { background: var(--card-2); color: var(--muted); }
  .tab-btn.active { background: var(--accent); color: #fff; }
  .badge { display: inline-flex; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #1e293b; }
  .badge.on { background: rgba(16,185,129,0.18); color: #6ee7b7; }
  .badge.off { background: rgba(239,68,68,0.18); color: #fca5a5; }
  .topbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
  .img-box { background: var(--card-2); border: 1px dashed var(--border); border-radius: 12px; padding: 10px; margin-top: 8px; }
  .preview-img { max-height: 76px; max-width: 220px; border-radius: 8px; margin-top: 8px; display: block; object-fit: cover; }
  .winner-item { background: var(--card-2); border: 1px solid var(--border); border-radius: 10px; padding: 9px 12px; margin-bottom: 6px; display: flex; justify-content: space-between; }
</style>
</head>
<body>
<div class="wrap">
  <div class="panel" id="loginBox" style="max-width:440px;margin:40px auto">
    <h2>🔐 تسجيل دخول لوحة التحكم</h2>
    <p class="muted">أدخل اسم المستخدم وكلمة المرور للوصول إلى لوحة تحكم التحالف.</p>
    <div class="row"><input type="text" id="loginUser" placeholder="اسم المستخدم" style="flex:1" /></div>
    <div class="row"><input type="password" id="loginPass" placeholder="كلمة المرور" style="flex:1" /></div>
    <div class="row"><button type="button" id="loginBtn" style="width:100%">دخول إلى اللوحة</button></div>
    <div class="err-box" id="loginError"></div>
  </div>

  <div id="app" style="display:none">
    <div class="panel topbar">
      <div>
        <h2>⚔️ لوحة تحكم فالهالا</h2>
        <div class="muted">إدارة القنوات، الأقسام، المهام والرسائل، وقرعة قلب التحالف</div>
      </div>
      <div class="row" style="margin-top:0">
        <button type="button" class="green" onclick="saveAll()">💾 حفظ كافة التعديلات</button>
        <button type="button" class="gray" onclick="logout()">خروج</button>
      </div>
    </div>

    <div class="tabs">
      <button type="button" class="tab-btn active" data-tab="discord" onclick="switchTab('discord', this)">🔗 ديسكورد والقنوات</button>
      <button type="button" class="tab-btn" data-tab="sections_hub" onclick="switchTab('sections_hub', this)">🗂️ الأقسام والرسائل</button>
      <button type="button" class="tab-btn" data-tab="gollion" onclick="switchTab('gollion', this)">🔥 فخ الغوليون</button>
      <button type="button" class="tab-btn" data-tab="heart" onclick="switchTab('heart', this)">❤️ قلب التحالف</button>
      <button type="button" class="tab-btn" data-tab="account" onclick="switchTab('account', this)">🔑 الحساب والجدولة</button>
    </div>

    <div id="tab-discord" class="tab-pane">
      <div class="panel">
        <div class="topbar">
          <h3>🔗 إدارة القنوات والـ Webhooks</h3>
          <button type="button" class="green" onclick="addChannel()">+ إضافة قناة جديدة</button>
        </div>
        <div id="channelsList" style="margin-top:12px"></div>
      </div>
    </div>

    <div id="tab-sections_hub" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <h3>🗂️ الأقسام والرسائل</h3>
          <div class="row" style="margin-top:0">
            <select id="activeSectionSelect" onchange="onSelectActiveSection(this.value)"></select>
            <button type="button" class="green" onclick="addSection()">+ قسم جديد</button>
            <button type="button" class="amber" onclick="toggleActiveSection()">تشغيل / إيقاف</button>
            <button type="button" class="red" onclick="deleteActiveSection()">حذف القسم</button>
          </div>
        </div>
        <div id="stickySectionCardEditor" class="card" style="margin-top:12px"></div>
        <div class="topbar" style="margin-top:12px">
          <h4>📋 رسائل القسم (<span id="sectionTasksCount">0</span>)</h4>
          <button type="button" class="green" onclick="addTaskToActiveSection()">+ إضافة رسالة</button>
        </div>
        <div id="sectionTasksList" style="margin-top:10px"></div>
      </div>
    </div>

    <div id="tab-gollion" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <h3>🔥 رسائل فخ الغوليون (<span id="gollionCount">0</span>)</h3>
          <button type="button" class="green" onclick="addGollion()">+ إضافة رسالة</button>
        </div>
        <div id="gollionList" style="margin-top:12px"></div>
      </div>
    </div>

    <div id="tab-heart" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <h3>❤️ قلب التحالف — القرعة</h3>
          <div class="row" style="margin-top:0">
            <button type="button" class="amber" onclick="drawHeartNow(false)">🎲 سحب (حفظ فقط)</button>
            <button type="button" class="green" onclick="drawHeartNow(true)">🎲 سحب وإرسال</button>
          </div>
        </div>
        <div class="row">
          <label><input type="checkbox" id="heartEnabled" /> تفعيل القرعة</label>
          <span>الإزاحة (دقيقة):</span>
          <input type="number" id="heartOffset" style="width:95px" />
          <span>تكرار نفاد الأسماء (دقيقة):</span>
          <input type="number" id="heartEmptyInterval" style="width:95px" />
          <span>قناة التنبيه:</span>
          <select id="heartEmptyChannelId"></select>
        </div>
        <div class="row">
          <div style="flex:1;min-width:280px">
            <h4>قائمة الأسماء — اسم في كل سطر (<span id="heartPoolCount">0</span>)</h4>
            <textarea id="heartPoolText"></textarea>
          </div>
          <div style="flex:1;min-width:280px">
            <h4>رسالة الفوز ({name})</h4>
            <textarea id="heartWinTemplate"></textarea>
          </div>
        </div>
        <div class="row">
          <div style="flex:1;min-width:250px" id="heartThumbEditor"></div>
          <div style="flex:1;min-width:250px" id="heartImageEditor"></div>
        </div>
        <div style="margin-top:12px">
          <h4>سجل الفائزين (<span id="heartWinnersCount">0</span>)</h4>
          <div id="heartWinnersList"></div>
        </div>
      </div>
    </div>

    <div id="tab-account" class="tab-pane" style="display:none">
      <div class="panel">
        <h3>🔑 الحساب والجدولة</h3>
        <div class="row">
          <label>اسم المستخدم:</label><input type="text" id="authUser" />
          <label>كلمة المرور:</label><input type="password" id="authPass" />
        </div>
        <div class="row">
          <label>بداية الغوليون (ISO):</label><input type="text" id="gollionStart" style="width:280px" />
        </div>
        <div class="row"><button type="button" class="green" onclick="saveAll()">💾 حفظ</button></div>
      </div>
    </div>
  </div>
</div>

<script>
window.onerror = function(msg, url, line) {
  const box = document.getElementById("loginError");
  if (box) {
    box.style.display = "block";
    box.textContent = "خطأ في الصفحة: " + msg + " (السطر " + line + ")";
  }
};

let USER = "";
let PASS = "";
let CFG = null;
let ACTIVE_SECTION_ID = "arcadia";
const DAY_NAMES = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function showLoginError(txt) {
  const box = document.getElementById("loginError");
  box.style.display = "block";
  box.textContent = txt;
}

document.getElementById("loginBtn").addEventListener("click", login);
document.getElementById("loginPass").addEventListener("keydown", function(e) {
  if (e.key === "Enter") login();
});

async function login() {
  const errBox = document.getElementById("loginError");
  errBox.style.display = "none";
  USER = document.getElementById("loginUser").value.trim();
  PASS = document.getElementById("loginPass").value;
  try {
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: USER, password: PASS })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) {
      showLoginError("فشل تسجيل الدخول (" + r.status + "): تحقق من اسم المستخدم وكلمة المرور");
      return;
    }
    await fetchConfig();
  } catch (err) {
    showLoginError("تعذر الاتصال بالخادم: " + (err && err.message ? err.message : ""));
  }
}

function logout() {
  USER = ""; PASS = ""; CFG = null;
  document.getElementById("app").style.display = "none";
  document.getElementById("loginBox").style.display = "block";
}

async function fetchConfig() {
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  const r = await fetch("/api/config?" + qs);
  if (!r.ok) {
    showLoginError("فشل جلب الإعدادات (" + r.status + ")");
    return;
  }
  CFG = await r.json();
  const keys = Object.keys(CFG.sections || {});
  if (!CFG.sections[ACTIVE_SECTION_ID] && keys.length > 0) ACTIVE_SECTION_ID = keys[0];
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("app").style.display = "block";
  fillAccount();
  refreshSectionSelector();
  renderAll();
}

function switchTab(name, btn) {
  document.querySelectorAll(".tab-pane").forEach(el => el.style.display = "none");
  document.getElementById("tab-" + name).style.display = "block";
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function fillAccount() {
  document.getElementById("authUser").value = (CFG.auth && CFG.auth.username) || "admin";
  document.getElementById("authPass").value = (CFG.auth && CFG.auth.password) || "";
  document.getElementById("gollionStart").value = CFG.gollionStart || "";
}

function refreshSectionSelector() {
  const sel = document.getElementById("activeSectionSelect");
  const secs = Object.values(CFG.sections || {});
  if (!secs.length) return;
  if (!CFG.sections[ACTIVE_SECTION_ID]) ACTIVE_SECTION_ID = secs[0].id;
  sel.innerHTML = secs.map(s =>
    `<option value="${escapeAttr(s.id)}" ${s.id === ACTIVE_SECTION_ID ? "selected" : ""}>${escapeHtml(s.name || s.id)}</option>`
  ).join("");
}

function onSelectActiveSection(id) { ACTIVE_SECTION_ID = id; renderActiveSectionHub(); }

function sectionOptionsHtml(selectedId) {
  return Object.values(CFG.sections || {}).map(s =>
    `<option value="${escapeAttr(s.id)}" ${s.id === selectedId ? "selected" : ""}>${escapeHtml(s.name || s.id)}</option>`
  ).join("");
}

function allTasksOptionsHtml(selectedTaskId) {
  let html = '<option value="">— كل رسائل القسم المختار —</option>';
  (CFG.weeklyMessages || []).forEach(m => {
    const label = m.taskName ? `${m.taskName} (${m.id})` : m.id;
    html += `<option value="${escapeAttr(m.id)}" ${m.id === selectedTaskId ? "selected" : ""}>${escapeHtml(label)}</option>`;
  });
  (CFG.gollionMessages || []).forEach(g => {
    const label = g.taskName ? `[غوليون] ${g.taskName} (${g.id})` : `[غوليون] ${g.id}`;
    html += `<option value="${escapeAttr(g.id)}" ${g.id === selectedTaskId ? "selected" : ""}>${escapeHtml(label)}</option>`;
  });
  return html;
}

function renderAll() {
  renderChannels();
  renderActiveSectionHub();
  renderGollion();
  renderHeart();
}

function getFieldByPath(path) {
  if (path === "heart.thumbnail") return (CFG.allianceHeart && CFG.allianceHeart.thumbnail) || "";
  if (path === "heart.image") return (CFG.allianceHeart && CFG.allianceHeart.image) || "";
  const parts = path.split(".");
  if (parts[0] === "sec" && CFG.sections && CFG.sections[parts[1]]) {
    return CFG.sections[parts[1]][parts[2]] || "";
  }
  return "";
}

function setFieldByPath(path, val) {
  if (path === "heart.thumbnail") {
    CFG.allianceHeart = CFG.allianceHeart || {};
    CFG.allianceHeart.thumbnail = val;
  } else if (path === "heart.image") {
    CFG.allianceHeart = CFG.allianceHeart || {};
    CFG.allianceHeart.image = val;
  } else {
    const parts = path.split(".");
    if (parts[0] === "sec" && CFG.sections && CFG.sections[parts[1]]) {
      CFG.sections[parts[1]][parts[2]] = val;
    }
  }
}

function imageEditorHtml(path, labelText) {
  const safeVal = getFieldByPath(path);
  const preview = safeVal ? `<img class="preview-img" src="${escapeAttr(safeVal)}" alt="preview" />` : "";
  return `<div class="img-box">
    <div class="row" style="margin-top:0;justify-content:space-between">
      <strong>${escapeHtml(labelText)}</strong>
      <button type="button" class="gray" style="padding:4px 9px;font-size:12px" onclick="clearImageField('${path}')">مسح</button>
    </div>
    <div class="row">
      <input type="text" value="${escapeAttr(safeVal)}" placeholder="رابط صورة https://..." onchange="setFieldByPath('${path}', this.value.trim()); renderAll();" style="flex:1;min-width:160px" />
      <input type="file" accept="image/*" onchange="handleFileUpload('${path}', this)" style="max-width:190px" />
    </div>
    ${preview}
  </div>`;
}

function clearImageField(path) { setFieldByPath(path, ""); renderAll(); }

function handleFileUpload(path, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { setFieldByPath(path, String(reader.result || "")); renderAll(); };
  reader.readAsDataURL(file);
}

function renderActiveSectionHub() {
  const sec = (CFG.sections || {})[ACTIVE_SECTION_ID];
  const editorEl = document.getElementById("stickySectionCardEditor");
  const listEl = document.getElementById("sectionTasksList");
  if (!sec) { editorEl.innerHTML = ""; listEl.innerHTML = ""; return; }

  const isOn = sec.enabled !== false;
  const hexColor = "#" + Number(sec.color || 0xF1C40F).toString(16).padStart(6, "0");
  const sectionMsgs = (CFG.weeklyMessages || [])
    .map((m, idx) => ({ m, idx }))
    .filter(item => item.m.channel === sec.id);

  editorEl.innerHTML = `
    <div class="topbar">
      <div class="row" style="margin-top:0">
        <span class="badge ${isOn ? "on" : "off"}">${isOn ? "مفعّل" : "متوقف"}</span>
        <strong>تعديل بطاقة القسم</strong>
      </div>
    </div>
    <div class="row">
      <span>الاسم:</span>
      <input type="text" value="${escapeAttr(sec.name || "")}" onchange="CFG.sections['${sec.id}'].name=this.value; refreshSectionSelector();" style="width:170px" />
      <span>العنوان:</span>
      <input type="text" value="${escapeAttr(sec.title || "")}" onchange="CFG.sections['${sec.id}'].title=this.value" style="flex:1;min-width:200px" />
      <span>اللون:</span>
      <input type="color" value="${hexColor}" onchange="CFG.sections['${sec.id}'].color=parseInt(this.value.slice(1),16)" style="width:52px;padding:3px" />
    </div>
    <div class="row">
      <div style="flex:1;min-width:250px">${imageEditorHtml("sec." + sec.id + ".thumbnail", "صورة مربعة (Thumbnail)")}</div>
      <div style="flex:1;min-width:250px">${imageEditorHtml("sec." + sec.id + ".image", "صورة سفلية (Image)")}</div>
    </div>
  `;

  document.getElementById("sectionTasksCount").textContent = sectionMsgs.length;
  listEl.innerHTML = "";
  sectionMsgs.forEach(({ m, idx }) => {
    const msgOn = m.enabled !== false;
    const isAll = m.days === "all";
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge ${msgOn ? "on" : "off"}">${msgOn ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="${escapeAttr(m.taskName || "")}" onchange="CFG.weeklyMessages[${idx}].taskName=this.value" style="width:220px" />
        </div>
        <div class="row" style="margin-top:0">
          <button type="button" class="amber" onclick="CFG.weeklyMessages[${idx}].enabled=${!msgOn}; renderActiveSectionHub();">${msgOn ? "إيقاف" : "تشغيل"}</button>
          <button type="button" class="gray" onclick="testWeekly(${idx})">اختبار</button>
          <button type="button" class="red" onclick="delWeekly(${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <span>القسم:</span>
        <select onchange="CFG.weeklyMessages[${idx}].channel=this.value; renderActiveSectionHub();">${sectionOptionsHtml(m.channel)}</select>
        <label><input type="checkbox" ${isAll ? "checked" : ""} onchange="toggleAllDays(${idx}, this.checked)" /> كل الأيام</label>
        <span>الأوقات:</span>
        <input type="text" value="${escapeAttr((m.times || []).join(", "))}" onchange="CFG.weeklyMessages[${idx}].times=this.value.split(',').map(s=>s.trim()).filter(Boolean)" style="width:160px" />
      </div>
      <div class="row" style="${isAll ? "opacity:0.45;pointer-events:none" : ""}">
        ${DAY_NAMES.map((d, dn) => `<label><input type="checkbox" ${Array.isArray(m.days) && m.days.includes(dn) ? "checked" : ""} onchange="toggleDay(${idx}, ${dn}, this.checked)" /> ${d}</label>`).join("")}
      </div>
      <div class="row"><textarea onchange="CFG.weeklyMessages[${idx}].text=this.value">${escapeHtml(m.text || "")}</textarea></div>
    `;
    listEl.appendChild(card);
  });
}

function toggleActiveSection() { const s = CFG.sections && CFG.sections[ACTIVE_SECTION_ID]; if (s) { s.enabled = s.enabled === false; renderActiveSectionHub(); } }
function addSection() {
  const id = "sec_" + Date.now();
  CFG.sections[id] = { id, name: "قسم جديد", title: "📌 قسم جديد", color: 0x3498DB, enabled: true, thumbnail: "", image: "" };
  ACTIVE_SECTION_ID = id; refreshSectionSelector(); renderAll();
}
function deleteActiveSection() {
  if (Object.keys(CFG.sections).length <= 1) return alert("يجب الإبقاء على قسم واحد على الأقل");
  delete CFG.sections[ACTIVE_SECTION_ID];
  ACTIVE_SECTION_ID = Object.keys(CFG.sections)[0];
  refreshSectionSelector(); renderAll();
}
function toggleAllDays(idx, checked) { CFG.weeklyMessages[idx].days = checked ? "all" : [1]; renderActiveSectionHub(); }
function toggleDay(idx, dn, checked) {
  let arr = Array.isArray(CFG.weeklyMessages[idx].days) ? CFG.weeklyMessages[idx].days.slice() : [];
  if (checked && !arr.includes(dn)) arr.push(dn);
  if (!checked) arr = arr.filter(x => x !== dn);
  CFG.weeklyMessages[idx].days = arr;
}
function addTaskToActiveSection() {
  CFG.weeklyMessages.unshift({ id: "m_" + Date.now(), taskName: "مهمة جديدة", enabled: true, days: "all", times: ["09:00"], channel: ACTIVE_SECTION_ID || "events", thumbnail: "", image: "", text: "تنبيه جديد في الموعد المحدد." });
  renderActiveSectionHub();
}
function delWeekly(idx) { CFG.weeklyMessages.splice(idx, 1); renderActiveSectionHub(); }
function testWeekly(idx) { const m = CFG.weeklyMessages[idx]; sendTestPayload({ id: m.id, channel: m.channel, text: m.text, thumbnail: m.thumbnail || "", image: m.image || "" }); }

function renderGollion() {
  const list = document.getElementById("gollionList");
  list.innerHTML = "";
  const arr = CFG.gollionMessages || [];
  document.getElementById("gollionCount").textContent = arr.length;
  arr.forEach((g, idx) => {
    const isOn = g.enabled !== false;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge ${isOn ? "on" : "off"}">${isOn ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="${escapeAttr(g.taskName || "")}" onchange="CFG.gollionMessages[${idx}].taskName=this.value" style="width:220px" />
          <span>الإزاحة:</span>
          <input type="number" value="${Number(g.offset || 0)}" onchange="CFG.gollionMessages[${idx}].offset=Number(this.value)" style="width:90px" />
        </div>
        <div class="row" style="margin-top:0">
          <button type="button" class="amber" onclick="CFG.gollionMessages[${idx}].enabled=${!isOn}; renderGollion();">${isOn ? "إيقاف" : "تشغيل"}</button>
          <button type="button" class="gray" onclick="testGollion(${idx})">اختبار</button>
          <button type="button" class="red" onclick="delGollion(${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <span>القسم:</span>
        <select onchange="CFG.gollionMessages[${idx}].channel=this.value">${sectionOptionsHtml(g.channel || "gollion")}</select>
      </div>
      <div class="row"><textarea onchange="CFG.gollionMessages[${idx}].text=this.value">${escapeHtml(g.text || "")}</textarea></div>
    `;
    list.appendChild(card);
  });
}

function addGollion() {
  CFG.gollionMessages.push({ id: "g_" + Date.now(), taskName: "تنبيه فخ الغوليون", enabled: true, offset: 900, channel: "gollion", thumbnail: "", image: "", text: "🔥 تنبيه فخ الغوليون!" });
  renderGollion();
}
function delGollion(idx) { CFG.gollionMessages.splice(idx, 1); renderGollion(); }
function testGollion(idx) { const g = CFG.gollionMessages[idx]; sendTestPayload({ id: g.id, channel: g.channel || "gollion", text: g.text, thumbnail: g.thumbnail || "", image: g.image || "" }); }

function renderHeart() {
  const heart = CFG.allianceHeart || {};
  document.getElementById("heartEnabled").checked = heart.enabled !== false;
  document.getElementById("heartOffset").value = Number(heart.offsetFromGollionStart ?? 890);
  document.getElementById("heartEmptyInterval").value = Number(heart.emptyAlertIntervalMinutes ?? 300);
  const pool = Array.isArray(heart.pool) ? heart.pool : [];
  document.getElementById("heartPoolCount").textContent = pool.length;
  document.getElementById("heartPoolText").value = pool.join("\n");
  document.getElementById("heartWinTemplate").value = heart.winTemplate || "";
  const chSel = document.getElementById("heartEmptyChannelId");
  const heartChannels = (CFG.channels || []).filter(c => c.sectionId === "heart");
  const listForSelect = heartChannels.length > 0 ? heartChannels : (CFG.channels || []);
  chSel.innerHTML = listForSelect.map(c => `<option value="${escapeAttr(c.id)}" ${c.id === heart.emptyAlertChannelId ? "selected" : ""}>${escapeHtml(c.name || c.id)}</option>`).join("");
  document.getElementById("heartThumbEditor").innerHTML = imageEditorHtml("heart.thumbnail", "صورة مربعة لقلب التحالف");
  document.getElementById("heartImageEditor").innerHTML = imageEditorHtml("heart.image", "صورة سفلية لقلب التحالف");
  const winners = Array.isArray(heart.winners) ? heart.winners : [];
  document.getElementById("heartWinnersCount").textContent = winners.length;
  const wList = document.getElementById("heartWinnersList");
  wList.innerHTML = winners.length === 0
    ? '<div class="muted">لا يوجد فائزون مسجلون بعد.</div>'
    : winners.map(w => `<div class="winner-item"><strong>❤️ ${escapeHtml(w.name)}</strong><span class="muted">${escapeHtml(w.wonAt ? new Date(w.wonAt).toLocaleString("ar-SA") : "")}</span></div>`).join("");
}

function syncHeartFormToCfg() {
  const poolLines = document.getElementById("heartPoolText").value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  CFG.allianceHeart = Object.assign({}, CFG.allianceHeart || {}, {
    enabled: document.getElementById("heartEnabled").checked,
    offsetFromGollionStart: Number(document.getElementById("heartOffset").value ?? 890),
    emptyAlertIntervalMinutes: Number(document.getElementById("heartEmptyInterval").value ?? 300),
    emptyAlertChannelId: document.getElementById("heartEmptyChannelId").value || "ch_heart",
    pool: poolLines,
    winTemplate: document.getElementById("heartWinTemplate").value
  });
}

async function drawHeartNow(sendToDiscord) {
  syncHeartFormToCfg();
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  await fetch("/api/config?" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(CFG) });
  const r = await fetch("/api/heart/draw?" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sendToDiscord }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return alert(d.error || "تعذر السحب");
  if (d.config) CFG = d.config;
  renderHeart();
  alert("تم اختيار الفائز: " + d.winner);
}

function renderChannels() {
  const list = document.getElementById("channelsList");
  list.innerHTML = "";
  (CFG.channels || []).forEach((ch, idx) => {
    const isOn = ch.enabled !== false;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge ${isOn ? "on" : "off"}">${isOn ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="${escapeAttr(ch.name || "")}" onchange="CFG.channels[${idx}].name=this.value" style="width:200px" />
        </div>
        <div class="row" style="margin-top:0">
          <button type="button" class="amber" onclick="CFG.channels[${idx}].enabled=${!isOn}; renderChannels();">${isOn ? "إيقاف" : "تشغيل"}</button>
          <button type="button" class="red" onclick="delChannel(${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <input type="text" value="${escapeAttr(ch.webhook || "")}" placeholder="رابط Webhook" onchange="CFG.channels[${idx}].webhook=this.value.trim()" style="flex:1;min-width:260px" />
        <span>القسم:</span>
        <select onchange="CFG.channels[${idx}].sectionId=this.value">${sectionOptionsHtml(ch.sectionId || "events")}</select>
        <span>رسالة محددة:</span>
        <select onchange="CFG.channels[${idx}].taskId=this.value">${allTasksOptionsHtml(ch.taskId || "")}</select>
      </div>
    `;
    list.appendChild(card);
  });
}

function addChannel() {
  CFG.channels = CFG.channels || [];
  CFG.channels.push({ id: "ch_" + Date.now(), name: "قناة جديدة", webhook: "", sectionId: ACTIVE_SECTION_ID || "events", taskId: "", enabled: true });
  renderChannels();
}
function delChannel(idx) { CFG.channels.splice(idx, 1); renderChannels(); }

async function sendTestPayload(payload) {
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  await fetch("/api/test?" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  alert("تم إرسال رسالة الاختبار");
}

async function saveAll() {
  if (document.getElementById("heartPoolText")) syncHeartFormToCfg();
  CFG.auth = {
    username: document.getElementById("authUser").value.trim() || "admin",
    password: document.getElementById("authPass").value || PASS
  };
  CFG.gollionStart = document.getElementById("gollionStart").value.trim();
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  const r = await fetch("/api/config?" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(CFG) });
  if (!r.ok) return alert("حدث خطأ أثناء الحفظ");
  const res = await r.json();
  if (res.config) CFG = res.config;
  USER = CFG.auth.username;
  PASS = CFG.auth.password;
  renderHeart();
  alert("تم حفظ كافة التعديلات بنجاح");
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
</script>
</body>
</html>`;
}
