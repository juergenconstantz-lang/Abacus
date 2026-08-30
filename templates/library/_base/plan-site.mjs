import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
/*
  Plan a coherent section set for a site type, then print the --sections list for assemble.mjs.
  Usage:
    node _base/plan-site.mjs --type saas --scheme dark [--variant 0]
  Types: saas | offer | course | coaching | webinar | agency | portfolio | startup
  --scheme dark|light softly prefers components authored for that scheme (all re-theme anyway).
  --variant N rotates which component is picked per role (for uniqueness across builds).
  Prints a comma-separated section id list (feed straight into assemble.mjs --sections).
*/
const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(LIB, 'components.json'), 'utf8'));

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const type = arg('type', 'saas');
const scheme = arg('scheme', '');
const variant = parseInt(arg('variant', '0'), 10) || 0;
const hasVariant = process.argv.indexOf('--variant') >= 0;
// seeded RNG for reproducible-but-varied selection (omit --seed for a fresh random plan each run)
const seedArg = arg('seed', '');
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rng = seedArg ? mulberry32((parseInt(seedArg, 10) || 1) >>> 0) : Math.random;
// roles that may be dropped to vary the section set (core roles always stay)
const OPTIONAL = new Set(['logos', 'stats', 'integrations', 'trust', 'why', 'comparison', 'story']);

// role -> which manifest categories satisfy it
const ROLE_CATS = {
  nav: ['nav'], hero: ['hero', 'offer'], logos: ['partners'], features: ['features'],
  stats: ['stats'], integrations: ['integrations'], services: ['services'], work: ['work'],
  why: ['why-choose-us'], trust: ['trust'], countdown: ['countdown'], howitworks: ['how-it-works'],
  pricing: ['pricing'], testimonials: ['testimonials'], faq: ['faq'], cta: ['cta'],
  contact: ['contact'], footer: ['footer'],
  // offer / course / coaching roles
  results: ['results'], valuestack: ['value-stack'], guarantee: ['guarantee'],
  instructor: ['instructor'], curriculum: ['curriculum'],
  problem: ['problem'], forwhom: ['for-whom'],
  comparison: ['comparison'], story: ['story'], optin: ['opt-in'],
};
// ordered role recipes per site type
const RECIPES = {
  saas:      ['nav', 'hero', 'logos', 'features', 'stats', 'integrations', 'pricing', 'testimonials', 'faq', 'cta', 'footer'],
  offer:     ['nav', 'hero', 'logos', 'problem', 'comparison', 'features', 'howitworks', 'story', 'results', 'valuestack', 'forwhom', 'guarantee', 'countdown', 'testimonials', 'faq', 'cta', 'footer'],
  course:    ['nav', 'hero', 'problem', 'story', 'results', 'instructor', 'curriculum', 'comparison', 'features', 'forwhom', 'valuestack', 'guarantee', 'testimonials', 'faq', 'cta', 'footer'],
  coaching:  ['nav', 'hero', 'problem', 'story', 'instructor', 'results', 'comparison', 'features', 'howitworks', 'forwhom', 'testimonials', 'guarantee', 'pricing', 'faq', 'cta', 'footer'],
  webinar:   ['nav', 'optin', 'problem', 'results', 'instructor', 'faq', 'footer'],
  agency:    ['nav', 'hero', 'logos', 'services', 'work', 'why', 'testimonials', 'contact', 'footer'],
  portfolio: ['nav', 'hero', 'work', 'services', 'testimonials', 'contact', 'footer'],
  startup:   ['nav', 'hero', 'logos', 'features', 'trust', 'pricing', 'testimonials', 'cta', 'footer'],
};

const recipe = RECIPES[type];
if (!recipe) { console.error(`Unknown type "${type}". Known: ${Object.keys(RECIPES).join(', ')}`); process.exit(1); }

const chosen = [];
const report = [];
for (const role of recipe) {
  const cats = ROLE_CATS[role] || [];
  let cands = manifest.filter((c) => cats.includes(c.category));
  if (!cands.length) { report.push(`  ${role}: (none in library — skipped)`); continue; }
  // soft scheme preference
  if (scheme) {
    const pref = cands.filter((c) => c.scheme === scheme);
    if (pref.length) cands = pref;
  }
  // drop some optional roles for section-set variety (unless a fixed --variant was requested)
  if (OPTIONAL.has(role) && !hasVariant && rng() < 0.3) {
    report.push(`  ${role.padEnd(13)} -> (dropped for variety)`);
    continue;
  }
  // pick a variant: fixed via --variant, else random (seeded)
  const idx = hasVariant ? (variant % cands.length) : Math.floor(rng() * cands.length);
  const pick = cands[idx];
  chosen.push(pick.id);
  report.push(`  ${role.padEnd(13)} -> ${pick.id}${cands.length > 1 ? `   (of ${cands.length}: ${cands.map((c) => c.id.split('/')[1]).join(', ')})` : ''}`);
  // sometimes slot an accent marquee band right after the hero
  if (role === 'hero' && !hasVariant) {
    const mq = manifest.filter((c) => c.category === 'marquee');
    if (mq.length && rng() < 0.5) { chosen.push(mq[0].id); report.push(`  marquee       -> ${mq[0].id}   (accent band)`); }
  }
}

console.error(`# plan: type=${type} scheme=${scheme || 'any'} ${hasVariant ? 'variant=' + variant : 'seed=' + (seedArg || 'random')}`);
console.error(report.join('\n'));
console.error(`# ${chosen.length} sections`);
process.stdout.write(chosen.join(','));
