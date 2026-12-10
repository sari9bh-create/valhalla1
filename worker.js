const DEFAULT_VS_CONFIG = {
  webhook: "https://discord.com/api/webhooks/1578859676945219605/a7NRs-7vZXtHhnuK_6LtHDzvOTWw70HfRN4JNxefuHyR5YQYZy2Lmr-B_4iUzMM3sYjd",
  mentionEveryone: true,
  card: {
    title: "⚔️ تحدي VS",
    color: 0x9B59B6,
    thumbnail: "",
    image: ""
  },
  messages: [
    {
      id: "vs_day1",
      taskName: "تحدي VS — اليوم الأول",
      enabled: true,
      days: [1],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "⚔️ بدأ اليوم الأول من تحدي VS!\nنقاط اليوم: استهلاك طاقة الزعيم - إكمال المهام الاستخباراتية - استهلاك بقايا العتاد - شظايا عتاد البطل المميز.\nانطلقوا من بداية اليوم لتعزيز رصيد النقاط في المواجهة.\nكل نقطة إضافية تقرّبنا من حسم التحدي لصالحنا."
    },
    {
      id: "vs_day2",
      taskName: "تحدي VS — اليوم الثاني",
      enabled: true,
      days: [2],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "🚚⚔️ بدأ اليوم الثاني من تحدي VS!\nنقاط اليوم: علامات الحيوانات الأليفة (الأسطورية / الملحمية / النادرة) - توت العسل - مزيج الفواكه - حلى الغيمة - الولائم الفاخرة للحيوانات الأليفة - تسريع التشييد - زيادة القوة من البناء - إرسال الشاحنات من فئة A - مهام الإرسال الحرج (فئة S).\nاحرصوا على إتمام المهام والشاحنات عالية الفئة لتعزيز النقاط.\nمعاً نواصل المنافسة بقوة لتحقيق الفوز."
    },
    {
      id: "vs_day3",
      taskName: "تحدي VS — اليوم الثالث",
      enabled: true,
      days: [3],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "🧬⚔️ بدأ اليوم الثالث من تحدي VS!\nنقاط اليوم: تسريع البحث العلمي - زيادة القوة من البحث - ميداليات الصدام - إكمال المهام الاستخباراتية - خبرة وحش البيهيموث - خلايا وحش البيهيموث - البروتين الحيوي (باستثناء الحصري).\nاستثمروا الأبحاث والمهام الاستخباراتية والبيهيموث لرفع النقاط.\nنواصل العمل بروح الفريق لتحقيق التفوق."
    },
    {
      id: "vs_day4",
      taskName: "تحدي VS — اليوم الرابع",
      enabled: true,
      days: [4],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "🛡️⚔️ بدأ اليوم الرابع من تحدي VS!\nنقاط اليوم: التجنيد (المستهدف / المتقدم / القياسي) - شظايا البطل (الأسطورية / الملحمية / النادرة) - كتب مهارات البطل.\nاستغلوا التجنيد وشظايا وكتب الأبطال لزيادة نقاط اليوم.\nنواصل الحماس والانضباط لدعم المواجهة في التحدي."
    },
    {
      id: "vs_day5",
      taskName: "تحدي VS — اليوم الخامس",
      enabled: true,
      days: [5],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "🔥⚔️ بدأ اليوم الخامس من تحدي VS!\nنقاط اليوم: إكمال المهام الاستخباراتية - تسريع التشييد - تسريع البحث العلمي - تسريع تدريب/ترقية القوات - تسريع الشفاء - استهلاك بقايا العتاد - شظايا عتاد البطل المميز - المخططات الدقيقة - القطع العامة.\nاستثمروا التسريعات والمهام الاستخباراتية والعتاد لرفع النقاط.\nنواصل القوة والتركيز في هذا اليوم الحاسم."
    },
    {
      id: "vs_day6",
      taskName: "تحدي VS — اليوم السادس (الأخير)",
      enabled: true,
      days: [6],
      times: ["03:02"],
      thumbnail: "",
      image: "",
      text: "🏆⚔️ بدأ اليوم السادس (الأخير) من تحدي VS!\nنقاط اليوم: إرسال الشاحنات من فئة A - مهام الإرسال الحرج (فئة S) - تسريع التشييد - تسريع البحث العلمي - تسريع تدريب/ترقية القوات - تسريع الشفاء - ميداليات الصدام - خبرة وحش البيهيموث - خلايا وحش البيهيموث - البروتين الحيوي (باستثناء الحصري) - التجنيد (المستهدف / المتقدم / القياسي) - شظايا البطل (الأسطورية / الملحمية / النادرة) - كتب مهارات البطل.\nهذا اليوم الختامي للتحدي؛ استثمروا كامل جاهزيتكم لحسم النتيجة بأعلى النقاط.\nمعاً لتحقيق الختام الأقوى."
    }
  ]
};

