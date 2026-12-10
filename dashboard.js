export function renderDashboardHtml() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>لوحة التحكم</title>
<style>
  :root {
    --bg: #0b1120;
    --panel: #111827;
    --card: #1e293b;
    --border: #334155;
    --text: #f8fafc;
    --muted: #94a3b8;
    --blue: #2563eb;
    --green: #16a34a;
    --red: #dc2626;
    --amber: #d97706;
  }
  * { box-sizing: border-box; }
  body {
    font-family: Tahoma, Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    margin: 0;
    padding: 16px;
    line-height: 1.5;
  }
  .wrap { max-width: 1140px; margin: 0 auto; }
  .panel {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 16px;
  }
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px;
    margin-bottom: 12px;
  }
  h1, h2, h3, h4 { margin: 0 0 10px; }
  .muted { color: var(--muted); font-size: 13px; }
  input, select, textarea, button {
    font-family: inherit;
    border-radius: 8px;
    border: 1px solid var(--border);
    padding: 8px 10px;
    background: var(--bg);
    color: var(--text);
    font-size: 13px;
  }
  textarea { width: 100%; min-height: 110px; resize: vertical; }
  button {
    cursor: pointer;
    background: var(--blue);
    border: none;
    font-weight: bold;
    padding: 8px 14px;
    transition: opacity 0.15s;
  }
  button:hover { opacity: 0.9; }
  button.green { background: var(--green); }
  button.red { background: var(--red); }
  button.amber { background: var(--amber); }
  button.gray { background: #475569; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 8px; }
  .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
  .tab-btn { background: var(--card); border: 1px solid var(--border); }
  .tab-btn.active { background: var(--blue); border-color: var(--blue); }
  .badge {
    display: inline-block;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 12px;
    background: #334155;
  }
  .badge.on { background: rgba(22,163,74,0.25); color: #86efac; border: 1px solid #16a34a; }
  .badge.off { background: rgba(220,38,38,0.25); color: #fca5a5; border: 1px solid #dc2626; }
  .days label {
    background: var(--panel);
    border: 1px solid var(--border);
    padding: 5px 9px;
    border-radius: 8px;
    font-size: 12px;
    cursor: pointer;
  }
  .img-box {
    background: var(--panel);
    border: 1px dashed var(--border);
    border-radius: 10px;
    padding: 10px;
    margin-top: 8px;
  }
  .preview-img {
    max-height: 76px;
    max-width: 220px;
    border-radius: 8px;
    margin-top: 6px;
    display: block;
    border: 1px solid var(--border);
  }
  .topbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .winner-item {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 12px;
    margin-bottom: 6px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="panel" id="loginBox" style="max-width:440px;margin:40px auto">
    <h2>🔐 تسجيل دخول لوحة التحكم</h2>
    <p class="muted">أدخل اسم المستخدم وكلمة المرور للوصول إلى إدارة الأقسام والمهام والقنوات.</p>
    <div class="row">
      <input type="text" id="loginUser" placeholder="اسم المستخدم" style="flex:1" />
    </div>
    <div class="row">
      <input type="password" id="loginPass" placeholder="كلمة المرور" style="flex:1" />
    </div>
    <div class="row">
      <button onclick="login()" style="width:100%">دخول</button>
    </div>
  </div>

  <div id="app" style="display:none">
    <div class="panel topbar">
      <div>
        <h2>⚔️ لوحة تحكم التنبيهات</h2>
        <div class="muted">8 أقسام + قرعة قلب التحالف كل 48 ساعة + إدارة القنوات والصور (GMT+3)</div>
      </div>
      <div class="row" style="margin-top:0">
        <button class="green" onclick="saveAll()">💾 حفظ كافة التعديلات</button>
        <button class="gray" onclick="logout()">خروج</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" data-tab="tasks" onclick="switchTab('tasks', this)">📋 المهام والرسائل</button>
      <button class="tab-btn" data-tab="heart" onclick="switchTab('heart', this)">❤️ قلب التحالف</button>
      <button class="tab-btn" data-tab="sections" onclick="switchTab('sections', this)">🗂️ الأقسام والصور الافتراضية</button>
      <button class="tab-btn" data-tab="channels" onclick="switchTab('channels', this)">🔗 القنوات والـ Webhooks</button>
      <button class="tab-btn" data-tab="account" onclick="switchTab('account', this)">🔑 الحساب والجدولة</button>
    </div>

    <div id="tab-tasks" class="tab-pane">
      <div class="panel">
        <div class="topbar">
          <div>
            <h3>رسائل ومهام الجدول الأسبوعي (<span id="weeklyCount">0</span>)</h3>
            <div class="muted">تصفية حسب القسم أو إضافة مهمة/رسالة جديدة مع تخصيص صورها</div>
          </div>
          <div class="row" style="margin-top:0">
            <select id="filterSection" onchange="renderWeekly()">
              <option value="all">كل الأقسام</option>
            </select>
            <button class="green" onclick="addWeekly()">+ إضافة مهمة / رسالة جديدة</button>
          </div>
        </div>
        <div id="weeklyList" style="margin-top:12px"></div>
      </div>

      <div class="panel">
        <div class="topbar">
          <div>
            <h3>مهام ورسائل فخ الغوليون (<span id="gollionCount">0</span>)</h3>
            <div class="muted">البداية 21:00 والنهاية 21:30 — الإزاحة بالدقائق من بداية الدورة</div>
          </div>
          <button class="green" onclick="addGollion()">+ إضافة رسالة لفخ الغوليون</button>
        </div>
        <div id="gollionList" style="margin-top:12px"></div>
      </div>
    </div>

    <div id="tab-heart" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <div>
            <h3>❤️ قسم قلب التحالف — قرعة كل 48 ساعة</h3>
            <div class="muted">تُرسل قبل بداية فخ الغوليون بـ 10 دقائق (إزاحة 890 دقيقة = 20:50 مساءً)، وتُحذف الأسماء الفائزة تلقائياً حتى انتهاء القائمة</div>
          </div>
          <div class="row" style="margin-top:0">
            <button class="amber" onclick="drawHeartNow(false)">🎲 سحب عشوائي (حفظ فقط)</button>
            <button class="green" onclick="drawHeartNow(true)">🎲 سحب وإرسال التهنئة الآن</button>
          </div>
        </div>

        <div class="row">
          <label><input type="checkbox" id="heartEnabled" /> تفعيل فعالية قلب التحالف</label>
          <span>الإزاحة قبل الغوليون (دقيقة، الافتراضي 890 = قبل 21:00 بـ 10 دقائق):</span>
          <input type="number" id="heartOffset" style="width:100px" />
          <span>تكرار تنبيه نفاد الأسماء (دقيقة، الافتراضي 300 = 5 ساعات):</span>
          <input type="number" id="heartEmptyInterval" style="width:100px" />
        </div>

        <div class="row">
          <span>قناة تنبيه انتهاء الأسماء (ضمن قسم قلب التحالف):</span>
          <select id="heartEmptyChannelId"></select>
        </div>

        <div class="row" style="margin-top:14px">
          <div style="flex:1;min-width:300px">
            <h4>قائمة الأسماء المرشحة (كل سطر يمثل اسماً — المتبقي: <span id="heartPoolCount">0</span>)</h4>
            <textarea id="heartPoolText" style="min-height:170px" placeholder="اكتب أو الصق الأسماء هنا، اسم واحد في كل سطر"></textarea>
          </div>
          <div style="flex:1;min-width:300px">
            <h4>نص رسالة الفوز بـ «قلب التحالف» (استخدم {name} لاسم الفائز)</h4>
            <textarea id="heartWinTemplate" style="min-height:170px"></textarea>
          </div>
        </div>

        <div class="row" style="align-items:stretch">
          <div style="flex:1;min-width:260px" id="heartThumbEditor"></div>
          <div style="flex:1;min-width:260px" id="heartImageEditor"></div>
        </div>

        <div style="margin-top:14px">
          <h4>سجل الفائزين السابقين (<span id="heartWinnersCount">0</span>)</h4>
          <div id="heartWinnersList"></div>
        </div>
      </div>
    </div>

    <div id="tab-sections" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <div>
            <h3>الأقسام والصور الافتراضية للمهام</h3>
            <div class="muted">الصورة المصغرة والسفلية هنا تُطبق تلقائياً على جميع رسائل القسم ما لم تُخصص صورة للرسالة نفسها</div>
          </div>
          <button class="green" onclick="addSection()">+ إضافة قسم جديد</button>
        </div>
        <div id="sectionsList" style="margin-top:12px"></div>
      </div>
    </div>

    <div id="tab-channels" class="tab-pane" style="display:none">
      <div class="panel">
        <div class="topbar">
          <div>
            <h3>إدارة القنوات وروابط Webhook</h3>
            <div class="muted">أضف قناة جديدة أو عدّل رابط الـ Webhook واربط القناة بقسم كامل أو بمهمة محددة</div>
          </div>
          <button class="green" onclick="addChannel()">+ إضافة قناة جديدة</button>
        </div>
        <div id="channelsList" style="margin-top:12px"></div>
      </div>
    </div>

    <div id="tab-account" class="tab-pane" style="display:none">
      <div class="panel">
        <h3>بيانات الدخول والجدولة</h3>
        <div class="row">
          <label>اسم المستخدم:</label>
          <input type="text" id="authUser" style="width:200px" />
          <label>كلمة المرور:</label>
          <input type="password" id="authPass" style="width:200px" />
        </div>
        <div class="row">
          <label>بداية دورة فخ الغوليون (ISO):</label>
          <input type="text" id="gollionStart" style="width:280px" />
        </div>
        <div class="row">
          <button class="green" onclick="saveAll()">💾 حفظ الإعدادات</button>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
let USER = "";
let PASS = "";
let CFG = null;
const DAY_NAMES = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function login() {
  USER = document.getElementById("loginUser").value.trim();
  PASS = document.getElementById("loginPass").value;
  fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USER, password: PASS })
  })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(() => fetchConfig())
    .catch(() => alert("اسم المستخدم أو كلمة المرور غير صحيحة"));
}

