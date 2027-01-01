import sharp from 'sharp';

const SHEET = '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-14.png';

async function findColumns() {
  const meta = await sharp(SHEET).metadata();
  const { data, info } = await sharp(SHEET).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;

  // For each column, count how many yellow pixels exist (Hikari)
  const colCounts = new Array(w).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * info.channels;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      if (r > 200 && g > 150 && b < 130) {
        colCounts[x]++;
      }
    }
  }

  // Find groups of columns with >100 yellow pixels (character columns)
  const inCol = new Array(w).fill(false);
  for (let x = 0; x < w; x++) {
    if (colCounts[x] > 50) inCol[x] = true;
  }

  // Find character bounding boxes by columns
  let boxes = [];
  let inBox = false, startX = 0, endX = 0;
  for (let x = 0; x < w; x++) {
    if (inCol[x] && !inBox) {
      inBox = true; startX = x;
    } else if (!inCol[x] && inBox) {
      inBox = false; endX = x - 1;
      boxes.push({ startX, endX, width: endX - startX + 1 });
    }
  }

  console.log('Character column groups (Hikari):');
  for (const b of boxes) {
    console.log(`  x=${b.startX}-${b.endX} (${b.width}px wide)`);
  }
}

findColumns().catch(console.error);
