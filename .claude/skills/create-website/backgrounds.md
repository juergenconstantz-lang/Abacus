# Animated backgrounds — Vanta.js (WebGL) done with taste

For **Paths B, C, D and R** (creative builds). **Never on Path A** (Figma faithful copy — if it isn't in the design, it doesn't go on the page).

[Vanta.js](https://www.vantajs.com/) (MIT, `tengbao/vanta`) renders a living WebGL background into any container — 14 effects, driven by three.js or p5.js. Used once, in the brand's own colors, it gives a page the one *"how did they do that"* moment that separates a real studio site from a template. Used three times, or in stock colors, it is the single loudest AI-slop tell on the page.

The runtime that ships with this skill is **`templates/library/_base/vanta-bg.js`** — a data-attribute wrapper that adds everything the raw library lacks: reduced-motion + mobile + low-power opt-out, WebGL detection, lazy loading, a static fallback that survives JS failure, and colors read straight from the design tokens. **Always use it. Never hand-roll `VANTA.NET({...})` into a page.**

## 1. The taste gate (read before you reach for this)

Ask all five. One "no" → don't ship an animated background.

1. **Is it the page's ONE signature moment?** Max **one** animated background per page — normally the hero, occasionally a single mid-page band or the CTA before the footer. Two is decoration; three is a screensaver.
2. **Does the motion mean something here?** Network/graph for infrastructure and data. Fog/halo for AI and calm brand pages. Waves for finance/flow. Trunk/topology for craft and generative studios. A birds flock on a tax-consultant page is noise.
3. **Does the copy still win?** The background sits *behind* a scrim, at low contrast. If your eye lands on the animation before the headline, you've lost the hero.
4. **Does the brand carry it?** Dark, techy, premium brands carry Vanta. Warm-ivory editorial, healthcare, trades and most local-business sites do not — for those, use a static gradient or a real photo.
5. **Would a static gradient do the same job?** If yes, ship the gradient. Vanta costs ~600 KB of three.js and a permanent GPU loop.

Hard rules:
- **Never** behind body copy, forms, pricing tables, testimonials or the footer.
- **Never** on mobile (the runtime already blocks < 900 px — do not lower it just because it "looks cool on your phone").
- **Never** stock defaults. A default-colored `BIRDS` or violet `NET` is recognizable at a glance as an AI build. Always bind the effect to the site's own tokens (§5).
- Vanta counts as the page's signature motion in `design-quality.md` §8: with a Vanta hero you get **no** marquee and no second hero flourish.

## 2. The 14 effects

`dep` = which library loads (the runtime handles it). Color slots are the generic `data-vanta-color` / `-color2` / `-background`, mapped to each effect's own option names.

| Effect | dep | color → | color2 → | background → | Feel / best for |
|---|---|---|---|---|---|
| `net` | three | `color` | — | `backgroundColor` | Connected node graph. **The safe default** for SaaS, infra, data, security. |
| `globe` | three | `color` | `color2` | `backgroundColor` | Rotating node sphere. Global reach, networks, logistics. |
| `dots` | three | `color` | `color2` | `backgroundColor` | Drifting dot field with lines. Quieter than `net`. |
| `fog` | three | `highlightColor` | `midtoneColor` | `baseColor` | Soft flowing color cloud. **The best text backdrop** — AI, calm premium brands. |
| `halo` | three | `baseColor` | `color2` | `backgroundColor` | Liquid iridescent ring. Bold, arty, product launches. |
| `waves` | three | `color` | — | *(none — the color fills the surface)* | 3D wave plane. Finance, flow, "momentum". |
| `clouds` | three | `cloudColor` | `skyColor` | `backgroundColor` | Photoreal sky with sun. Travel, wellness, light pages. |
| `clouds2` | three | `cloudColor` | `skyColor` | `backgroundColor` | Stylized clouds — **needs a noise texture, see §9**. |
| `cells` | three | `color1` | `color2` | `backgroundColor` | Organic cell fluid. Bio, health, science. Loud — keep opacity low. |
| `ripple` | three | `color1` | `color2` | `backgroundColor` | Concentric ripples. Audio, signal, sonar. |
| `rings` | three | `color` | — | `backgroundColor` | Neon orbit rings. Dark, techy, energetic. |
| `birds` | three | `color1` | `color2` | `backgroundColor` | Boids flock. Charming, but **the #1 "AI made this" tell** — avoid unless the brief is literally about flocking/movement. |
| `topology` | p5 | `color` | — | `backgroundColor` | Ink-flow lines. Generative studios, craft, editorial-dark. |
| `trunk` | p5 | `color` | — | `backgroundColor` | Chaotic root/branch weave. Art, music, agencies. |

Pairings that work with the library presets (`_base/themes.json`):
- `midnight-violet` / `offer-dark` → `net`, `fog`, `rings`, `halo`
- `slate-azure` → `waves`, `dots`, `globe`
- `business-light` / `warm-ivory` → normally **no Vanta**. If the brief demands it: `fog` in near-white tints, `opacity: .35`, nothing else.

## 3. Drop-in usage (Path B, self-contained HTML)

**Step 1** — copy the runtime into the built site:
```bash
cp templates/library/_base/vanta-bg.js <site-dir>/assets/vanta-bg.js
```

**Step 2** — markup: one background div as the first child of the section, content in its own wrapper.
```html
<section class="hero">
  <div class="vanta-bg"
       data-vanta="net"
       data-vanta-color="var(--color-brand)"
       data-vanta-background="var(--color-ink)"
       data-vanta-opt-points="9"
       data-vanta-opt-max-distance="22"
       data-vanta-opt-spacing="18"></div>
  <div class="hero__scrim"></div>
  <div class="hero__inner"><!-- headline, sub, CTA --></div>
</section>
```

**Step 3** — CSS. The `background` on `.vanta-bg` is the **fallback** that shows with JS off, on mobile, and under reduced motion — it must already look finished on its own.
```css
.hero        { position: relative; isolation: isolate; }
.vanta-bg    { position: absolute; inset: 0; z-index: 0; pointer-events: none;
               background: radial-gradient(120% 80% at 50% 0%,
                           color-mix(in oklab, var(--color-brand) 22%, var(--color-ink)),
                           var(--color-ink) 70%); }
.hero__scrim { position: absolute; inset: 0; z-index: 0; pointer-events: none;
               background: linear-gradient(to bottom,
                           color-mix(in oklab, var(--color-ink) 55%, transparent) 0%,
                           color-mix(in oklab, var(--color-ink) 20%, transparent) 45%,
                           var(--color-ink) 100%); }
.hero__inner { position: relative; z-index: 1; }
```

**Step 4** — load the script once, at the end of `<body>`:
```html
<script src="assets/vanta-bg.js" defer></script>
```

**Step 5** — verify per `library-build.md` step 8: serve over HTTP, screenshot at 1440 **and** 390, and confirm the headline still passes AA over the busiest frame of the animation.

## 4. Attribute reference

| Attribute | Meaning |
|---|---|
| `data-vanta="<effect>"` | Required. One of the 14 names in §2 (lowercase). |
| `data-vanta-color` / `-color2` / `-background` | Any CSS color — `var(--color-brand)`, `#0a0a0f`, `rgb()`, `oklch()`. Resolved to the effect's real option names per §2. |
| `data-vanta-opt-<option>` | Any other effect option, kebab → camel: `data-vanta-opt-wave-height="18"` → `waveHeight: 18`. Values are coerced to number/boolean; anything containing "color" is parsed as a color. |
| `data-vanta-mouse="false"` | Kills mouse parallax. Use when the hero has hover-sensitive UI. |

Global overrides, set **before** the script tag:
```html
<script>window.VANTA_BG_CONFIG = {
  minWidth: 900,        // viewport width below which the effect never runs
  lazy: true,           // false = init immediately instead of on scroll-in
  rootMargin: '200px',  // how early a lazy effect starts loading
  threeSrc: '…', p5Src: '…', vantaBase: '…'   // self-hosting, see §8
};</script>
```

Default per-effect options worth tuning (everything else stays default):
`net`/`globe`: `points` (6–12), `maxDistance` (18–25), `spacing` (15–20), `showDots="false"` for a pure wireframe · `fog`: `blurFactor` (0.5–0.8), `speed` (0.6–1.2), `zoom` (0.7–1.2) · `waves`: `waveHeight` (12–20), `waveSpeed` (0.6–1), `shininess` (30–50) · `halo`/`cells`/`ripple`: `size`, `amplitudeFactor`, `speed` · `dots`: `size`, `spacing`, `showLines`.

## 5. Color binding — the rule that decides if it looks bespoke

**Bind every color slot to a token. No exceptions.** The whole point is that the background belongs to *this* brand.

- `data-vanta-background` = `var(--color-ink)` (the section's own surface) so the effect fades into the page instead of sitting in a box.
- `data-vanta-color` = `var(--color-brand)`, occasionally `var(--color-accent)` for the second slot.
- Keep the effect **dimmer than the content**: if it competes, add the scrim (§3), lower `opacity` on `.vanta-bg` (0.35–0.7), or pick a darker input color. `color-mix(in oklab, var(--color-brand) 60%, var(--color-ink))` is a good "brand but quiet" input.
- Re-check contrast *against the animation's brightest state*, not the screenshot you happened to take. Halo, cells and clouds swing widely — those need a heavier scrim.
- If the logo set the palette (SKILL rule 7), the Vanta colors follow the logo-derived brand automatically because they read the same tokens.

## 6. What the runtime already guarantees (don't re-implement, don't remove)

- `prefers-reduced-motion: reduce` → never initializes. The fallback gradient is the whole design.
- Viewport < `minWidth` (900) → never initializes: no three.js download, no GPU loop, no battery drain on phones.
- `saveData`, ≤ 2 GB RAM or ≤ 2 cores → skipped.
- No WebGL → skipped, silently, with the fallback intact.
- three.js/p5 and the effect file load **only** when the section approaches the viewport (IntersectionObserver, 200 px margin).
- `touchControls: false` — a Vanta canvas must never swallow a swipe.
- Vanta's own loop already idles when the element is off-screen; the instance is destroyed on `pagehide`.
- Load failure (offline, blocked CDN) is caught and logged, never thrown — the page just stays static.

If the effect fails to appear, check in this order: parent has `position: relative`, `.vanta-bg` has real height, viewport ≥ 900 px, `data-vanta` name spelled correctly (console warns on unknown names).

## 7. Framework variants

- **Self-contained HTML (Path B, D, most of R):** as in §3. Plain `<script defer>`, no bundler.
- **Astro (Path A app-ish builds, Path R on Astro):** the runtime uses no globals of its own, so a normal `<script>` works — but if you inline any Vanta call yourself it needs `is:inline` (otherwise Astro bundles it and `VANTA` is undefined). Prefer just shipping `vanta-bg.js` from `public/`.
- **Next.js:** put `vanta-bg.js` in `public/`, load with `<Script src="/vanta-bg.js" strategy="lazyOnload" />`. In React, mount the `<div data-vanta …>` normally; on route change the old instance is garbage after unmount — if you see a leak, keep a ref and call `el.vantaEffect?.destroy()` in the effect cleanup.
- **Nuxt/SvelteKit:** load from the static dir in the root layout, same as Next.

## 8. Self-hosting (offline builds, strict CSP, privacy)

Two CDNs are hit by default (cdnjs for three/p5, jsDelivr for the effect). When the site must not call third parties — or when publishing somewhere with a strict CSP — vendor the three files:

```bash
cd <site-dir>/assets
curl -sO https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js
curl -s -o vanta.net.min.js https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js
```
```html
<script>window.VANTA_BG_CONFIG = { threeSrc:'assets/three.min.js', vantaBase:'assets/' };</script>
```
Versions are pinned deliberately: **three r134** and **vanta 0.5.24**. Newer three releases break several effects — if an effect renders black, try `r121` before debugging anything else. Both libraries are MIT; note them in the site's `LICENSES.md` if one is kept.

## 9. Known caveats

- **`clouds2` needs a texture.** Its default `texturePath: "./gallery/noise.png"` doesn't exist in a built site → download a small tiling noise PNG into `assets/` and pass `data-vanta-opt-texture-path="assets/noise.png"`, or use `clouds` instead.
- **`trunk` and `topology` pull p5.js** (~900 KB). Worth it only if that exact look is the point.
- **`birds` is the cliché.** It is the effect every AI-built page uses. Treat it as banned unless the brief truly calls for it.
- **Full-viewport heroes:** use `min-height: 100dvh`, never `100vh` (`design-quality.md` §9 box 18).
- **`waves` ignores `backgroundColor`** — the whole plane is `color`. Pick a color close to the section surface.
- **Screenshots/OG images:** the animation isn't in a static screenshot, so the fallback gradient is what people see in previews. Make it good.

## 10. Cheaper alternatives (prefer these more often than you think)

- Static CSS mesh gradient (two or three `radial-gradient`s + a grain overlay) — free, works everywhere, and reads as premium.
- A slow CSS-animated conic/radial gradient at low opacity.
- A real photo or product shot with a brand-tinted overlay (`design-quality.md` §6).
- The library's own animated sections (marquee, glow bands) which are already tokenized and weightless.

Reach for Vanta when the *brand is about* movement, systems, or depth. Otherwise reach for one of these.

## 11. Pre-flight (add to the `design-quality.md` §9 pass)

- Exactly **one** animated background on the page?
- Every color slot bound to a token — nothing left at the Vanta default?
- Headline and CTA pass AA over the animation's **brightest** frame?
- Reduced-motion and 390 px screenshots show a finished-looking static section?
- No animated background behind body copy, forms, pricing or the footer?
- Effect meaningfully matches the brand's story, not just "it looked cool"?
