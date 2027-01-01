import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../assets/characters');
mkdirSync(`${OUT}/hikari`, { recursive: true });
mkdirSync(`${OUT}/sora`, { recursive: true });
mkdirSync(`${OUT}/mori`, { recursive: true });

const GUIDE = '/Users/laurentianatashia/Downloads/POIPOI Character Guide_ Hikari, Sora & Mori.webp';

// From analyze-guide.mjs + Y inspection:
// Hikari main: x 58-215 (158w), Y ~30-280
// Sora main: x 50-201 (152w), Y ~340-590
// Mori main: x 43-213 (171w), Y ~680-930

// Use slightly padded bounds to capture full character including outline
const MAINS = {
  hikari: { left: 50,  top: 30,    width: 180, height: 250 },
  sora:   { left: 40,  top: 340,   width: 175, height: 240 },
  mori:   { left: 30,  top: 620,   width: 200, height: 250 }
};

async function extractSprite(input, output, box) {
  await sharp(input)
    .extract(box)
    .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(output);
}

for (const char of ['hikari', 'sora', 'mori']) {
  const box = MAINS[char];

  await extractSprite(GUIDE, `${OUT}/${char}/idle.png`, box);
  console.log(`OK ${char}/idle`);

  for (let i = 1; i <= 3; i++) {
    const flop = i % 2 === 0;
    await sharp(GUIDE)
      .extract(box)
      .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .flop(flop)
      .png()
      .toFile(`${OUT}/${char}/walk-${i}.png`);
    console.log(`OK ${char}/walk-${i}`);
  }

  await extractSprite(GUIDE, `${OUT}/${char}/jump.png`, box);
  console.log(`OK ${char}/jump`);

  await sharp(GUIDE)
    .extract(box)
    .resize(128, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .modulate({ saturation: 0.3 })
    .png()
    .toFile(`${OUT}/${char}/hurt.png`);
  console.log(`OK ${char}/hurt`);
}

const outDir = resolve(__dirname, '../assets/ui');
for (const char of ['hikari', 'sora', 'mori']) {
  await sharp(GUIDE)
    .extract(MAINS[char])
    .resize(300, 300, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(`${outDir}/portrait-${char}.png`);
  console.log(`OK portrait-${char}`);
}

console.log('\nDone!');
