import {
  DEFAULT_AUTH,
  DEFAULT_HEART_CONFIG,
  isAuthorized,
  loadConfig,
  normalizeConfig,
  saveConfig
} from "./config.js";
import { resolveTargetWebhooks, sendDiscordAlert } from "./discord.js";
import { drawHeartWinner, runScheduledTasks } from "./scheduler.js";
import { renderDashboardHtml } from "./dashboard.js";

export default {
  async scheduled(event, env, ctx) {
    const cfg = await loadConfig(env);
    ctx.waitUntil(runScheduledTasks(env, cfg));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cfg = await loadConfig(env);

    if (url.pathname === "/api/login" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const u = String(body.username || "").trim();
      const p = String(body.password || "");
      const auth = cfg.auth || DEFAULT_AUTH;
      if (u === auth.username && p === auth.password) {
        return new Response(JSON.stringify({ ok: true, username: auth.username }), {
          headers: { "Content-Type": "application/json" }
        });
      }
      return new Response(JSON.stringify({ ok: false, error: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/config") {
      if (!isAuthorized(request, url, cfg)) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
      }
      if (request.method === "GET") {
        return new Response(JSON.stringify(cfg), { headers: { "Content-Type": "application/json" } });
      }
      if (request.method === "POST") {
        const body = await request.json();
        const merged = normalizeConfig(body, cfg);
        await saveConfig(env, merged);
        return new Response(JSON.stringify({ ok: true, config: merged }), {
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    if (url.pathname === "/api/heart/draw" && request.method === "POST") {
      if (!isAuthorized(request, url, cfg)) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
      }
      const heart = cfg.allianceHeart || { ...DEFAULT_HEART_CONFIG };
      const pool = Array.isArray(heart.pool) ? [...heart.pool] : [];
      if (pool.length === 0) {
        return new Response(JSON.stringify({ ok: false, error: "القائمة فارغة" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      const body = await request.json().catch(() => ({}));
      const result = await drawHeartWinner(env, cfg, body.sendToDiscord !== false);
      return new Response(JSON.stringify(result), {
        status: result.ok ? 200 : 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/test") {
      if (!isAuthorized(request, url, cfg)) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
      }
      const body = await request.json();
      const ch = body.channel || "events";
      const targets = resolveTargetWebhooks(cfg, ch, body.id || "");
      for (const targetUrl of targets) {
        await sendDiscordAlert(cfg, targetUrl, {
          id: body.id || "",
          channel: ch,
          text: body.text || "رسالة اختبار من لوحة التحكم",
          thumbnail: body.thumbnail || "",
          image: body.image || ""
        });
      }
      return new Response(JSON.stringify({ ok: true, sentTo: targets.length }));
    }

    return new Response(renderDashboardHtml(), {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
