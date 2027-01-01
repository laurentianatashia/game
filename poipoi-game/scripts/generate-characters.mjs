import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets');
mkdirSync(OUT, { recursive: true });

const CHARS = {
  hikari: { body: '#ffd54a', belly: '#fff3c4', accent: '#ff66b3', hat: '#ff4081', overalls: '#5c6bc0', beak: '#ff9800' },
  sora:   { body: '#4fc3f7', belly: '#e1f5fe', accent: '#0288d1', hat: '#43a047', jacket: '#1976d2', beak: '#ffb74d' },
  mori:   { body: '#81c784', belly: '#c8e6c9', accent: '#388e3c', hat: '#8d6e63', vest: '#a1887f', beak: '#6d4c41' }
};

function charSVG(char, pose) {
  const o = CHARS[char];
  const W = 64, H = 80;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;

  // arms (drawn behind body so they peek out)
  const armSwing = pose === 'walk-1' ? -4 : pose === 'walk-2' ? 0 : pose === 'walk-3' ? 4 : 0;
  if (pose === 'jump') {
    svg += `<ellipse cx="14" cy="34" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2" transform="rotate(-30 14 34)"/>`;
    svg += `<ellipse cx="50" cy="34" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2" transform="rotate(30 50 34)"/>`;
  } else if (pose === 'hurt') {
    svg += `<ellipse cx="14" cy="54" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="50" cy="54" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2"/>`;
  } else {
    svg += `<ellipse cx="14" cy="${44 + armSwing}" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="50" cy="${44 - armSwing}" rx="5" ry="8" fill="${o.body}" stroke="#000" stroke-width="2"/>`;
  }

  // body
  svg += `<ellipse cx="32" cy="50" rx="22" ry="26" fill="${o.body}" stroke="#000" stroke-width="3"/>`;
  svg += `<ellipse cx="32" cy="54" rx="14" ry="18" fill="${o.belly}"/>`;

  // head
  svg += `<circle cx="32" cy="26" r="18" fill="${o.body}" stroke="#000" stroke-width="3"/>`;

  // eyes
  if (pose === 'hurt') {
    svg += `<path d="M26 22 L30 28 M30 22 L26 28" stroke="#000" stroke-width="2" fill="none"/>`;
    svg += `<path d="M34 22 L38 28 M38 22 L34 28" stroke="#000" stroke-width="2" fill="none"/>`;
  } else {
    svg += `<circle cx="26" cy="24" r="4" fill="#fff"/>`;
    svg += `<circle cx="38" cy="24" r="4" fill="#fff"/>`;
    svg += `<circle cx="27" cy="25" r="2" fill="#000"/>`;
    svg += `<circle cx="39" cy="25" r="2" fill="#000"/>`;
  }

  // mouth
  if (char === 'mori') {
    svg += `<path d="M26 32 Q32 38 38 32" stroke="${o.beak}" stroke-width="2" fill="none"/>`;
  } else {
    svg += `<polygon points="32,30 28,34 36,34" fill="${o.beak}" stroke="#000" stroke-width="2"/>`;
  }

  // cheeks
  svg += `<circle cx="20" cy="30" r="3" fill="#ff8a80" opacity="0.5"/>`;
  svg += `<circle cx="44" cy="30" r="3" fill="#ff8a80" opacity="0.5"/>`;

  // headwear
  if (char === 'hikari') {
    svg += `<rect x="14" y="10" width="36" height="7" fill="${o.hat}" stroke="#000" stroke-width="2"/>`;
    svg += `<path d="M22 7 Q30 0 32 7 Q34 0 42 7 L32 10 Z" fill="#ff66b3" stroke="#000" stroke-width="2"/>`;
    svg += `<circle cx="32" cy="8" r="2.5" fill="#ff66b3" stroke="#000" stroke-width="1"/>`;
  } else if (char === 'sora') {
    svg += `<path d="M14 16 Q32 0 50 16 Z" fill="${o.hat}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="32" cy="16" rx="20" ry="3" fill="#2e7d32" stroke="#000" stroke-width="1"/>`;
  } else {
    svg += `<ellipse cx="32" cy="14" rx="22" ry="3" fill="${o.hat}" stroke="#000" stroke-width="2"/>`;
    svg += `<path d="M20 14 Q32 -2 44 14 Z" fill="${o.hat}" stroke="#000" stroke-width="2"/>`;
  }

  // clothing
  if (char === 'hikari') {
    svg += `<rect x="20" cy="42" width="5" height="10" fill="${o.overalls}" stroke="#000" stroke-width="2"/>`;
    svg += `<rect x="39" cy="42" width="5" height="10" fill="${o.overalls}" stroke="#000" stroke-width="2"/>`;
    svg += `<rect x="18" cy="50" width="28" height="16" fill="${o.overalls}" stroke="#000" stroke-width="2"/>`;
    svg += `<circle cx="32" cy="56" r="2" fill="#ffeb3b" stroke="#000" stroke-width="1"/>`;
  } else if (char === 'sora') {
    svg += `<rect x="16" cy="46" width="32" height="4" fill="#fff" stroke="#000" stroke-width="1"/>`;
  } else {
    svg += `<rect x="18" cy="48" width="28" height="18" fill="${o.vest}" stroke="#000" stroke-width="2"/>`;
    svg += `<rect x="24" cy="56" width="6" height="5" fill="#5d4037" stroke="#000" stroke-width="1"/>`;
  }

  // feet
  if (pose === 'jump') {
    svg += `<ellipse cx="24" cy="72" rx="7" ry="4" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="40" cy="72" rx="7" ry="4" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
  } else if (pose.startsWith('walk')) {
    const step = pose === 'walk-1' ? 2 : pose === 'walk-3' ? -2 : 0;
    svg += `<ellipse cx="${22 + step}" cy="74" rx="6" ry="3" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="${42 - step}" cy="74" rx="6" ry="3" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
  } else {
    svg += `<ellipse cx="22" cy="74" rx="6" ry="3" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
    svg += `<ellipse cx="42" cy="74" rx="6" ry="3" fill="${char === 'mori' ? '#6d4c41' : '#ff9800'}" stroke="#000" stroke-width="2"/>`;
  }

  svg += '</svg>';
  return svg;
}

const poses = ['idle', 'walk-1', 'walk-2', 'walk-3', 'jump', 'hurt'];
for (const char of Object.keys(CHARS)) {
  const charDir = `${OUT}/characters/${char}`;
  mkdirSync(charDir, { recursive: true });
  for (const pose of poses) {
    const svg = charSVG(char, pose);
    const buf = await sharp(Buffer.from(svg)).png().toBuffer();
    writeFileSync(`${charDir}/${pose}.png`, buf);
    console.log(`OK ${char}/${pose}`);
  }
}
