# POIPOI Cereal Bar Adventure

A Mario Bros-style 2D platformer web game for the POIPOI Cereal Bar brand.

## Features

- 🎮 4 themed stages (Strawberry Fields, Chocolate Mountain, Cereal Bar Factory, POIPOI Castle)
- 🦸 3 playable characters (Hikari, Sora, Mori)
- 🍪 Collect POIPOI Cereal Bar snacks
- 👾 Themed enemies (Weed, Cloud) + 4 bosses
- 📱 Mobile-first touch controls + keyboard support
- 🌐 English + Indonesian (toggle in menu)
- 🎵 POIPOI jingle BGM
- 💾 High score saved in browser (localStorage)
- 📤 Share score via Web Share API + clipboard fallback

## Tech stack

- **Phaser 3** (game framework)
- **Vite** (dev server + build)
- **Vitest** (unit tests)
- Vanilla JS (ES modules)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Build for production

```bash
npm run build
```

Output in `dist/` — deploy to any static host (Vercel, Netlify, GitHub Pages).

## Run tests

```bash
npm test
```

## Project structure

```
poipoi-game/
├── src/
│   ├── main.js              # Phaser game boot + scene registry
│   ├── config.js            # Phaser config (size, scale, gravity)
│   ├── scenes/              # All Phaser scenes (Boot, Menu, Game, Boss, etc.)
│   ├── entities/            # Player, enemies, bosses, snack
│   ├── data/                # Stages config, asset manifest, i18n
│   └── utils/               # ScoreStore, AudioManager, InputManager, ShareHelper
├── assets/                  # All game assets (characters, snacks, enemies, audio)
├── scripts/                 # Procedural asset generators
├── tests/                   # Vitest unit tests
└── dist/                    # Production build output
```

## Documentation

- Design spec: `docs/superpowers/specs/2026-12-31-poipoi-game-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-31-poipoi-game.md`

## Controls

**Touch (mobile):**
- Bottom-left D-pad: move left/right
- Bottom-right button: jump (tap = jump, hold = higher jump)
- Top-right: pause

**Keyboard (desktop):**
- Arrow keys or A/D: move
- Space, W, or Up: jump
- Esc or P: pause

## License

UNLICENSED — proprietary brand asset for POIPOI.
