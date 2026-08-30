# Figma → tokenized component: build standard (read this fully before building)

You are extracting ONE section of a Figma template into a **clean, self-contained, tokenized HTML component** for a website-builder library. Match the quality bar of the existing components — study one first:
`templates/library/offer/hero-01/component.html` and `templates/library/nav/nav-01/component.html`.

## Pull the design
Load Figma tools: ToolSearch `select:mcp__claude_ai_Figma__get_design_context,mcp__claude_ai_Figma__get_screenshot`. Then:
1. `get_design_context` on your node — gives the REAL layout, text content, colors, spacing, and asset URLs (as `const imgX = "https://www.figma.com/api/mcp/asset/…"`).
2. `get_screenshot` on your node — this is the ground-truth you must match. **Read** it.

## Download real images (NEVER gray boxes / SVG mocks / emoji)
Download every asset URL into your component's `images/` folder via Node.js https (curl/wget blocked; Node 22 at `/opt/homebrew/opt/node@22/bin`). Asset URLs expire in 7 days so fetch now:
```
node -e "const fs=require('fs'),https=require('https'),path=require('path');const dir='<ABS images dir>';fs.mkdirSync(dir,{recursive:true});const imgs=[['name.png','https://...']];function dl(n,u){return new Promise(r=>{https.get(u,{headers:{'User-Agent':'Mozilla/5.0'}},res=>{if(res.statusCode>=300&&res.statusCode<400&&res.headers.location){require('https').get(res.headers.location,res2=>{const c=[];res2.on('data',x=>c.push(x));res2.on('end',()=>{fs.writeFileSync(path.join(dir,n),Buffer.concat(c));r(n+' OK')})})}else{const c=[];res.on('data',x=>c.push(x));res.on('end',()=>{fs.writeFileSync(path.join(dir,n),Buffer.concat(c));r(n+' OK')})}}).on('error',e=>r(n+' FAIL '+e.message))})}Promise.all(imgs.map(a=>dl(a[0],a[1]))).then(x=>console.log(x.join('\n')))"
```
Reference as `src="images/<name>"`. Small UI glyphs (chevrons, checks, arrows, social) → inline SVG (never emoji). Real photos/logos/illustrations → download.

## Token contract — business-light preset (use VERBATIM at top of your inline <style>)
```
@import url('https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,400;0,500;0,700;1,700&display=swap');
:root{
  --color-ink:#FFFFFF; --color-ink-2:#FFF4F7; --color-panel:#FFFFFF; --color-panel-2:#FDEFF3;
  --color-line:rgb(40 44 75 / .10); --color-line-2:rgb(40 44 75 / .16);
  --color-fg:#282C4B; --color-fg-2:#747582; --color-fg-3:#9A9AAA;
  --color-brand:#FB3F6C; --color-brand-bright:#FF698D; --color-accent:#F17216; --color-accent-bright:#FB773F;
  --radius:1rem; --font-display:'Ubuntu',sans-serif; --font-sans:'Ubuntu',system-ui,sans-serif;
}
```
Headings use `var(--font-display)`, body `var(--font-sans)`; ALL colors/surfaces/lines via these token names (never raw hex in rules — map the Figma color to the nearest token: navy text `#282c4b`→`--color-fg`, gray `#747582`→`--color-fg-2`, pink `#fb3f6c`→`--color-brand`, pink-bright `#ff698d`→`--color-brand-bright`, orange `#f17216`→`--color-accent`). The primary pill button = `linear-gradient(111deg, var(--color-brand-bright) 3%, var(--color-brand) 108%)`, radius 100px, pink shadow `0 30px 50px rgba(168,22,75,.15)`.
NOTE: some sections are intentionally DARK (e.g. "Why Choose Us" navy banner) — for those, use a dark surface (`background:#282C4B` or a dark navy) with `--color-fg`=white-ish inside that section; keep brand/accent tokens.

## Requirements (ALL mandatory)
1. **Faithful** to the Figma node — same layout, real text content, real images.
2. Self-contained fragment: one root element (`<section>`/`<footer>`) + inline `<style>` (+ inline `<script>` only if interactivity needs it, e.g. form, menu). Scope EVERY class with your component prefix (given in your task, e.g. `.biz-hero`) so fragments never collide when composed.
3. **Mobile-optimized** — `@media` breakpoints (≤1000px, ≤600px). At 390px: ZERO horizontal overflow (scrollWidth==clientWidth), no ugly wrapping. Use a centered inner container (max-width ~1200-1280px + side padding) so the section composes under a full-width band.
4. **Tasteful animations** — staggered on-load entrance reveal (`@keyframes` translateY+opacity with `both` fill; stagger children via `animation-delay`), hover states on cards/buttons/links, plus any motion natural to the section. Elegant, not gaudy. **DO NOT gate content visibility on IntersectionObserver** (i.e. never leave elements at base `opacity:0` revealed only on scroll) — below-the-fold content then stays invisible in full-page renders/screenshots and with JS off. Prefer on-load staggered CSS reveal (`both` fill so it ends visible). If you want scroll-triggered reveal, make it progressive enhancement: content visible by default, JS opts INTO the hidden-then-animate state.
5. **`@media (prefers-reduced-motion:reduce)`** disabling all animations/transitions.
6. **No flat surface.** Every raised surface (card, panel, tile, stat box) MUST carry a texture, or the component reads as generated no matter how correct the rest is. Inside the surface: a 16-20px grid or dot pattern at 5-7% of `--color-fg`, radially masked so it fades; plus one blurred `--color-brand` highlight drifting on a 9-12s loop. If the surface carries a step, stat or claim, give it a small SVG visualization too (bars, cells lighting up, rows striking through) instead of only an icon. Primary buttons get the mosaic sweep. Use the ready-made `surface-texture` and `mosaic-sweep` utilities from `global.css` rather than re-authoring the effect. Rule of thumb: the grid must be felt, not read. If you notice the grid lines at a glance, halve the alpha.
7. Decorative-layer trap: if you add `.prefix > *{position:relative}`, EXCLUDE absolutely-positioned bg/glow/paint layers with `:not(...)` so they don't get forced into flow and create huge empty gaps.

## Self-verify with screenshots (REQUIRED — do not skip)
Playwright+chromium are installed in `/private/tmp/claude-501/-Users-leonidtsaplin-Yandex-Disk-localized-----------LAPTOP-O1TO381C-----------DEVELOPMENT-Claud-plugins-Website-Developer-Agent/6bd52591-8645-45f3-a163-513e231c5fd7/scratchpad/shots`. From THAT dir (PATH incl. node@22):
```
node -e "import('playwright').then(async({chromium})=>{const b=await chromium.launch();for(const [w,tag] of [[1440,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:900}});await p.goto('file://'+encodeURI('<ABS component path>'),{waitUntil:'networkidle'});await p.waitForTimeout(1000);const ov=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.body.scrollHeight}));console.log(tag,JSON.stringify(ov));await p.screenshot({path:'<TAG>-'+tag+'.png',fullPage:true});await p.close();}await b.close();})"
```
**Read** both PNGs and compare to the Figma screenshot. If sw!=cw (overflow), layout broken, huge empty gaps, or it deviates from Figma — FIX the CSS and re-screenshot until faithful and clean at both widths.

## Report back
Output file path · content summary · images downloaded · final desktop/mobile overflow numbers (must be sw==cw) · animations added · confirm you Read the screenshots and they match Figma · any failures (e.g. expired asset URL).
