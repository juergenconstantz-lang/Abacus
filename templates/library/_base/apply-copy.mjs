import fs from 'fs';
import path from 'path';
/*
  Reinsert rewritten copy into a built site, preserving all markup.
  Usage: node _base/apply-copy.mjs <site-dir>   (reads <dir>/index.html + <dir>/copy.json, rewrites index.html)
  For each entry with a non-empty "new", replaces the exact text run `>text<` -> `>new<`.
  Longest originals first so substrings don't clobber. HTML-escapes < & > in replacements.
*/
const dir = path.resolve(process.cwd(), process.argv[2] || '.');
const file = path.join(dir, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const copy = JSON.parse(fs.readFileSync(path.join(dir, 'copy.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let n = 0;
const entries = copy.filter((c) => c.new && c.new.trim() && c.new.trim() !== c.text)
  .sort((a, b) => b.text.length - a.text.length);
for (const c of entries) {
  const from = `>${c.text}<`;
  // also try the raw (non-collapsed) variant by matching flexible whitespace
  if (html.includes(from)) {
    html = html.split(from).join(`>${esc(c.new.trim())}<`);
    n++;
  } else {
    // fallback: whitespace-flexible match of the text between > and <
    const reText = c.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    const re = new RegExp('>\\s*' + reText + '\\s*<');
    if (re.test(html)) { html = html.replace(re, `>${esc(c.new.trim())}<`); n++; }
  }
}
fs.writeFileSync(file, html);
console.log(`applied ${n}/${entries.length} copy rewrites -> ${file}`);
