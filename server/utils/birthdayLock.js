// ==========================================
// 12 DECEMBER BIRTHDAY VISIBILITY CONTROLLER
// Strictly locked until 11 Dec 2026 11:59:59 PM IST (unlocks 12 Dec 00:00:00 AM IST)
// ==========================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = (() => {
  try {
    if (process.env.VERCEL) {
      return require('os').tmpdir() + '/vanshika_data';
    }
    return path.join(__dirname, '..', '..', 'data');
  } catch (e) {
    return require('os').tmpdir();
  }
})();

const CONFIG_FILE = path.join(DATA_DIR, 'birthday_config.json');

// 12 December 2026 00:00:00 IST == 11 December 2026 18:30:00 UTC
const DEC_12_MIDNIGHT_IST_UTC_MS = Date.UTC(2026, 11, 11, 18, 30, 0);

function readPersistedFlag() {
  let flag = process.env.BIRTHDAY_RELEASED === 'true';
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      if (parsed && typeof parsed.birthdayReleased === 'boolean') {
        flag = parsed.birthdayReleased;
      }
    }
  } catch (e) {}
  return flag;
}

function isDec12OrLaterIST(nowMs) {
  const t = typeof nowMs === 'number' ? nowMs : Date.now();
  return t >= DEC_12_MIDNIGHT_IST_UTC_MS;
}

function getBirthdayStatus() {
  const autoDate = isDec12OrLaterIST();
  const manual = Boolean(readPersistedFlag() || process.env.BIRTHDAY_RELEASED === 'true');
  return { released: autoDate || manual, manualOverride: manual, autoDate, lockV: 2 };
}

function setBirthdayReleased(flag) {
  const birthdayReleased = Boolean(flag);
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({
      birthdayReleased,
      updatedAt: new Date().toISOString()
    }, null, 2));
  } catch (e) {}
  return getBirthdayStatus();
}

module.exports = {
  getBirthdayStatus,
  setBirthdayReleased,
  isDec12OrLaterIST,
  DEC_12_MIDNIGHT_IST_UTC_MS
};
