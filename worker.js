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
      '          <span id="kvStatus" class="badge">فحص KV...
