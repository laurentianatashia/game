import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/characters');
mkdirSync(`${OUT}/hikari`, { recursive: true });
mkdirSync(`${OUT}/sora`, { recursive: true });
mkdirSync(`${OUT}/mori`, { recursive: true });

const SHEETS = {
  hikari: '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-14.png',
  sora:   '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-15.png',
  mori:   '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-13.png'
};

// Bounding boxes from find-bbox.mjs:
// Mori: x 688-3786, y 517-5239
// Hikari: x 891-4045, y 406-5107
// Sora: x 660-3788, y 437-5194
// Each sheet has ~15 columns (5 turnaround + 7 expressions + 3 actions)
// Approx column width: 3000/15 = 200px
// Character height centered, but the action poses are smaller

// Try: first column = front pose, ~280px wide centered vertically
const FRONT_CROPS = {
  hikari: { left: 900,  top: 600, width: 320, height: 1700 },
  sora:   { left: 680,  top: 600, width: 320, height: 1700 },
  mori:   { left: 700,  top: 600, width: 320, height: 1700 }
};

// 3/4 front: column 2
const HALF_CROPS = {
  hikari: { left: 1300, top: 600, width: 320, height: 1700 },
  sora:   { left: 1100, top: 600, width: 320, height: 1700 },
  mori:   { left: 1100, top: 600, width: 320, height: 1700 }
};

async function extractSprite(input, output, box, options = {}) {
  await sharp(input)
    .extract(box)
    .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(output);
}

for (const char of ['hikari', 'sora', 'mori']) {
  const sheet = SHEETS[char];
  const frontBox = FRONT_CROPS[char];
  const halfBox = HALF_CROPS[char];

  // idle - front pose
  await extractSprite(sheet, `${OUT}/${char}/idle.png`, frontBox);
  console.log(`OK ${char}/idle`);

  // walk frames - same image but slight resize variations + horizontal flip for variety
  for (let i = 1; i <= 3; i++) {
    const flop = i % 2 === 0;
    const offset = (i - 1) * 30; // slight x offset variation
    await sharp(sheet)
      .extract({ ...frontBox, left: frontBox.left + offset })
      .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .flop(flop)
      .png()
      .toFile(`${OUT}/${char}/walk-${i}.png`);
    console.log(`OK ${char}/walk-${i}`);
  }

  // jump - 3/4 view
  await extractSprite(sheet, `${OUT}/${char}/jump.png`, halfBox);
  console.log(`OK ${char}/jump`);

  // hurt - desaturated front
  await sharp(sheet)
    .extract(frontBox)
    .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .modulate({ saturation: 0.3 })
    .png()
    .toFile(`${OUT}/${char}/hurt.png`);
  console.log(`OK ${char}/hurt`);
}

// Portraits (larger, from front pose)
const outDir = resolve(__dirname, '../assets/ui');
for (const char of ['hikari', 'sora', 'mori']) {
  await sharp(SHEETS[char])
    .extract({ ...FRONT_CROPS[char], width: 500 })
    .resize(300, 300, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(`${outDir}/portrait-${char}.png`);
  console.log(`OK portrait-${char}`);
}

console.log('\nDone!');
