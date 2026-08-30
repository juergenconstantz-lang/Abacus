import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
// Scan templates/library/<category>/<name>/component.html -> components.json manifest.
// Run: node _base/scan-library.mjs   (cwd = templates/library)
const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function firstHeading(html) {
  const m = html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  if (!m) return '';
  return m[1].replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}
function rootClass(html) {
  const m = html.match(/<(section|footer|header|div|nav)\s+class="([^"]+)"/i);
  return m ? m[2].trim().split(/\s+/)[0] : '';
}
function preset(html) {
  if (html.includes('cabinet-grotesk')) return 'offer-dark';
  if (html.includes('Ubuntu:')) return 'business-light';
  return 'unknown';
}

const out = [];
for (const category of fs.readdirSync(LIB)) {
  const catDir = path.join(LIB, category);
  if (category.startsWith('_') || !fs.statSync(catDir).isDirectory()) continue;
  for (const name of fs.readdirSync(catDir)) {
    const dir = path.join(catDir, name);
    const file = path.join(dir, 'component.html');
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const imgDir = path.join(dir, 'images');
    const images = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => !f.startsWith('.')).length : 0;
    const p = preset(html);
    out.push({
      id: `${category}/${name}`,
      category,
      prefix: rootClass(html),
      preset: p,
      scheme: p === 'offer-dark' ? 'dark' : p === 'business-light' ? 'light' : 'unknown',
      images,
      interactive: html.includes('<script'),
      title: firstHeading(html),
      file: `${category}/${name}/component.html`,
    });
  }
}
out.sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));
fs.writeFileSync(path.join(LIB, 'components.json'), JSON.stringify(out, null, 2));
console.log(`indexed ${out.length} components`);
const byCat = {};
for (const c of out) (byCat[c.category] ||= []).push(c.id.split('/')[1]);
for (const [k, v] of Object.entries(byCat)) console.log(`  ${k}: ${v.join(', ')}`);
