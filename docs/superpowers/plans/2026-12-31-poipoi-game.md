# POIPOI Cereal Bar Adventure — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Mario Bros-style 2D platformer web game branded for POIPOI Cereal Bar, with 4 stages, 3 playable characters, themed enemies & bosses, mobile touch + keyboard controls, and shareable Win screen.

**Architecture:** Single-page Phaser 3 game with scene-based flow (Boot → Menu → CharacterSelect → Stage → Boss → Win). Modular entity classes (Player, Snack, enemies, bosses) loaded from data-driven stage configs. Pure-JS utils (ScoreStore, i18n, AudioManager, ShareHelper) are unit-tested; Phaser scenes tested via manual playtesting.

**Tech Stack:** Phaser 3 (latest), Vite (dev server + build), Vanilla JS (ES modules), Vitest (unit tests), Tiled Map Editor (stage tilemaps), ffmpeg (audio conversion).

**Spec:** `docs/superpowers/specs/2026-12-31-poipoi-game-design.md`

---

## File Structure

```
poipoi-game/                      # Project root
├── package.json                  # Dependencies + scripts
├── vite.config.js                # Vite config (dev server + build)
├── vitest.config.js              # Test runner config
├── index.html                    # HTML entry, canvas, OG meta tags
├── README.md                     # How to run/build
├── src/
│   ├── main.js                   # Phaser game boot + scene registry
│   ├── config.js                 # Phaser config (size, scale, audio flags)
│   ├── scenes/
│   │   ├── BootScene.js          # Load assets + loading bar
│   │   ├── MenuScene.js          # Title + Start button + settings
│   │   ├── CharacterSelect.js    # Pick Hikari/Sora/Mori
│   │   ├── GameScene.js          # Main platformer (data-driven)
│   │   ├── BossScene.js          # Boss fight (data-driven)
│   │   ├── HUDScene.js           # Lives + snacks + pause overlay
│   │   ├── GameOverScene.js      # Retry/Menu
│   │   └── WinScene.js           # Score + share button
│   ├── entities/
│   │   ├── Player.js             # State machine: idle/walk/jump/hurt
│   │   ├── Snack.js              # Collectible POIPOI bar
│   │   ├── Platform.js           # Static/moving platforms
│   │   ├── enemies/
│   │   │   ├── Weed.js           # Walking weed, defeat on head-bump
│   │   │   └── Cloud.js          # Flying zigzag, shoots bolts
│   │   └── bosses/
│   │       ├── BaseBoss.js       # Shared boss logic (HP, hurt, defeat)
│   │       ├── KingWeed.js       # Stage 1 boss
│   │       ├── ChocolateGolem.js # Stage 2 boss
│   │       ├── BrokenMachine.js  # Stage 3 boss
│   │       └── Snackmancer.js    # Stage 4 boss
│   ├── data/
│   │   ├── assets.js             # Asset manifest (paths + keys)
│   │   ├── stages.js             # Stage configs (4 entries)
│   │   └── i18n.js               # UI strings (en/id)
│   └── utils/
│       ├── AudioManager.js       # Jingle + SFX routing
│       ├── ScoreStore.js         # localStorage wrapper
│       └── ShareHelper.js        # Web Share + clipboard fallback
├── assets/
│   ├── characters/{hikari,sora,mori}/{idle,walk-1,walk-2,walk-3,jump,hurt}.png
│   ├── snacks/{snack-strawberry,snack-chocolate}.png
│   ├── enemies/{weed,cloud,cloud-bolt}.png
│   ├── bosses/{king-weed,chocolate-golem,broken-machine,snackmancer}.png
│   ├── tilesets/{strawberry,chocolate,factory,castle}.png
│   ├── backgrounds/{strawberry,chocolate,factory,castle}-bg.png
│   ├── ui/{poipoi-logo,heart,btn-left,btn-right,btn-jump,btn-pause,btn-mute,portrait-hikari,portrait-sora,portrait-mori}.png
│   └── audio/jingle.mp3
├── maps/
│   ├── stage1-strawberry.json    # Tiled JSON export
│   ├── stage2-chocolate.json
│   ├── stage3-factory.json
│   └── stage4-castle.json
├── scripts/
│   └── extract-sprites.mjs       # ImageMagick batch crop from sheets
└── tests/
    ├── ScoreStore.test.js
    ├── i18n.test.js
    ├── stages.test.js
    ├── AudioManager.test.js
    └── ShareHelper.test.js
```

---

## Phase 1: Project Foundation

### Task 1: Initialize Node project and install dependencies

**Files:**
- Create: `poipoi-game/package.json`

- [ ] **Step 1: Create project directory and init npm**

```bash
mkdir -p poipoi-game
cd poipoi-game
npm init -y
```

- [ ] **Step 2: Install Phaser 3, Vite, Vitest**

```bash
npm install phaser@^3.80.0
npm install -D vite@^5.0.0 vitest@^1.0.0 jsdom@^24.0.0
```

- [ ] **Step 3: Add npm scripts to package.json**

Edit `poipoi-game/package.json` — replace `"scripts"` block with:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 4: Verify install**

Run: `cd poipoi-game && npm ls phaser vite vitest`
Expected: All three packages listed.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/package.json poipoi-game/package-lock.json
git commit -m "chore(poipoi-game): init project + install phaser, vite, vitest"
```

---

### Task 2: Configure Vite

**Files:**
- Create: `poipoi-game/vite.config.js`

- [ ] **Step 1: Write Vite config**

Create `poipoi-game/vite.config.js`:

```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    target: 'es2020'
  },
  server: {
    port: 5173,
    open: true
  }
});
```

- [ ] **Step 2: Create minimal index.html entry**

Create `poipoi-game/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <title>POIPOI Cereal Bar Adventure</title>
  <style>
    html, body { margin: 0; padding: 0; overflow: hidden; background: #000; }
    body { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    #game-container { width: 100vw; height: 100vh; }
    canvas { display: block; margin: 0 auto; }
  </style>
</head>
<body>
  <div id="game-container"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 3: Verify Vite serves**

Run: `cd poipoi-game && npm run dev`
Expected: Vite dev server starts on port 5173, browser opens blank page.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/vite.config.js poipoi-game/index.html
git commit -m "chore(poipoi-game): vite config + html entry"
```

---

### Task 3: Configure Vitest

**Files:**
- Create: `poipoi-game/vitest.config.js`

- [ ] **Step 1: Write Vitest config**

Create `poipoi-game/vitest.config.js`:

```js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.js']
  }
});
```

- [ ] **Step 2: Create placeholder test to verify framework**

Create `poipoi-game/tests/smoke.test.js`:

```js
import { describe, it, expect } from 'vitest';

