// ==========================================
// 12 DECEMBER BIRTHDAY VISIBILITY CONTROLLER
// Auto-unlocks on 12 Dec IST, or via Admin / local config toggle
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

let birthdayReleased = process.env.BIRTHDAY_RELEASED === 'true';

try {
  if (fs.existsSync(CONFIG_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    if (parsed && typeof parsed.birthdayReleased === 'boolean') {
      birthdayReleased = parsed.birthdayReleased;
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
  const manual = Boolean(birthdayReleased || process.env.BIRTHDAY_RELEASED === 'true');
  return { released: autoDate || manual, manualOverride: manual, autoDate };
}

function setBirthdayReleased(flag) {
  birthdayReleased = Boolean(flag);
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
  setBirthdayReleased
};
