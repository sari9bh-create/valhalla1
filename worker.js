export default {
  async scheduled(event, env, ctx) {
    if (!env.EVENTS_KV) return;
    const raw = await env.EVENTS_KV.get("valhalla_dashboard_state");
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      const webhookUrl = String(data.webhookUrl || "").trim();
      const autoText = String(data.autoMessage || "").trim();
      if (webhookUrl && autoText) {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: autoText })
        });
      }
    } catch (_) {}
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const kvReady = Boolean(env.EVENTS_KV);

    const defaultState = {
      adminUser: "admin",
      adminPass: "123",
      webhookUrl: "",
      autoMessage: "",
      heartNote: "قلب التحالف — فالهالا VLH",
      tasks: [
        { id: 1, title: "تحديث إعلان الحدث اليومي", channel: "الأحداث", done: false },
        { id: 2, title: "مراجعة تنبيهات التحالف", channel: "الإدارة", done: false }
      ],
      sections: ["الأحداث", "القوانين والتعليمات", "نجم اليوم", "الأرشيف"],
      channels: [
        { name: "عام-فالهالا", section: "الأحداث", active: true },
        { name: "تنبيهات-الجدولة", section: "الأرشيف", active: true }
      ]
    };

    if (url.pathname === "/api/state" && request.method === "GET") {
      let state = { ...defaultState };
      if (kvReady) {
        const raw = await env.EVENTS_KV.get("valhalla_dashboard_state");
        if (raw) {
          try {
            state = { ...defaultState, ...JSON.parse(raw) };
          } catch (_) {}
        }
      }
      return new Response(JSON.stringify({ ok: true, kvReady, state }), {
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (url.pathname === "/api/save" && request.method === "POST") {
      if (!kvReady) {
        return new Response(JSON.stringify({ ok: false, error: "EVENTS_KV غير مربوط" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      const body = await request.json();
      const nextState = {
        ...defaultState,
        ...(body.state || {}),
        webhookUrl: String((body.state && body.state.webhookUrl) || "").trim(),
        autoMessage: String((body.state && body.state.autoMessage) || "").trim()
      };
      await env.EVENTS_KV.put("valhalla_dashboard_state", JSON.stringify(nextState));
      return new Response(JSON.stringify({ ok: true, state: nextState }), {
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (url.pathname === "/api/test" && request.method === "POST") {
      const body = await request.json();
      const webhookUrl = String(body.webhookUrl || "").trim();
      const content = String(body.content || "رسالة من لوحة تحكم فالهالا").trim();

      if (!webhookUrl) {
        return new Response(JSON.stringify({ ok: false, error: "أدخل رابط Discord Webhook أولاً" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      const text = await res.text();
      return new Response(
        JSON.stringify({
          ok: res.ok,
          status: res.status,
          error: res.ok ? null : text || ("HTTP " + res.status)
        }),
        {
          status: res.ok ? 200 : 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const html = [
      "<!doctype html>",
      '<html lang="ar" dir="rtl">',
      "<head>",
      '  <meta charset="utf-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
      "  <title>لوحة تحكم فالهالا - Valhalla</title>",
      "  <style>",
      "    * { box-sizing: border-box; }",
      "    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0e1117; color: #f3f4f6; }",
      "    .wrap { max-width: 820px; margin: 0 auto; padding: 18px; }",
      "    .card { background: #161b24; border: 1px solid #283141; border-radius: 14px; padding: 18px; margin-bottom: 14px; }",
      "    .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }",
      "    .badge { padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; background: #1f2937; border: 1px solid #374151; }",
      "    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 14px 0; }",
      "    .tab { padding: 10px 14px; border-radius: 10px; border: 1px solid #2c3648; background: #12161f; color: #cbd5e1; cursor: pointer; font-weight: 700; }",
      "    .tab.active { background: #2563eb; color: #fff; border-color: #3b82f6; }",
      "    label { display: block; margin: 10px 0 6px; font-weight: 700; font-size: 14px; }",
      "    input, textarea, select { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #334155; background: #0e1117; color: #fff; }",
      "    .btn { padding: 10px 15px; border: 0; border-radius: 10px; font-weight: 700; cursor: pointer; }",
      "    .btn-primary { background: #2563eb; color: #fff; }",
      "    .btn-green { background: #16a34a; color: #fff; }",
      "    .btn-muted { background: #334155; color: #fff; }",
      "    .row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }",
      "    .item { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: #0e1117; border: 1px solid #232c3b; margin-top: 8px; }",
      "    .done { text-decoration: line-through; opacity: 0.65; }",
      "    .msg { margin-top: 12px; padding: 12px; border-radius: 10px; background: #0e1117; border: 1px solid #334155; white-space: pre-wrap; font-size: 14px; }",
      "    .hidden { display: none; }",
      "  </style>",
      "</head>",
      "<body>",
      '  <div class="wrap">',
      '    <div id="loginBox" class="card">',
      "      <h2>تسجيل الدخول — لوحة تحكم فالهالا</h2>",
      "      <label>اسم المستخدم</label>",
      '      <input id="loginUser" type="text" value="admin" />',
      "      <label>كلمة المرور</label>",
      '      <input id="loginPass" type="password" value="123" />',
      '      <div class="row">',
      '        <button class="btn btn-primary" id="loginBtn">دخول إلى اللوحة</button>',
      "      </div>",
      '      <div id="loginMsg" class="msg">البيانات الافتراضية: admin / 123</div>',
      "    </div>",
      "",
      '    <div id="appBox" class="hidden">',
      '      <div class="card top">',
      "        <div>",
      '          <h2 style="margin:0;">لوحة تحكم فالهالا (valhalla1)</h2>',
      '          <small style="color:#94a3b8;">إدارة المهام، الأقسام، القنوات، والربط مع Discord و KV</small>',
      "        </div>",
      '        <div class="row" style="margin:0;">',
      '          <span id="kvStatus" class="badge">فحص KV...</span>',
      '          <button class="btn btn-primary" id="saveAllBtn">حفظ الكل في KV</button>',
      '          <button class="btn btn-muted" id="logoutBtn">خروج</button>',
      "        </div>",
      "      </div>",
      "",
      '      <div class="tabs">',
      '        <button class="tab active" data-tab="tasks">المهام</button>',
      '        <button class="tab" data-tab="heart">قلب التحالف</button>',
      '        <button class="tab" data-tab="sections">الأقسام</button>',
      '        <button class="tab" data-tab="channels">القنوات</button>',
      '        <button class="tab" data-tab="account">الحساب والربط</button>',
      "      </div>",
      "",
      '      <div id="panel-tasks" class="card">',
      "        <h3>مهام التحالف</h3>",
      '        <div class="row">',
      '          <input id="newTaskTitle" type="text" placeholder="اكتب مهمة جديدة..." style="flex:2;" />',
      '          <input id="newTaskChannel" type="text" placeholder="القسم أو القناة" style="flex:1;" />',
      '          <button class="btn btn-green" id="addTaskBtn">إضافة مهمة</button>',
      "        </div>",
      '        <div id="tasksList"></div>',
      "      </div>",
      "",
      '      <div id="panel-heart" class="card hidden">',
      "        <h3>قلب التحالف والإرسال المباشر لـ Discord</h3>",
      "        <label>رسالة أو نبض التحالف</label>",
      '        <textarea id="heartNote" rows="3"></textarea>',
      "        <label>رسالة الإرسال الفوري إلى Discord</label>",
      '        <input id="instantMsg" type="text" value="تنبيه مباشر من لوحة فالهالا" />',
      "        <label>رسالة الجدولة التلقائية (ترسل عند تشغيل Cron إذا لم تكن فارغة)</label>",
      '        <input id="autoMessage" type="text" placeholder="مثال: تذكير بحدث التحالف" />',
      '        <div class="row">',
      '          <button class="btn btn-green" id="sendDiscordBtn">إرسال فوري إلى Discord</button>',
      '          <button class="btn btn-primary" id="saveHeartBtn">حفظ إعدادات الإرسال</button>',
      "        </div>",
      "      </div>",
      "",
      '      <div id="panel-sections" class="card hidden">',
      "        <h3>الأقسام</h3>",
      '        <div class="row">',
      '          <input id="newSectionInput" type="text" placeholder="اسم قسم جديد (مثل: حدث الخزان)" style="flex:2;" />',
      '          <button class="btn btn-green" id="addSectionBtn">إضافة قسم</button>',
      "        </div>",
      '        <div id="sectionsList"></div>',
      "      </div>",
      "",
      '      <div id="panel-channels" class="card hidden">',
      "        <h3>القنوات</h3>",
      '        <div class="row">',
      '          <input id="newChannelName" type="text" placeholder="اسم القناة" style="flex:1;" />',
      '          <select id="newChannelSection" style="flex:1;"></select>',
      '          <button class="btn btn-green" id="addChannelBtn">إضافة قناة</button>',
      "        </div>",
      '        <div id="channelsList"></div>',
      "      </div>",
      "",
      '      <div id="panel-account" class="card hidden">',
      "        <h3>الحساب ورابط Discord Webhook</h3>",
      "        <label>رابط Discord Webhook</label>",
      '        <input id="webhookUrl" type="url" placeholder="https://discord.com/api/webhooks/..." />',
      "        <label>اسم مستخدم الإدارة</label>",
      '        <input id="adminUser" type="text" />',
      "        <label>كلمة مرور الإدارة</label>",
      '        <input id="adminPass" type="text" />',
      '        <div class="row">',
      '          <button class="btn btn-primary" id="saveAccountBtn">حفظ الحساب والرابط</button>',
      "        </div>",
      "      </div>",
      "",
      '      <div id="statusBox" class="msg">الحالة: جاهز</div>',
      "    </div>",
      "  </div>",
      "",
      "  <script>",
      "    let state = null;",
      '    const loginBox = document.getElementById("loginBox");',
      '    const appBox = document.getElementById("appBox");',
      '    const statusBox = document.getElementById("statusBox");',
      "",
      "    function setStatus(txt) {",
      '      statusBox.textContent = "الحالة: " + txt;',
      "    }",
      "",
      "    async function fetchState() {",
      '      const r = await fetch("/api/state");',
      "      const data = await r.json();",
      "      state = data.state;",
      '      document.getElementById("kvStatus").textContent = data.kvReady ? "EVENTS_KV متصل ✅" : "EVENTS_KV غير مربوط ❌";',
      "      renderAll();",
      "    }",
      "",
      "    function renderAll() {",
      "      if (!state) return;",
      '      document.getElementById("heartNote").value = state.heartNote || "";',
      '      document.getElementById("autoMessage").value = state.autoMessage || "";',
      '      document.getElementById("webhookUrl").value = state.webhookUrl || "";',
      '      document.getElementById("adminUser").value = state.adminUser || "admin";',
      '      document.getElementById("adminPass").value = state.adminPass || "123";',
      "",
      '      const tasksList = document.getElementById("tasksList");',
      '      tasksList.innerHTML = "";',
      "      (state.tasks || []).forEach((t, idx) => {",
      '        const div = document.createElement("div");',
      '        div.className = "item";',
      '        div.innerHTML = \'<span class="\' + (t.done ? "done" : "") + \'">\' + t.title + \' <small style="color:#94a3b8;">(\' + (t.channel || "عام") + \')</small></span><div class="row" style="margin:0;"><button class="btn btn-muted" data-toggle="\' + idx + \'">\' + (t.done ? "إلغاء" : "تم") + \'</button><button class="btn btn-muted" data-del-task="\' + idx + \'">حذف</button></div>\';',
      "        tasksList.appendChild(div);",
      "      });",
      "",
      '      const sectionsList = document.getElementById("sectionsList");',
      '      const secSelect = document.getElementById("newChannelSection");',
      '      sectionsList.innerHTML = "";',
      '      secSelect.innerHTML = "";',
      "      (state.sections || []).forEach((s, idx) => {",
      '        const opt = document.createElement("option");',
      "        opt.value = s;",
      "        opt.textContent = s;",
      "        secSelect.appendChild(opt);",
      "",
      '        const div = document.createElement("div");',
      '        div.className = "item";',
      '        div.innerHTML = "<span>" + s + \'</span><button class="btn btn-muted" data-del-sec="\' + idx + \'">حذف</button>\';',
      "        sectionsList.appendChild(div);",
      "      });",
      "",
      '      const channelsList = document.getElementById("channelsList");',
      '      channelsList.innerHTML = "";',
      "      (state.channels || []).forEach((c, idx) => {",
      '        const div = document.createElement("div");',
      '        div.className = "item";',
      '        div.innerHTML = "<span>#" + c.name + \' <small style="color:#94a3b8;">— \' + c.section + \'</small></span><button class="btn btn-muted" data-del-ch="\' + idx + \'">حذف</button>\';',
      "        channelsList.appendChild(div);",
      "      });",
      "    }",
      "",
      "    function collectFormToState() {",
      '      state.heartNote = document.getElementById("heartNote").value;',
      '      state.autoMessage = document.getElementById("autoMessage").value;',
      '      state.webhookUrl = document.getElementById("webhookUrl").value;',
      '      state.adminUser = document.getElementById("adminUser").value || "admin";',
      '      state.adminPass = document.getElementById("adminPass").value || "123";',
      "    }",
      "",
      '    async function saveToKV(label = "تم الحفظ في KV ✅") {',
      "      collectFormToState();",
      '      setStatus("جارٍ الحفظ في EVENTS_KV...");',
      '      const r = await fetch("/api/save", {',
      '        method: "POST",',
      '        headers: { "Content-Type": "application/json" },',
      "        body: JSON.stringify({ state })",
      "      });",
      "      const data = await r.json();",
      "      if (data.ok) {",
      "        state = data.state;",
      "        renderAll();",
      "        setStatus(label);",
      "      } else {",
      '        setStatus("فشل الحفظ: " + (data.error || ""));',
      "      }",
      "    }",
      "",
      '    document.getElementById("loginBtn").onclick = async () => {',
      "      await fetchState();",
      '      const u = document.getElementById("loginUser").value.trim();',
      '      const p = document.getElementById("loginPass").value;',
      '      if (u === (state.adminUser || "admin") && p === (state.adminPass || "123")) {',
      '        loginBox.classList.add("hidden");',
      '        appBox.classList.remove("hidden");',
      '        setStatus("تم الدخول بنجاح");',
      "      } else {",
      '        document.getElementById("loginMsg").textContent = "بيانات الدخول غير صحيحة";',
      "      }",
      "    };",
      "",
      '    document.getElementById("logoutBtn").onclick = () => {',
      '      appBox.classList.add("hidden");',
      '      loginBox.classList.remove("hidden");',
      "    };",
      "",
      '    document.querySelectorAll(".tab").forEach((btn) => {',
      "      btn.onclick = () => {",
      '        document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));',
      '        btn.classList.add("active");',
      '        const target = btn.getAttribute("data-tab");',
      '        ["tasks", "heart", "sections", "channels", "account"].forEach((name) => {',
      '          document.getElementById("panel-" + name).classList.toggle("hidden", name !== target);',
      "        });",
      "      };",
      "    });",
      "",
      '    document.getElementById("addTaskBtn").onclick = () => {',
      '      const title = document.getElementById("newTaskTitle").value.trim();',
      '      const channel = document.getElementById("newTaskChannel").value.trim() || "عام";',
      "      if (!title) return;",
      "      state.tasks.push({ id: Date.now(), title, channel, done: false });",
      '      document.getElementById("newTaskTitle").value = "";',
      "      renderAll();",
      "    };",
      "",
      '    document.getElementById("tasksList").onclick = (e) => {',
      '      const tIdx = e.target.getAttribute("data-toggle");',
      '      const dIdx = e.target.getAttribute("data-del-task");',
      "      if (tIdx !== null) {",
      "        state.tasks[Number(tIdx)].done = !state.tasks[Number(tIdx)].done;",
      "        renderAll();",
      "      } else if (dIdx !== null) {",
      "        state.tasks.splice(Number(dIdx), 1);",
      "        renderAll();",
      "      }",
      "    };",
      "",
      '    document.getElementById("addSectionBtn").onclick = () => {',
      '      const val = document.getElementById("newSectionInput").value.trim();',
      "      if (!val) return;",
      "      state.sections.push(val);",
      '      document.getElementById("newSectionInput").value = "";',
      "      renderAll();",
      "    };",
      "",
      '    document.getElementById("sectionsList").onclick = (e) => {',
      '      const idx = e.target.getAttribute("data-del-sec");',
      "      if (idx !== null) {",
      "        state.sections.splice(Number(idx), 1);",
      "        renderAll();",
      "      }",
      "    };",
      "",
      '    document.getElementById("addChannelBtn").onclick = () => {',
      '      const name = document.getElementById("newChannelName").value.trim();',
      '      const section = document.getElementById("newChannelSection").value || "عام";',
      "      if (!name) return;",
      "      state.channels.push({ name, section, active: true });",
      '      document.getElementById("newChannelName").value = "";',
      "      renderAll();",
      "    };",
      "",
      '    document.getElementById("channelsList").onclick = (e) => {',
      '      const idx = e.target.getAttribute("data-del-ch");',
      "      if (idx !== null) {",
      "        state.channels.splice(Number(idx), 1);",
      "        renderAll();",
      "      }",
      "    };",
      "",
      '    document.getElementById("sendDiscordBtn").onclick = async () => {',
      "      collectFormToState();",
      '      setStatus("جارٍ الإرسال إلى Discord...");',
      '      const r = await fetch("/api/test", {',
      '        method: "POST",',
      '        headers: { "Content-Type": "application/json" },',
      "        body: JSON.stringify({",
      "          webhookUrl: state.webhookUrl,",
      '          content: document.getElementById("instantMsg").value',
      "        })",
      "      });",
      "      const data = await r.json();",
      '      setStatus(data.ok ? "تم الإرسال إلى Discord بنجاح (HTTP " + data.status + ") ✅" : "فشل الإرسال: " + (data.error || ""));',
      "    };",
      "",
      '    document.getElementById("saveAllBtn").onclick = () => saveToKV();',
      '    document.getElementById("saveHeartBtn").onclick = () => saveToKV("تم حفظ إعدادات قلب التحالف والإرسال ✅");',
      '    document.getElementById("saveAccountBtn").onclick = () => saveToKV("تم حفظ بيانات الحساب والرابط ✅");',
      "  </script>",
      "</body>",
      "</html>"
    ].join("\n");

    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