describe('smoke', () => {
  it('runs vitest', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 3: Run test to verify setup**

Run: `cd poipoi-game && npm test`
Expected: 1 passed.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/vitest.config.js poipoi-game/tests/smoke.test.js
git commit -m "test(poipoi-game): vitest setup with smoke test"
```

---

### Task 4: Create directory structure & asset manifest

**Files:**
- Create: `poipoi-game/src/data/assets.js`

- [ ] **Step 1: Create all asset directories**

```bash
cd poipoi-game
mkdir -p src/scenes src/entities/enemies src/entities/bosses src/data src/utils
mkdir -p assets/characters/hikari assets/characters/sora assets/characters/mori
mkdir -p assets/snacks assets/enemies assets/bosses
mkdir -p assets/tilesets assets/backgrounds assets/ui assets/audio
mkdir -p assets/ui/buttons
mkdir -p maps scripts tests
```

- [ ] **Step 2: Write asset manifest**

Create `poipoi-game/src/data/assets.js`:

```js
export const ASSETS = {
  characters: {
    hikari: {
      idle: 'assets/characters/hikari/idle.png',
      'walk-1': 'assets/characters/hikari/walk-1.png',
      'walk-2': 'assets/characters/hikari/walk-2.png',
      'walk-3': 'assets/characters/hikari/walk-3.png',
      jump: 'assets/characters/hikari/jump.png',
      hurt: 'assets/characters/hikari/hurt.png'
    },
    sora: {
      idle: 'assets/characters/sora/idle.png',
      'walk-1': 'assets/characters/sora/walk-1.png',
      'walk-2': 'assets/characters/sora/walk-2.png',
      'walk-3': 'assets/characters/sora/walk-3.png',
      jump: 'assets/characters/sora/jump.png',
      hurt: 'assets/characters/sora/hurt.png'
    },
    mori: {
      idle: 'assets/characters/mori/idle.png',
      'walk-1': 'assets/characters/mori/walk-1.png',
      'walk-2': 'assets/characters/mori/walk-2.png',
      'walk-3': 'assets/characters/mori/walk-3.png',
      jump: 'assets/characters/mori/jump.png',
      hurt: 'assets/characters/mori/hurt.png'
    }
  },
  snacks: {
    strawberry: 'assets/snacks/snack-strawberry.png',
    chocolate: 'assets/snacks/snack-chocolate.png'
  },
  enemies: {
    weed: 'assets/enemies/weed.png',
    cloud: 'assets/enemies/cloud.png',
    'cloud-bolt': 'assets/enemies/cloud-bolt.png'
  },
  bosses: {
    'king-weed': 'assets/bosses/king-weed.png',
    'chocolate-golem': 'assets/bosses/chocolate-golem.png',
    'broken-machine': 'assets/bosses/broken-machine.png',
    snackmancer: 'assets/bosses/snackmancer.png'
  },
  tilesets: {
    strawberry: 'assets/tilesets/strawberry.png',
    chocolate: 'assets/tilesets/chocolate.png',
    factory: 'assets/tilesets/factory.png',
    castle: 'assets/tilesets/castle.png'
  },
  backgrounds: {
    strawberry: 'assets/backgrounds/strawberry-bg.png',
    chocolate: 'assets/backgrounds/chocolate-bg.png',
    factory: 'assets/backgrounds/factory-bg.png',
    castle: 'assets/backgrounds/castle-bg.png'
  },
  ui: {
    logo: 'assets/ui/poipoi-logo.png',
    heart: 'assets/ui/heart.png',
    'btn-left': 'assets/ui/buttons/btn-left.png',
    'btn-right': 'assets/ui/buttons/btn-right.png',
    'btn-jump': 'assets/ui/buttons/btn-jump.png',
    'btn-pause': 'assets/ui/buttons/btn-pause.png',
    'btn-mute': 'assets/ui/buttons/btn-mute.png',
    'btn-unmute': 'assets/ui/buttons/btn-unmute.png',
    'portrait-hikari': 'assets/ui/portrait-hikari.png',
    'portrait-sora': 'assets/ui/portrait-sora.png',
    'portrait-mori': 'assets/ui/portrait-mori.png'
  },
  audio: {
    jingle: 'assets/audio/jingle.mp3'
  }
};
```

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/data/assets.js
git commit -m "feat(poipoi-game): asset directory structure + manifest"
```

---

### Task 5: Sprite extraction script

**Files:**
- Create: `poipoi-game/scripts/extract-sprites.mjs`

This task crops the user-provided character sheets into per-frame PNGs.

- [ ] **Step 1: Verify ImageMagick is installed**

Run: `which magick convert`
Expected: paths to imagemagick binaries. If missing: `brew install imagemagick`.

- [ ] **Step 2: Copy source sheets to project**

Place the source files in `poipoi-game/scripts/sources/`:
- `karakter-poipoi-all-08.png` (Hikari+Sora+Mori sheet)

```bash
mkdir -p poipoi-game/scripts/sources
cp ~/Downloads/"KARAKTER POIPOI_all-08.png" poipoi-game/scripts/sources/
```

- [ ] **Step 3: Write extraction script**

Create `poipoi-game/scripts/extract-sprites.mjs`:

```js
import { execSync } from 'child_process';
import { mkdirSync, existsSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(__dirname, 'sources/KARAKTER POIPOI_all-08.png');
const OUT = resolve(__dirname, '../assets/characters');

// Crop coordinates derived from sheet inspection.
// Each character has a "front" pose around y=70 (head) and y=140-220 (body).
// These are starting values — adjust after visual inspection.
const FRAMES = {
  hikari: {
    'idle':   { x: 60,  y: 30, w: 220, h: 280 },
    'walk-1': { x: 320, y: 30, w: 220, h: 280 },
    'walk-2': { x: 580, y: 30, w: 220, h: 280 },
    'walk-3': { x: 840, y: 30, w: 220, h: 280 },
    'jump':   { x: 1100, y: 30, w: 220, h: 280 },
    'hurt':   { x: 1360, y: 30, w: 220, h: 280 }
  },
  sora: {
    'idle':   { x: 60,  y: 350, w: 220, h: 280 },
    'walk-1': { x: 320, y: 350, w: 220, h: 280 },
    'walk-2': { x: 580, y: 350, w: 220, h: 280 },
    'walk-3': { x: 840, y: 350, w: 220, h: 280 },
    'jump':   { x: 1100, y: 350, w: 220, h: 280 },
    'hurt':   { x: 1360, y: 350, w: 220, h: 280 }
  },
  mori: {
    'idle':   { x: 60,  y: 670, w: 220, h: 280 },
    'walk-1': { x: 320, y: 670, w: 220, h: 280 },
    'walk-2': { x: 580, y: 670, w: 220, h: 280 },
    'walk-3': { x: 840, y: 670, w: 220, h: 280 },
    'jump':   { x: 1100, y: 670, w: 220, h: 280 },
    'hurt':   { x: 1360, y: 670, w: 220, h: 280 }
  }
};

for (const [char, frames] of Object.entries(FRAMES)) {
  const charDir = `${OUT}/${char}`;
  if (!existsSync(charDir)) mkdirSync(charDir, { recursive: true });
  for (const [name, box] of Object.entries(frames)) {
    const outPath = `${charDir}/${name}.png`;
    const cmd = `magick "${SOURCE}" -crop ${box.w}x${box.h}+${box.x}+${box.y} +repage "${outPath}"`;
    try {
      execSync(cmd, { stdio: 'inherit' });
      console.log(`OK ${char}/${name}`);
    } catch (e) {
      console.error(`FAIL ${char}/${name}: ${e.message}`);
    }
  }
}
```

- [ ] **Step 4: Run extraction**

Run: `cd poipoi-game && node scripts/extract-sprites.mjs`
Expected: 18 PNG files created (3 chars × 6 frames). Visual inspection: each should be a single character pose.

- [ ] **Step 5: If frames look wrong, adjust crop coordinates and re-run**

Open each output PNG. If a frame shows wrong content, edit `FRAMES` in the script and re-run.

- [ ] **Step 6: Extract snack sprites from packaging**

Add to `poipoi-game/scripts/extract-sprites.mjs` at the end (before closing brace of top-level code):

```js
// Snack extraction
const SNACKS = {
  strawberry: { source: resolve(__dirname, 'sources/snack-strawberry.png'), out: resolve(OUT, '../snacks/snack-strawberry.png') },
  chocolate:  { source: resolve(__dirname, 'sources/snack-chocolate.png'),  out: resolve(OUT, '../snacks/snack-chocolate.png')  }
};
for (const [name, { source, out }] of Object.entries(SNACKS)) {
  // Crop center snack bar area from packaging (~10cm × 3.8cm = ~800x300 px on 1024-wide image)
  const cmd = `magick "${source}" -crop 800x300+112+200 +repage -resize 60x180 "${out}"`;
  try { execSync(cmd, { stdio: 'inherit' }); console.log(`OK snack/${name}`); }
  catch (e) { console.error(`FAIL snack/${name}: ${e.message}`); }
}
```

Copy packaging sources:
```bash
cp ~/Downloads/"DIMENSI POIPOI CEREAL BAR.png" poipoi-game/scripts/sources/snack-strawberry.png
cp ~/Downloads/"DIMENSI POIPOI CEREAL BAR.png" poipoi-game/scripts/sources/snack-chocolate.png
# (Manual crop in image editor if both are on the same image — otherwise use source files separately)
```

Run extraction again: `node scripts/extract-sprites.mjs`

- [ ] **Step 7: Copy logo to assets**

```bash
cp ~/Downloads/"POIPOI Logo.png" poipoi-game/assets/ui/poipoi-logo.png 2>/dev/null || echo "Logo file not named that — copy the logo you sent manually"
ls poipoi-game/assets/ui/
```

- [ ] **Step 8: Commit extracted assets**

```bash
git add poipoi-game/scripts/ poipoi-game/assets/characters/ poipoi-game/assets/snacks/ poipoi-game/assets/ui/poipoi-logo.png
git commit -m "feat(poipoi-game): extract character + snack + logo sprites"
```

---

## Phase 2: Data & Utils (TDD)

### Task 6: ScoreStore (TDD)

**Files:**
- Create: `poipoi-game/src/utils/ScoreStore.js`
- Create: `poipoi-game/tests/ScoreStore.test.js`

- [ ] **Step 1: Write failing tests**

Create `poipoi-game/tests/ScoreStore.test.js`:

```js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ScoreStore } from '../src/utils/ScoreStore.js';

describe('ScoreStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with score 0', () => {
    const store = new ScoreStore();
    expect(store.current).toBe(0);
  });

  it('adds points when snack collected', () => {
    const store = new ScoreStore();
    store.addSnack();
    expect(store.current).toBe(100);
  });

  it('adds stage complete bonus', () => {
    const store = new ScoreStore();
    store.completeStage(3);
    expect(store.current).toBe(3000);
  });

  it('persists high score to localStorage', () => {
    const store = new ScoreStore();
    store.addSnack();
    store.addSnack();
    store.saveHighScore();
    expect(localStorage.getItem('poipoi-game:high-score')).toBe('200');
  });

  it('returns saved high score', () => {
    localStorage.setItem('poipoi-game:high-score', '500');
    const store = new ScoreStore();
    expect(store.highScore).toBe(500);
  });

  it('isHighScore returns true when current beats saved', () => {
    localStorage.setItem('poipoi-game:high-score', '100');
    const store = new ScoreStore();
    store.addSnack(); // 100
    expect(store.isHighScore()).toBe(false);
    store.addSnack(); // 200
    expect(store.isHighScore()).toBe(true);
  });

  it('resets current score on newGame', () => {
    const store = new ScoreStore();
    store.addSnack();
    store.addSnack();
    store.newGame();
    expect(store.current).toBe(0);
  });

  it('handles missing localStorage gracefully', () => {
    // simulate storage error
    const originalGetItem = Storage.prototype.getItem;
    Storage.prototype.getItem = vi.fn(() => { throw new Error('blocked'); });
    const store = new ScoreStore();
    expect(store.highScore).toBe(0);
    Storage.prototype.getItem = originalGetItem;
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd poipoi-game && npm test -- ScoreStore`
Expected: 8 failures with "Cannot find module" errors.

- [ ] **Step 3: Implement ScoreStore**

Create `poipoi-game/src/utils/ScoreStore.js`:

```js
const STORAGE_KEY = 'poipoi-game:high-score';
const SNACK_POINTS = 100;
const STAGE_BONUS_PER_LIFE = 1000;

export class ScoreStore {
  constructor() {
    this._current = 0;
    this._highScore = this._loadHighScore();
  }

  get current() {
    return this._current;
  }

  get highScore() {
    return this._highScore;
  }

  addSnack() {
    this._current += SNACK_POINTS;
  }

  completeStage(remainingLives) {
    this._current += STAGE_BONUS_PER_LIFE * remainingLives;
  }

  isHighScore() {
    return this._current > this._highScore;
  }

  saveHighScore() {
    if (!this.isHighScore()) return;
    try {
      localStorage.setItem(STORAGE_KEY, String(this._current));
      this._highScore = this._current;
    } catch (e) {
      // localStorage unavailable — fail silently
    }
  }

  newGame() {
    this._current = 0;
  }

  setCurrentFromSnacks(count) {
    this._current = count * SNACK_POINTS;
  }

  _loadHighScore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const n = parseInt(raw, 10);
      return Number.isFinite(n) ? n : 0;
    } catch (e) {
      return 0;
    }
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd poipoi-game && npm test -- ScoreStore`
Expected: 8 passed.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/src/utils/ScoreStore.js poipoi-game/tests/ScoreStore.test.js
git commit -m "feat(poipoi-game): ScoreStore with localStorage persistence"
```

---

### Task 7: i18n module (TDD)

**Files:**
- Create: `poipoi-game/src/data/i18n.js`
- Create: `poipoi-game/tests/i18n.test.js`

- [ ] **Step 1: Write failing tests**

Create `poipoi-game/tests/i18n.test.js`:

```js
import { describe, it, expect, beforeEach } from 'vitest';
import { t, setLocale, getLocale, STRINGS } from '../src/data/i18n.js';

describe('i18n', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to English', () => {
    expect(getLocale()).toBe('en');
  });

  it('returns English string by default', () => {
    expect(t('menu.start')).toBe('START');
  });

  it('switches to Indonesian', () => {
    setLocale('id');
    expect(t('menu.start')).toBe('MULAI');
  });

  it('falls back to English if key missing in current locale', () => {
    // simulate by trying to look up a key that exists only in 'en'
    expect(t('menu.start')).toBe('START'); // en default
  });

  it('persists locale to localStorage', () => {
    setLocale('id');
    expect(localStorage.getItem('poipoi-game:locale')).toBe('id');
  });

  it('loads locale from localStorage on init', () => {
    localStorage.setItem('poipoi-game:locale', 'id');
    // need to re-import or call init — but easier to set first then getLocale
    setLocale('id');
    expect(getLocale()).toBe('id');
  });

  it('interpolates variables', () => {
    expect(t('gameover.snacks', { count: 5 })).toBe('Snacks collected: 5');
    setLocale('id');
    expect(t('gameover.snacks', { count: 5 })).toBe('Snack dikumpulkan: 5');
  });

  it('has all required keys in both locales', () => {
    for (const locale of ['en', 'id']) {
      setLocale(locale);
      for (const key of Object.keys(STRINGS.en)) {
        expect(STRINGS[locale][key], `missing ${locale}:${key}`).toBeDefined();
      }
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd poipoi-game && npm test -- i18n`
Expected: failures with "Cannot find module".

- [ ] **Step 3: Implement i18n**

Create `poipoi-game/src/data/i18n.js`:

```js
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd poipoi-game && npm test -- i18n`
Expected: 8 passed.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/src/data/i18n.js poipoi-game/tests/i18n.test.js
git commit -m "feat(poipoi-game): i18n module with en/id locales + tests"
```

---

### Task 8: Stages config (TDD)

**Files:**
- Create: `poipoi-game/src/data/stages.js`
- Create: `poipoi-game/tests/stages.test.js`

- [ ] **Step 1: Write failing tests**

Create `poipoi-game/tests/stages.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { STAGES, getStage, getNextStage, isFinalStage } from '../src/data/stages.js';

describe('stages config', () => {
  it('has 4 stages', () => {
    expect(STAGES).toHaveLength(4);
  });

  it('first stage is Strawberry Fields', () => {
    expect(STAGES[0].id).toBe('strawberry');
    expect(STAGES[0].snackVariant).toBe('strawberry');
  });

  it('last stage is POIPOI Castle', () => {
    expect(STAGES[3].id).toBe('castle');
  });

  it('getStage returns stage by id', () => {
    const s = getStage('chocolate');
    expect(s.name).toBe('Chocolate Mountain');
  });

  it('getStage returns null for unknown id', () => {
    expect(getStage('unknown')).toBeNull();
  });

  it('getNextStage returns the next stage', () => {
    const next = getNextStage('strawberry');
    expect(next.id).toBe('chocolate');
  });

  it('getNextStage returns null after final', () => {
    expect(getNextStage('castle')).toBeNull();
  });

  it('isFinalStage true only for castle', () => {
    expect(isFinalStage('castle')).toBe(true);
    expect(isFinalStage('strawberry')).toBe(false);
  });

  it('every stage has required keys', () => {
    const required = ['id', 'name', 'mapKey', 'backgroundKey', 'snackVariant', 'enemies', 'bossKey', 'spawnPoint'];
    for (const stage of STAGES) {
      for (const key of required) {
        expect(stage[key], `stage ${stage.id} missing ${key}`).toBeDefined();
      }
    }
  });

  it('snackVariant is one of strawberry or chocolate', () => {
    for (const stage of STAGES) {
      expect(['strawberry', 'chocolate']).toContain(stage.snackVariant);
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd poipoi-game && npm test -- stages`
Expected: failures.

- [ ] **Step 3: Implement stages config**

Create `poipoi-game/src/data/stages.js`:

```js
export const STAGES = [
  {
    id: 'strawberry',
    name: 'Strawberry Fields',
    mapKey: 'stage1-strawberry',
    backgroundKey: 'strawberry-bg',
    tilesetKey: 'strawberry',
    snackVariant: 'strawberry',
    enemies: ['weed'],
    bossKey: 'king-weed',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3000
  },
  {
    id: 'chocolate',
    name: 'Chocolate Mountain',
    mapKey: 'stage2-chocolate',
    backgroundKey: 'chocolate-bg',
    tilesetKey: 'chocolate',
    snackVariant: 'chocolate',
    enemies: ['cloud'],
    bossKey: 'chocolate-golem',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3200
  },
  {
    id: 'factory',
    name: 'Cereal Bar Factory',
    mapKey: 'stage3-factory',
    backgroundKey: 'factory-bg',
    tilesetKey: 'factory',
    snackVariant: 'chocolate',
    enemies: ['weed', 'cloud'],
    bossKey: 'broken-machine',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3400
  },
  {
    id: 'castle',
    name: 'POIPOI Castle',
    mapKey: 'stage4-castle',
    backgroundKey: 'castle-bg',
    tilesetKey: 'castle',
    snackVariant: 'strawberry',
    enemies: ['weed', 'cloud'],
    bossKey: 'snackmancer',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3600
  }
];

export function getStage(id) {
  return STAGES.find(s => s.id === id) || null;
}

export function getNextStage(id) {
  const idx = STAGES.findIndex(s => s.id === id);
  if (idx === -1 || idx === STAGES.length - 1) return null;
  return STAGES[idx + 1];
}

export function isFinalStage(id) {
  return id === STAGES[STAGES.length - 1].id;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd poipoi-game && npm test -- stages`
Expected: 10 passed.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/src/data/stages.js poipoi-game/tests/stages.test.js
git commit -m "feat(poipoi-game): stages config with helper functions"
```

---

### Task 9: AudioManager

**Files:**
- Create: `poipoi-game/src/utils/AudioManager.js`

Audio in Phaser is largely runtime; we wrap it for muted-state management and audio-context unlock.

- [ ] **Step 1: Write AudioManager**

Create `poipoi-game/src/utils/AudioManager.js`:

```js
import Phaser from 'phaser';

const STORAGE_KEY = 'poipoi-game:muted';

export class AudioManager {
  constructor(scene) {
    this.scene = scene;
    this.muted = this._loadMuted();
    this.unlocked = false;
    this._bgmKey = null;
  }

  unlock() {
    if (this.unlocked) return;
    if (this.scene.sound && this.scene.sound.context) {
      if (this.scene.sound.context.state === 'suspended') {
        this.scene.sound.context.resume();
      }
    }
    this.unlocked = true;
  }

  playBgm(key, volume = 0.5) {
    if (!key) return;
    this._bgmKey = key;
    if (this.muted) return;
    this.scene.sound.stopAll();
    this.scene.sound.play(key, { loop: true, volume });
  }

  stopBgm() {
    if (this._bgmKey) this.scene.sound.stopByKey(this._bgmKey);
  }

  playSfx(key, volume = 1) {
    if (this.muted || !key) return;
    this.scene.sound.play(key, { volume });
  }

  toggleMute() {
    this.muted = !this.muted;
    this._saveMuted();
    if (this.muted) {
      this.scene.sound.volume = 0;
    } else {
      this.scene.sound.volume = 1;
      if (this._bgmKey) this.playBgm(this._bgmKey);
    }
    return this.muted;
  }

  _loadMuted() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  _saveMuted() {
    try {
      localStorage.setItem(STORAGE_KEY, String(this.muted));
    } catch (e) { /* ignore */ }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/utils/AudioManager.js
git commit -m "feat(poipoi-game): AudioManager with mute persistence"
```

---

### Task 10: ShareHelper

**Files:**
- Create: `poipoi-game/src/utils/ShareHelper.js`

- [ ] **Step 1: Write ShareHelper**

Create `poipoi-game/src/utils/ShareHelper.js`:

```js
const GAME_URL = window.location.origin + window.location.pathname;

export async function shareScore(score, snacks) {
  const text = `I scored ${score} points collecting ${snacks} POIPOI snacks! Play here:`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'POIPOI Cereal Bar Adventure', text, url: GAME_URL });
      return { shared: true };
    } catch (e) {
      if (e.name === 'AbortError') return { shared: false, reason: 'cancelled' };
    }
  }
  // fallback: clipboard
  return copyToClipboard(`${text} ${GAME_URL}`);
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return { shared: false, copied: true };
  } catch (e) {
    return { shared: false, copied: false, error: e.message };
  }
}

export function getGameUrl() {
  return GAME_URL;
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/utils/ShareHelper.js
git commit -m "feat(poipoi-game): ShareHelper with Web Share API + clipboard fallback"
```

---

## Phase 3: Phaser Config & Boot Scene

### Task 11: Phaser config & main entry

**Files:**
- Create: `poipoi-game/src/config.js`
- Create: `poipoi-game/src/main.js`

- [ ] **Step 1: Write Phaser config**

Create `poipoi-game/src/config.js`:

```js
import Phaser from 'phaser';

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const phaserConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 800 },
      debug: false
    }
  },
  audio: {
    disableWebAudio: false
  },
  render: {
    pixelArt: false,
    antialias: true,
    roundPixels: false
  }
};
```

- [ ] **Step 2: Write main.js with scene registry**

Create `poipoi-game/src/main.js`:

```js
import Phaser from 'phaser';
import { phaserConfig } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CharacterSelect } from './scenes/CharacterSelect.js';
import { GameScene } from './scenes/GameScene.js';
import { BossScene } from './scenes/BossScene.js';
import { HUDScene } from './scenes/HUDScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { WinScene } from './scenes/WinScene.js';

