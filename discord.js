export function isSectionEnabled(cfg, sectionId) {
  const sec = cfg.sections && cfg.sections[sectionId];
  if (!sec) return true;
  return sec.enabled !== false;
}

export function resolveTargetWebhooks(cfg, sectionId, taskId) {
  const urls = new Set();
  const chList = Array.isArray(cfg.channels) ? cfg.channels : [];

  if (taskId) {
    for (const c of chList) {
      if (c && c.enabled !== false && c.taskId && c.taskId === taskId && c.webhook) {
        urls.add(c.webhook.trim());
      }
    }
  }

  if (urls.size === 0) {
    for (const c of chList) {
      if (c && c.enabled !== false && (!c.taskId || c.taskId === "") && c.sectionId === sectionId && c.webhook) {
        urls.add(c.webhook.trim());
      }
    }
  }

  if (urls.size === 0 && cfg.webhooks) {
    const fallback = cfg.webhooks[sectionId] || cfg.webhooks.default || "";
    if (fallback) urls.add(fallback.trim());
  }

  return Array.from(urls).filter(u => u.startsWith("http"));
}

export function resolveHeartEmptyAlertWebhooks(cfg, heart) {
  const chList = Array.isArray(cfg.channels) ? cfg.channels : [];
  if (heart && heart.emptyAlertChannelId) {
    const found = chList.find(c => c && c.id === heart.emptyAlertChannelId && c.webhook && c.enabled !== false);
    if (found && found.webhook.trim().startsWith("http")) {
      return [found.webhook.trim()];
    }
  }
  return resolveTargetWebhooks(cfg, "heart", "heart_empty");
}

function parseDataUrl(val) {
  if (!val || typeof val !== "string" || !val.startsWith("data:")) return null;
  const match = val.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  const mime = match[1];
  const b64 = match[2];
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  const ext = (mime.split("/")[1] || "png").split("+")[0].replace(/[^a-zA-Z0-9]/g, "") || "png";
  return { mime, bytes, ext };
}

export async function sendDiscordAlert(cfg, webhookUrl, item) {
  if (!webhookUrl || !webhookUrl.startsWith("http")) return;
  const sec = (cfg.sections && cfg.sections[item.channel]) || {
    title: `📢 ${item.name || item.channel || "تنبيه"}`,
    color: 0xF1C40F,
    thumbnail: "",
    image: ""
  };

  const rawThumb = (item.thumbnail && item.thumbnail.trim()) ? item.thumbnail.trim() : (sec.thumbnail || "");
  const rawImage = (item.image && item.image.trim()) ? item.image.trim() : (sec.image || "");

  const embed = {
    title: sec.title || `📢 ${sec.name || item.channel || "تنبيه"}`,
    description: item.text || "",
    color: Number(sec.color) || 0xF1C40F
  };

  const formData = new FormData();
  let hasFiles = false;
  let fileIndex = 0;

  const thumbFile = parseDataUrl(rawThumb);
  if (thumbFile) {
    const fname = `thumb_${fileIndex++}.${thumbFile.ext}`;
    formData.append(`files[${fileIndex - 1}]`, new Blob([thumbFile.bytes], { type: thumbFile.mime }), fname);
    embed.thumbnail = { url: `attachment://${fname}` };
    hasFiles = true;
  } else if (rawThumb && rawThumb.startsWith("http")) {
    embed.thumbnail = { url: rawThumb };
  }

  const imgFile = parseDataUrl(rawImage);
  if (imgFile) {
    const fname = `image_${fileIndex++}.${imgFile.ext}`;
    formData.append(`files[${fileIndex - 1}]`, new Blob([imgFile.bytes], { type: imgFile.mime }), fname);
    embed.image = { url: `attachment://${fname}` };
    hasFiles = true;
  } else if (rawImage && rawImage.startsWith("http")) {
    embed.image = { url: rawImage };
  }

  const payload = {
    content: "@everyone",
    allowed_mentions: { parse: ["everyone"] },
    embeds: [embed]
  };

  if (hasFiles) {
    formData.append("payload_json", JSON.stringify(payload));
    await fetch(webhookUrl, { method: "POST", body: formData });
  } else {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  }
}
