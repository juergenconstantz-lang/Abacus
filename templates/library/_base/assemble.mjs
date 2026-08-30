import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
/*
  Compose selected library components into ONE self-contained page under ONE preset.
  Usage:
    node _base/assemble.mjs --preset offer-dark --sections nav/nav-01,offer/hero-01,pricing/pricing-01,footer/footer-01 --out ../../_site --title "My Site"
  - Strips each component's own :root{} + font @imports, injects the chosen preset's :root + font <link>s once.
  - Copies each component's images into <out>/assets/<id>/ and rewrites references.
  Result: <out>/index.html + <out>/assets/**  (open index.html directly).
*/
const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
}
const presetName = arg('preset', 'offer-dark');
const sections = arg('sections', '').split(',').map((s) => s.trim()).filter(Boolean);
const outDir = path.resolve(process.cwd(), arg('out', '../../_site'));
const title = arg('title', 'Website');

if (!sections.length) { console.error('No --sections given'); process.exit(1); }

const themes = JSON.parse(fs.readFileSync(path.join(LIB, '_base', 'themes.json'), 'utf8'));
const preset = themes.presets[presetName];
if (!preset) { console.error(`Unknown preset "${presetName}". Available: ${Object.keys(themes.presets).join(', ')}`); process.exit(1); }

