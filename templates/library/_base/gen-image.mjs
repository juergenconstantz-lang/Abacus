import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';
/*
  Generate an image with OpenAI gpt-image-1 and save it to a file.
  Usage:
    node _base/gen-image.mjs --prompt "..." --out ../../_site/assets/hero.png [--size 1024x1024|1536x1024|1024x1536] [--quality low|medium|high]
  Reads OPENAI_API_KEY from website-base-main/.env.local. Returns b64 PNG -> writes file.
*/
const ENV = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../.env.local');
let key = process.env.OPENAI_API_KEY?.trim();
if (!key) {
  try { key = (fs.readFileSync(ENV, 'utf8').match(/OPENAI_API_KEY=(.+)/) || [])[1]?.trim(); } catch {}
}
if (!key) {
  console.error('');
  console.error('  Kein OPENAI_API_KEY gefunden.');
  console.error('  Dieses Werkzeug holt Bilder von OpenAI und braucht dafuer einen eigenen Schluessel.');
  console.error('');
  console.error('  So geht es:');
  console.error('    1. Schluessel holen: https://platform.openai.com/api-keys');
  console.error('    2. Im Projektordner .env.local.example zu .env.local kopieren');
  console.error('    3. Den Schluessel hinter OPENAI_API_KEY= eintragen');
  console.error('');
  console.error('  Erwartet an: ' + ENV);
  console.error('  Ohne Schluessel: eigene Bilder nehmen oder die der Bausteine behalten.');
  console.error('');
  process.exit(1);
}

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const prompt = arg('prompt', '');
const out = arg('out', '');
const size = arg('size', '1024x1024');
const quality = arg('quality', 'low');
if (!prompt || !out) { console.error('Need --prompt and --out'); process.exit(1); }

const body = JSON.stringify({ model: 'gpt-image-1', prompt, size, quality, n: 1 });
const req = https.request({
  hostname: 'api.openai.com', path: '/v1/images/generations', method: 'POST',
  headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
}, (res) => {
  const chunks = []; res.on('data', (c) => chunks.push(c));
  res.on('end', () => {
    const txt = Buffer.concat(chunks).toString();
    if (res.statusCode !== 200) { console.error('gen failed', res.statusCode, txt.slice(0, 300)); process.exit(1); }
    const j = JSON.parse(txt);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    const buf = Buffer.from(j.data[0].b64_json, 'base64');
    fs.writeFileSync(path.resolve(out), buf);
    console.log(`saved ${out} (${Math.round(buf.length / 1024)}KB, ${size}, ${quality})`);
  });
});
req.on('error', (e) => { console.error('ERR', e.message); process.exit(1); });
req.write(body); req.end();
