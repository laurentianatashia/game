import sharp from 'sharp';

async function findBoundingBox(file, colorCheck) {
  const meta = await sharp(file).metadata();
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  let minX = w, maxX = 0, minY = h, maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * info.channels;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      if (colorCheck(r, g, b)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  console.log(`BBox: x=${minX}-${maxX} (${maxX-minX}px wide), y=${minY}-${maxY} (${maxY-minY}px tall)`);
  return { minX, maxX, minY, maxY };
}

// Mori: green dominant
console.log('\nMori (all-13) green pixels:');
await findBoundingBox('/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-13.png',
  (r, g, b) => g > 150 && g > r + 30 && g > b + 30);

// Hikari: yellow dominant
console.log('\nHikari (all-14) yellow pixels:');
await findBoundingBox('/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-14.png',
  (r, g, b) => r > 200 && g > 150 && b < 130);

// Sora: blue dominant
console.log('\nSora (all-15) blue pixels:');
await findBoundingBox('/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-15.png',
  (r, g, b) => b > 180 && b > r + 50 && b > g + 30);