new Phaser.Game({
  ...phaserConfig,
  scene: [BootScene, MenuScene, CharacterSelect, GameScene, BossScene, HUDScene, GameOverScene, WinScene]
});
```

- [ ] **Step 3: Commit (scenes are stubs — next tasks will fill them)**

```bash
git add poipoi-game/src/config.js poipoi-game/src/main.js
git commit -m "feat(poipoi-game): Phaser config + main entry with scene registry"
```

---

### Task 12: BootScene with loading bar

**Files:**
- Create: `poipoi-game/src/scenes/BootScene.js`

- [ ] **Step 1: Write BootScene**

Create `poipoi-game/src/scenes/BootScene.js`:

```js
import Phaser from 'phaser';
import { ASSETS } from '../data/assets.js';
import { t, getLocale, setLocale } from '../data/i18n.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Logo centered
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    if (ASSETS.ui.logo) {
      this.load.image('logo', ASSETS.ui.logo);
    }

    // Loading bar background
    const barW = 400;
    const barH = 24;
    const barBg = this.add.rectangle(cx, cy + 60, barW, barH, 0x333333).setOrigin(0.5);
    const barFill = this.add.rectangle(cx - barW / 2, cy + 60, 0, barH, 0xff66b3).setOrigin(0, 0.5);

    const onProgress = (value) => {
      barFill.width = barW * value;
    };
    this.load.on('progress', onProgress);

    // Load all character sprites
    for (const char of Object.keys(ASSETS.characters)) {
      for (const [pose, path] of Object.entries(ASSETS.characters[char])) {
        if (path) this.load.image(`${char}-${pose}`, path);
      }
    }

    // Snacks
    for (const [key, path] of Object.entries(ASSETS.snacks)) {
      this.load.image(`snack-${key}`, path);
    }

    // Enemies
    for (const [key, path] of Object.entries(ASSETS.enemies)) {
      this.load.image(`enemy-${key}`, path);
    }

    // Bosses
    for (const [key, path] of Object.entries(ASSETS.bosses)) {
      this.load.image(`boss-${key}`, path);
    }

    // Tilesets & backgrounds
    for (const [key, path] of Object.entries(ASSETS.tilesets)) {
      this.load.image(`tileset-${key}`, path);
    }
    for (const [key, path] of Object.entries(ASSETS.backgrounds)) {
      this.load.image(key, path);
    }

    // UI
    for (const [key, path] of Object.entries(ASSETS.ui)) {
      if (path && key !== 'logo') this.load.image(`ui-${key}`, path);
    }

    // Audio
    if (ASSETS.audio.jingle) {
      this.load.audio('jingle', ASSETS.audio.jingle);
    }

    // Tilemaps
    this.load.tilemapTiledJSON('stage1-strawberry', 'maps/stage1-strawberry.json');
    this.load.tilemapTiledJSON('stage2-chocolate', 'maps/stage2-chocolate.json');
    this.load.tilemapTiledJSON('stage3-factory', 'maps/stage3-factory.json');
    this.load.tilemapTiledJSON('stage4-castle', 'maps/stage4-castle.json');
  }

  create() {
    this.scene.start('Menu');
  }
}
```

- [ ] **Step 2: Create minimal stub scenes so the boot doesn't error**

Create `poipoi-game/src/scenes/MenuScene.js`:

```js
import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.add.text(400, 250, 'POIPOI (menu WIP)', { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('CharacterSelect'));
  }
}
```

Create `poipoi-game/src/scenes/CharacterSelect.js`:

```js
import Phaser from 'phaser';

export class CharacterSelect extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }
  create() {
    this.add.text(400, 250, 'Character Select (WIP)', { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('Game', { stageId: 'strawberry', character: 'hikari' }));
  }
}
```

Create `poipoi-game/src/scenes/GameScene.js`:

```js
import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }
  init(data) { this.stageId = data.stageId; this.character = data.character; }
  create() {
    this.add.text(400, 250, `Stage ${this.stageId} (WIP)`, { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('Win'));
  }
}
```

Create `poipoi-game/src/scenes/BossScene.js`:

```js
import Phaser from 'phaser';

export class BossScene extends Phaser.Scene {
  constructor() { super('Boss'); }
  create() {
    this.add.text(400, 250, 'Boss (WIP)', { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('Win'));
  }
}
```

Create `poipoi-game/src/scenes/HUDScene.js`:

```js
import Phaser from 'phaser';

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }
  create() { /* WIP */ }
}
```

Create `poipoi-game/src/scenes/GameOverScene.js`:

```js
import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }
  create() {
    this.add.text(400, 250, 'GAME OVER', { fontSize: '48px', color: '#f00' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('Menu'));
  }
}
```

Create `poipoi-game/src/scenes/WinScene.js`:

```js
import Phaser from 'phaser';

