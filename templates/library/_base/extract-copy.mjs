import fs from 'fs';
import path from 'path';
/*
  Extract user-facing text runs from a built index.html into copy.json for the LLM to rewrite.
  Usage: node _base/extract-copy.mjs <site-dir>   (reads <dir>/index.html, writes <dir>/copy.json)
  Output: [{ id, text, new:"" }]  — the agent fills each "new" with on-brief copy; apply-copy.mjs reinserts.
*/
const dir = path.resolve(process.cwd(), process.argv[2] || '.');
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
// drop style/script so we don't extract CSS/JS
html = html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
// text runs between tags
const runs = [];
const seen = new Set();
const re = />([^<>]+)</g;
let m;
while ((m = re.exec(html))) {
  const t = m[1].replace(/\s+/g, ' ').trim();
  if (t.length < 2) continue;              // skip tiny/whitespace
  if (!/[A-Za-zА-Яа-я0-9]/.test(t)) continue; // must contain a real char
  if (seen.has(t)) continue;               // dedupe (same string reinserted everywhere)
  seen.add(t);
  runs.push({ id: runs.length, text: t, new: '' });
}
fs.writeFileSync(path.join(dir, 'copy.json'), JSON.stringify(runs, null, 2));
console.log(`extracted ${runs.length} text runs -> ${path.join(dir, 'copy.json')}`);
