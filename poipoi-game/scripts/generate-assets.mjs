import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets');
mkdirSync(OUT, { recursive: true });

async function svgToPng(svg, path) {
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  writeFileSync(path, buf);
  console.log(`OK ${path.split('/').pop()}`);
}

// === ENEMIES ===
const weedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="22" fill="#4caf50" stroke="#000" stroke-width="3"/>
  ${[0,1,2,3,4].map(i => {
    const a = (i/5) * Math.PI * 2;
    const x = 24 + Math.cos(a) * 16;
    const y = 24 + Math.sin(a) * 16;
    return `<circle cx="${x}" cy="${y}" r="6" fill="#2e7d32" stroke="#000" stroke-width="2"/>`;
  }).join('')}
  <rect x="16" y="20" width="4" height="6" fill="#f00"/>
  <rect x="28" y="20" width="4" height="6" fill="#f00"/>
</svg>`;
await svgToPng(weedSvg, `${OUT}/enemies/weed.png`);

const cloudSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48" viewBox="0 0 64 48">
  <circle cx="20" cy="28" r="16" fill="#333" stroke="#000" stroke-width="3"/>
  <circle cx="36" cy="24" r="18" fill="#333" stroke="#000" stroke-width="3"/>
  <circle cx="48" cy="30" r="14" fill="#333" stroke="#000" stroke-width="3"/>
  <rect x="22" y="22" width="6" height="6" fill="#f00"/>
  <rect x="38" y="22" width="6" height="6" fill="#f00"/>
</svg>`;
await svgToPng(cloudSvg, `${OUT}/enemies/cloud.png`);

const boltSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="32" viewBox="0 0 16 32">
  <polygon points="8,0 2,16 6,16 2,32 14,12 8,12 14,0" fill="#ffeb3b" stroke="#000" stroke-width="2"/>
</svg>`;
await svgToPng(boltSvg, `${OUT}/enemies/cloud-bolt.png`);

// === BOSSES ===
const kingWeedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <circle cx="96" cy="96" r="80" fill="#2e7d32" stroke="#000" stroke-width="5"/>
  ${[0,1,2,3,4,5,6,7].map(i => {
    const a = (i/8) * Math.PI * 2;
    const x = 96 + Math.cos(a) * 60;
    const y = 96 + Math.sin(a) * 60;
    return `<circle cx="${x}" cy="${y}" r="20" fill="#1b5e20" stroke="#000" stroke-width="3"/>`;
  }).join('')}
  <rect x="60" y="80" width="30" height="20" fill="#fff" stroke="#000" stroke-width="2"/>
  <rect x="102" y="80" width="30" height="20" fill="#fff" stroke="#000" stroke-width="2"/>
  <circle cx="76" cy="90" r="8" fill="#f00"/>
  <circle cx="118" cy="90" r="8" fill="#f00"/>
  <path d="M76 130 Q96 150 116 130" stroke="#000" stroke-width="4" fill="none"/>
</svg>`;
await svgToPng(kingWeedSvg, `${OUT}/bosses/king-weed.png`);

const golemSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="192" viewBox="0 0 160 192">
  <rect x="20" y="40" width="120" height="140" fill="#5d2f0a" stroke="#000" stroke-width="5"/>
  <rect x="40" y="60" width="20" height="20" fill="#8b4513" stroke="#000" stroke-width="2"/>
  <rect x="100" y="100" width="25" height="25" fill="#8b4513" stroke="#000" stroke-width="2"/>
  <rect x="50" y="130" width="18" height="18" fill="#8b4513" stroke="#000" stroke-width="2"/>
  <rect x="50" y="70" width="16" height="16" fill="#fff"/>
  <rect x="94" y="70" width="16" height="16" fill="#fff"/>
  <circle cx="58" cy="78" r="6" fill="#000"/>
  <circle cx="102" cy="78" r="6" fill="#000"/>
  <path d="M60 110 Q80 120 100 110" stroke="#000" stroke-width="3" fill="none"/>
</svg>`;
await svgToPng(golemSvg, `${OUT}/bosses/chocolate-golem.png`);

const machineSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="160" viewBox="0 0 176 160">
  <rect x="20" y="30" width="136" height="120" fill="#616161" stroke="#000" stroke-width="4"/>
  <rect x="30" y="40" width="20" height="20" fill="#9e9e9e" stroke="#000" stroke-width="2"/>
  <rect x="126" y="50" width="25" height="25" fill="#9e9e9e" stroke="#000" stroke-width="2"/>
  <circle cx="60" cy="80" r="8" fill="#f00"/>
  <circle cx="116" cy="80" r="8" fill="#ff0"/>
  <rect x="70" y="100" width="40" height="30" fill="#000"/>
  <rect x="76" y="108" width="8" height="8" fill="#0ff"/>
  <rect x="96" y="108" width="8" height="8" fill="#0ff"/>
  <rect x="86" y="125" width="8" height="5" fill="#0ff"/>
</svg>`;
await svgToPng(machineSvg, `${OUT}/bosses/broken-machine.png`);

const snackmancerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="192" viewBox="0 0 144 192">
  <polygon points="20,70 72,0 124,70" fill="#6a1b9a" stroke="#000" stroke-width="4"/>
  <rect x="32" y="60" width="80" height="120" fill="#4a148c" stroke="#000" stroke-width="4"/>
  <rect x="50" y="70" width="44" height="30" fill="#000"/>
  <circle cx="60" cy="82" r="5" fill="#f00"/>
  <circle cx="84" cy="82" r="5" fill="#f00"/>
  <rect x="50" y="110" width="44" height="60" fill="#311b92" stroke="#000" stroke-width="2"/>
  <circle cx="72" cy="135" r="6" fill="#ff66b3"/>
  <circle cx="60" cy="155" r="4" fill="#ffeb3b"/>
  <circle cx="84" cy="155" r="4" fill="#4caf50"/>
</svg>`;
await svgToPng(snackmancerSvg, `${OUT}/bosses/snackmancer.png`);

// === TILESETS ===
const tilesConfigs = [
  { name: 'strawberry', main: '#ffb3d1', accent: '#ff66b3' },
  { name: 'chocolate', main: '#8b4513', accent: '#5d2f0a' },
  { name: 'factory', main: '#9e9e9e', accent: '#616161' },
  { name: 'castle', main: '#bdbdbd', accent: '#757575' }
];

for (const t of tilesConfigs) {
  const tilesSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="32" viewBox="0 0 96 32">
    <rect x="0" y="0" width="32" height="32" fill="${t.main}" stroke="#000" stroke-width="3"/>
    <rect x="4" y="4" width="8" height="8" fill="${t.accent}"/>
    <rect x="20" y="12" width="6" height="6" fill="${t.accent}"/>
    <rect x="32" y="0" width="32" height="32" fill="${t.accent}" stroke="#000" stroke-width="3"/>
    <rect x="36" y="4" width="8" height="8" fill="${t.main}"/>
    <rect x="64" y="0" width="32" height="32" fill="#000" stroke="#000" stroke-width="3"/>
    <rect x="68" y="4" width="6" height="6" fill="${t.main}"/>
  </svg>`;
  await svgToPng(tilesSvg, `${OUT}/tilesets/${t.name}.png`);
}

// === BACKGROUNDS (simple gradients) ===
const bgConfigs = [
  { name: 'strawberry', c1: '#ffb3d1', c2: '#ff66b3' },
  { name: 'chocolate', c1: '#a1887f', c2: '#5d2f0a' },
  { name: 'factory', c1: '#90a4ae', c2: '#37474f' },
  { name: 'castle', c1: '#5e35b1', c2: '#1a0033' }
];

