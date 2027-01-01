import sharp from 'sharp';

const SHEET = '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-08.png';
const W = 4500, H = 5625;

async function inspect() {
  // Sample 100x100 tiles across the whole image
  const tileSize = 100;
  const tiles = [];
  for (let y = 0; y < H; y += tileSize) {
    for (let x = 0; x < W; x += tileSize) {
      const { data } = await sharp(SHEET)
        .extract({ left: x, top: y, width: Math.min(tileSize, W - x), height: Math.min(tileSize, H - y) })
        .raw()
        .toBuffer({ resolveWithObject: true });
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i]; g += data[i+1]; b += data[i+2]; n++;
      }
      tiles.push({ x, y, r: Math.round(r/n), g: Math.round(g/n), b: Math.round(b/n) });
    }
  }

  // Print colored tiles (where sum < 750 = not white)
  console.log('Non-white tiles (color samples):');
  const colored = tiles.filter(t => (t.r + t.g + t.b) < 700);
  // Group by Y to find character row bands
  const byY = {};
  for (const t of colored) {
    const yBand = Math.floor(t.y / 200) * 200;
    if (!byY[yBand]) byY[yBand] = [];
    byY[yBand].push(t);
  }

  console.log('\nBands with characters (Y range):');
  for (const [band, ts] of Object.entries(byY).sort((a, b) => a[0] - b[0])) {
    const xs = ts.map(t => t.x);
    const ys = ts.map(t => t.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    // avg color
    const avgR = Math.round(ts.reduce((s, t) => s + t.r, 0) / ts.length);
    const avgG = Math.round(ts.reduce((s, t) => s + t.g, 0) / ts.length);
    const avgB = Math.round(ts.reduce((s, t) => s + t.b, 0) / ts.length);
    console.log(`Y ${minY}-${maxY} (X ${minX}-${maxX}): avg rgb(${avgR}, ${avgG}, ${avgB}) [${ts.length} tiles]`);
  }

  // Identify green tiles specifically (Mori)
  console.log('\n--- GREEN tiles (likely Mori) ---');
  const greens = tiles.filter(t => t.g > 100 && t.g > t.r + 20 && t.g > t.b + 20);
  if (greens.length) {
    const gByY = {};
    for (const t of greens) {
      const yBand = Math.floor(t.y / 100) * 100;
      if (!gByY[yBand]) gByY[yBand] = [];
      gByY[yBand].push(t);
    }
    for (const [band, ts] of Object.entries(gByY).sort((a, b) => a[0] - b[0])) {
      const xs = ts.map(t => t.x);
      const ys = ts.map(t => t.y);
      console.log(`Y ${Math.min(...ys)}-${Math.max(...ys)} (X ${Math.min(...xs)}-${Math.max(...xs)}): ${ts.length} tiles`);
    }
  } else {
    console.log('No green tiles found');
  }
}

inspect().catch(console.error);
