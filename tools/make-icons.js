// Draws the app icons and iPhone launch screens (no dependencies). Run: node tools/make-icons.js
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BG = [42, 21, 102], GOLD = [255, 210, 63], PINK = [255, 122, 182], INK = [42, 21, 102];

const rr = (u, v, w, h, r) => { const cx = Math.max(-w / 2 + r, Math.min(u, w / 2 - r)), cy = Math.max(-h / 2 + r, Math.min(v, h / 2 - r)); return (u - cx) ** 2 + (v - cy) ** 2 <= r * r; };
const rot = (x, y, cx, cy, deg) => { const a = -deg * Math.PI / 180, dx = x - cx, dy = y - cy; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
const capsule = (u, v, x1, y1, x2, y2, r) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy))); return (u - x1 - t * dx) ** 2 + (v - y1 - t * dy) ** 2 <= r * r; };
function question(u, v) { // a "?" drawn in card coordinates
  const d = Math.hypot(u, v + 40), a = Math.atan2(v + 40, u) * 180 / Math.PI;
  if (d >= 37 && d <= 67 && (a <= 50 || a >= 179.5)) return true;
  if (Math.hypot(u + 52, v + 40) <= 15) return true;
  if (capsule(u, v, 33.4, -0.2, 0, 24, 15) || capsule(u, v, 0, 24, 0, 44, 15)) return true;
  return Math.hypot(u, v - 90) <= 19;
}
// the artwork in a 512 box (full-bleed background so it also works as a maskable icon)
function art(x, y) {
  const s = 0.86; x = (x - 256) / s + 256; y = (y - 256) / s + 256;
  let [u, v] = rot(x, y, 236, 266, -8);
  if (rr(u, v, 220, 290, 32)) return question(u, v) ? INK : GOLD;
  [u, v] = rot(x, y, 290, 240, 12);
  if (rr(u, v, 220, 290, 32)) return PINK;
  return null;
}
const iconAt = (x, y) => art(x, y) || BG;

function png(w, h, colorAt, ss = 4) {
  const raw = Buffer.alloc(h * (w * 3 + 1));
  for (let py = 0; py < h; py++) {
    raw[py * (w * 3 + 1)] = 0;
    for (let px = 0; px < w; px++) {
      let r = 0, g = 0, b = 0, n = 0;
      const first = colorAt(px + 0.5, py + 0.5);
      if (first === BG && colorAt(px + 0.01, py + 0.01) === BG && colorAt(px + 0.99, py + 0.99) === BG && colorAt(px + 0.01, py + 0.99) === BG && colorAt(px + 0.99, py + 0.01) === BG) { [r, g, b] = BG; n = 1; }
      else for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) { const c = colorAt(px + (sx + .5) / ss, py + (sy + .5) / ss); r += c[0]; g += c[1]; b += c[2]; n++; }
      const o = py * (w * 3 + 1) + 1 + px * 3; raw[o] = r / n; raw[o + 1] = g / n; raw[o + 2] = b / n;
    }
  }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const v of buf) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const s of [180, 192, 512]) fs.writeFileSync(path.join(ROOT, `icon-${s}.png`), png(s, s, (x, y) => iconAt(x / s * 512, y / s * 512)));

// launch screens: the artwork (no square) centred a little above the middle
const SPLASH = ['1320x2868', '1290x2796', '1260x2736', '1206x2622', '1179x2556', '1284x2778', '1170x2532', '1125x2436', '828x1792', '750x1334'];
fs.mkdirSync(path.join(ROOT, 'splash'), { recursive: true });
for (const name of SPLASH) {
  const [w, h] = name.split('x').map(Number), box = w * 0.46, x0 = (w - box) / 2, y0 = h * 0.42 - box / 2;
  fs.writeFileSync(path.join(ROOT, 'splash', name + '.png'), png(w, h, (x, y) => {
    if (x < x0 || y < y0 || x > x0 + box || y > y0 + box) return BG;
    return art((x - x0) / box * 512, (y - y0) / box * 512) || BG;
  }, 3));
}
console.log('icons and launch screens written');