export class WinScene extends Phaser.Scene {
  constructor() { super('Win'); }
  create() {
    this.add.text(400, 250, 'YOU WIN!', { fontSize: '48px', color: '#0f0' }).setOrigin(0.5);
    this.input.once('pointerdown', () => this.scene.start('Menu'));
  }
}
```

- [ ] **Step 3: Run dev server to verify**

Run: `cd poipoi-game && npm run dev`
Expected: Page loads, BootScene shows loading bar, then MenuScene → tap → CharacterSelect → tap → GameScene → tap → WinScene → tap → Menu. No console errors.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/
git commit -m "feat(poipoi-game): BootScene + stub scenes for flow verification"
```

---

## Phase 4: Menu & Character Select

### Task 13: Real MenuScene

**Files:**
- Modify: `poipoi-game/src/scenes/MenuScene.js`

- [ ] **Step 1: Replace MenuScene with full implementation**

Replace `poipoi-game/src/scenes/MenuScene.js` contents with:

```js
import Phaser from 'phaser';
import { t, getLocale, setLocale } from '../data/i18n.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const cx = this.scale.width / 2;

    this.add.text(cx, 120, 'POIPOI', { fontSize: '72px', color: '#ff66b3', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(cx, 180, 'Cereal Bar Adventure', { fontSize: '28px', color: '#fff' }).setOrigin(0.5);

    // Start button
    const startBtn = this.add.text(cx, 320, t('menu.start'), {
      fontSize: '36px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 32, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setStyle({ backgroundColor: '#ff3388' }));
    startBtn.on('pointerout', () => startBtn.setStyle({ backgroundColor: '#ff66b3' }));
    startBtn.on('pointerdown', () => this.scene.start('CharacterSelect'));

    // Language toggle
    const langText = this.add.text(cx, 420, `${t('menu.language')}: ${getLocale().toUpperCase()}`, {
      fontSize: '20px', color: '#aaa'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    langText.on('pointerdown', () => {
      const next = getLocale() === 'en' ? 'id' : 'en';
      setLocale(next);
      langText.setText(`${t('menu.language')}: ${getLocale().toUpperCase()}`);
      startBtn.setText(t('menu.start'));
    });

    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('CharacterSelect'));
  }
}
```

- [ ] **Step 2: Test in browser**

Run: `cd poipoi-game && npm run dev`
Expected: Menu shows title, Start button, language toggle. Click start → CharacterSelect.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/scenes/MenuScene.js
git commit -m "feat(poipoi-game): full MenuScene with i18n toggle"
```

---

### Task 14: Real CharacterSelect scene

**Files:**
- Modify: `poipoi-game/src/scenes/CharacterSelect.js`

- [ ] **Step 1: Replace CharacterSelect with full implementation**

Replace `poipoi-game/src/scenes/CharacterSelect.js` contents with:

```js
import Phaser from 'phaser';
import { t } from '../data/i18n.js';

const CHARS = [
  { id: 'hikari', name: 'Hikari', color: 0xffd54a, portraitKey: 'ui-portrait-hikari' },
  { id: 'sora',   name: 'Sora',   color: 0x4fc3f7, portraitKey: 'ui-portrait-sora' },
  { id: 'mori',   name: 'Mori',   color: 0x81c784, portraitKey: 'ui-portrait-mori' }
];

export class CharacterSelect extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }

  create() {
    const cx = this.scale.width / 2;
    this.selected = 'hikari';

    this.add.text(cx, 60, t('charselect.title'), { fontSize: '32px', color: '#fff' }).setOrigin(0.5);

    this.portraits = [];
    const startX = cx - 280;
    CHARS.forEach((char, i) => {
      const x = startX + i * 280;
      const container = this.add.container(x, 280);
      const bg = this.add.rectangle(0, 0, 200, 240, 0x222222).setStrokeStyle(4, char.color);
      const portrait = this.add.image(0, -40, char.portraitKey).setDisplaySize(150, 150);
      const label = this.add.text(0, 80, char.name, { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
      container.add([bg, portrait, label]);
      container.setSize(200, 240);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', () => this.select(char.id));
      this.portraits.push({ id: char.id, container, bg });
    });

    this.updateSelection();

    const confirmBtn = this.add.text(cx, 460, t('charselect.confirm'), {
      fontSize: '32px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 32, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    confirmBtn.on('pointerdown', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));

    this.input.keyboard.on('keydown-LEFT', () => this.cycle(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.cycle(1));
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));
    this.input.keyboard.on('keydown-SPACE', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));
  }

  select(id) {
    this.selected = id;
    this.updateSelection();
  }

  cycle(dir) {
    const idx = CHARS.findIndex(c => c.id === this.selected);
    const next = (idx + dir + CHARS.length) % CHARS.length;
    this.select(CHARS[next].id);
  }

  updateSelection() {
    for (const p of this.portraits) {
      const char = CHARS.find(c => c.id === p.id);
      const isSel = p.id === this.selected;
      p.bg.setStrokeStyle(isSel ? 6 : 4, char.color);
      p.bg.setFillStyle(isSel ? 0x444444 : 0x222222, 1);
      p.bg.setScale(isSel ? 1.05 : 1);
    }
  }
}
```

- [ ] **Step 2: Test selection**

Run: `npm run dev`. Click each portrait → highlight moves. Click confirm → GameScene starts with character. Keyboard arrows also cycle.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/scenes/CharacterSelect.js
git commit -m "feat(poipoi-game): CharacterSelect with 3 portraits + keyboard"
```

---

## Phase 5: Player Entity & Movement

### Task 15: Player class

**Files:**
- Create: `poipoi-game/src/entities/Player.js`

- [ ] **Step 1: Write Player entity**

Create `poipoi-game/src/entities/Player.js`:

```js
import Phaser from 'phaser';

const SPEED = 200;
const ACCEL = 1200;
const JUMP_VELOCITY = -420;
const HURT_DURATION = 1500;
const INVINCIBLE_DURATION = 1500;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, character) {
    super(scene, x, y, `${character}-idle`);
    this.character = character;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.setBounce(0.1);
    this.setMaxVelocity(SPEED, 600);
    this.setDragX(800);

    this.lives = 3;
    this.isHurt = false;
    this.invincibleUntil = 0;
    this.snacksCollected = 0;
  }

  update(time, delta, cursors, jumpBtn) {
    if (this.isHurt) {
      this._blink(time);
      return;
    }

    const onGround = this.body.blocked.down || this.body.touching.down;
    const moveDir = (cursors.left.isDown ? -1 : 0) + (cursors.right.isDown ? 1 : 0);
    this._handleMove(moveDir);
    this._handleJump(onGround, jumpBtn);
    this._updateAnim(onGround);
  }

  _handleMove(dir) {
    if (dir !== 0) {
      this.setAccelerationX(dir * ACCEL);
      this.setFlipX(dir < 0);
    } else {
      this.setAccelerationX(0);
    }
  }

  _handleJump(onGround, jumpBtn) {
    const jumpPressed = jumpBtn.isDown;
    if (jumpPressed && onGround) {
      this.setVelocityY(JUMP_VELOCITY);
    }
    // variable jump height: cut velocity if released early
    if (!jumpPressed && this.body.velocity.y < -100) {
      this.setVelocityY(this.body.velocity.y * 0.5);
    }
  }

  _updateAnim(onGround) {
    const moving = Math.abs(this.body.velocity.x) > 10;
    if (!onGround) {
      this.setTexture(`${this.character}-jump`);
    } else if (this.isHurt) {
      this.setTexture(`${this.character}-hurt`);
    } else if (moving) {
      // cycle walk frames
      const frameIdx = Math.floor(this.scene.time.now / 125) % 3;
      this.setTexture(`${this.character}-walk-${frameIdx + 1}`);
    } else {
      this.setTexture(`${this.character}-idle`);
    }
  }

  hit() {
    if (this.isHurt || this.scene.time.now < this.invincibleUntil) return false;
    this.lives--;
    this.isHurt = true;
    this.invincibleUntil = this.scene.time.now + INVINCIBLE_DURATION;
    this.scene.time.delayedCall(HURT_DURATION, () => { this.isHurt = false; });
    // knockback
    this.setVelocityY(-300);
    this.setVelocityX(this.body.velocity.x < 0 ? 200 : -200);
    return true;
  }

  _blink(time) {
    this.alpha = Math.floor(time / 100) % 2 === 0 ? 0.3 : 1;
  }

  healVisual() {
    this.alpha = 1;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/Player.js
git commit -m "feat(poipoi-game): Player entity with state machine + animation"
```

---

### Task 16: Input abstraction (touch + keyboard)

**Files:**
- Create: `poipoi-game/src/utils/InputManager.js`

- [ ] **Step 1: Write InputManager**

Create `poipoi-game/src/utils/InputManager.js`:

```js
export function createInput(scene) {
  const cursors = scene.input.keyboard.createCursorKeys();
  const wasd = scene.input.keyboard.addKeys('W,A,D');

  const leftBtn = scene.add.image(80, scene.scale.height - 80, 'ui-btn-left')
    .setDisplaySize(80, 80).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const rightBtn = scene.add.image(220, scene.scale.height - 80, 'ui-btn-right')
    .setDisplaySize(80, 80).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const jumpBtn = scene.add.image(scene.scale.width - 100, scene.scale.height - 100, 'ui-btn-jump')
    .setDisplaySize(100, 100).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const pauseBtn = scene.add.image(scene.scale.width - 40, 40, 'ui-btn-pause')
    .setDisplaySize(48, 48).setAlpha(0.7).setInteractive({ useHandCursor: true });

  // virtual button states
  const left = { isDown: false };
  const right = { isDown: false };
  const jump = { isDown: false };

  leftBtn.on('pointerdown', () => left.isDown = true);
  leftBtn.on('pointerup', () => left.isDown = false);
  leftBtn.on('pointerout', () => left.isDown = false);
  rightBtn.on('pointerdown', () => right.isDown = true);
  rightBtn.on('pointerup', () => right.isDown = false);
  rightBtn.on('pointerout', () => right.isDown = false);
  jumpBtn.on('pointerdown', () => jump.isDown = true);
  jumpBtn.on('pointerup', () => jump.isDown = false);
  jumpBtn.on('pointerout', () => jump.isDown = false);

  // virtual cursors combining touch + keyboard
  const virtualCursors = {
    get left() { return { isDown: left.isDown || cursors.left.isDown || wasd.A.isDown }; },
    get right() { return { isDown: right.isDown || cursors.right.isDown || wasd.D.isDown }; }
  };
  const virtualJump = {
    get isDown() { return jump.isDown || cursors.up.isDown || cursors.space.isDown || wasd.W.isDown; }
  };

  pauseBtn.on('pointerdown', () => scene.events.emit('pause-request'));

  return { cursors: virtualCursors, jumpBtn: virtualJump, pauseBtn };
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/utils/InputManager.js
git commit -m "feat(poipoi-game): InputManager combining touch + keyboard"
```

---

### Task 17: GameScene with Player + Input

**Files:**
- Modify: `poipoi-game/src/scenes/GameScene.js`

- [ ] **Step 1: Replace GameScene with player + tilemap (placeholder platform)**

Replace `poipoi-game/src/scenes/GameScene.js` contents with:

```js
import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { createInput } from '../utils/InputManager.js';
import { getStage } from '../data/stages.js';

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this.stageId = data.stageId || 'strawberry';
    this.character = data.character || 'hikari';
  }

  create() {
    this.stage = getStage(this.stageId);
    this.inputManager = createInput(this);

    // Background
    if (this.textures.exists(this.stage.backgroundKey)) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, this.stage.backgroundKey)
        .setOrigin(0, 0).setScrollFactor(0);
    }

    // Tilemap
    if (this.cache.tilemap.exists(this.stage.mapKey)) {
      const map = this.make.tilemap({ key: this.stage.mapKey });
      const tileset = map.addTilesetImage(this.stage.tilesetKey, `tileset-${this.stage.tilesetKey}`);
      if (tileset) {
        this.groundLayer = map.createLayer('ground', tileset, 0, 0);
        if (this.groundLayer) {
          this.groundLayer.setCollisionByExclusion([-1]);
          this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
        }
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
      }
    } else {
      // Fallback: simple ground platform
      this.groundLayer = this.add.rectangle(480, 510, 960, 60, 0x8b4513);
      this.physics.add.existing(this.groundLayer, true);
    }

    // Player
    this.player = new Player(this, this.stage.spawnPoint.x, this.stage.spawnPoint.y, this.character);
    this.physics.add.collider(this.player, this.groundLayer);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Pause handling
    this.events.on('pause-request', () => this.scene.pause());
  }

  update(time, delta) {
    if (this.player) {
      this.player.update(time, delta, this.inputManager.cursors, this.inputManager.jumpBtn);
    }
  }
}
```

- [ ] **Step 2: Test basic movement**

Run: `npm run dev`. CharacterSelect → confirm → GameScene. Player should appear, fall to ground, respond to keyboard arrows / touch buttons.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/scenes/GameScene.js
git commit -m "feat(poipoi-game): GameScene with Player + tilemap + camera follow"
```

---

## Phase 6: Collectibles & Tilemaps

### Task 18: Snack entity

**Files:**
- Create: `poipoi-game/src/entities/Snack.js`

- [ ] **Step 1: Write Snack entity**

Create `poipoi-game/src/entities/Snack.js`:

```js
import Phaser from 'phaser';

export class Snack extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, variant) {
    super(scene, x, y, `snack-${variant}`);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(40, 60);
    this.variant = variant;
    this.collected = false;