// ---- build the shared :root from the preset (+ optional brand overrides from a logo / user) ----
const t = { ...preset.tokens };
const brand = arg('brand', '');       // e.g. logo-derived brand hex — overrides the preset brand
const brandBright = arg('brand-bright', '');
const accent = arg('accent', '');
const accentBright = arg('accent-bright', '');
if (brand) t.brand = brand;
if (brandBright) t['brand-bright'] = brandBright;
if (accent) t.accent = accent;
if (accentBright) t['accent-bright'] = accentBright;
// if a brand/accent is injected but its -bright pair isn't, lighten so the whole family re-themes
const _lighten = (hex, f) => { const m = hex.replace('#', ''); if (m.length !== 6) return hex; const c = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16)); return '#' + c.map((x) => Math.round(x + (255 - x) * f).toString(16).padStart(2, '0')).join(''); };
if (brand && !brandBright) t['brand-bright'] = _lighten(t.brand, 0.2);
if (accent && !accentBright) t['accent-bright'] = _lighten(t.accent, 0.2);
// contrast-aware text color for filled brand buttons (computed from the pre-shift brand hex)
function lum(hex) { const m = (hex || '').replace('#', ''); if (m.length !== 6) return 0.5; const r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
const onBrand = brand ? (lum(t.brand) > 0.6 ? '#161215' : '#FFFFFF') : '';
// ---- optional palette hue rotation (uniqueness lever). Skips brand/accent if the user fixed them. ----
const hue = parseFloat(arg('hue', '0')) || 0;
function shiftHue(value, deg) {
  let r, g, b, a = 1, m;
  if ((m = value.match(/^#([0-9a-fA-F]{6})$/))) { r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
  else if ((m = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/))) { r = +m[1]; g = +m[2]; b = +m[3]; if (m[4] !== undefined) a = +m[4]; }
  else return value;
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; }
  h = ((h * 360 + deg) % 360 + 360) % 360 / 360;
  const h2 = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  let R, G, B; if (s === 0) { R = G = B = l; } else { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; R = h2(p, q, h + 1 / 3); G = h2(p, q, h); B = h2(p, q, h - 1 / 3); }
  const to = (x) => Math.round(x * 255);
  return a < 1 ? `rgba(${to(R)}, ${to(G)}, ${to(B)}, ${a})` : '#' + [to(R), to(G), to(B)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
if (hue) { const skip = new Set(); if (brand) { skip.add('brand'); skip.add('brand-bright'); } if (accent) { skip.add('accent'); skip.add('accent-bright'); } for (const k in t) { if (k !== 'radius' && !skip.has(k)) t[k] = shiftHue(t[k], hue); } }
const rootVars = Object.entries(t).map(([k, v]) => (k === 'radius' ? `--radius:${v};` : `--color-${k}:${v};`)).join(' ') + (onBrand ? ` --color-on-brand:${onBrand};` : '');
// when a brand is injected, force readable text on the primary/filled CTA buttons across the library
const brandBtnRule = onBrand ? `\n    [class*="btn-filled"],[class*="btn--primary"],[class$="__cta"]{ color:var(--color-on-brand) !important; }` : '';
// ---- optional font-pairing override (uniqueness lever) ----
const FONTPAIRS = {
  'grotesk-satoshi': { display: "'Cabinet Grotesk', sans-serif", sans: "'Satoshi', ui-sans-serif, system-ui, sans-serif", links: ["https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,700,800&f[]=satoshi@400,500,700&display=swap"] },
  'sora-inter': { display: "'Sora', sans-serif", sans: "'Inter', ui-sans-serif, system-ui, sans-serif", links: ["https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@400;500;600;700&display=swap"] },
  'space-inter': { display: "'Space Grotesk', sans-serif", sans: "'Inter', ui-sans-serif, system-ui, sans-serif", links: ["https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"] },
  'poppins': { display: "'Poppins', sans-serif", sans: "'Poppins', ui-sans-serif, system-ui, sans-serif", links: ["https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"] },
  'fraunces-inter': { display: "'Fraunces', serif", sans: "'Inter', ui-sans-serif, system-ui, sans-serif", links: ["https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap"] },
  'clash-satoshi': { display: "'Clash Display', sans-serif", sans: "'Satoshi', ui-sans-serif, system-ui, sans-serif", links: ["https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=satoshi@400,500,700&display=swap"] },
};
const fontsKey = arg('fonts', '');
const fonts = fontsKey && FONTPAIRS[fontsKey] ? FONTPAIRS[fontsKey] : (preset.fonts || {});
const fontVars = `--font-display:${fonts.display || fonts.sans}; --font-sans:${fonts.sans}; ${fonts.mono ? `--font-mono:${fonts.mono};` : ''}`;
const fontLinks = (fonts.links || []).map((u) => `<link rel="stylesheet" href="${u}">`).join('\n  ');

// ---- assemble sections ----
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });

let body = '';
for (const id of sections) {
  const file = path.join(LIB, id, 'component.html');
  if (!fs.existsSync(file)) { console.warn(`  ! skip missing ${id}`); continue; }
  let html = fs.readFileSync(file, 'utf8');
  // strip the component's own :root{} and THEME font @imports (page provides the unified theme).
  // Keep component-local prop fonts (e.g. Caveat handwriting on paper props) — only the
  // token-contract theme imports (fontshare cabinet-grotesk/satoshi, Google Ubuntu) are replaced.
  html = html.replace(/:root\s*\{[^}]*\}/g, '');
  html = html.replace(/@import\s+url\((['"]?)[^)]*(?:fontshare\.com|family=Ubuntu)[^)]*\1\)\s*;?/g, '');
  // copy images and rewrite references
  const safe = id.replace(/\//g, '__');
  const srcImg = path.join(LIB, id, 'images');
  if (fs.existsSync(srcImg)) {
    const dst = path.join(outDir, 'assets', safe);
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(srcImg)) fs.copyFileSync(path.join(srcImg, f), path.join(dst, f));
    html = html.replace(/(["'(])images\//g, `$1assets/${safe}/`);
  }
  body += `\n<!-- ${id} -->\n` + html.trim() + '\n';
}

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${fontLinks}
  <style>
    *{margin:0;box-sizing:border-box}
    :root{ ${rootVars} ${fontVars} }
    html{scroll-behavior:smooth}
    body{background:var(--color-ink);color:var(--color-fg);font-family:var(--font-sans);-webkit-font-smoothing:antialiased}
    img{max-width:100%}${brandBtnRule}
  </style>
</head>
<body>
${body}
</body>
</html>`;

fs.writeFileSync(path.join(outDir, 'index.html'), page);
console.log(`built ${sections.length}-section site @ preset "${presetName}"`);
console.log(`  -> ${path.join(outDir, 'index.html')}`);
