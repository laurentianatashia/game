# POIPOI Cereal Bar Adventure — Design Spec

**Date:** 2026-12-31
**Status:** Approved (pending user review of written spec)
**Author:** Brainstorming session with user

## 1. Overview

A Mario Bros-style 2D side-scrolling platformer web game for the POIPOI Cereal Bar brand. Players choose one of three POIPOI characters (Hikari, Sora, Mori) and progress through 4 themed stages collecting POIPOI Cereal Bar snacks, defeating themed enemies, and battling a boss at the end of each stage. The game is built with Phaser 3, runs in any modern browser, and is optimized for mobile-first touch controls while supporting desktop keyboards.

**Purpose:** Brand activation through gamification. Players encounter POIPOI branding throughout — characters, products, jingle — encouraging affinity and shareability.

## 2. Goals & Non-Goals

### Goals
- Brand-aligned: POIPOI characters, products, logo, and jingle are central to the experience
- Mobile-first: touch controls work smoothly on iOS/Android browsers
- Shareable: short play sessions, Win screen with share capability, deployable as a single URL
- Self-contained: pure static site, no backend, deployable anywhere

### Non-Goals
- No backend services (no accounts, no analytics, no server-side high scores)
- No multiplayer
- No in-app purchases
- No app store deployment (web only)
- No complex RPG progression (no inventory, no skill trees)
- No level editor for players

## 3. Target Audience

- Children 6-12 years old (primary)
- Indonesian market
- Mobile-first players (Instagram/TikTok reach)
- Casual players who will share on social media

## 4. Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Framework | **Phaser 3** (latest stable) | Mature 2D game framework with built-in physics, sprite animation, tilemap support |
| Renderer | HTML5 Canvas | Phaser default |
| Language | Vanilla JS (ES modules) | No bundler complexity, fast deploy |
| Build tool | Vite (optional, dev only) | HMR during development; production is static |
| Tilemap editor | Tiled Map Editor | Free, open-source, JSON output, easy stage editing |
| Hosting | Any static host (Vercel/Netlify/GitHub Pages) | Single bundle, no server logic |

## 5. Game Design

### 5.1 Player Characters

| Character | Color | Personality |
|-----------|-------|-------------|
| **Hikari** | Yellow + pink | The Smart Kid (bookworm, curious) |
| **Sora** | Blue + green | The Sporty Kid (active, cheerful) |
| **Mori** | Green + brown | The Adventurous Kid (nature-loving, brave) |

All three characters have identical gameplay mechanics — choice is cosmetic and HUD-themed.

### 5.2 Stages

Four stages, each themed to a POIPOI flavor:

| # | Stage | Theme | Enemies | Boss |
|---|-------|-------|---------|------|
| 1 | **Strawberry Fields** | Pink sky, strawberry fields | Gulma (weed walking on ground) | King Weed (giant weed that throws seeds) |
| 2 | **Chocolate Mountain** | Brown mountain, chocolate river | Awan Hitam (black cloud, flies in zigzag, shoots bolts) | Chocolate Golem (stone golem, throws boulders) |
| 3 | **Cereal Bar Factory** | Factory interior, conveyor belts, machines | Mixed: Gulma + Awan | Broken Machine (shoots random snacks) |
| 4 | **POIPOI Castle** | Castle, snack-sized world | All previous enemies | Snackmancer (villain POIPOI-style, summons snacks) |

Each stage:
- Length: ~60 seconds of gameplay
- Collectibles: 15-20 POIPOI snack bars per stage
- 3 lives; restart from stage start if all lives lost
- Stage end → cutscene mini → boss fight in dedicated arena

### 5.3 Core Mechanics

**Movement:**
- Left/right movement, max speed ~200 px/s with gradual acceleration
- Jump: tap → normal height ~120px; tap-and-hold → variable jump (slightly higher)
- No double jump (simple and fair)
- Gravity: ~800 px/s²

**Combat:**
- Defeat enemies by jumping on their head (1 hit each)
- Hitting enemy from side/bottom = -1 life + knockback
- Player invincibility frames: 1.5s after hit (character blinks)

**Collectibles:**
- 2 snack variants: Strawberry Bar (pink packaging) and Chocolate Bar (brown packaging)
- Variant displayed matches current stage theme
- Collecting: sparkle effect + counter increment + "+1" popup
- Bonus: +1000 score × remaining lives on stage complete