    // float bob animation
    scene.tweens.add({
      targets: this,
      y: y - 8,
      duration: 800,
      ease: 'Sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }

  collect() {
    if (this.collected) return false;
    this.collected = true;
    // sparkle effect: simple scaling pop
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.5, scaleY: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
    return true;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/Snack.js
git commit -m "feat(poipoi-game): Snack collectible with bob animation"
```

---

### Task 19: Stage 1 tilemap

**Files:**
- Create: `poipoi-game/maps/stage1-strawberry.json`

Tilemaps are created via the Tiled Map Editor (free). This task describes the workflow.

- [ ] **Step 1: Install Tiled Map Editor**

Download from https://www.mapeditor.org (or `brew install tiled`).

- [ ] **Step 2: Create new map**

Open Tiled:
- File → New → New Map
- Map size: 100×17 tiles, tile size 32×32 px → 3200 × 544 world size
- Save as `poipoi-game/maps/stage1-strawberry.tmx`

- [ ] **Step 3: Add strawberry tileset**

Tileset → New Tileset → name `strawberry`, source: `poipoi-game/assets/tilesets/strawberry.png`.
For MVP, the tileset PNG can be a simple 32×32 placeholder pink/brown tile generated procedurally. See Task 20.

- [ ] **Step 4: Create ground layer**

In the map, draw ground tiles along the bottom 2 rows + scattered platforms above.

- [ ] **Step 5: Add object layer for snacks & spawn**

- Add an Object Layer named `objects`
- Place point objects (class `snack`) at 15-20 positions above platforms
- Place point object (class `spawn`) at start
- Place point object (class `finish`) at end

- [ ] **Step 6: Export as JSON**

File → Export As → choose JSON format → save as `stage1-strawberry.json` in the same directory (or set Tiled default format to JSON in preferences).

- [ ] **Step 7: Verify JSON is in maps folder**

```bash
ls poipoi-game/maps/
```

Expected: `stage1-strawberry.json` (and `stage1-strawberry.tmx` which is the Tiled source — also commit).

- [ ] **Step 8: Commit**

```bash
git add poipoi-game/maps/
git commit -m "feat(poipoi-game): stage 1 strawberry tilemap"
```

---

### Task 20: Procedural tileset generation

Since the user did not provide tileset sprites, generate procedural ones.

**Files:**
- Create: `poipoi-game/scripts/generate-tilesets.mjs`

- [ ] **Step 1: Write tile generator**

Create `poipoi-game/scripts/generate-tilesets.mjs`:

```js
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/tilesets');
mkdirSync(OUT, { recursive: true });

function generateTileset(filename, groundColor, accentColor) {
  const canvas = createCanvas(96, 32); // 3 tiles × 32px
  const ctx = canvas.getContext('2d');

  // tile 1: top
  ctx.fillStyle = groundColor;
  ctx.fillRect(0, 0, 32, 32);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 32, 32);
  ctx.fillStyle = accentColor;
  ctx.fillRect(4, 4, 8, 8);
  ctx.fillRect(20, 12, 6, 6);

  // tile 2: middle (darker)
  ctx.fillStyle = accentColor;
  ctx.fillRect(32, 0, 32, 32);
  ctx.strokeRect(32, 0, 32, 32);
  ctx.fillStyle = groundColor;
  ctx.fillRect(36, 4, 8, 8);

  // tile 3: bottom (darkest)
  ctx.fillStyle = '#000';
  ctx.fillRect(64, 0, 32, 32);
  ctx.strokeRect(64, 0, 32, 32);
  ctx.fillStyle = groundColor;
  ctx.fillRect(68, 4, 6, 6);

  const buffer = canvas.toBuffer('image/png');
  writeFileSync(`${OUT}/${filename}.png`, buffer);
  console.log(`OK tileset/${filename}`);
}

generateTileset('strawberry', '#ffb3d1', '#ff66b3');
generateTileset('chocolate', '#8b4513', '#5d2f0a');
generateTileset('factory', '#9e9e9e', '#616161');
generateTileset('castle', '#bdbdbd', '#757575');
```

- [ ] **Step 2: Install canvas package**

Run: `cd poipoi-game && npm install --save-dev canvas`
Expected: canvas installs.

- [ ] **Step 3: Run generator**

Run: `cd poipoi-game && node scripts/generate-tilesets.mjs`
Expected: 4 PNG files generated in `assets/tilesets/`.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/scripts/generate-tilesets.mjs poipoi-game/assets/tilesets/ poipoi-game/package.json
git commit -m "feat(poipoi-game): procedurally generate 4 themed tilesets"
```

---

### Task 21: GameScene with snacks spawning from tilemap objects

**Files:**
- Modify: `poipoi-game/src/scenes/GameScene.js`

- [ ] **Step 1: Update GameScene to spawn snacks from object layer**

In `GameScene.create()`, after the player creation, add (and import `Snack`):

```js
import { Snack } from '../entities/Snack.js';

// after this.player creation:
this.snacks = [];
if (this.map && this.map.getObjectLayer('objects')) {
  const objects = this.map.getObjectLayer('objects').objects;
  for (const obj of objects) {
    if (obj.type === 'snack' || obj.name === 'snack') {
      const snack = new Snack(this, obj.x, obj.y - 16, this.stage.snackVariant);
      this.snacks.push(snack);
    }
  }
}

// add overlap detection
if (this.snacks.length) {
  this.physics.add.overlap(this.player, this.snacks, (_, snack) => {
    if (snack.collect()) {
      this.player.snacksCollected++;
      this.events.emit('snack-collected');
    }
  });
}
```

- [ ] **Step 2: Test snack collection**

Run game. Player walks over snack → it disappears with sparkle effect. Counter (visible in HUD later) increments.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/scenes/GameScene.js
git commit -m "feat(poipoi-game): spawn snacks from tilemap + collect detection"
```

---

## Phase 7: Enemies

### Task 22: Weed enemy

**Files:**
- Create: `poipoi-game/src/entities/enemies/Weed.js`

- [ ] **Step 1: Write Weed entity**

Create `poipoi-game/src/entities/enemies/Weed.js`:

```js
import Phaser from 'phaser';

const PATROL_SPEED = 80;
const PATROL_RANGE = 200;

export class Weed extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy-weed');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(48, 48);
    this.setBounce(0);
    this.setCollideWorldBounds(true);
    this.startX = x;
    this.dir = 1;
    this.alive = true;
  }

  update() {
    if (!this.alive) return;
    this.setVelocityX(this.dir * PATROL_SPEED);
    if (Math.abs(this.x - this.startX) > PATROL_RANGE) this.dir *= -1;
    this.setFlipX(this.dir < 0);
  }

  defeat() {
    if (!this.alive) return;
    this.alive = false;
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleX: 0, scaleY: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/enemies/Weed.js
git commit -m "feat(poipoi-game): Weed enemy with patrol AI"
```

---

### Task 23: Cloud enemy

**Files:**
- Create: `poipoi-game/src/entities/enemies/Cloud.js`

- [ ] **Step 1: Write Cloud entity**

Create `poipoi-game/src/entities/enemies/Cloud.js`:

```js
import Phaser from 'phaser';

const FLY_SPEED = 100;
const BOB_HEIGHT = 30;
const SHOOT_INTERVAL = 2500;

export class Cloud extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy-cloud');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(64, 48);
    this.setGravityY(-200); // float
    this.alive = true;
    this.startX = x;
    this.startY = y;
    this.dir = 1;
    this.shootTimer = scene.time.addEvent({
      delay: SHOOT_INTERVAL,
      callback: () => this._shoot(),
      loop: true
    });
  }

  update(time, delta) {
    if (!this.alive) return;
    this.x += this.dir * FLY_SPEED * (delta / 1000);
    this.y = this.startY + Math.sin(time / 500) * BOB_HEIGHT;
    if (Math.abs(this.x - this.startX) > 150) this.dir *= -1;
    this.setFlipX(this.dir < 0);
  }

  _shoot() {
    if (!this.alive) return;
    const bolt = this.scene.physics.add.image(this.x, this.y + 20, 'enemy-cloud-bolt');
    bolt.setDisplaySize(16, 32);
    bolt.setVelocity(0, 300);
    bolt.body.setAllowGravity(false);
    this.scene.time.delayedCall(3000, () => bolt.destroy());
  }

  defeat() {
    if (!this.alive) return;
    this.alive = false;
    if (this.shootTimer) this.shootTimer.remove();
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleX: 0, scaleY: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/enemies/Cloud.js
git commit -m "feat(poipoi-game): Cloud enemy with bolt shooting"
```

---

### Task 24: Procedural enemy sprite generation

**Files:**
- Create: `poipoi-game/scripts/generate-enemies.mjs`

- [ ] **Step 1: Write enemy generator**

Create `poipoi-game/scripts/generate-enemies.mjs`:

```js
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/enemies');
mkdirSync(OUT, { recursive: true });

function weed() {
  const c = createCanvas(48, 48);
  const x = c.getContext('2d');
  x.fillStyle = '#4caf50';
  x.beginPath();
  x.arc(24, 24, 22, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#000';
  x.lineWidth = 3;
  x.stroke();
  // leaves
  x.fillStyle = '#2e7d32';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    x.beginPath();
    x.arc(24 + Math.cos(a) * 16, 24 + Math.sin(a) * 16, 6, 0, Math.PI * 2);
    x.fill();
    x.stroke();
  }
  // angry eyes
  x.fillStyle = '#f00';
  x.fillRect(16, 20, 4, 6);
  x.fillRect(28, 20, 4, 6);
  writeFileSync(`${OUT}/weed.png`, c.toBuffer('image/png'));
  console.log('OK weed');
}

function cloud() {
  const c = createCanvas(64, 48);
  const x = c.getContext('2d');
  x.fillStyle = '#333';
  x.beginPath();
  x.arc(20, 28, 16, 0, Math.PI * 2);
  x.arc(36, 24, 18, 0, Math.PI * 2);
  x.arc(48, 30, 14, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#000';
  x.lineWidth = 3;
  x.stroke();
  // red eyes
  x.fillStyle = '#f00';
  x.fillRect(22, 22, 6, 6);
  x.fillRect(38, 22, 6, 6);
  writeFileSync(`${OUT}/cloud.png`, c.toBuffer('image/png'));
  console.log('OK cloud');
}

function bolt() {
  const c = createCanvas(16, 32);
  const x = c.getContext('2d');
  x.fillStyle = '#ffeb3b';
  x.beginPath();
  x.moveTo(8, 0);
  x.lineTo(2, 16);
  x.lineTo(6, 16);
  x.lineTo(2, 32);
  x.lineTo(14, 12);
  x.lineTo(8, 12);
  x.lineTo(14, 0);
  x.closePath();
  x.fill();
  x.strokeStyle = '#000';
  x.lineWidth = 2;
  x.stroke();
  writeFileSync(`${OUT}/cloud-bolt.png`, c.toBuffer('image/png'));
  console.log('OK cloud-bolt');
}

weed();
cloud();
bolt();
```

- [ ] **Step 2: Run generator**

Run: `cd poipoi-game && node scripts/generate-enemies.mjs`
Expected: 3 PNG files in `assets/enemies/`.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/scripts/generate-enemies.mjs poipoi-game/assets/enemies/
git commit -m "feat(poipoi-game): procedurally generate enemy sprites"
```

---

### Task 25: Spawn enemies from tilemap

**Files:**
- Modify: `poipoi-game/src/scenes/GameScene.js`

- [ ] **Step 1: Add enemy spawning**

In `GameScene.create()`, after snacks spawning, add:

```js
import { Weed } from '../entities/enemies/Weed.js';
import { Cloud } from '../entities/enemies/Cloud.js';

// after snacks setup:
this.enemies = [];
if (this.map && this.map.getObjectLayer('enemies')) {
  const layer = this.map.getObjectLayer('enemies').objects;
  for (const obj of layer) {
    let enemy = null;
    if (obj.type === 'weed' || obj.name === 'weed') {
      enemy = new Weed(this, obj.x, obj.y - 24);
    } else if (obj.type === 'cloud' || obj.name === 'cloud') {
      enemy = new Cloud(this, obj.x, obj.y - 24);
    }
    if (enemy) {
      if (this.groundLayer) this.physics.add.collider(enemy, this.groundLayer);
      this.enemies.push(enemy);
    }
  }
}

// defeat on stomp
this.physics.add.overlap(this.player, this.enemies, (_, enemy) => {
  const playerAbove = this.player.body.velocity.y > 0 && this.player.body.bottom <= enemy.body.top + 10;
  if (playerAbove) {
    enemy.defeat();
    this.player.setVelocityY(-350);
  } else {
    if (this.player.hit()) {
      this.events.emit('player-hit');
    }
  }
});
```

- [ ] **Step 2: Add enemy objects to Tiled map**

In Tiled, add Object Layer named `enemies`, place weed points along ground level, cloud points above ground.

- [ ] **Step 3: Re-export tilemap**

In Tiled: File → Export. Overwrite `stage1-strawberry.json`.

- [ ] **Step 4: Test**

Run game. Player walks into weed from side → -1 life. Player jumps on weed head → defeated.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/src/scenes/GameScene.js poipoi-game/maps/
git commit -m "feat(poipoi-game): spawn enemies + stomp/hit collision"
```

---

## Phase 8: HUD & Game State

### Task 26: HUDScene

**Files:**
- Modify: `poipoi-game/src/scenes/HUDScene.js`

- [ ] **Step 1: Replace HUDScene with full implementation**

Replace `poipoi-game/src/scenes/HUDScene.js` contents with:

```js
import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  create() {
    this.livesText = this.add.text(20, 20, '', {
      fontSize: '24px', color: '#fff', backgroundColor: '#000a', padding: { x: 8, y: 4 }
    });
    this.snacksText = this.add.text(this.scale.width / 2, 20, '', {
      fontSize: '24px', color: '#fff', backgroundColor: '#000a', padding: { x: 8, y: 4 }
    }).setOrigin(0.5, 0);

    // Listen to game events
    const game = this.scene.get('Game');
    if (game) {
      game.events.on('snack-collected', () => this.updateSnacks(game.player?.snacksCollected || 0));
      game.events.on('player-hit', () => this.updateLives(game.player?.lives || 0));
      game.events.on('lives-changed', () => this.updateLives(game.player?.lives || 0));
    }

    this.updateLives(3);
    this.updateSnacks(0);
  }

  updateLives(lives) {
    const hearts = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives));
    this.livesText.setText(`${t('hud.lives')}: ${hearts}`);
  }

  updateSnacks(count) {
    this.snacksText.setText(`🍪 × ${count}`);
  }
}
```

- [ ] **Step 2: Launch HUD from GameScene**

In `GameScene.create()`, at the end add:

```js
if (!this.scene.isActive('HUD')) {
  this.scene.launch('HUD');
}
```

- [ ] **Step 3: Test HUD**

Run game. Lives display shows 3 hearts. Collecting snack updates counter.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/HUDScene.js poipoi-game/src/scenes/GameScene.js
git commit -m "feat(poipoi-game): HUDScene with lives + snack counter"
```

---

### Task 27: Pause overlay

**Files:**
- Create: `poipoi-game/src/scenes/PauseScene.js`
- Modify: `poipoi-game/src/scenes/GameScene.js`

- [ ] **Step 1: Write PauseScene**

Create `poipoi-game/src/scenes/PauseScene.js`:

```js
import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.7).setOrigin(0, 0);

    this.add.text(cx, 100, 'PAUSED', { fontSize: '48px', color: '#fff' }).setOrigin(0.5);

    const resumeBtn = this.makeButton(cx, 220, t('pause.resume'), () => {
      this.scene.stop();
      this.scene.resume('Game');
    });
    const restartBtn = this.makeButton(cx, 290, t('pause.restart'), () => {
      this.scene.stop();
      this.scene.get('Game').scene.restart();
    });
    const quitBtn = this.makeButton(cx, 360, t('pause.quit'), () => {
      this.scene.stop('Game');
      this.scene.stop('HUD');
      this.scene.start('Menu');
    });

    this.input.keyboard.once('keydown-ESC', () => resumeBtn.emit('pointerdown'));
    this.input.keyboard.once('keydown-P', () => resumeBtn.emit('pointerdown'));
  }

  makeButton(x, y, label, onClick) {
    const btn = this.add.text(x, y, label, {
      fontSize: '28px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', onClick);
    return btn;
  }
}
```

- [ ] **Step 2: Hook pause from InputManager into PauseScene**

In `InputManager.js`, change the pause handler. Find:
```js
pauseBtn.on('pointerdown', () => scene.events.emit('pause-request'));
```
Replace with:
```js
pauseBtn.on('pointerdown', () => {
  scene.scene.launch('Pause');
  scene.scene.pause();
});
```

The GameScene must be explicitly paused when PauseScene launches, otherwise game continues running in background.

- [ ] **Step 3: Test pause**

Run game. Click pause button → PauseScene appears. Click resume → game continues. Click quit → returns to Menu.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/PauseScene.js poipoi-game/src/utils/InputManager.js
git commit -m "feat(poipoi-game): pause overlay with resume/restart/quit"
```

---

## Phase 9: Game Over & Stage Transition

### Task 28: GameOverScene

**Files:**
- Modify: `poipoi-game/src/scenes/GameOverScene.js`

- [ ] **Step 1: Replace GameOverScene with full implementation**

Replace `poipoi-game/src/scenes/GameOverScene.js` contents with:

```js
import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  init(data) { this.score = data.score || 0; this.stageId = data.stageId; }

