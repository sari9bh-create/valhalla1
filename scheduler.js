import { DEFAULT_HEART_CONFIG, saveConfig } from "./config.js";
import {
  isSectionEnabled,
  resolveTargetWebhooks,
  resolveHeartEmptyAlertWebhooks,
  sendDiscordAlert
} from "./discord.js";

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function runScheduledTasks(env, cfg) {
  const now = new Date();
  const nowMs = now.getTime();
  const riyadh = new Date(nowMs + 3 * 3600 * 1000);
  const day = riyadh.getUTCDay();
  const hh = String(riyadh.getUTCHours()).padStart(2, "0");
  const mm = String(riyadh.getUTCMinutes()).padStart(2, "0");
  const currentHM = `${hh}:${mm}`;

  const queue = [];
  let configDirty = false;

  const startMs = new Date(cfg.gollionStart).getTime();
  const diffMin = Math.floor((nowMs - startMs) / 60000);

  if (diffMin >= 0) {
    const cycleIndex = Math.floor(diffMin / 2880);
    const cyclePos = diffMin % 2880;

    for (const g of cfg.gollionMessages || []) {
      if (g.enabled === false) continue;
      const targetPos = ((Number(g.offset) % 2880) + 2880) % 2880;
      if (cyclePos === targetPos) {
        queue.push({
          id: g.id || "",
          channel: g.channel || "gollion",
          text: g.text,
          thumbnail: g.thumbnail || "",
          image: g.image || ""
        });
      }
    }

    const heart = cfg.allianceHeart || DEFAULT_HEART_CONFIG;
    const heartTargetPos = ((Number(heart.offsetFromGollionStart ?? 890) % 2880) + 2880) % 2880;
    if (heart.enabled !== false && cyclePos === heartTargetPos && heart.lastDrawCycle !== cycleIndex) {
      heart.lastDrawCycle = cycleIndex;
      configDirty = true;

      const pool = Array.isArray(heart.pool) ? [...heart.pool] : [];
      if (pool.length > 0) {
        heart.emptyCycleStartedAt = null;
        heart.lastEmptyAlertAt = null;

        const winIdx = Math.floor(Math.random() * pool.length);
        const winnerName = String(pool[winIdx]).trim();
        pool.splice(winIdx, 1);
        heart.pool = pool;
        heart.winners = Array.isArray(heart.winners) ? heart.winners : [];
        heart.winners.unshift({
          name: winnerName,
          wonAt: now.toISOString(),
          remainingAfterDraw: pool.length
        });

        const tpl = heart.winTemplate || DEFAULT_HEART_CONFIG.winTemplate;
        const winText = tpl.replace(/\{name\}/g, winnerName);
        queue.push({
          id: "heart_win",
          channel: "heart",
          text: winText,
          thumbnail: heart.thumbnail || "",
          image: heart.image || ""
        });
      } else {
        if (!heart.emptyCycleStartedAt) {
          heart.emptyCycleStartedAt = nowMs;
        }
        heart.lastEmptyAlertAt = nowMs;
        const emptyAlertTargets = resolveHeartEmptyAlertWebhooks(cfg, heart);
        const emptyText = "⚠️ تنبيه: انتهت دورة القرعة لـ «قلب التحالف» ولم يتبقَّ أي أسماء في القائمة!\nيرجى الدخول إلى لوحة التحكم وإضافة أسماء جديدة حتى تستمر القرعة في الدورات القادمة.\nسيستمر هذا التذكير كل 5 ساعات لحين إضافة أسماء جديدة.";
        for (const targetUrl of emptyAlertTargets) {
          await sendDiscordAlert(cfg, targetUrl, {
            id: "heart_empty",
            channel: "heart",
            text: emptyText,
            thumbnail: heart.thumbnail || "",
            image: heart.image || ""
          });
        }
      }
    }
  }

  const heartState = cfg.allianceHeart || DEFAULT_HEART_CONFIG;
  const poolCount = Array.isArray(heartState.pool) ? heartState.pool.length : 0;
  if (heartState.enabled !== false && poolCount === 0 && heartState.emptyCycleStartedAt) {
    const intervalMs = (Number(heartState.emptyAlertIntervalMinutes) || 300) * 60000;
    const lastAlert = Number(heartState.lastEmptyAlertAt || heartState.emptyCycleStartedAt);
    if (nowMs - lastAlert >= intervalMs) {
      heartState.lastEmptyAlertAt = nowMs;
      configDirty = true;
      const emptyAlertTargets = resolveHeartEmptyAlertWebhooks(cfg, heartState);
      const repeatText = "🔔 تذكير (كل 5 ساعات): ما زالت قائمة أسماء «قلب التحالف» فارغة بعد انتهاء الدورة!\nيرجى إضافة أسماء جديدة في لوحة التحكم (كل سطر اسم) لاستئناف القرعة تلقائياً.";
      for (const targetUrl of emptyAlertTargets) {
        await sendDiscordAlert(cfg, targetUrl, {
          id: "heart_empty_repeat",
          channel: "heart",
          text: repeatText,
          thumbnail: heartState.thumbnail || "",
          image: heartState.image || ""
        });
      }
    }
  }

  for (const m of cfg.weeklyMessages || []) {
    if (m.enabled === false) continue;
    const matchesDay = m.days === "all" || (Array.isArray(m.days) && m.days.includes(day));
    const matchesTime = Array.isArray(m.times) && m.times.includes(currentHM);
    if (matchesDay && matchesTime) {
      queue.push({
        id: m.id || "",
        channel: m.channel || "events",
        text: m.text,
        thumbnail: m.thumbnail || "",
        image: m.image || ""
      });
    }
  }

  if (configDirty) {
    await saveConfig(env, cfg);
  }

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    if (!isSectionEnabled(cfg, item.channel)) continue;
    const targets = resolveTargetWebhooks(cfg, item.channel, item.id);
    for (const targetUrl of targets) {
      await sendDiscordAlert(cfg, targetUrl, item);
    }
    if (i < queue.length - 1) {
      await sleep(60000);
    }
  }
}

export async function drawHeartWinner(env, cfg, sendToDiscord = true) {
  const heart = cfg.allianceHeart || { ...DEFAULT_HEART_CONFIG };
  const pool = Array.isArray(heart.pool) ? [...heart.pool] : [];
  if (pool.length === 0) {
    return { ok: false, error: "القائمة فارغة" };
  }

  const winIdx = Math.floor(Math.random() * pool.length);
  const winnerName = String(pool[winIdx]).trim();
  pool.splice(winIdx, 1);
  heart.pool = pool;
  heart.emptyCycleStartedAt = null;
  heart.lastEmptyAlertAt = null;
  heart.winners = Array.isArray(heart.winners) ? heart.winners : [];
  heart.winners.unshift({
    name: winnerName,
    wonAt: new Date().toISOString(),
    remainingAfterDraw: pool.length
  });
  cfg.allianceHeart = heart;

  if (sendToDiscord) {
    const tpl = heart.winTemplate || DEFAULT_HEART_CONFIG.winTemplate;
    const winText = tpl.replace(/\{name\}/g, winnerName);
    const targets = resolveTargetWebhooks(cfg, "heart", "heart_win");
    for (const targetUrl of targets) {
      await sendDiscordAlert(cfg, targetUrl, {
        id: "heart_win",
        channel: "heart",
        text: winText,
        thumbnail: heart.thumbnail || "",
        image: heart.image || ""
      });
    }
  }

  await saveConfig(env, cfg);
  return { ok: true, winner: winnerName, config: cfg };
}
