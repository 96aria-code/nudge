/**
 * Generates a simple duck placeholder at assets/images/duck.png
 * Replace this file with the real waddling-duck PNG when ready.
 * Run: node scripts/generate-duck-placeholder.js
 */
const pureimage = require('pureimage');
const fs        = require('fs');
const path      = require('path');

const W = 300, H = 380;
const img = pureimage.make(W, H);
const ctx = img.getContext('2d');

// Transparent-ish background
ctx.fillStyle = 'rgba(0,0,0,0)';
ctx.fillRect(0, 0, W, H);

const cx = W / 2;

// Shadow
const shadow = pureimage.make(W, H);
const sc = shadow.getContext('2d');
sc.fillStyle = '#88440044';
sc.beginPath();
sc.arc(cx + 10, H - 30, 70, 0, Math.PI * 2);
sc.fill();

// Body (white oval)
function circ(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function ellip(c, x, y, rx, ry, color) {
  const K = 0.5522848, ox = rx*K, oy = ry*K;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x-rx, y);
  c.bezierCurveTo(x-rx,y-oy, x-ox,y-ry, x,y-ry);
  c.bezierCurveTo(x+ox,y-ry, x+rx,y-oy, x+rx,y);
  c.bezierCurveTo(x+rx,y+oy, x+ox,y+ry, x,y+ry);
  c.bezierCurveTo(x-ox,y+ry, x-rx,y+oy, x-rx,y);
  c.closePath();
  c.fill();
}

// Outline body
circ(ctx, cx, 240, 115, '#222222');
// Body fill
circ(ctx, cx, 240, 108, '#FFFFFF');

// Outline head
circ(ctx, cx + 35, 115, 80, '#222222');
// Head fill
circ(ctx, cx + 35, 115, 73, '#FFFFFF');

// Neck outline
ellip(ctx, cx + 8, 185, 45, 65, '#222222');
// Neck fill
ellip(ctx, cx + 8, 185, 38, 58, '#FFFFFF');

// Wing (raised right arm outline)
ellip(ctx, cx + 90, 210, 45, 65, '#222222');
ellip(ctx, cx + 90, 210, 38, 58, '#FFFFFF');

// Beak outline
ellip(ctx, cx + 108, 105, 38, 18, '#333333');
// Beak fill upper
ellip(ctx, cx + 108, 100, 33, 14, '#FF9900');
// Beak fill lower
ellip(ctx, cx + 108, 113, 33, 11, '#FFB800');

// Eye
circ(ctx, cx + 60, 100, 11, '#111111');
circ(ctx, cx + 64, 96, 4, '#FFFFFF');

// Left foot outline
ellip(ctx, cx - 40, 350, 35, 16, '#333333');
ellip(ctx, cx - 40, 350, 28, 12, '#FF7700');

// Right foot outline
ellip(ctx, cx + 30, 355, 35, 16, '#333333');
ellip(ctx, cx + 30, 355, 28, 12, '#FF7700');

const outDir = path.join(__dirname, '..', 'assets', 'images');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, 'duck.png');

pureimage.encodePNGToStream(img, fs.createWriteStream(out))
  .then(() => console.log('✅  Duck placeholder written → ' + out))
  .catch(e => { console.error('❌  Failed:', e.message); process.exit(1); });