export default {
  async scheduled(event, env, ctx) {
    const cfg = await loadConfig(env);
    if (!cfg.webhook || !cfg.webhook.startsWith("http")) return;

    const nowMs = Date.now();
    const riyadh = new Date(nowMs + 3 * 3600 * 1000);
    const day = riyadh.getUTCDay();
    const hh = String(riyadh.getUTCHours()).padStart(2, "0");
    const mm = String(riyadh.getUTCMinutes()).padStart(2, "0");
    const currentHM = `${hh}:${mm}`;

    const due = (cfg.messages || []).filter(m => {
      if (!m || m.enabled === false) return false;
      const matchDay = m.days === "all" || (Array.isArray(m.days) && m.days.includes(day));
      const matchTime = Array.isArray(m.times) && m.times.includes(currentHM);
      return matchDay && matchTime;
    });

    for (let i = 0; i < due.length; i++) {
      await sendToDiscord(cfg, due[i]);
      if (i < due.length - 1) {
        await sleep(60000);
      }
    }
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cfg = await loadConfig(env);

    if (url.pathname === "/api/config") {
      if (request.method === "GET") {
        return jsonResponse(cfg);
      }
      if (request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const normalized = normalizeConfig(body, cfg);
        await saveConfig(env, normalized);
        return jsonResponse({ ok: true, config: normalized });
      }
    }

    if (url.pathname === "/api/test" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const targetWebhook = String(body.webhook || cfg.webhook || "").trim();
      const tempCfg = {
        ...cfg,
        webhook: targetWebhook,
        mentionEveryone: body.mentionEveryone !== undefined ? Boolean(body.mentionEveryone) : cfg.mentionEveryone
      };
      await sendToDiscord(tempCfg, {
        text: body.text || "رسالة اختبار من لوحة تحكم تحدي VS",
        thumbnail: body.thumbnail || "",
        image: body.image || ""
      });
      return jsonResponse({ ok: true });
    }

    return new Response(renderHtml(), {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

function normalizeConfig(incoming, prev) {
  const base = prev || DEFAULT_VS_CONFIG;
  const card = {
    title: String(incoming.card?.title ?? base.card?.title ?? "⚔️ تحدي VS"),
    color: Number(incoming.card?.color ?? base.card?.color ?? 0x9B59B6) || 0x9B59B6,
    thumbnail: String(incoming.card?.thumbnail ?? base.card?.thumbnail ?? ""),
    image: String(incoming.card?.image ?? base.card?.image ?? "")
  };
  const messages = Array.isArray(incoming.messages) ? incoming.messages : (base.messages || []);
  return {
    webhook: String(incoming.webhook ?? base.webhook ?? "").trim(),
    mentionEveryone: incoming.mentionEveryone !== undefined ? Boolean(incoming.mentionEveryone) : (base.mentionEveryone !== false),
    card,
    messages
  };
}

async function loadConfig(env) {
  if (env && env.VS_KV) {
    const raw = await env.VS_KV.get("VS_CONFIG");
    if (raw) {
      try {
        return normalizeConfig(JSON.parse(raw), DEFAULT_VS_CONFIG);
      } catch {}
    }
    await env.VS_KV.put("VS_CONFIG", JSON.stringify(DEFAULT_VS_CONFIG));
  }
  return DEFAULT_VS_CONFIG;
}

async function saveConfig(env, cfg) {
  if (env && env.VS_KV) {
    await env.VS_KV.put("VS_CONFIG", JSON.stringify(cfg));
  }
}

function parseDataUrl(val) {
  if (!val || typeof val !== "string" || !val.startsWith("data:")) return null;
  const match = val.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  const mime = match[1];
  const b64 = match[2];
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
  const ext = (mime.split("/")[1] || "png").split("+")[0].replace(/[^a-zA-Z0-9]/g, "") || "png";
  return { mime, bytes, ext };
}

async function sendToDiscord(cfg, item) {
  const url = (cfg.webhook || "").trim();
  if (!url || !url.startsWith("http")) return;

  const card = cfg.card || DEFAULT_VS_CONFIG.card;
  const rawThumb = (item.thumbnail && item.thumbnail.trim()) ? item.thumbnail.trim() : (card.thumbnail || "");
  const rawImg = (item.image && item.image.trim()) ? item.image.trim() : (card.image || "");

  const embed = {
    title: card.title || "⚔️ تحدي VS",
    description: item.text || "",
    color: Number(card.color) || 0x9B59B6
  };

  const formData = new FormData();
  let hasFiles = false;
  let idx = 0;

  const thumbFile = parseDataUrl(rawThumb);
  if (thumbFile) {
    const fname = `thumb_${idx++}.${thumbFile.ext}`;
    formData.append(`files[${idx - 1}]`, new Blob([thumbFile.bytes], { type: thumbFile.mime }), fname);
    embed.thumbnail = { url: `attachment://${fname}` };
    hasFiles = true;
  } else if (rawThumb && rawThumb.startsWith("http")) {
    embed.thumbnail = { url: rawThumb };
  }

  const imgFile = parseDataUrl(rawImg);
  if (imgFile) {
    const fname = `img_${idx++}.${imgFile.ext}`;
    formData.append(`files[${idx - 1}]`, new Blob([imgFile.bytes], { type: imgFile.mime }), fname);
    embed.image = { url: `attachment://${fname}` };
    hasFiles = true;
  } else if (rawImg && rawImg.startsWith("http")) {
    embed.image = { url: rawImg };
  }

  const payload = {
    content: cfg.mentionEveryone !== false ? "@everyone" : "",
    allowed_mentions: cfg.mentionEveryone !== false ? { parse: ["everyone"] } : { parse: [] },
    embeds: [embed]
  };

  if (hasFiles) {
    formData.append("payload_json", JSON.stringify(payload));
    await fetch(url, { method: "POST", body: formData });
  } else {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function renderHtml() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>لوحة تحكم تحدي VS</title>
<style>
  :root {
    --bg: #070b14;
    --panel: #0f172a;
    --card: #162033;
    --card2: #111a2b;
    --border: #26344d;
    --text: #f8fafc;
    --muted: #94a3b8;
    --purple: #9b59b6;
    --blue: #3b82f6;
    --green: #10b981;
    --red: #ef4444;
    --amber: #f59e0b;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 14px;
    font-family: Tahoma, "Segoe UI", Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.55;
  }
  .wrap { max-width: 1120px; margin: 0 auto; }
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
  h2, h3, h4 { margin: 0 0 8px; }
  .muted { color: var(--muted); font-size: 13px; }
  input, textarea, button {
    font-family: inherit;
    border-radius: 10px;
    border: 1px solid var(--border);
    padding: 9px 12px;
    background: var(--bg);
    color: var(--text);
    font-size: 13px;
  }
  textarea { width: 100%; min-height: 115px; resize: vertical; }
  button {
    cursor: pointer;
    border: none;
    background: var(--purple);
    font-weight: 700;
    padding: 9px 14px;
  }
  button.blue { background: var(--blue); }
  button.green { background: var(--green); }
  button.red { background: var(--red); }
  button.amber { background: var(--amber); color: #090d16; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 8px; }
  .topbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .on { background: rgba(16,185,129,0.18); color: #6ee7b7; }
  .off { background: rgba(239,68,68,0.18); color: #fca5a5; }
  .days label {
    background: var(--card2);
    border: 1px solid var(--border);
    padding: 6px 10px;
    border-radius: 8px;
    font-size: 12px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .preview-box {
    margin-top: 12px;
    background: #1e1f22;
    border: 1px solid #2b2d31;
    border-radius: 10px;
    padding: 12px;
  }
  .embed-box {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    background: #2b2d31;
    border-radius: 6px;
    padding: 12px;
    border-right: 4px solid #9b59b6;
  }
  .embed-title { font-weight: 700; margin-bottom: 6px; color: #fff; }
  .embed-desc { color: #dbdee1; font-size: 13px; white-space: pre-line; }
  .thumb-img { width: 64px; height: 64px; border-radius: 8px; object-fit: cover; }
  .bot-img { margin-top: 10px; max-height: 150px; max-width: 100%; border-radius: 8px; object-fit: cover; display: block; }
</style>
</head>
<body>
<div class="wrap">
  <div class="panel topbar">
    <div>
      <h2>⚔️ لوحة تحكم حدث تحدي VS</h2>
      <div class="muted">توقيت الرياض (GMT+3) — دخول مباشر وإدارة Webhook والبطاقة ورسائل الأيام الستة</div>
    </div>
    <div class="row" style="margin-top:0">
      <button type="button" class="green" onclick="saveCfg()">💾 حفظ التعديلات</button>
    </div>
  </div>

  <div class="panel">
    <h3>🔗 إعدادات القناة والبطاقة</h3>
    <div class="row">
      <span>Webhook:</span>
      <input type="text" id="webhookInput" style="flex:1;min-width:260px" onchange="CFG.webhook=this.value.trim()" />
      <label><input type="checkbox" id="mentionInput" onchange="CFG.mentionEveryone=this.checked; renderPreview();" /> منشن @everyone</label>
    </div>
    <div class="row">
      <span>عنوان البطاقة:</span>
      <input type="text" id="cardTitleInput" style="width:220px" onchange="CFG.card.title=this.value; renderPreview();" />
      <span>اللون:</span>
      <input type="color" id="cardColorInput" style="width:52px;padding:3px" onchange="CFG.card.color=parseInt(this.value.slice(1),16); renderPreview();" />
      <span>صورة مربعة (URL):</span>
      <input type="text" id="cardThumbInput" placeholder="https://..." style="width:200px" onchange="CFG.card.thumbnail=this.value.trim(); renderPreview();" />
      <span>صورة سفلية (URL):</span>
      <input type="text" id="cardImgInput" placeholder="https://..." style="width:200px" onchange="CFG.card.image=this.value.trim(); renderPreview();" />
    </div>
    <div class="preview-box" id="previewBox"></div>
  </div>

  <div class="panel">
    <div class="topbar">
      <h3>📋 رسائل ومهام تحدي VS (<span id="msgCount">0</span>)</h3>
      <button type="button" class="green" onclick="addMsg()">+ إضافة رسالة جديدة</button>
    </div>
    <div id="msgList" style="margin-top:12px"></div>
  </div>
</div>

<script>
const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
let CFG = null;

loadDash();

async function loadDash() {
  const r = await fetch("/api/config");
  if (!r.ok) return alert("تعذر تحميل الإعدادات");
  CFG = await r.json();
  fillForm();
  renderPreview();
  renderMessages();
}

function fillForm() {
  CFG.card = CFG.card || { title: "⚔️ تحدي VS", color: 0x9B59B6, thumbnail: "", image: "" };
  document.getElementById("webhookInput").value = CFG.webhook || "";
  document.getElementById("mentionInput").checked = CFG.mentionEveryone !== false;
  document.getElementById("cardTitleInput").value = CFG.card.title || "";
  document.getElementById("cardColorInput").value = "#" + Number(CFG.card.color || 0x9B59B6).toString(16).padStart(6, "0");
  document.getElementById("cardThumbInput").value = CFG.card.thumbnail || "";
  document.getElementById("cardImgInput").value = CFG.card.image || "";
}

function renderPreview() {
  const card = CFG.card || {};
  const hex = "#" + Number(card.color || 0x9B59B6).toString(16).padStart(6, "0");
  const sample = (CFG.messages && CFG.messages[0] && CFG.messages[0].text) || "معاينة نص رسالة تحدي VS";
  const thumb = card.thumbnail ? `<img class="thumb-img" src="${esc(card.thumbnail)}" alt="thumb" />` : "";
  const img = card.image ? `<img class="bot-img" src="${esc(card.image)}" alt="img" />` : "";
  document.getElementById("previewBox").innerHTML = `
    <div class="muted" style="margin-bottom:6px">معاينة البطاقة:</div>
    ${CFG.mentionEveryone !== false ? '<div style="color:#c9cdfb;font-size:12px;margin-bottom:6px">@everyone</div>' : ""}
    <div class="embed-box" style="border-right-color:${hex}">
      <div style="flex:1">
        <div class="embed-title">${esc(card.title || "⚔️ تحدي VS")}</div>
        <div class="embed-desc">${esc(sample)}</div>
        ${img}
      </div>
      ${thumb}
    </div>
  `;
}

function renderMessages() {
  const list = document.getElementById("msgList");
  const msgs = CFG.messages || [];
  document.getElementById("msgCount").textContent = msgs.length;
  list.innerHTML = "";
  msgs.forEach((m, idx) => {
    const on = m.enabled !== false;
    const isAll = m.days === "all";
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="topbar">
        <div class="row" style="margin-top:0">
          <span class="badge ${on ? "on" : "off"}">${on ? "مفعّلة" : "متوقفة"}</span>
          <input type="text" value="${esc(m.taskName || "")}" style="width:220px" onchange="CFG.messages[${idx}].taskName=this.value" />
          <span>الأوقات (HH:MM):</span>
          <input type="text" value="${esc((m.times || []).join(", "))}" style="width:150px" onchange="CFG.messages[${idx}].times=this.value.split(',').map(s=>s.trim()).filter(Boolean)" />
          <label><input type="checkbox" ${isAll ? "checked" : ""} onchange="toggleAll(${idx}, this.checked)" /> كل الأيام</label>
        </div>
        <div class="row" style="margin-top:0">
          <button type="button" class="amber" onclick="CFG.messages[${idx}].enabled=${!on}; renderMessages();">${on ? "إيقاف" : "تشغيل"}</button>
          <button type="button" class="blue" onclick="testMsg(${idx})">اختبار</button>
          <button type="button" class="red" onclick="delMsg(${idx})">حذف</button>
        </div>
      </div>
      <div class="row days" style="${isAll ? "opacity:0.45;pointer-events:none" : ""}">
        ${DAYS.map((d, dn) => `<label><input type="checkbox" ${Array.isArray(m.days) && m.days.includes(dn) ? "checked" : ""} onchange="toggleDay(${idx}, ${dn}, this.checked)" /> ${d}</label>`).join("")}
      </div>
      <div class="row">
        <textarea onchange="CFG.messages[${idx}].text=this.value; renderPreview();">${esc(m.text || "")}</textarea>
      </div>
    `;
    list.appendChild(div);
  });
}

function toggleAll(idx, checked) { CFG.messages[idx].days = checked ? "all" : [1]; renderMessages(); }
function toggleDay(idx, dn, checked) {
  let arr = Array.isArray(CFG.messages[idx].days) ? CFG.messages[idx].days.slice() : [];
  if (checked && !arr.includes(dn)) arr.push(dn);
  if (!checked) arr = arr.filter(x => x !== dn);
  CFG.messages[idx].days = arr;
}
function addMsg() {
  CFG.messages = CFG.messages || [];
  CFG.messages.push({ id: "vs_" + Date.now(), taskName: "رسالة تحدي VS", enabled: true, days: [1], times: ["03:02"], text: "⚔️ تنبيه تحدي VS!" });
  renderMessages();
}
function delMsg(idx) { CFG.messages.splice(idx, 1); renderMessages(); }

async function testMsg(idx) {
  const m = CFG.messages[idx];
  await fetch("/api/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ webhook: CFG.webhook, mentionEveryone: CFG.mentionEveryone, text: m.text, thumbnail: m.thumbnail || "", image: m.image || "" })
  });
  alert("تم إرسال رسالة الاختبار");
}

async function saveCfg() {
  const r = await fetch("/api/config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(CFG)
  });
  if (!r.ok) return alert("حدث خطأ أثناء الحفظ");
  const d = await r.json();
  if (d.config) CFG = d.config;
  alert("تم الحفظ بنجاح");
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
</script>
</body>
</html>`;
}