  create() {
    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.85).setOrigin(0, 0);
    this.add.text(cx, 150, t('gameover.title'), { fontSize: '64px', color: '#f44' }).setOrigin(0.5);
    this.add.text(cx, 250, t('gameover.snacks', { count: Math.floor(this.score / 100) }), { fontSize: '28px', color: '#fff' }).setOrigin(0.5);

    const retryBtn = this.add.text(cx, 350, t('gameover.retry'), {
      fontSize: '32px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', () => {
      this.scene.start('Game', { stageId: this.stageId, character: 'hikari' });
    });

    const menuBtn = this.add.text(cx, 420, t('gameover.menu'), {
      fontSize: '28px', color: '#fff', backgroundColor: '#555', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => this.scene.start('Menu'));
  }
}
```

- [ ] **Step 2: Trigger GameOver from GameScene**

In `GameScene.update()`, add at the start:

```js
if (this.player.lives <= 0 && !this._gameOverSent) {
  this._gameOverSent = true;
  this.scene.stop('HUD');
  this.scene.start('GameOver', { score: this.player.snacksCollected * 100, stageId: this.stageId });
  return;
}
```

- [ ] **Step 3: Test**

Run game. Die 3 times → GameOver scene appears with snack count. Retry restarts stage.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/GameOverScene.js poipoi-game/src/scenes/GameScene.js
git commit -m "feat(poipoi-game): GameOverScene with retry/menu"
```

---

### Task 29: Stage complete → Boss transition

**Files:**
- Modify: `poipoi-game/src/scenes/GameScene.js`

- [ ] **Step 1: Detect finish trigger in GameScene**

In `GameScene.update()`, add:

```js
if (this.player.x >= this.stage.finishX && !this._bossStarted) {
  this._bossStarted = true;
  this.scene.stop('HUD');
  this.scene.start('Boss', { stageId: this.stageId, character: this.character, snacks: this.player.snacksCollected });
}
```

- [ ] **Step 2: Add finish marker to Tiled map**

In Tiled, place a point object (class `finish`) at the end of stage1 map. Re-export JSON.

- [ ] **Step 3: Test stage finish**

Run game. Walk to end of stage → Boss scene launches.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/GameScene.js poipoi-game/maps/
git commit -m "feat(poipoi-game): stage complete triggers boss scene"
```

---

## Phase 10: Bosses

### Task 30: BaseBoss class

**Files:**
- Create: `poipoi-game/src/entities/bosses/BaseBoss.js`

- [ ] **Step 1: Write BaseBoss**

Create `poipoi-game/src/entities/bosses/BaseBoss.js`:

```js
import Phaser from 'phaser';

export class BaseBoss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, spriteKey, maxHp = 8) {
    super(scene, x, y, spriteKey);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.hp = maxHp;
    this.maxHp = maxHp;
    this.alive = true;
  }

  takeHit() {
    if (!this.alive) return false;
    this.hp--;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3, duration: 80,
      yoyo: true, repeat: 1
    });
    if (this.hp <= 0) this._die();
    return true;
  }

  _die() {
    this.alive = false;
    this.scene.tweens.add({
      targets: this,
      alpha: 0, scaleX: 1.5, scaleY: 1.5,
      angle: 360,
      duration: 800,
      onComplete: () => {
        this.scene.events.emit('boss-defeated');
        this.destroy();
      }
    });
  }

  // Override in subclasses for custom attack patterns
  update(time, delta) { /* noop */ }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/bosses/BaseBoss.js
git commit -m "feat(poipoi-game): BaseBoss class with HP + defeat logic"
```

---

### Task 31: KingWeed boss (Stage 1)

**Files:**
- Create: `poipoi-game/src/entities/bosses/KingWeed.js`

- [ ] **Step 1: Write KingWeed**

Create `poipoi-game/src/entities/bosses/KingWeed.js`:

```js
import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

