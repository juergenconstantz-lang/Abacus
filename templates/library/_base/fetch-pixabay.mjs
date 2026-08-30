import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';
/*
  Fetch a stock photo from Pixabay (free, commercial-OK) by keyword and save it.
  Usage:
    node _base/fetch-pixabay.mjs --q "yoga studio" --out ../../_site/assets/hero.jpg [--orientation horizontal|vertical] [--pick 0]
  Reads PIXABAY_API_KEY from website-base-main/.env.local.
*/
const ENV = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../.env.local');
let key = process.env.PIXABAY_API_KEY?.trim();
if (!key) {
  try { key = (fs.readFileSync(ENV, 'utf8').match(/PIXABAY_API_KEY=(.+)/) || [])[1]?.trim(); } catch {}
}
if (!key) {
  console.error('');
  console.error('  Kein PIXABAY_API_KEY gefunden.');
  console.error('  Dieses Werkzeug holt Bilder von Pixabay und braucht dafuer einen eigenen Schluessel.');
  console.error('');
  console.error('  So geht es:');
  console.error('    1. Schluessel holen: https://pixabay.com/api/docs/');
  console.error('    2. Im Projektordner .env.local.example zu .env.local kopieren');
  console.error('    3. Den Schluessel hinter PIXABAY_API_KEY= eintragen');
  console.error('');
  console.error('  Erwartet an: ' + ENV);
  console.error('  Ohne Schluessel: eigene Bilder nehmen oder die der Bausteine behalten.');
  console.error('');
  process.exit(1);
}

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const q = arg('q', '');
const out = arg('out', '');
const orientation = arg('orientation', 'all');
const pick = parseInt(arg('pick', '0'), 10) || 0;
if (!q || !out) { console.error('Need --q and --out'); process.exit(1); }

function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(r.headers.location).then(res, rej);
      const chunks = []; r.on('data', (c) => chunks.push(c));
      r.on('end', () => res({ status: r.statusCode, buf: Buffer.concat(chunks) }));
    }).on('error', rej);
  });
}
const api = `https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(q)}&image_type=photo&safesearch=true&orientation=${orientation}&per_page=20`;
const r = await get(api);
if (r.status !== 200) { console.error('pixabay api', r.status, r.buf.toString().slice(0, 200)); process.exit(1); }
const hits = JSON.parse(r.buf.toString()).hits || [];
if (!hits.length) { console.error(`no results for "${q}"`); process.exit(1); }
const hit = hits[pick % hits.length];
const imgUrl = hit.largeImageURL || hit.webformatURL;
const img = await get(imgUrl);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(path.resolve(out), img.buf);
console.log(`saved ${out} (${Math.round(img.buf.length / 1024)}KB) — "${q}" #${pick} by ${hit.user}, ${hits.length} results`);