**Boss fights:**
- Dedicated arena scene
- Boss HP bar at top
- Player defeats boss by hitting boss head 8 times
- Boss-specific attack patterns (see Stage table)
- Collectible snacks present in arena for bonus score

**Lives system:**
- Start with 3 lives (hearts in HUD)
- 0 lives → Game Over scene → restart current stage
- No checkpoints within a stage

### 5.4 UI & HUD

**Boot/Loading screen:**
- POIPOI logo centered
- Loading bar
- Black background

**Menu scene:**
- Title text (no logo — logo is loading-screen only)
- "START" button
- Language toggle (EN/ID)
- Mute toggle

**Character Select scene:**
- Three character portraits (Hikari, Sora, Mori)
- Tap to select, "CONFIRM" button
- Selected character tints the HUD for the run

**In-game HUD:**
- Top-left: 3 hearts (lives)
- Top-center: snack counter
- Top-right: pause button + mute toggle
- Bottom-left: touch D-pad (left/right)
- Bottom-right: jump button

**Pause overlay:**
- Semi-transparent dark overlay
- Buttons: Resume / Restart Stage / Quit to Menu

**Game Over scene:**
- "GAME OVER" title
- Snacks collected this run
- "RETRY" / "MENU" buttons

**Win scene:**
- "POIPOI ADVENTURE COMPLETE!" title
- Total snacks collected
- High score (from localStorage, if beaten shows "NEW BEST!")
- Share button (Web Share API + copy-link fallback)

### 5.5 Controls

**Touch (primary, mobile):**
- On-screen D-pad (bottom-left): left/right movement
- Jump button (bottom-right): tap = jump, hold = higher jump
- Pause button (top-right)
- All buttons ≥ 64×64 px for thumb-friendly hit targets

**Keyboard (secondary, desktop):**
- Arrow Left/Right or A/D: movement
- Space or W: jump
- Escape or P: pause

### 5.6 Audio

| Type | Asset | Notes |
|------|-------|-------|
| BGM | POIPOI jingle (user-provided, convert MPEG → MP3) | Loop throughout game, volume 0.5 |
| SFX | jump | Short boing |
| SFX | collect-snack | Chime |
| SFX | hit | Thud |
| SFX | boss-defeat | Victory chord |
| SFX | game-over | Sad trombone |

Audio context unlocks on first user tap (browser policy). Mute toggle in HUD and menu.

### 5.7 Scoring & Persistence

- Score = total snacks collected × 100 + stage complete bonuses
- High score persisted in `localStorage` under key `poipoi-game:high-score`
- High score shown on Win scene; "NEW BEST!" badge if beaten
- No per-user tracking, no analytics

### 5.8 Sharing

Win screen includes share button:
1. Primary: Web Share API (mobile browsers support `navigator.share` with text+URL)
2. Fallback: copy game URL + score text to clipboard with "Copied!" toast

## 6. Architecture

### 6.1 Project Structure