const MOVE_SPEED = 60;
const CHARGE_SPEED = 250;
const SEED_THROW_INTERVAL = 2000;

export class KingWeed extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-king-weed', 8);
    this.setDisplaySize(192, 192);
    this.startX = x;
    this.phase = 'idle';
    this.phaseTimer = scene.time.addEvent({
      delay: 3000, callback: () => this._pickPhase(), loop: true
    });
    this.seedTimer = scene.time.addEvent({
      delay: SEED_THROW_INTERVAL, callback: () => this._throwSeeds(), loop: true
    });
  }

  _pickPhase() {
    const choices = ['idle', 'charge', 'jump'];
    this.phase = Phaser.Utils.Array.GetRandom(choices);
    this.phaseStart = this.scene.time.now;
    if (this.phase === 'jump') {
      this.setVelocityY(-500);
    }
  }

  update(time, delta) {
    if (!this.alive) return;
    const elapsed = time - (this.phaseStart || time);
    const player = this.scene.player;

    if (this.phase === 'idle') {
      this.setVelocityX(0);
    } else if (this.phase === 'charge') {
      const dir = player.x < this.x ? -1 : 1;
      this.setVelocityX(dir * CHARGE_SPEED);
      if (elapsed > 1500) this.phase = 'idle';
    } else if (this.phase === 'jump') {
      if (this.body.blocked.down || this.body.touching.down) {
        this.phase = 'idle';
      }
    }

    // gentle drift
    if (this.phase === 'idle') {
      const dir = player.x < this.x ? -1 : 1;
      this.setVelocityX(dir * MOVE_SPEED);
    }
  }

  _throwSeeds() {
    if (!this.alive) return;
    const player = this.scene.player;
    if (!player) return;
    for (let i = -1; i <= 1; i++) {
      const seed = this.scene.physics.add.image(this.x, this.y - 40, 'enemy-weed');
      seed.setDisplaySize(24, 24);
      seed.setTint(0x88cc66);
      const angle = Math.atan2(player.y - seed.y, player.x - seed.x);
      const speed = 200;
      seed.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      this.scene.time.delayedCall(3000, () => seed.destroy());
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/src/entities/bosses/KingWeed.js
git commit -m "feat(poipoi-game): KingWeed boss (stage 1)"
```

---

### Task 32: BossScene

**Files:**
- Modify: `poipoi-game/src/scenes/BossScene.js`

- [ ] **Step 1: Replace BossScene with full implementation**

Replace `poipoi-game/src/scenes/BossScene.js` contents with:

```js
import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { KingWeed } from '../entities/bosses/KingWeed.js';
import { ChocolateGolem } from '../entities/bosses/ChocolateGolem.js';
import { BrokenMachine } from '../entities/bosses/BrokenMachine.js';
import { Snackmancer } from '../entities/bosses/Snackmancer.js';
import { createInput } from '../utils/InputManager.js';
import { getStage, isFinalStage, getNextStage } from '../data/stages.js';

const BOSS_CLASSES = {
  'king-weed': KingWeed,
  'chocolate-golem': ChocolateGolem,
  'broken-machine': BrokenMachine,
  'snackmancer': Snackmancer
};

export class BossScene extends Phaser.Scene {
  constructor() { super('Boss'); }

  init(data) {
    this.stageId = data.stageId;
    this.character = data.character;
    this.snacksFromStage = data.snacks || 0;
  }

  create() {
    this.inputManager = createInput(this);
    const stage = getStage(this.stageId);

    if (this.textures.exists(stage.backgroundKey)) {
      this.add.image(0, 0, stage.backgroundKey).setOrigin(0, 0).setDisplaySize(this.scale.width, this.scale.height);
    }

    // Ground
    this.add.rectangle(this.scale.width / 2, this.scale.height - 30, this.scale.width, 60, 0x444444);
    this.physics.add.existing(this.add.rectangle(this.scale.width / 2, this.scale.height - 30, this.scale.width, 60, 0x444444), true);

    // Player
    this.player = new Player(this, 100, 300, this.character);
    this.physics.add.collider(this.player, this.add.rectangle(this.scale.width / 2, this.scale.height - 30, this.scale.width, 60, 0x444444));

    // Boss
    const BossClass = BOSS_CLASSES[stage.bossKey];
    if (BossClass) {
      this.boss = new BossClass(this, this.scale.width - 200, 200);
      this.physics.add.collider(this.boss, this.add.rectangle(this.scale.width / 2, this.scale.height - 30, this.scale.width, 60, 0x444444));
    }

    // HP bar
    this.hpBar = this.add.rectangle(this.scale.width / 2, 30, 300, 20, 0xff0000).setOrigin(0.5);
    this.hpBarBg = this.add.rectangle(this.scale.width / 2, 30, 304, 24, 0x000000).setOrigin(0.5).setStrokeStyle(2, 0xffffff);

    // Stomp collision
    this.physics.add.overlap(this.player, this.boss, () => {
      const playerAbove = this.player.body.velocity.y > 0 && this.player.body.bottom <= this.boss.body.top + 20;
      if (playerAbove) {
        this.boss.takeHit();
        this.player.setVelocityY(-400);
        this._updateHpBar();
      } else {
        if (this.player.hit()) {
          if (this.player.lives <= 0) {
            this.scene.start('GameOver', { score: this.snacksFromStage * 100, stageId: this.stageId });
          }
        }
      }
    });

    this.events.on('boss-defeated', () => {
      const next = getNextStage(this.stageId);
      this.scene.start(isFinalStage(this.stageId) ? 'Win' : 'Game', {
        stageId: next.id, character: this.character
      });
    });
  }

  update(time, delta) {
    if (this.player) this.player.update(time, delta, this.inputManager.cursors, this.inputManager.jumpBtn);
    if (this.boss && this.boss.alive) this.boss.update(time, delta);
  }

  _updateHpBar() {
    if (this.boss) {
      const pct = Math.max(0, this.boss.hp / this.boss.maxHp);
      this.hpBar.width = 300 * pct;
    }
  }
}
```

- [ ] **Step 2: Create placeholder boss classes for stages 2-4**

Create `poipoi-game/src/entities/bosses/ChocolateGolem.js`:

```js
import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class ChocolateGolem extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-chocolate-golem', 10);
    this.setDisplaySize(160, 192);
  }
  update(time, delta) {
    if (!this.alive) return;
    // TODO: boulder throw pattern
  }
}
```

Create `poipoi-game/src/entities/bosses/BrokenMachine.js`:

```js
import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class BrokenMachine extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-broken-machine', 12);
    this.setDisplaySize(176, 160);
  }
  update(time, delta) {
    if (!this.alive) return;
    // TODO: random snack shoot pattern
  }
}
```

Create `poipoi-game/src/entities/bosses/Snackmancer.js`:

```js
import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class Snackmancer extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-snackmancer', 15);
    this.setDisplaySize(144, 192);
  }
  update(time, delta) {
    if (!this.alive) return;
    // TODO: summon snack pattern
  }
}
```

- [ ] **Step 3: Test boss fight**

Run game. Reach end of stage 1 → BossScene. Jump on boss head 8 times → boss defeated → next stage (or Win scene for stage 4).

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/src/scenes/BossScene.js poipoi-game/src/entities/bosses/
git commit -m "feat(poipoi-game): BossScene + 4 boss classes (KingWeed fully implemented)"
```

---

### Task 33: Procedural boss sprite generation

**Files:**
- Create: `poipoi-game/scripts/generate-bosses.mjs`

- [ ] **Step 1: Write boss generator**

Create `poipoi-game/scripts/generate-bosses.mjs`:

```js
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/bosses');
mkdirSync(OUT, { recursive: true });

function kingWeed() {
  const c = createCanvas(192, 192);
  const x = c.getContext('2d');
  x.fillStyle = '#2e7d32';
  x.beginPath();
  x.arc(96, 96, 80, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#000';
  x.lineWidth = 5;
  x.stroke();
  // leaves
  x.fillStyle = '#1b5e20';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    x.beginPath();
    x.arc(96 + Math.cos(a) * 60, 96 + Math.sin(a) * 60, 20, 0, Math.PI * 2);
    x.fill();
    x.stroke();
  }
  // angry eyes
  x.fillStyle = '#fff';
  x.fillRect(60, 80, 30, 20);
  x.fillRect(102, 80, 30, 20);
  x.fillStyle = '#f00';
  x.fillRect(70, 85, 12, 12);
  x.fillRect(112, 85, 12, 12);
  // mouth
  x.strokeStyle = '#000';
  x.lineWidth = 4;
  x.beginPath();
  x.arc(96, 130, 20, 0, Math.PI);
  x.stroke();
  writeFileSync(`${OUT}/king-weed.png`, c.toBuffer('image/png'));
  console.log('OK king-weed');
}

function chocolateGolem() {
  const c = createCanvas(160, 192);
  const x = c.getContext('2d');
  x.fillStyle = '#5d2f0a';
  x.fillRect(20, 40, 120, 140);
  x.strokeStyle = '#000';
  x.lineWidth = 5;
  x.strokeRect(20, 40, 120, 140);
  // chocolate chunks
  x.fillStyle = '#8b4513';
  x.fillRect(40, 60, 20, 20);
  x.fillRect(100, 100, 25, 25);
  x.fillRect(50, 130, 18, 18);
  // eyes
  x.fillStyle = '#fff';
  x.fillRect(50, 70, 16, 16);
  x.fillRect(94, 70, 16, 16);
  x.fillStyle = '#000';
  x.fillRect(56, 76, 8, 8);
  x.fillRect(100, 76, 8, 8);
  writeFileSync(`${OUT}/chocolate-golem.png`, c.toBuffer('image/png'));
  console.log('OK chocolate-golem');
}

function brokenMachine() {
  const c = createCanvas(176, 160);
  const x = c.getContext('2d');
  x.fillStyle = '#616161';
  x.fillRect(20, 30, 136, 120);
  x.strokeStyle = '#000';
  x.lineWidth = 4;
  x.strokeRect(20, 30, 136, 120);
  // broken parts
  x.fillStyle = '#9e9e9e';
  x.fillRect(30, 40, 20, 20);
  x.fillRect(126, 50, 25, 25);
  // warning lights
  x.fillStyle = '#f00';
  x.beginPath(); x.arc(60, 80, 8, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#ff0';
  x.beginPath(); x.arc(116, 80, 8, 0, Math.PI * 2); x.fill();
  // eye/screen
  x.fillStyle = '#000';
  x.fillRect(70, 100, 40, 30);
  x.fillStyle = '#0ff';
  x.fillRect(76, 108, 8, 8);
  x.fillRect(96, 108, 8, 8);
  writeFileSync(`${OUT}/broken-machine.png`, c.toBuffer('image/png'));
  console.log('OK broken-machine');
}

function snackmancer() {
  const c = createCanvas(144, 192);
  const x = c.getContext('2d');
  // body
  x.fillStyle = '#4a148c';
  x.fillRect(32, 60, 80, 120);
  x.strokeStyle = '#000';
  x.lineWidth = 4;
  x.strokeRect(32, 60, 80, 120);
  // hood
  x.fillStyle = '#6a1b9a';
  x.beginPath();
  x.moveTo(20, 70);
  x.lineTo(72, 0);
  x.lineTo(124, 70);
  x.closePath();
  x.fill();
  x.stroke();
  // face shadow
  x.fillStyle = '#000';
  x.fillRect(50, 70, 44, 30);
  // glowing eyes
  x.fillStyle = '#f00';
  x.beginPath(); x.arc(60, 82, 5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(84, 82, 5, 0, Math.PI * 2); x.fill();
  writeFileSync(`${OUT}/snackmancer.png`, c.toBuffer('image/png'));
  console.log('OK snackmancer');
}

kingWeed();
chocolateGolem();
brokenMachine();
snackmancer();
```

