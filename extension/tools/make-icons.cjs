// Draws the extension icons (red rounded square with white text lines) without dependencies.
// Usage: node tools/make-icons.cjs
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y, size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Coverage with 4x4 supersampling for smooth edges.
function shape(px, py) {
  const r = 0.22; // corner radius (relative)
  const inRounded = (x, y, x0, y0, x1, y1, rad) => {
    const cx = Math.min(Math.max(x, x0 + rad), x1 - rad);
    const cy = Math.min(Math.max(y, y0 + rad), y1 - rad);
    return (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad;
  };
  if (!inRounded(px, py, 0.04, 0.04, 0.96, 0.96, r)) return 0; // outside
  const lines = [[0.27, 0.73], [0.27, 0.73], [0.27, 0.58]];
  for (let i = 0; i < 3; i++) {
    const y0 = 0.30 + i * 0.16;
    const [x0, x1] = lines[i];
    if (inRounded(px, py, x0, y0, x1, y0 + 0.09, 0.045)) return 2; // white line
  }
  return 1; // red
}
function pixel(x, y, size) {
  const n = 4; let red = 0, white = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const s = shape((x + (i + 0.5) / n) / size, (y + (j + 0.5) / n) / size);
    if (s === 1) red++; else if (s === 2) white++;
  }
  const tot = n * n, cov = (red + white) / tot;
  if (!cov) return [0, 0, 0, 0];
  const w = white / (red + white);
  const mix = (a, b) => Math.round(a * (1 - w) + b * w);
  return [mix(0xe0, 255), mix(0x1b, 255), mix(0x24, 255), Math.round(cov * 255)];
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
for (const s of [16, 32, 48, 128]) fs.writeFileSync(path.join(out, `icon${s}.png`), png(s, pixel));
console.log('Icons geschrieben:', out);