for (const bg of bgConfigs) {
  // create gradient via SVG
  const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="${bg.c1}"/>
      <stop offset="100%" stop-color="${bg.c2}"/>
    </linearGradient></defs>
    <rect width="960" height="540" fill="url(#g)"/>
    <circle cx="100" cy="80" r="40" fill="#fff" opacity="0.3"/>
    <circle cx="800" cy="120" r="50" fill="#fff" opacity="0.3"/>
    <circle cx="500" cy="60" r="35" fill="#fff" opacity="0.3"/>
  </svg>`;
  await svgToPng(bgSvg, `${OUT}/backgrounds/${bg.name}-bg.png`);
}

// === SNACKS (POIPOI Cereal Bar) ===
const snackStrawberrySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="180" viewBox="0 0 60 180">
  <!-- Packaging wrapper -->
  <rect x="2" y="2" width="56" height="176" fill="#ffb3d1" stroke="#000" stroke-width="2" rx="4"/>
  <!-- Twisted ends -->
  <polygon points="2,2 12,2 6,18" fill="#ff8aa8" stroke="#000" stroke-width="2"/>
  <polygon points="58,2 48,2 54,18" fill="#ff8aa8" stroke="#000" stroke-width="2"/>
  <polygon points="2,178 12,178 6,162" fill="#ff8aa8" stroke="#000" stroke-width="2"/>
  <polygon points="58,178 48,178 54,162" fill="#ff8aa8" stroke="#000" stroke-width="2"/>
  <!-- POIPOI label area -->
  <rect x="8" y="40" width="44" height="100" fill="#ff66b3" stroke="#000" stroke-width="2"/>
  <!-- Brand text mock -->
  <text x="30" y="65" font-family="Arial" font-size="12" font-weight="bold" text-anchor="middle" fill="#fff">POIPOI</text>
  <text x="30" y="85" font-family="Arial" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">CEREAL</text>
  <text x="30" y="95" font-family="Arial" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">BAR</text>
  <!-- Strawberry icon -->
  <circle cx="30" cy="115" r="10" fill="#e53935" stroke="#000" stroke-width="1"/>
  <text x="30" y="135" font-family="Arial" font-size="5" text-anchor="middle" fill="#fff">STRAWBERRY</text>
</svg>`;
await svgToPng(snackStrawberrySvg, `${OUT}/snacks/snack-strawberry.png`);

const snackChocolateSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="180" viewBox="0 0 60 180">
  <rect x="2" y="2" width="56" height="176" fill="#8d6e63" stroke="#000" stroke-width="2" rx="4"/>
  <polygon points="2,2 12,2 6,18" fill="#5d4037" stroke="#000" stroke-width="2"/>
  <polygon points="58,2 48,2 54,18" fill="#5d4037" stroke="#000" stroke-width="2"/>
  <polygon points="2,178 12,178 6,162" fill="#5d4037" stroke="#000" stroke-width="2"/>
  <polygon points="58,178 48,178 54,162" fill="#5d4037" stroke="#000" stroke-width="2"/>
  <rect x="8" y="40" width="44" height="100" fill="#5d2f0a" stroke="#000" stroke-width="2"/>
  <text x="30" y="65" font-family="Arial" font-size="12" font-weight="bold" text-anchor="middle" fill="#fff">POIPOI</text>
  <text x="30" y="85" font-family="Arial" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">CEREAL</text>
  <text x="30" y="95" font-family="Arial" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">BAR</text>
  <circle cx="30" cy="115" r="10" fill="#3e2723" stroke="#000" stroke-width="1"/>
  <text x="30" y="135" font-family="Arial" font-size="5" text-anchor="middle" fill="#fff">CHOCOLATE</text>
</svg>`;
await svgToPng(snackChocolateSvg, `${OUT}/snacks/snack-chocolate.png`);

// === UI: Heart, buttons, logo ===
const heartSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <path d="M16 28 L4 16 Q4 6 12 6 Q16 6 16 12 Q16 6 20 6 Q28 6 28 16 Z" fill="#f44" stroke="#000" stroke-width="2"/>
</svg>`;
await svgToPng(heartSvg, `${OUT}/ui/heart.png`);

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80" viewBox="0 0 240 80">
  <text x="120" y="25" font-family="Arial Black" font-size="14" font-weight="900" text-anchor="middle" fill="#000">ポイポイ</text>
  <text x="120" y="65" font-family="Arial Black" font-size="42" font-weight="900" text-anchor="middle" fill="#000">POIPOI</text>
  <text x="225" y="50" font-family="Arial" font-size="14" font-weight="bold" text-anchor="middle" fill="#000">®</text>
</svg>`;
await svgToPng(logoSvg, `${OUT}/ui/poipoi-logo.png`);

// portrait buttons (just colored circles for now)
const portraits = {
  hikari: '#ffd54a',
  sora: '#4fc3f7',
  mori: '#81c784'
};
for (const [name, color] of Object.entries(portraits)) {
  const portraitSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150">
    <circle cx="75" cy="75" r="70" fill="${color}" stroke="#000" stroke-width="4"/>
    <circle cx="60" cy="65" r="8" fill="#fff"/>
    <circle cx="90" cy="65" r="8" fill="#fff"/>
    <circle cx="62" cy="68" r="4" fill="#000"/>
    <circle cx="92" cy="68" r="4" fill="#000"/>
    <path d="M60 90 Q75 105 90 90" stroke="#000" stroke-width="3" fill="none"/>
  </svg>`;
  await svgToPng(portraitSvg, `${OUT}/ui/portrait-${name}.png`);
}

// control buttons
const btnDirs = {
  'btn-left': '◀',
  'btn-right': '▶',
  'btn-jump': '▲',
  'btn-pause': '⏸',
  'btn-mute': '🔇',
  'btn-unmute': '🔊'
};
for (const [name, icon] of Object.entries(btnDirs)) {
  const btnSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <circle cx="40" cy="40" r="38" fill="#fff" opacity="0.4" stroke="#000" stroke-width="3"/>
    <text x="40" y="55" font-family="Arial" font-size="36" font-weight="bold" text-anchor="middle" fill="#000">${icon}</text>
  </svg>`;
  await svgToPng(btnSvg, `${OUT}/ui/buttons/${name}.png`);
}

console.log('\\nAll procedural assets generated!');