```
poipoi-game/
├── index.html              # Entry point, canvas, meta tags
├── src/
│   ├── main.js             # Phaser config, scene registry
│   ├── scenes/
│   │   ├── BootScene.js    # Asset loading + loading bar
│   │   ├── MenuScene.js    # Title + Start + settings
│   │   ├── CharacterSelect.js  # Pick Hikari/Sora/Mori
│   │   ├── GameScene.js    # Main platformer (parametrized per stage)
│   │   ├── BossScene.js    # Boss fights (parametrized per boss)
│   │   ├── HUDScene.js     # Overlay: lives, snacks, pause
│   │   ├── GameOverScene.js
│   │   ├── WinScene.js     # Final screen with share
│   │   └── PauseScene.js   # Pause overlay (modal-style)
│   ├── entities/
│   │   ├── Player.js       # Player character + state machine
│   │   ├── Snack.js        # Collectible POIPOI bar
│   │   ├── Platform.js     # Static/moving platforms
│   │   ├── enemies/
│   │   │   ├── Weed.js
│   │   │   └── Cloud.js
│   │   └── bosses/
│   │       ├── KingWeed.js
│   │       ├── ChocolateGolem.js
│   │       ├── BrokenMachine.js
│   │       └── Snackmancer.js
│   ├── data/
│   │   ├── stages.js       # Stage config (map, enemies, boss, theme)
│   │   ├── assets.js       # Asset manifest
│   │   └── i18n.js         # UI strings (en/id)
│   └── utils/
│       ├── AudioManager.js # Jingle + SFX routing
│       ├── ScoreStore.js   # localStorage wrapper
│       └── ShareHelper.js  # Web Share API + clipboard fallback
├── assets/
│   ├── characters/
│   │   ├── hikari/{idle,walk,jump,hurt}.png
│   │   ├── sora/{idle,walk,jump,hurt}.png
│   │   └── mori/{idle,walk,jump,hurt}.png
│   ├── snacks/
│   │   ├── snack-strawberry.png
│   │   ├── snack-chocolate.png
│   │   └── snack-sparkle-{0..3}.png
│   ├── enemies/
│   │   ├── weed.png
│   │   ├── cloud.png
│   │   └── cloud-bolt.png
│   ├── bosses/
│   │   ├── king-weed.png
│   │   ├── chocolate-golem.png
│   │   ├── broken-machine.png
│   │   └── snackmancer.png
│   ├── tilesets/
│   │   ├── strawberry-tiles.png
│   │   ├── chocolate-tiles.png
│   │   ├── factory-tiles.png
│   │   └── castle-tiles.png
│   ├── backgrounds/
│   │   └── {strawberry,chocolate,factory,castle}-bg.png
│   ├── ui/
│   │   ├── poipoi-logo.png
│   │   ├── heart.png
│   │   ├── snack-icon.png
│   │   ├── btn-{left,right,jump,pause}.png
│   │   └── character-portrait-{hikari,sora,mori}.png
│   └── audio/
│       ├── jingle.mp3      # POIPOI jingle (converted from user MPEG)
│       └── sfx/{jump,collect,hit,boss-defeat,game-over}.mp3
├── maps/                   # Tiled JSON exports per stage
│   ├── stage1-strawberry.json
│   ├── stage2-chocolate.json
│   ├── stage3-factory.json
│   └── stage4-castle.json
└── docs/
    └── (this spec + plan)
```

### 6.2 Scene Flow

```
Boot → Menu → CharacterSelect → Stage1 → Boss1 → Stage2 → Boss2
                                       ↓ (lives=0)
                                  GameOver → StageN restart
                                                ↓ (all 4 stages done)
                                              Win
```

### 6.3 Data-Driven Stages

`src/data/stages.js` exports an array of stage configs:

```js
[
  {
    id: 'strawberry',
    name: 'Strawberry Fields',
    mapKey: 'stage1-strawberry',
    backgroundKey: 'strawberry-bg',
    snackVariant: 'strawberry',
    enemies: ['weed'],
    bossKey: 'king-weed',
    spawnPoint: { x: 100, y: 400 }
  },
  // ... 3 more
]
```

Adding a 5th stage = add entry to this array + new map JSON + new asset files. No code changes.

### 6.4 Module Boundaries

- **Scenes** depend only on Phaser + entity classes + data configs
- **Entities** depend only on Phaser physics/animation (no scene knowledge)
- **Utils** are stateless helpers (AudioManager, ScoreStore, ShareHelper)
- **Data** modules are pure JS (no Phaser imports)

This allows scenes to be tested in isolation, and entities to be reused across scenes (e.g., Player used in both GameScene and BossScene).

## 7. Asset Pipeline

### 7.1 Input Assets from User

| Asset | Format | Status |
|-------|--------|--------|
| Character sheet (Hikari, Sora, Mori) | PNG with turnaround/expressions/action poses | Received |
| POIPOI Cereal Bar packaging (strawberry + chocolate) | PNG with dimensions | Received |
| POIPOI logo | PNG (black text) | Received |
| POIPOI jingle | MPEG audio | Pending — will convert to MP3 via ffmpeg |

### 7.2 Sprite Extraction

Character sheets contain turnaround (5 angles) + expressions (7) + action poses (2-3) for each character.

Extraction plan:
- For each character, crop 6 frames: `idle-front`, `walk-1`, `walk-2`, `walk-3`, `jump`, `hurt`
- Output: ~64×80 px PNG, transparent background
- Walk animation: 4 frames looped at 8 fps

Snack sprites:
- Crop snack area from packaging photos
- Output: ~30×60 px PNG, transparent background
- 2 variants: strawberry (pink) + chocolate (brown)
- Sparkle animation: 4 frames

### 7.3 Procedurally Generated Assets

