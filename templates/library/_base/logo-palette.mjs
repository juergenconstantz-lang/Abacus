import path from 'path';
import { chromium } from 'playwright';
/*
  Extract the dominant BRAND color from a logo image (so the site theme can match the logo).
  Usage: node _base/logo-palette.mjs <abs-path-to-logo>   (needs playwright installed in cwd)
  Prints JSON: { brand, brandBright, accent }  — hex colors to feed into assemble.mjs --brand/--accent.
  Method: render logo to a canvas, histogram saturated pixels by hue, pick the dominant vivid color.
*/
const logo = path.resolve(process.argv[2] || '');
if (!logo) { console.error('need logo path'); process.exit(1); }

const b = await chromium.launch();
const p = await b.newPage();
await p.setContent(`<canvas id="c"></canvas>`);
const res = await p.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const W = 120, H = Math.max(1, Math.round((img.height / img.width) * 120));
  const c = document.getElementById('c'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  function rgb2hsl(r, g, bl) {
    r /= 255; g /= 255; bl /= 255;
    const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const dd = mx - mn; s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      if (mx === r) h = (g - bl) / dd + (g < bl ? 6 : 0); else if (mx === g) h = (bl - r) / dd + 2; else h = (r - g) / dd + 4; h /= 6; }
    return [h * 360, s, l];
  }
  const buckets = {}; // hue bucket -> {n, r,g,b}
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3]; if (a < 128) continue;
    const r = d[i], g = d[i + 1], bl = d[i + 2];
    const [h, s, l] = rgb2hsl(r, g, bl);
    if (s < 0.25 || l < 0.12 || l > 0.9) continue; // skip greys/near-black/near-white
    const key = Math.round(h / 20) * 20;            // 20° hue buckets
    const b2 = buckets[key] || (buckets[key] = { n: 0, r: 0, g: 0, b: 0 });
    b2.n++; b2.r += r; b2.g += g; b2.b += bl;
  }
  const arr = Object.values(buckets).sort((a, b) => b.n - a.n);
  if (!arr.length) return null;
  const top = arr[0];
  return { r: Math.round(top.r / top.n), g: Math.round(top.g / top.n), b: Math.round(top.b / top.n), coverage: top.n };
}, 'file://' + logo);
await b.close();

if (!res) { console.error('no vivid color found in logo (mono/greyscale) — keep preset brand'); process.exit(2); }
const hex = (r, g, bl) => '#' + [r, g, bl].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lighten = (r, g, bl, f) => [r + (255 - r) * f, g + (255 - g) * f, bl + (255 - bl) * f];
const brand = hex(res.r, res.g, res.b);
const brandBright = hex(...lighten(res.r, res.g, res.b, 0.25));
console.log(JSON.stringify({ brand, brandBright }));
