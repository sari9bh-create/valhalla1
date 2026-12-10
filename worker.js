export default {
  async scheduled(event, env, ctx) {
    if (!env.EVENTS_KV) return;
    const raw = await env.EVENTS_KV.get("valhalla_state");
    if (!raw) return;
    const state = JSON.parse(raw);
    if (!state.webhookUrl || !state.cronMessage) return;

    await fetch(state.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: state.cronMessage })
    });
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const kvReady = Boolean(env.EVENTS_KV);

    if (url.pathname === "/api/state" && request.method === "GET") {
      let saved = { webhookUrl: "", testMessage: "اختبار من فالهالا", cronMessage: "" };
      if (kvReady) {
        const raw = await env.EVENTS_KV.get("valhalla_state");
        if (raw) {
          try {
            saved = { ...saved, ...JSON.parse(raw) };
          } catch (_) {}
        }
      }
      return new Response(JSON.stringify({ ok: true, kvReady, state: saved }), {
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
        webhookUrl: String(body.webhookUrl || "").trim(),
        testMessage: String(body.testMessage || "اختبار من فالهالا").trim(),
        cronMessage: String(body.cronMessage || "").trim()
      };
      await env.EVENTS_KV.put("valhalla_state", JSON.stringify(nextState));
      return new Response(JSON.stringify({ ok: true, state: nextState }), {
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (url.pathname === "/api/test" && request.method === "POST") {
      const body = await request.json();
      const webhookUrl = String(body.webhookUrl || "").trim();
      const content = String(body.content || "رسالة اختبار من عامل valhalla1").trim();

      if (!webhookUrl) {
        return new Response(JSON.stringify({ ok: false, error: "أدخل رابط Webhook أولاً" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });

      const responseText = await res.text();
      return new Response(
        JSON.stringify({
          ok: res.ok,
          status: res.status,
          error: res.ok ? null : responseText || `HTTP ${res.status}`
        }),
        {
          status: res.ok ? 200 : 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>فالهالا - اختبار مباشر</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #111318; color: #f3f4f6; margin: 0; padding: 20px; }
    .box { max-width: 560px; margin: auto; background: #1b1f2a; padding: 20px; border-radius: 12px; border: 1px solid #2d3343; }
    label { display: block; margin-top: 12px; margin-bottom: 6px; font-weight: bold; }
    input, textarea { width: 100%; box-sizing: border-box; padding: 10px; border-radius: 8px; border: 1px solid #394154; background: #111318; color: #fff; }
    .row { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
    button { flex: 1; padding: 12px; border: 0; border-radius: 8px; font-weight: bold; cursor: pointer; }
    .save { background: #2563eb; color: #fff; }
    .send { background: #16a34a; color: #fff; }
    .status { margin-top: 16px; padding: 12px; border-radius: 8px; background: #111318; border: 1px solid #394154; white-space: pre-wrap; }
  </style>
</head>
<body>
  <div class="box">
    <h2>لوحة اختبار فالهالا المباشرة</h2>
    <div id="kvBadge" class="status">جارٍ فحص ربط EVENTS_KV...</div>

    <label>رابط Discord Webhook</label>
    <input id="webhookUrl" type="url" placeholder="https://discord.com/api/webhooks/..." />

    <label>رسالة الاختبار الفوري</label>
    <input id="testMessage" type="text" value="رسالة اختبار من valhalla1" />

    <label>رسالة الجدولة التلقائية (كل دقيقة عند الحفظ)</label>
    <textarea id="cronMessage" rows="2" placeholder="اتركه فارغاً إذا لم ترد إرسالاً تلقائياً كل دقيقة"></textarea>

    <div class="row">
      <button class="save" id="saveBtn">حفظ في KV</button>
      <button class="send" id="sendBtn">إرسال اختبار إلى Discord</button>
    </div>

    <div id="resultBox" class="status">الحالة: جاهز</div>
  </div>

  <script>
    const kvBadge = document.getElementById("kvBadge");
    const webhookUrl = document.getElementById("webhookUrl");
    const testMessage = document.getElementById("testMessage");
    const cronMessage = document.getElementById("cronMessage");
    const resultBox = document.getElementById("resultBox");

    async function loadState() {
      try {
        const r = await fetch("/api/state");
        const data = await r.json();
        kvBadge.textContent = data.kvReady ? "حالة الربط: EVENTS_KV متصل ✅" : "حالة الربط: EVENTS_KV غير مربوط ❌";
        if (data.state) {
          webhookUrl.value = data.state.webhookUrl || "";
          testMessage.value = data.state.testMessage || "رسالة اختبار من valhalla1";
          cronMessage.value = data.state.cronMessage || "";
        }
      } catch (err) {
        kvBadge.textContent = "تعذر قراءة الحالة: " + err.message;
      }
    }

    document.getElementById("saveBtn").onclick = async () => {
      resultBox.textContent = "جارٍ الحفظ في EVENTS_KV...";
      try {
        const r = await fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            webhookUrl: webhookUrl.value,
            testMessage: testMessage.value,
            cronMessage: cronMessage.value
          })
        });
        const data = await r.json();
        resultBox.textContent = data.ok ? "تم الحفظ بنجاح في EVENTS_KV ✅" : "فشل الحفظ: " + data.error;
      } catch (err) {
        resultBox.textContent = "خطأ أثناء الحفظ: " + err.message;
      }
    };

    document.getElementById("sendBtn").onclick = async () => {
      resultBox.textContent = "جارٍ الإرسال إلى Discord...";
      try {
        const r = await fetch("/api/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            webhookUrl: webhookUrl.value,
            content: testMessage.value
          })
        });
        const data = await r.json();
        resultBox.textContent = data.ok
          ? "تم الإرسال إلى Discord بنجاح (HTTP " + data.status + ") ✅"
          : "فشل الإرسال (HTTP " + (data.status || "-") + "): " + (data.error || "");
      } catch (err) {
        resultBox.textContent = "خطأ أثناء الإرسال: " + err.message;
      }
    };

    loadState();
  </script>
</body>
</html>`;

    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
