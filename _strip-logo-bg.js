const fs = require('fs');
const { PNG } = require('pngjs');

const src = 'images/logo.png';
const buf = fs.readFileSync(src);
const png = PNG.sync.read(buf);
const { width, height, data } = png;

function lum(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}
function sat(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

const samples = [];
for (let x = 0; x < width; x++) {
  for (const y of [0, 1, height - 1, height - 2]) {
    const i = (y * width + x) * 4;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
}
for (let y = 0; y < height; y++) {
  for (const x of [0, 1, width - 1, width - 2]) {
    const i = (y * width + x) * 4;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
}

function bucket(c) {
  return `${Math.round(c[0] / 8) * 8},${Math.round(c[1] / 8) * 8},${Math.round(c[2] / 8) * 8}`;
}
const counts = {};
for (const s of samples) {
  const k = bucket(s);
  counts[k] = (counts[k] || 0) + 1;
}
const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
console.log('border color buckets', top);

function dist(r, g, b, cr, cg, cb) {
  return Math.hypot(r - cr, g - cg, b - cb);
}

const bgColors = top.slice(0, 3).map(([k]) => k.split(',').map(Number));

function isBg(r, g, b) {
  const s = sat(r, g, b);
  const l = lum(r, g, b);
  if (s < 0.12 && l > 155) return true;
  for (const [cr, cg, cb] of bgColors) {
    if (dist(r, g, b, cr, cg, cb) < 28 && s < 0.18 && l > 130) return true;
  }
  return false;
}

let cleared = 0;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  if (isBg(r, g, b)) {
    data[i + 3] = 0;
    cleared++;
  }
}

// Soften anti-aliased checkerboard fringes
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const i = (y * width + x) * 4;
    if (data[i + 3] === 0) continue;
    let trans = 0;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const j = ((y + dy) * width + (x + dx)) * 4;
      if (data[j + 3] === 0) trans++;
    }
    const s = sat(data[i], data[i + 1], data[i + 2]);
    const l = lum(data[i], data[i + 1], data[i + 2]);
    if (trans >= 2 && s < 0.22 && l > 120) {
      data[i + 3] = 0;
      cleared++;
    }
  }
}

const out = PNG.sync.write(png);
fs.writeFileSync(src, out);
console.log('cleared', cleared, 'of', width * height, 'pixels');
console.log('wrote', src);
