import sharp from 'sharp';

const GUIDE = '/Users/laurentianatashia/Downloads/POIPOI Character Guide_ Hikari, Sora & Mori.webp';

async function analyze() {
  const meta = await sharp(GUIDE).metadata();
  const W = meta.width, H = meta.height;

  const { data, info } = await sharp(GUIDE).raw().toBuffer({ resolveWithObject: true });
  const channels = info.channels;

  function columnProfile(predicate) {
    // returns array of {x, count} for each column with non-zero count
    const cols = [];
    for (let x = 0; x < W; x++) {
      let count = 0;
      for (let y = 0; y < H; y++) {
        const idx = (y * W + x) * channels;
        if (predicate(data[idx], data[idx+1], data[idx+2])) count++;
      }
      cols.push({ x, count });
    }
    return cols;
  }

  // Find groups of consecutive columns with significant count
  function findGroups(cols, threshold = 30) {
    const groups = [];
    let cur = null;
    for (const c of cols) {
      if (c.count > threshold) {
        if (!cur) cur = { startX: c.x, endX: c.x, total: 0 };
        else cur.endX = c.x;
        cur.total += c.count;
      } else {
        if (cur) { groups.push(cur); cur = null; }
      }
    }
    if (cur) groups.push(cur);
    return groups;
  }

  console.log('=== HIKARI (yellow) main character regions ===');
  const yellowCols = columnProfile((r, g, b) => r > 200 && g > 150 && b < 130);
  const yellowGroups = findGroups(yellowCols, 50);
  for (const g of yellowGroups.slice(0, 8)) {
    console.log(`  x=${g.startX}-${g.endX} (${g.endX-g.startX+1}px wide)`);
  }

  console.log('\n=== SORA (blue) main character regions ===');
  const blueCols = columnProfile((r, g, b) => b > 180 && b > r + 50);
  const blueGroups = findGroups(blueCols, 50);
  for (const g of blueGroups.slice(0, 8)) {
    console.log(`  x=${g.startX}-${g.endX} (${g.endX-g.startX+1}px wide)`);
  }

  console.log('\n=== MORI (green) main character regions ===');
  const greenCols = columnProfile((r, g, b) => g > 150 && g > r + 20 && g > b + 20);
  const greenGroups = findGroups(greenCols, 50);
  for (const g of greenGroups.slice(0, 8)) {
    console.log(`  x=${g.startX}-${g.endX} (${g.endX-g.startX+1}px wide)`);
  }
}

analyze().catch(console.error);
