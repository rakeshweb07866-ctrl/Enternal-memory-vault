// ==========================================
// INSTANT 2-WAY MOBILE PUSH NOTIFICATION HELPER
// Separate private channels for Rakesh & Vanshika (zero API keys, zero public leaks)
// ==========================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = (() => {
  try {
    if (process.env.VERCEL || fs.existsSync('/tmp')) {
      return require('os').tmpdir() + '/vanshika_data';
    }
    return path.join(__dirname, '..', '..', 'data');
  } catch (e) {
    return require('os').tmpdir();
  }
})();

const CONFIG_FILE = path.join(DATA_DIR, 'notify_config.json');

let cachedTopics = {
  rakesh: process.env.NTFY_TOPIC || '',
  vanshika: process.env.NTFY_TOPIC_VANSHIKA || '',
  birthdayReleased: process.env.BIRTHDAY_RELEASED === 'true'
};

const recentAlertIds = new Map();

function markAlertSent(dedupeKey) {
  if (!dedupeKey) return false;
  const now = Date.now();
  for (const [k, ts] of recentAlertIds.entries()) {
    if (now - ts > 60000) recentAlertIds.delete(k);
  }
  if (recentAlertIds.has(dedupeKey)) return true;
  recentAlertIds.set(dedupeKey, now);
  return false;
}

try {
  if (fs.existsSync(CONFIG_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    if (parsed) {
      if (parsed.rakeshTopic) cachedTopics.rakesh = String(parsed.rakeshTopic).trim();
      else if (parsed.topic) cachedTopics.rakesh = String(parsed.topic).trim();
      if (parsed.vanshikaTopic) cachedTopics.vanshika = String(parsed.vanshikaTopic).trim();
      if (typeof parsed.birthdayReleased === 'boolean') cachedTopics.birthdayReleased = parsed.birthdayReleased;
    }
  }
} catch (e) {}

function isDec12OrLaterIST() {
  try {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    return (now.getMonth() === 11 && now.getDate() >= 12) || now.getFullYear() > 2026;
  } catch (e) {
    const now = new Date();
    return (now.getMonth() === 11 && now.getDate() >= 12) || now.getFullYear() > 2026;
  }
}

function getBirthdayStatus() {
  const autoDate = isDec12OrLaterIST();
  const manual = Boolean(cachedTopics.birthdayReleased || process.env.BIRTHDAY_RELEASED === 'true');
  return { released: autoDate || manual, manualOverride: manual, autoDate };
}

function setBirthdayReleased(flag) {
  cachedTopics.birthdayReleased = Boolean(flag);
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({
      rakeshTopic: cachedTopics.rakesh,
      vanshikaTopic: cachedTopics.vanshika,
      birthdayReleased: cachedTopics.birthdayReleased,
      updatedAt: new Date().toISOString()
    }, null, 2));
  } catch (e) {}
  return getBirthdayStatus();
}

function sanitizeTopic(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
}

function getNotifyTopics() {
  return {
    rakeshTopic: process.env.NTFY_TOPIC || cachedTopics.rakesh || '',
    vanshikaTopic: process.env.NTFY_TOPIC_VANSHIKA || cachedTopics.vanshika || ''
  };
}

function getNotifyTopic() {
  return getNotifyTopics().rakeshTopic;
}

function setNotifyTopics({ rakeshTopic, vanshikaTopic, topic }) {
  const cleanR = sanitizeTopic(rakeshTopic !== undefined ? rakeshTopic : topic);
  const cleanV = sanitizeTopic(vanshikaTopic);

  if (rakeshTopic !== undefined || topic !== undefined) cachedTopics.rakesh = cleanR;
  if (vanshikaTopic !== undefined) cachedTopics.vanshika = cleanV;

  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({
      rakeshTopic: cachedTopics.rakesh,
      vanshikaTopic: cachedTopics.vanshika,
      birthdayReleased: cachedTopics.birthdayReleased,
      updatedAt: new Date().toISOString()
    }, null, 2));
  } catch (e) {}
  return getNotifyTopics();
}

function setNotifyTopic(rawTopic) {
  return setNotifyTopics({ rakeshTopic: rawTopic }).rakeshTopic;
}

function resolveTargetForSender(sender) {
  const s = String(sender || '').toLowerCase();
  const topics = getNotifyTopics();
  if (s.includes('rakesh')) {
    return { targetRole: 'vanshika', topic: sanitizeTopic(topics.vanshikaTopic) };
  }
  return { targetRole: 'rakesh', topic: sanitizeTopic(topics.rakeshTopic) };
}

async function sendPhoneAlert({ title, body, tags = 'heart', priority = 'high', topicOverride = null, dedupeKey = null }) {
  try {
    if (dedupeKey && markAlertSent(dedupeKey)) return true;
    const topic = sanitizeTopic(topicOverride) || getNotifyTopic();
    if (!topic) return false;

    const cleanBody = String(body || '').slice(0, 400) || 'Open Memory Vault to see it 💖';
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 3200) : null;
    try {
      const res = await fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
        method: 'POST',
        headers: {
          'Title': String(title || 'Memory Vault Alert').replace(/[^\x20-\x7E]/g, '').trim() || 'Memory Vault Alert',
          'Priority': priority,
          'Tags': tags
        },
        body: cleanBody,
        ...(controller ? { signal: controller.signal } : {})
      });
      return res.ok;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  } catch (e) {
    return false;
  }
}

async function notifyPartnerForSender({ sender, title, body, tags = 'heart', dedupeKey = null }) {
  const { targetRole, topic } = resolveTargetForSender(sender);
  if (!topic) return false;
  const scopedDedupe = dedupeKey ? `${targetRole}:${dedupeKey}` : null;
  return sendPhoneAlert({
    title,
    body,
    tags,
    topicOverride: topic,
    dedupeKey: scopedDedupe
  });
}

module.exports = {
  getNotifyTopic,
  getNotifyTopics,
  setNotifyTopic,
  setNotifyTopics,
  getBirthdayStatus,
  setBirthdayReleased,
  resolveTargetForSender,
  sendPhoneAlert,
  notifyPartnerForSender
};
