import sharp from 'sharp';

async function inspect(file) {
  const meta = await sharp(file).metadata();
  console.log(`\n=== ${file.split('/').pop()} ===`);
  console.log(`Size: ${meta.width} x ${meta.height}`);

  // Sample multiple columns
  for (const xStart of [0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000]) {
    const bands = Math.floor(meta.height / 500);
    let found = [];
    for (let b = 0; b < bands; b++) {
      const y = b * 500;
      const { data } = await sharp(file)
        .extract({ left: xStart, top: y, width: 100, height: 100 })
        .raw()
        .toBuffer({ resolveWithObject: true });
      let r = 0, g = 0, b2 = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i]; g += data[i+1]; b2 += data[i+2]; n++;
      }
      r = Math.round(r/n); g = Math.round(g/n); b2 = Math.round(b2/n);
      if (r + g + b2 < 720 && (r + g + b2) > 30) {
        found.push({ y, r, g, b: b2 });
      }
    }
    if (found.length) {
      const colors = found.slice(0, 5).map(f => `Y${f.y}:rgb(${f.r},${f.g},${f.b})`).join(' ');
      console.log(`  X ${xStart}: ${colors}...`);
    }
  }
}

const files = [
  '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-07.png',
  '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-09.png',
  '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-13.png',
  '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-14.png',
  '/Users/laurentianatashia/Downloads/KARAKTER POIPOI_all-15.png'
];

(async () => {
  for (const f of files) await inspect(f);
})();
