const STORAGE_KEY = 'poipoi-game:locale';

export const STRINGS = {
  en: {
    'menu.start': 'START',
    'menu.mute': 'Mute',
    'menu.unmute': 'Unmute',
    'menu.language': 'Language',
    'charselect.title': 'CHOOSE YOUR CHARACTER',
    'charselect.confirm': 'CONFIRM',
    'hud.lives': 'LIVES',
    'hud.pause': 'PAUSE',
    'pause.resume': 'Resume',
    'pause.restart': 'Restart Stage',
    'pause.quit': 'Quit to Menu',
    'gameover.title': 'GAME OVER',
    'gameover.snacks': 'Snacks collected: {{count}}',
    'gameover.retry': 'RETRY',
    'gameover.menu': 'MENU',
    'win.title': 'POIPOI ADVENTURE COMPLETE!',
    'win.total': 'Total Snacks: {{count}}',
    'win.highscore': 'High Score: {{score}}',
    'win.newbest': 'NEW BEST!',
    'win.share': 'Share My Score',
    'win.copied': 'Copied to clipboard!',
    'win.menu': 'MENU',
    'stage.complete': 'STAGE CLEAR!',
    'stage.bonus': 'Bonus: +{{bonus}}'
  },
  id: {
    'menu.start': 'MULAI',
    'menu.mute': 'Bisukan',
    'menu.unmute': 'Aktifkan Suara',
    'menu.language': 'Bahasa',
    'charselect.title': 'PILIH KARAKTER',
    'charselect.confirm': 'KONFIRMASI',
    'hud.lives': 'NYAWA',
    'hud.pause': 'JEDA',
    'pause.resume': 'Lanjut',
    'pause.restart': 'Mulai Ulang Stage',
    'pause.quit': 'Keluar ke Menu',
    'gameover.title': 'GAME OVER',
    'gameover.snacks': 'Snack dikumpulkan: {{count}}',
    'gameover.retry': 'COBA LAGI',
    'gameover.menu': 'MENU',
    'win.title': 'PETUALANGAN POIPOI SELESAI!',
    'win.total': 'Total Snack: {{count}}',
    'win.highscore': 'Skor Tertinggi: {{score}}',
    'win.newbest': 'REKOR BARU!',
    'win.share': 'Bagikan Skor',
    'win.copied': 'Disalin ke clipboard!',
    'win.menu': 'MENU',
    'stage.complete': 'STAGE SELESAI!',
    'stage.bonus': 'Bonus: +{{bonus}}'
  }
};

let currentLocale = 'en';

function loadInitial() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'id') currentLocale = stored;
  } catch (e) { /* ignore */ }
}
loadInitial();

export function getLocale() {
  return currentLocale;
}

export function setLocale(locale) {
  if (locale !== 'en' && locale !== 'id') return;
  currentLocale = locale;
  try { localStorage.setItem(STORAGE_KEY, locale); } catch (e) { /* ignore */ }
}

export function t(key, vars = {}) {
  const dict = STRINGS[currentLocale] || STRINGS.en;
  let str = dict[key] || STRINGS.en[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{{${k}}}`, String(v));
  }
  return str;
}