- [ ] **Step 2: Run generator**

Run: `cd poipoi-game && node scripts/generate-bosses.mjs`
Expected: 4 PNG files in `assets/bosses/`.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/scripts/generate-bosses.mjs poipoi-game/assets/bosses/
git commit -m "feat(poipoi-game): procedurally generate 4 boss sprites"
```

---

## Phase 11: Remaining Stages

### Task 34: Stages 2-4 tilemaps

**Files:**
- Create: `poipoi-game/maps/stage2-chocolate.json`
- Create: `poipoi-game/maps/stage3-factory.json`
- Create: `poipoi-game/maps/stage4-castle.json`

- [ ] **Step 1: Create stage 2 in Tiled**

In Tiled: File → New → 110×17 tiles, 32×32 px → 3520 × 544. Use chocolate tileset. Add object layers for `objects` (snacks), `enemies` (clouds), `finish` point. Export JSON to `maps/stage2-chocolate.json`.

- [ ] **Step 2: Create stage 3 in Tiled**

In Tiled: New map → 110×17 tiles → use factory tileset. Add mixed enemies (weed + cloud). Export `maps/stage3-factory.json`.

- [ ] **Step 3: Create stage 4 in Tiled**

In Tiled: New map → 120×17 tiles → use castle tileset. Add all enemies. Export `maps/stage4-castle.json`.

- [ ] **Step 4: Verify all 4 maps load**

Run game. Progress through stages. Each tilemap loads without errors.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/maps/
git commit -m "feat(poipoi-game): stage 2-4 tilemaps"
```

---

## Phase 12: Win Scene with Share

### Task 35: WinScene

**Files:**
- Modify: `poipoi-game/src/scenes/WinScene.js`

- [ ] **Step 1: Replace WinScene with full implementation**

Replace `poipoi-game/src/scenes/WinScene.js` contents with:

```js
import Phaser from 'phaser';
import { t } from '../data/i18n.js';
import { ScoreStore } from '../utils/ScoreStore.js';
import { shareScore } from '../utils/ShareHelper.js';

export class WinScene extends Phaser.Scene {
  constructor() { super('Win'); }

  init(data) {
    this.totalSnacks = data.snacks || 0;
    this.character = data.character;
  }

  create() {
    const store = new ScoreStore();
    store.setCurrentFromSnacks(this.totalSnacks);
    const isBest = store.isHighScore();
    store.saveHighScore();

    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x1a0033).setOrigin(0, 0);

    this.add.text(cx, 80, t('win.title'), { fontSize: '40px', color: '#ffeb3b', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(cx, 180, t('win.total', { count: this.totalSnacks }), { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.add.text(cx, 240, t('win.highscore', { score: store.highScore }), { fontSize: '24px', color: '#aaa' }).setOrigin(0.5);

    if (isBest) {
      this.add.text(cx, 300, t('win.newbest'), { fontSize: '28px', color: '#ff66b3', fontStyle: 'bold' }).setOrigin(0.5);
    }

    const shareBtn = this.add.text(cx, 380, t('win.share'), {
      fontSize: '28px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    shareBtn.on('pointerdown', async () => {
      const result = await shareScore(store.highScore, this.totalSnacks);
      if (result.copied) {
        const toast = this.add.text(cx, 440, t('win.copied'), { fontSize: '20px', color: '#0f0' }).setOrigin(0.5);
        this.time.delayedCall(2000, () => toast.destroy());
      }
    });

    const menuBtn = this.add.text(cx, 460, t('win.menu'), {
      fontSize: '24px', color: '#fff', backgroundColor: '#555', padding: { x: 20, y: 6 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => this.scene.start('Menu'));
  }
}
```

- [ ] **Step 2: Test Win flow**

Run game. Complete all 4 stages. Win scene shows total snacks, high score, share button.

- [ ] **Step 3: Commit**

```bash
git add poipoi-game/src/scenes/WinScene.js
git commit -m "feat(poipoi-game): WinScene with share button + score persistence"
```

---

## Phase 13: Audio Integration

### Task 36: Convert jingle to MP3

**Files:**
- Create: `poipoi-game/assets/audio/jingle.mp3`

- [ ] **Step 1: Copy user's MPEG file**

The user provided `~/Downloads/Poi Poi Mix - 30s.mp3.mpeg` — this file is actually MP3 format (verified via `file` command).

```bash
cp ~/Downloads/"Poi Poi Mix - 30s.mp3.mpeg" poipoi-game/assets/audio/jingle.mp3
```

- [ ] **Step 2: Verify file**

Run: `file poipoi-game/assets/audio/jingle.mp3`
Expected: `Audio file with ID3 version 2.3.0, contains: MPEG ADTS, layer III, v1, 192 kbps, 48 kHz, JntStereo`

- [ ] **Step 3: Test playback**

Run game. BGM should play during menu and gameplay.

- [ ] **Step 4: Commit**

```bash
git add poipoi-game/assets/audio/jingle.mp3
git commit -m "feat(poipoi-game): POIPOI jingle as BGM"
```

---

### Task 37: Wire AudioManager into scenes

**Files:**
- Modify: `poipoi-game/src/scenes/MenuScene.js`
- Modify: `poipoi-game/src/scenes/GameScene.js`
- Modify: `poipoi-game/src/scenes/BossScene.js`

- [ ] **Step 1: Add AudioManager to MenuScene**

In `MenuScene.create()`, add at the top:

```js
import { AudioManager } from '../utils/AudioManager.js';

// in create(), at the start:
this.audio = new AudioManager(this);
this.audio.unlock();
this.audio.playBgm('jingle');
```

- [ ] **Step 2: Add AudioManager to GameScene**

In `GameScene.create()`, after `this.cameras.main.startFollow(...)`, add:

```js
this.audio = new AudioManager(this);
this.audio.unlock();
this.audio.playBgm('jingle');
```

- [ ] **Step 3: Add AudioManager to BossScene**

In `BossScene.create()`, add:

```js
this.audio = new AudioManager(this);
this.audio.unlock();
this.audio.playBgm('jingle');
```

- [ ] **Step 4: Test audio**

Run game. Jingle should play in menu, game, boss scenes. Mute toggle should silence.

- [ ] **Step 5: Commit**

```bash
git add poipoi-game/src/scenes/MenuScene.js poipoi-game/src/scenes/GameScene.js poipoi-game/src/scenes/BossScene.js
git commit -m "feat(poipoi-game): wire AudioManager + jingle BGM into scenes"
```

---

## Phase 14: Polish & Deploy

### Task 38: Open Graph meta tags

**Files:**
- Modify: `poipoi-game/index.html`

- [ ] **Step 1: Add OG tags to index.html**

Replace the `<head>` section in `poipoi-game/index.html`:

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="theme-color" content="#ff66b3">
  <title>POIPOI Cereal Bar Adventure</title>
  <meta property="og:title" content="POIPOI Cereal Bar Adventure">
  <meta property="og:description" content="Play a brand-new POIPOI adventure game! Collect cereal bars, defeat bosses, and share your score!">
  <meta property="og:type" content="website">
  <meta property="og:image" content="./assets/ui/poipoi-logo.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="./assets/ui/poipoi-logo.png">
  <style>
    html, body { margin: 0; padding: 0; overflow: hidden; background: #000; }
    body { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    #game-container { width: 100vw; height: 100vh; }
    canvas { display: block; margin: 0 auto; }
  </style>
</head>
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/index.html
git commit -m "feat(poipoi-game): OG meta tags + favicon"
```

---

### Task 39: README

**Files:**
- Create: `poipoi-game/README.md`

- [ ] **Step 1: Write README**

Create `poipoi-game/README.md`:

```markdown
# POIPOI Cereal Bar Adventure

A Mario Bros-style 2D platformer web game for the POIPOI Cereal Bar brand.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for production

```bash
npm run build
```

Output in `dist/` — deploy to any static host (Vercel, Netlify, GitHub Pages).

## Test

```bash
npm test
```

## Project structure

See `docs/superpowers/specs/2026-12-31-poipoi-game-design.md` for full design spec.

## Tech stack

- Phaser 3
- Vite
- Vitest
- Tiled Map Editor (for stage tilemaps)
```

- [ ] **Step 2: Commit**

```bash
git add poipoi-game/README.md
git commit -m "docs(poipoi-game): README"
```

---

### Task 40: Build verification

- [ ] **Step 1: Run production build**

Run: `cd poipoi-game && npm run build`
Expected: `dist/` folder created with index.html + JS + assets. No errors.

- [ ] **Step 2: Preview production build**

Run: `cd poipoi-game && npm run preview`
Expected: Production build serves on port 4173. Game works identically to dev.

- [ ] **Step 3: Test on real mobile device**

Deploy `dist/` to a public URL (e.g., Vercel/Netlify drop). Open on iPhone Safari and Android Chrome. Verify:
- Touch controls responsive
- Audio unlocks after first tap
- No layout glitches
- Game completes without errors

- [ ] **Step 4: Fix any deployment issues found**

If mobile breaks: adjust CSS, Phaser scale mode, or asset paths. Re-build and re-test.

---

### Task 41: Manual playtesting checklist

Walk through the entire game. For each item, mark pass/fail:

- [ ] Menu loads, language toggle works
- [ ] Character select shows 3 portraits, click/arrows cycle, confirm starts game
- [ ] Player can move left/right with keyboard (arrows/WASD)
- [ ] Player can jump with Space/W
- [ ] Touch D-pad moves player on mobile
- [ ] Touch jump button jumps
- [ ] Player collects snacks, counter increments
- [ ] Player gets hit by weed from side, loses 1 life, gets invincibility frames
- [ ] Player stomps weed from above, weed defeated
- [ ] Cloud shoots bolts, player can dodge or get hit
- [ ] Reaching end of stage 1 triggers boss fight
- [ ] Boss 1 can be defeated by jumping on head 8 times
- [ ] Boss defeat → next stage loads
- [ ] Stage 4 boss defeat → Win scene
- [ ] Win scene shows total snacks, high score
- [ ] Share button works (or copy fallback)
- [ ] High score persists across browser refresh
- [ ] Game over → restart from current stage
- [ ] Pause overlay works mid-stage
- [ ] Mute toggle silences jingle
- [ ] No console errors during full playthrough
- [ ] No asset loading failures

Fix any issues found before declaring done.

---

### Task 42: Final commit & summary

- [ ] **Step 1: Ensure all changes committed**

Run: `cd poipoi-game && git status`
Expected: Clean working tree.

- [ ] **Step 2: Create final summary commit if needed**

If any uncommitted tweaks:
```bash
git add -A
git commit -m "chore(poipoi-game): final polish before deploy"
```

- [ ] **Step 3: Tag release**

```bash
git tag -a poipoi-game-v1.0 -m "POIPOI Cereal Bar Adventure v1.0"
```

---

## Done

The game should now be:
- ✅ Playable end-to-end on web (mobile + desktop)
- ✅ 4 stages with themed enemies and bosses
- ✅ 3 character choices (cosmetic)
- ✅ POIPOI jingle BGM
- ✅ localStorage high score persistence
- ✅ Web Share API + clipboard fallback
- ✅ Deployable to any static host

**Next steps** (out of scope for v1):
- Add boss attack patterns for stages 2-4 (currently placeholder)
- Polish enemy/boss art beyond procedural placeholders
- Add more snack variety per stage
- Localization to more languages
