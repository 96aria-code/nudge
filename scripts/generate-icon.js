/**
 * Generates assets/icon.png — NudgeGo duck mascot icon (1024×1024)
 * Run with: node scripts/generate-icon.js
 *
 * Uses only pureimage primitives that work cross-platform:
 * arc(), fillRect(), bezierCurveTo() — no ctx.scale() transform.
 */
const pureimage = require('pureimage');
const fs        = require('fs');
const path      = require('path');

const SIZE = 1024;
const img  = pureimage.make(SIZE, SIZE);
const ctx  = img.getContext('2d');

const cx = SIZE / 2;  // 512
const cy = SIZE / 2;  // 512

// ── Helpers ──────────────────────────────────────────────────────────────────

function circ(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Approximate ellipse using bezierCurveTo
function ellip(x, y, rx, ry, color) {
  const KAPPA = 0.5522848;
  const ox = rx * KAPPA;
  const oy = ry * KAPPA;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - rx, y);
  ctx.bezierCurveTo(x - rx, y - oy, x - ox, y - ry, x, y - ry);
  ctx.bezierCurveTo(x + ox, y - ry, x + rx, y - oy, x + rx, y);
  ctx.bezierCurveTo(x + rx, y + oy, x + ox, y + ry, x, y + ry);
  ctx.bezierCurveTo(x - ox, y + ry, x - rx, y + oy, x - rx, y);
  ctx.closePath();
  ctx.fill();
}

// ── 1. Deep navy background ───────────────────────────────────────────────────
// Flood fill with a rect (pureimage doesn't have fillRoundRect)
ctx.fillStyle = '#060D1B';
ctx.fillRect(0, 0, SIZE, SIZE);

// Rounded corners: paint white triangles in corners then cover with circles
// (easier: just paint the background as is — devices will mask to rounded corners)

// ── 2. Warm glow beneath the duck ────────────────────────────────────────────
circ(cx - 10, cy + 90, 430, '#110700');
circ(cx - 10, cy + 90, 360, '#1C0B00');
circ(cx - 10, cy + 90, 290, '#280E00');

// ── 3. Orange halo disc ──────────────────────────────────────────────────────
circ(cx - 10, cy + 90, 228, '#FF6B00');
circ(cx - 10, cy + 90, 208, '#FF7D14');   // lighter inner ring

// ── 4. Duck body ─────────────────────────────────────────────────────────────
ellip(cx - 30, cy + 140, 200, 155, '#FFFFFF');

// ── 5. Duck neck ─────────────────────────────────────────────────────────────
ellip(cx - 5, cy + 30, 65, 105, '#FFFFFF');

// ── 6. Duck head ─────────────────────────────────────────────────────────────
circ(cx + 45, cy - 85, 118, '#FFFFFF');

// ── 7. Wing highlight ────────────────────────────────────────────────────────
ellip(cx + 50, cy + 140, 118, 80, '#DDE5F8');

// ── 8. Bill upper jaw (orange ellipse, pointing right) ───────────────────────
ellip(cx + 158, cy - 80, 60, 25, '#FF6B00');
// Bill lower jaw (slightly offset down)
ellip(cx + 163, cy - 60, 52, 18, '#E55A00');

// ── 9. Eye ───────────────────────────────────────────────────────────────────
circ(cx + 80, cy - 112, 25, '#060D1B');   // pupil
circ(cx + 88, cy - 120, 8,  '#FFFFFF');   // catchlight

// ── 10. Feet ─────────────────────────────────────────────────────────────────
ellip(cx - 72, cy + 295, 48, 20, '#FF8C33');
ellip(cx + 30, cy + 298, 48, 20, '#FF8C33');

// ── 11. Small decorative circles (bottom corners — brand polish) ─────────────
circ(110,      SIZE - 110, 55, '#FF6B00');
circ(110,      SIZE - 110, 38, '#FF8C33');
circ(SIZE-110, SIZE - 110, 55, '#FF6B00');
circ(SIZE-110, SIZE - 110, 38, '#FF8C33');

// ── Write PNG ────────────────────────────────────────────────────────────────
const out = path.join(__dirname, '..', 'assets', 'icon.png');
pureimage.encodePNGToStream(img, fs.createWriteStream(out))
  .then(() => console.log('✅  Icon written → ' + out))
  .catch(e => { console.error('❌  Failed:', e.message); process.exit(1); });