function logout() {
  USER = "";
  PASS = "";
  CFG = null;
  document.getElementById("app").style.display = "none";
  document.getElementById("loginBox").style.display = "block";
}

function fetchConfig() {
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  return fetch("/api/config?" + qs)
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(data => {
      CFG = data;
      document.getElementById("loginBox").style.display = "none";
      document.getElementById("app").style.display = "block";
      fillAccount();
      refreshFilterOptions();
      renderAll();
    });
}

function switchTab(name, btn) {
  document.querySelectorAll(".tab-pane").forEach(el => el.style.display = "none");
  document.getElementById("tab-" + name).style.display = "block";
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function fillAccount() {
  document.getElementById("authUser").value = CFG.auth?.username || "admin";
  document.getElementById("authPass").value = CFG.auth?.password || "";
  document.getElementById("gollionStart").value = CFG.gollionStart || "";
}

function refreshFilterOptions() {
  const sel = document.getElementById("filterSection");
  const cur = sel.value || "all";
  sel.innerHTML = '<option value="all">كل الأقسام</option>';
  Object.values(CFG.sections || {}).forEach(sec => {
    const opt = document.createElement("option");
    opt.value = sec.id;
    opt.textContent = sec.name || sec.id;
    sel.appendChild(opt);
  });
  sel.value = cur;
}

function sectionOptionsHtml(selectedId) {
  return Object.values(CFG.sections || {}).map(sec => {
    const sel = sec.id === selectedId ? "selected" : "";
    return \`<option value="\${escapeAttr(sec.id)}" \${sel}>\${escapeHtml(sec.name || sec.id)}</option>\`;
  }).join("");
}

function allTasksOptionsHtml(selectedTaskId) {
  let html = '<option value="">— كل مهام القسم —</option>';
  (CFG.weeklyMessages || []).forEach(m => {
    const label = m.taskName ? \`\${m.taskName} (\${m.id})\` : m.id;
    html += \`<option value="\${escapeAttr(m.id)}" \${m.id === selectedTaskId ? "selected" : ""}>\${escapeHtml(label)}</option>\`;
  });
  (CFG.gollionMessages || []).forEach(g => {
    const label = g.taskName ? \`[غوليون] \${g.taskName} (\${g.id})\` : \`[غوليون] \${g.id}\`;
    html += \`<option value="\${escapeAttr(g.id)}" \${g.id === selectedTaskId ? "selected" : ""}>\${escapeHtml(label)}</option>\`;
  });
  return html;
}

function renderAll() {
  renderWeekly();
  renderGollion();
  renderHeart();
  renderSections();
  renderChannels();
}

function imageEditorHtml(pathExpr, labelText, val) {
  const safeVal = val || "";
  const preview = safeVal ? \`<img class="preview-img" src="\${escapeAttr(safeVal)}" alt="preview" />\` : "";
  return \`
    <div class="img-box">
      <div class="row" style="margin-top:0;justify-content:space-between">
        <strong>\${escapeHtml(labelText)}</strong>
        <button class="gray" style="padding:4px 8px;font-size:12px" onclick="clearImageField('\${pathExpr}')">مسح</button>
      </div>
      <div class="row">
        <input type="text" value="\${escapeAttr(safeVal)}" placeholder="رابط خارجي https://... أو ملف مرفوع" onchange="setNestedValue('\${pathExpr}', this.value.trim()); renderAll();" style="flex:1;min-width:180px" />
        <input type="file" accept="image/*" onchange="handleFileUpload('\${pathExpr}', this)" style="max-width:210px" />
      </div>
      \${preview}
    </div>
  \`;
}

function setNestedValue(expr, value) {
  const fn = new Function("CFG", "val", "CFG." + expr + " = val;");
  fn(CFG, value);
}

function clearImageField(expr) {
  setNestedValue(expr, "");
  renderAll();
}

function handleFileUpload(expr, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    setNestedValue(expr, String(reader.result || ""));
    renderAll();
  };
  reader.readAsDataURL(file);
}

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
  chSel.innerHTML = listForSelect.map(c => {
    const sel = c.id === heart.emptyAlertChannelId ? "selected" : "";
    return \`<option value="\${escapeAttr(c.id)}" \${sel}>\${escapeHtml(c.name || c.id)}</option>\`;
  }).join("");

  document.getElementById("heartThumbEditor").innerHTML =
    imageEditorHtml("allianceHeart.thumbnail", "صورة مصغرة لقلب التحالف (اختياري)", heart.thumbnail);
  document.getElementById("heartImageEditor").innerHTML =
    imageEditorHtml("allianceHeart.image", "صورة سفلية لقلب التحالف (اختياري)", heart.image);

  const winners = Array.isArray(heart.winners) ? heart.winners : [];
  document.getElementById("heartWinnersCount").textContent = winners.length;
  const wList = document.getElementById("heartWinnersList");
  if (winners.length === 0) {
    wList.innerHTML = '<div class="muted">لا يوجد فائزون مسجلون بعد.</div>';
  } else {
    wList.innerHTML = winners.map(w => {
      const dt = w.wonAt ? new Date(w.wonAt).toLocaleString("ar-SA") : "";
      return \`<div class="winner-item"><strong>❤️ \${escapeHtml(w.name)}</strong><span class="muted">\${escapeHtml(dt)}</span></div>\`;
    }).join("");
  }
}

function syncHeartFormToCfg() {
  const poolLines = document.getElementById("heartPoolText").value
    .split(/\\r?\\n/)
    .map(s => s.trim())
    .filter(Boolean);
  CFG.allianceHeart = {
    ...(CFG.allianceHeart || {}),
    enabled: document.getElementById("heartEnabled").checked,
    offsetFromGollionStart: Number(document.getElementById("heartOffset").value ?? 890),
    emptyAlertIntervalMinutes: Number(document.getElementById("heartEmptyInterval").value ?? 300),
    emptyAlertChannelId: document.getElementById("heartEmptyChannelId").value || "ch_heart",
    pool: poolLines,
    winTemplate: document.getElementById("heartWinTemplate").value
  };
}

function drawHeartNow(sendToDiscord) {
  syncHeartFormToCfg();
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  fetch("/api/config?" + qs, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(CFG)
  })
    .then(() => fetch("/api/heart/draw?" + qs, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sendToDiscord })
    }))
    .then(r => r.json().then(d => ({ ok: r.ok, d })))
    .then(({ ok, d }) => {
      if (!ok) {
        alert(d.error || "تعذر السحب — تأكد من وجود أسماء في القائمة");
        return;
      }
      if (d.config) CFG = d.config;
      renderHeart();
      alert("تم اختيار الفائز: " + d.winner + " وحذفه من القائمة");
    })
    .catch(() => alert("حدث خطأ أثناء تنفيذ السحب"));
}

function renderWeekly() {
  const filter = document.getElementById("filterSection").value || "all";
  const list = document.getElementById("weeklyList");
  list.innerHTML = "";
  const items = (CFG.weeklyMessages || []).map((m, idx) => ({ m, idx }))
    .filter(({ m }) => filter === "all" || m.channel === filter);

  document.getElementById("weeklyCount").textContent = items.length;

  items.forEach(({ m, idx }) => {
    const isOn = m.enabled !== false;
    const isAll = m.days === "all";
    const secName = (CFG.sections && CFG.sections[m.channel]?.name) || m.channel;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = \`
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge \${isOn ? "on" : "off"}">\${isOn ? "مفعّلة" : "متوقفة"}</span>
          <span class="badge">\${escapeHtml(secName)}</span>
          <input type="text" value="\${escapeAttr(m.taskName || "")}" placeholder="اسم المهمة" onchange="CFG.weeklyMessages[\${idx}].taskName=this.value" style="width:220px" />
        </div>
        <div class="row" style="margin-top:0">
          <button class="amber" onclick="CFG.weeklyMessages[\${idx}].enabled=\${!isOn}; renderWeekly();">\${isOn ? "إيقاف" : "تشغيل"}</button>
          <button class="gray" onclick="testWeekly(\${idx})">اختبار إرسال</button>
          <button class="red" onclick="delWeekly(\${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <select onchange="CFG.weeklyMessages[\${idx}].channel=this.value; renderWeekly();">
          \${sectionOptionsHtml(m.channel)}
        </select>
        <label><input type="checkbox" \${isAll ? "checked" : ""} onchange="toggleAllDays(\${idx}, this.checked)" /> كل الأيام</label>
        <span>الأوقات (HH:MM):</span>
        <input type="text" value="\${escapeAttr((m.times || []).join(", "))}" onchange="CFG.weeklyMessages[\${idx}].times=this.value.split(',').map(s=>s.trim()).filter(Boolean)" style="width:170px" />
      </div>
      <div class="row days" style="\${isAll ? "opacity:0.45;pointer-events:none" : ""}">
        \${DAY_NAMES.map((d, dn) => {
          const checked = Array.isArray(m.days) && m.days.includes(dn);
          return \`<label><input type="checkbox" \${checked ? "checked" : ""} onchange="toggleDay(\${idx}, \${dn}, this.checked)" /> \${d}</label>\`;
        }).join("")}
      </div>
      <div class="row">
        <textarea onchange="CFG.weeklyMessages[\${idx}].text=this.value">\${escapeHtml(m.text || "")}</textarea>
      </div>
      <div class="row" style="align-items:stretch">
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`weeklyMessages[\${idx}].thumbnail\`, "صورة مصغرة مخصصة للرسالة (اختياري)", m.thumbnail)}
        </div>
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`weeklyMessages[\${idx}].image\`, "صورة سفلية مخصصة للرسالة (اختياري)", m.image)}
        </div>
      </div>
    \`;
    list.appendChild(card);
  });
}

function toggleAllDays(idx, checked) {
  CFG.weeklyMessages[idx].days = checked ? "all" : [1];
  renderWeekly();
}

function toggleDay(idx, dn, checked) {
  let arr = Array.isArray(CFG.weeklyMessages[idx].days) ? [...CFG.weeklyMessages[idx].days] : [];
  if (checked && !arr.includes(dn)) arr.push(dn);
  if (!checked) arr = arr.filter(x => x !== dn);
  CFG.weeklyMessages[idx].days = arr;
}

function addWeekly() {
  const firstSec = Object.keys(CFG.sections || {})[0] || "events";
  CFG.weeklyMessages.unshift({
    id: "m_" + Date.now(),
    taskName: "مهمة جديدة",
    enabled: true,
    days: "all",
    times: ["09:00"],
    channel: firstSec,
    thumbnail: "",
    image: "",
    text: "تنبيه جديد في الموعد المحدد.\\nيرجى الالتزام بالتعليمات ومتابعة المستجدات أولاً بأول.\\nنتمنى للجميع التوفيق والنجاح."
  });
  renderWeekly();
}

function delWeekly(idx) {
  CFG.weeklyMessages.splice(idx, 1);
  renderWeekly();
}

function testWeekly(idx) {
  const m = CFG.weeklyMessages[idx];
  sendTestPayload({
    id: m.id,
    channel: m.channel,
    text: m.text,
    thumbnail: m.thumbnail || "",
    image: m.image || ""
  });
}

function renderGollion() {
  const list = document.getElementById("gollionList");
  list.innerHTML = "";
  const arr = CFG.gollionMessages || [];
  document.getElementById("gollionCount").textContent = arr.length;

  arr.forEach((g, idx) => {
    const isOn = g.enabled !== false;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = \`
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge \${isOn ? "on" : "off"}">\${isOn ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="\${escapeAttr(g.taskName || "")}" placeholder="عنوان رسالة الغوليون" onchange="CFG.gollionMessages[\${idx}].taskName=this.value" style="width:220px" />
          <span>الإزاحة (دقيقة):</span>
          <input type="number" value="\${Number(g.offset || 0)}" onchange="CFG.gollionMessages[\${idx}].offset=Number(this.value)" style="width:95px" />
        </div>
        <div class="row" style="margin-top:0">
          <button class="amber" onclick="CFG.gollionMessages[\${idx}].enabled=\${!isOn}; renderGollion();">\${isOn ? "إيقاف" : "تشغيل"}</button>
          <button class="gray" onclick="testGollion(\${idx})">اختبار إرسال</button>
          <button class="red" onclick="delGollion(\${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <select onchange="CFG.gollionMessages[\${idx}].channel=this.value">
          \${sectionOptionsHtml(g.channel || "gollion")}
        </select>
      </div>
      <div class="row">
        <textarea onchange="CFG.gollionMessages[\${idx}].text=this.value">\${escapeHtml(g.text || "")}</textarea>
      </div>
      <div class="row" style="align-items:stretch">
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`gollionMessages[\${idx}].thumbnail\`, "صورة مصغرة مخصصة للرسالة (اختياري)", g.thumbnail)}
        </div>
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`gollionMessages[\${idx}].image\`, "صورة سفلية مخصصة للرسالة (اختياري)", g.image)}
        </div>
      </div>
    \`;
    list.appendChild(card);
  });
}

function addGollion() {
  CFG.gollionMessages.push({
    id: "g_" + Date.now(),
    taskName: "تنبيه فخ الغوليون",
    enabled: true,
    offset: 900,
    channel: "gollion",
    thumbnail: "",
    image: "",
    text: "🔥 تنبيه فخ الغوليون!\\nيرجى الجاهزية التامة والالتزام بالتوقيت المحدد.\\nمعاً نحقق أفضل أداء وأقوى النتائج."
  });
  renderGollion();
}

function delGollion(idx) {
  CFG.gollionMessages.splice(idx, 1);
  renderGollion();
}

function testGollion(idx) {
  const g = CFG.gollionMessages[idx];
  sendTestPayload({
    id: g.id,
    channel: g.channel || "gollion",
    text: g.text,
    thumbnail: g.thumbnail || "",
    image: g.image || ""
  });
}

function renderSections() {
  const list = document.getElementById("sectionsList");
  list.innerHTML = "";
  const secs = Object.values(CFG.sections || {});
  secs.forEach(sec => {
    const isOn = sec.enabled !== false;
    const hexColor = "#" + Number(sec.color || 0xF1C40F).toString(16).padStart(6, "0");
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = \`
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge \${isOn ? "on" : "off"}">\${isOn ? "القسم مفعّل" : "القسم متوقف"}</span>
          <strong>\${escapeHtml(sec.name || sec.id)}</strong>
          <span class="muted">(\${escapeHtml(sec.id)})</span>
        </div>
        <div class="row" style="margin-top:0">
          <button class="amber" onclick="CFG.sections['\${sec.id}'].enabled=\${!isOn}; renderSections();">\${isOn ? "إيقاف القسم" : "تشغيل القسم"}</button>
          <button class="red" onclick="delSection('\${sec.id}')">حذف القسم</button>
        </div>
      </div>
      <div class="row">
        <span>اسم القسم:</span>
        <input type="text" value="\${escapeAttr(sec.name || "")}" onchange="CFG.sections['\${sec.id}'].name=this.value; refreshFilterOptions();" style="width:180px" />
        <span>عنوان البطاقة (اسم + رمز):</span>
        <input type="text" value="\${escapeAttr(sec.title || "")}" onchange="CFG.sections['\${sec.id}'].title=this.value" style="flex:1;min-width:220px" />
        <span>اللون:</span>
        <input type="color" value="\${hexColor}" onchange="CFG.sections['\${sec.id}'].color=parseInt(this.value.slice(1),16)" style="width:52px;padding:3px" />
      </div>
      <div class="row" style="align-items:stretch">
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`sections['\${sec.id}'].thumbnail\`, "الصورة المصغرة الافتراضية للقسم", sec.thumbnail)}
        </div>
        <div style="flex:1;min-width:260px">
          \${imageEditorHtml(\`sections['\${sec.id}'].image\`, "الصورة السفلية الافتراضية للقسم", sec.image)}
        </div>
      </div>
    \`;
    list.appendChild(card);
  });
}

function addSection() {
  const id = "sec_" + Date.now();
  CFG.sections[id] = {
    id,
    name: "قسم جديد",
    title: "📌 قسم جديد",
    color: 0x3498DB,
    enabled: true,
    thumbnail: "",
    image: ""
  };
  refreshFilterOptions();
  renderAll();
}

function delSection(id) {
  if (Object.keys(CFG.sections).length <= 1) {
    alert("يجب الإبقاء على قسم واحد على الأقل");
    return;
  }
  delete CFG.sections[id];
  refreshFilterOptions();
  renderAll();
}

function renderChannels() {
  const list = document.getElementById("channelsList");
  list.innerHTML = "";
  (CFG.channels || []).forEach((ch, idx) => {
    const isOn = ch.enabled !== false;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = \`
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge \${isOn ? "on" : "off"}">\${isOn ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="\${escapeAttr(ch.name || "")}" placeholder="اسم القناة" onchange="CFG.channels[\${idx}].name=this.value" style="width:200px" />
        </div>
        <div class="row" style="margin-top:0">
          <button class="amber" onclick="CFG.channels[\${idx}].enabled=\${!isOn}; renderChannels();">\${isOn ? "إيقاف" : "تشغيل"}</button>
          <button class="red" onclick="delChannel(\${idx})">حذف</button>
        </div>
      </div>
      <div class="row">
        <input type="text" value="\${escapeAttr(ch.webhook || "")}" placeholder="رابط Discord Webhook URL" onchange="CFG.channels[\${idx}].webhook=this.value.trim()" style="flex:1;min-width:280px" />
        <span>القسم:</span>
        <select onchange="CFG.channels[\${idx}].sectionId=this.value">
          \${sectionOptionsHtml(ch.sectionId || "events")}
        </select>
        <span>مهمة محددة:</span>
        <select onchange="CFG.channels[\${idx}].taskId=this.value">
          \${allTasksOptionsHtml(ch.taskId || "")}
        </select>
      </div>
    \`;
    list.appendChild(card);
  });
}

function addChannel() {
  const firstSec = Object.keys(CFG.sections || {})[0] || "events";
  CFG.channels = CFG.channels || [];
  CFG.channels.push({
    id: "ch_" + Date.now(),
    name: "قناة جديدة",
    webhook: "",
    sectionId: firstSec,
    taskId: "",
    enabled: true
  });
  renderChannels();
}

function delChannel(idx) {
  CFG.channels.splice(idx, 1);
  renderChannels();
}

function sendTestPayload(payload) {
  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  fetch("/api/test?" + qs, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(r => r.json())
    .then(() => alert("تم إرسال رسالة الاختبار"))
    .catch(() => alert("تعذر إرسال الاختبار"));
}

function saveAll() {
  if (document.getElementById("heartPoolText")) {
    syncHeartFormToCfg();
  }
  CFG.auth = {
    username: document.getElementById("authUser").value.trim() || "admin",
    password: document.getElementById("authPass").value || PASS
  };
  CFG.gollionStart = document.getElementById("gollionStart").value.trim();

  const qs = "user=" + encodeURIComponent(USER) + "&pass=" + encodeURIComponent(PASS);
  fetch("/api/config?" + qs, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(CFG)
  })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(res => {
      if (res.config) CFG = res.config;
      USER = CFG.auth.username;
      PASS = CFG.auth.password;
      renderHeart();
      alert("تم حفظ كافة التعديلات بنجاح");
    })
    .catch(() => alert("حدث خطأ أثناء حفظ التعديلات"));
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