Assets not provided by user will be generated procedurally via SVG/Canvas drawing (no AI/external designer dependency):
- Enemy sprites: Weed (green leafy blob + angry face), Cloud (dark cloud + red eyes), Bolt (lightning)
- Boss sprites: 4 boss characters, simple cartoon style consistent with POIPOI
- Backgrounds: Solid color backgrounds with gradient + themed decorations (clouds, mountains)
- Tiles: Solid color tiles with simple outline borders
- UI elements: Heart icons, buttons, character portraits (cropped from character sheet)

Style consistency: All procedural sprites use rounded shapes, bold outlines (3-4px black), flat shading — matching the POIPOI character sheet aesthetic.

## 8. Testing Strategy

### 8.1 Manual Playtesting

Per stage:
- Walk through entire stage
- Verify all snacks are collectible
- Verify enemy collision from above defeats enemy
- Verify enemy collision from side = -1 life
- Verify jump physics feel right
- Verify stage finish triggers boss scene

### 8.2 Scene Transitions

Test all scene flow:
- Boot → Menu → CharacterSelect → Stage1
- Stage1 → Boss1 → Stage2
- Pause overlay from any scene
- Game Over → restart current stage
- Win from Stage4 boss defeat

### 8.3 Cross-Device

- Mobile: Chrome Android, Safari iOS (real devices, not just emulator)
- Desktop: Chrome, Firefox, Safari
- Window resize: responsive scaling on desktop

### 8.4 Edge Cases

- Audio context unlock (tap before sound works)
- Touch button responsiveness (no input lag)
- Pause/resume behavior (physics freeze + audio fade)
- Game Over → restart (no state leak)
- Asset loading failure (error message, retry)
- localStorage unavailable (high score still works in-session)

## 9. Deployment

- Static site → deploy to any static host (Vercel, Netlify, GitHub Pages)
- Total bundle: ~3-5 MB (compressed)
- Open Graph meta tags for social share preview
- Custom domain optional (e.g., `game.poipoi.id`)
- Build command: `vite build` → outputs to `dist/`
- Dev command: `vite` for HMR

## 10. Timeline

| Phase | Task | Estimate |
|-------|------|----------|
| 1 | Project setup, Phaser install, asset extraction | 1-2 days |
| 2 | BootScene + Menu + CharacterSelect scenes | 1 day |
| 3 | Player class + movement + 1 playable stage | 2 days |
| 4 | 4 stages with tilemaps | 2 days |
| 5 | Enemy AI (Weed, Cloud) + 4 Boss classes | 3 days |
| 6 | HUD + snack collection + lives + scoring | 1 day |
| 7 | Pause, Game Over, Win scenes | 1 day |
| 8 | Audio integration + jingle conversion | 0.5 day |
| 9 | Testing + bug fixing | 2 days |
| 10 | Deploy + share URL | 0.5 day |
| **Total** | | **~14-15 working days** |

## 11. Open Items (Resolved)

| Question | Decision |
|----------|----------|
| Logo placement | Loading screen only |
| UI language | English with toggle to Indonesian |
| High score persistence | localStorage |
| Share button | Web Share API + copy-link fallback |

## 12. Out-of-Scope

These were considered and explicitly excluded from MVP:
- Multiplayer / leaderboards
- Backend / accounts
- Analytics
- App store deployment
- Level editor
- More than 4 stages (could be added later via stages.js config)
- Soundtrack beyond the single POIPOI jingle
- Localization beyond English + Indonesian

## 13. Risks

| Risk | Mitigation |
|------|------------|
| User-provided jingle has poor audio quality | Re-record or use royalty-free alternative as fallback |
| Procedurally generated sprites don't match POIPOI brand | Iterate on style based on visual review |
| Touch controls feel sluggish | Test on real devices early; tune button size/position |
| Mobile browser audio unlock issues | Always unlock on first tap; clear UX affordance |
| Sprite sheet extraction is tedious | Use ImageMagick / Sharp script for batch crop |
| Timeline slips | Cut features: skip bosses (use simple larger enemies), reduce to 3 stages |

## 14. Success Criteria

Game is successful when:
- Player can pick a character and complete the game on mobile in under 5 minutes
- All 4 stages + bosses are beatable with 3 lives (medium difficulty)
- POIPOI branding is prominent (logo, characters, product, jingle)
- Win screen generates shareable result
- Game deploys as a single URL, no errors, loads in <3s on 4G
- High score persists across browser sessions
