import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/ui');
mkdirSync(OUT, { recursive: true });

const CHARS = {
  hikari: { body: '#ffd54a', belly: '#fff3c4', beak: '#ff9800', hat: '#ff66b3', bow: '#ff4081', overalls: '#5c6bc0' },
  sora:   { body: '#4fc3f7', belly: '#e1f5fe', beak: '#ffb74d', hat: '#43a047', bow: '#2e7d32', jacket: '#1976d2' },
  mori:   { body: '#81c784', belly: '#c8e6c9', beak: '#6d4c41', hat: '#8d6e63', bow: '#5d4037', vest: '#a1887f' }
};

function portraitSVG(char) {
  const o = CHARS[char];
  const W = 150, H = 150;
  // Center on character (head + body)
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;

  // Body
  svg += `<ellipse cx="75" cy="100" rx="42" ry="48" fill="${o.body}" stroke="#000" stroke-width="4"/>`;
  svg += `<ellipse cx="75" cy="108" rx="28" ry="34" fill="${o.belly}"/>`;

  // Head
  svg += `<circle cx="75" cy="55" r="34" fill="${o.body}" stroke="#000" stroke-width="4"/>`;

  // Cheeks
  svg += `<circle cx="52" cy="62" r="6" fill="#ff8a80" opacity="0.6"/>`;
  svg += `<circle cx="98" cy="62" r="6" fill="#ff8a80" opacity="0.6"/>`;

  // Eyes
  svg += `<ellipse cx="63" cy="50" rx="8" ry="10" fill="#fff"/>`;
  svg += `<ellipse cx="87" cy="50" rx="8" ry="10" fill="#fff"/>`;
  svg += `<circle cx="65" cy="52" r="4" fill="#000"/>`;
  svg += `<circle cx="89" cy="52" r="4" fill="#000"/>`;
  // eye sparkle
  svg += `<circle cx="67" cy="50" r="1.5" fill="#fff"/>`;
  svg += `<circle cx="91" cy="50" r="1.5" fill="#fff"/>`;

  // Mouth/beak
  if (char === 'mori') {
    // big smile
    svg += `<path d="M58 72 Q75 90 92 72" stroke="${o.beak}" stroke-width="4" fill="${o.beak}"/>`;
  } else {
    // open beak
    svg += `<ellipse cx="75" cy="72" rx="6" ry="9" fill="${o.beak}" stroke="#000" stroke-width="2"/>`;
  }

  // Headwear
  if (char === 'hikari') {
    // pink headband
    svg += `<rect x="42" y="22" width="66" height="10" fill="${o.hat}" stroke="#000" stroke-width="2"/>`;
    // bow
    svg += `<path d="M60 14 Q70 4 75 14 Q80 4 90 14 L75 18 Z" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
    svg += `<circle cx="75" cy="16" r="4" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
  } else if (char === 'sora') {
    // green cap
    svg += `<path d="M40 30 Q75 0 110 30 L110 38 L40 38 Z" fill="${o.hat}" stroke="#000" stroke-width="3"/>`;
    // cap brim
    svg += `<ellipse cx="75" cy="36" rx="40" ry="5" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
    // cap button
    svg += `<circle cx="75" cy="14" r="4" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
  } else {
    // safari hat
    svg += `<ellipse cx="75" cy="30" rx="48" ry="6" fill="${o.hat}" stroke="#000" stroke-width="3"/>`;
    svg += `<path d="M50 28 Q75 -4 100 28 Z" fill="${o.hat}" stroke="#000" stroke-width="3"/>`;
    // hat band
    svg += `<rect x="42" y="26" width="66" height="6" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
  }

  // Body accessories
  if (char === 'hikari') {
    // overalls
    svg += `<rect x="50" y="90" width="50" height="30" fill="${o.overalls}" stroke="#000" stroke-width="3"/>`;
    svg += `<rect x="56" y="76" width="6" height="20" fill="${o.overalls}" stroke="#000" stroke-width="2"/>`;
    svg += `<rect x="88" y="76" width="6" height="20" fill="${o.overalls}" stroke="#000" stroke-width="2"/>`;
    // button
    svg += `<circle cx="75" cy="100" r="3" fill="#ffeb3b" stroke="#000" stroke-width="1"/>`;
  } else if (char === 'sora') {
    // jacket stripe
    svg += `<rect x="42" y="84" width="66" height="6" fill="#fff" stroke="#000" stroke-width="2"/>`;
    svg += `<rect x="42" y="96" width="66" height="3" fill="${o.jacket}"/>`;
  } else {
    // vest
    svg += `<rect x="48" y="84" width="54" height="34" fill="${o.vest}" stroke="#000" stroke-width="3"/>`;
    // pocket
    svg += `<rect x="60" y="100" width="10" height="10" fill="${o.bow}" stroke="#000" stroke-width="2"/>`;
  }

  svg += '</svg>';
  return svg;
}

for (const char of Object.keys(CHARS)) {
  const svg = portraitSVG(char);
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  writeFileSync(`${OUT}/portrait-${char}.png`, buf);
  console.log(`OK portrait-${char}`);
}
