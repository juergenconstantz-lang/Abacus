# Library Build — mix real tokenized sections into a unique site (Path B, the default)

Assemble a site by **mixing real section components** from the library, all rendered under **one theme preset**. Output is a **self‑contained HTML page** (`index.html` + `assets/`) — **NO framework, NO scaffold, NO build step.** Do **not** run `phase-init-framework-setup` and do **not** scaffold Astro/Next for this path. (Astro is only for Path A — faithfully rebuilding a Figma design — or a real app.)

Three things at once:
- **Quality** — sections carry the *real* design craft of professional templates (real layout, SVG dataviz, glass/glow, real assets), not regenerated CSS.
- **Mix** — sections from different sources combine seamlessly because they all consume the **same token contract**.
- **Uniqueness** — each site differs on three axes: the **theme preset / logo‑derived brand** × **section selection & order** × **user content**.

> ⛔ **Never** store abstract "structure descriptions" and regenerate CSS — that produced generic AI slop. The value is the real, tokenized component HTML — keep it, re‑theme it, fill it.

## Everything lives in `templates/library/`

- `<category>/<name>/component.html` — each a self‑contained `<section>` + inline `<style>` (+ `<script>` if interactive), authored against the token contract, with a unique BEM class prefix so any mix is collision‑free.
- `_base/components.json` — the index (regenerate with `node _base/scan-library.mjs`).
- `_base/themes.json` — theme presets (`offer-dark`, `business-light`, `midnight-violet`, `slate-azure`, `warm-ivory`, …).
- `_base/*.mjs` — the builder tools (below). Run everything from `templates/library/`. Node ≥ 22.

Token contract (names fixed; only values change per preset): `--color-ink/-2 · --color-panel/-2 · --color-line/-2 · --color-fg/-2/-3 · --color-brand/-bright · --color-accent/-bright · --radius · --font-display · --font-sans`. A component NEVER hardcodes a theme color — always a token (or `color-mix(... var(--color-*) …)`).

## Steps

1. **Index the library:** `node _base/scan-library.mjs` → `_base/components.json` (id, category, prefix, preset, scheme, images, title).
2. **Lock the colors** (SKILL rule 7): explicit brand colors → else derive from the uploaded logo (`node _base/logo-palette.mjs <logo>` → `{brand,brandBright}`) → else ASK. Pick a base preset from `themes.json` whose `scheme`/mood fits.
3. **Select a coherent section set:** `node _base/plan-site.mjs --type <saas|offer|course|coaching|webinar|agency|portfolio|startup> --scheme <dark|light> [--seed N]` → prints a `--sections` list. (Or hand‑pick ids from `components.json`; `--seed` rotates picks for uniqueness.) For **info‑product / online course / coaching / VSL offers**, use `offer`/`course`/`coaching` — those recipes include the funnel sections (problem → results → value‑stack → for‑whom → guarantee → enrollment/countdown) that a sales page needs.

   **Two curation modes (same engine):** *"Design it for me"* → just run `plan-site` (optionally a fresh `--seed`) and build the result. *"Pick a ready style"* → assemble 2–3 variants (vary `--seed`, `--hue`, `--fonts`, or preset), show them, and build the one they choose.

   **Then curate the plan against `design-quality.md` (mandatory):** check pacing (no two adjacent sections with the same silhouette — after a card grid, place a band/prop/split), include 1–3 physical-prop sections where they fit the story (`problem/notes-wall-01`, `stats/receipt-01`, `story/case-file-01`, `guarantee/certificate-03`), and give the page one signature "screenshot moment". Swap or reorder plan-site's picks freely — the plan is a draft, not a verdict.
4. **Assemble** into one themed, self‑contained page:
   `node _base/assemble.mjs --preset <preset> [--brand <hex> --brand-bright <hex> --accent <hex>] --sections <id1,id2,…> --out <site-dir> --title "…"`
   It strips each component's own `:root`/font‑import, injects ONE preset (+ logo brand override; readable button text auto via `--color-on-brand`), copies each component's `images/` into `<site-dir>/assets/<id>/`, and writes a self‑contained `index.html`.
5. **Fill content** (the user's copy, matched by TEXT not position — SKILL rule 9):
   `node _base/extract-copy.mjs <site-dir>` → `copy.json` → rewrite each `new` to the user's brand/offer (their language) → `node _base/apply-copy.mjs <site-dir>`. Then wire real link `href`s (legal, CTAs). Copy must follow `design-quality.md` copy rules: no filler verbs (unlock/empower/elevate…), jagged unit-bearing numbers, overheard-sounding testimonials, microcopy under every CTA, fresh specific eyebrow per section.
6. **Icons** (SKILL rule 8): replace generic/mismatched icons with crisp **inline SVG** (Lucide‑style, `stroke="currentColor"`) chosen to match each item's meaning; the token color themes them. Never AI‑generate icons.
7. **Images:** swap the logo (nav/footer) + hero/photo slots for the user's assets; fill remaining slots with **Pixabay** (`node _base/fetch-pixabay.mjs --q "…" --out …`) or **gpt‑image‑1** (`node _base/gen-image.mjs --prompt "…" --out …`) using the no‑text recipe (concrete objects + "no text, no letters, no numbers"). Never gray boxes/emoji.
7b. **Optional — one animated hero background** (only if the brand is dark/techy/premium and the taste gate in `backgrounds.md` §1 passes): `cp _base/vanta-bg.js <site-dir>/assets/`, put one `<div class="vanta-bg" data-vanta="net" data-vanta-color="var(--color-brand)" data-vanta-background="var(--color-ink)">` as the hero's first child with the fallback-gradient CSS from `backgrounds.md` §3, and load the script with `<script src="assets/vanta-bg.js" defer>`. One per page, never behind body copy, and it replaces the marquee as the page's signature motion.
8. **Verify (machine, then sighted):** serve the site over **HTTP** (`python3 -m http.server` — CSS `mask` icons don't load over `file://`). Run the automated gate first — `npx -y impeccable detect <site-dir>` plus `npx -y impeccable detect http://localhost:8000 --viewport 390x844` — and fix or waive every finding per `design-quality.md` §9. Then screenshot at 1440 + 390 with headless Chromium; Read the PNGs. Fix any horizontal overflow (must have `scrollWidth==clientWidth`), broken layout, or off‑theme color. Confirm the whole page re‑themes to the chosen/brand colors.
9. **Hand off & publish** — `publish.md` (Flenski default). The output is already a self‑contained fragment ideal for embedding.

## Uniqueness levers (so no two sites look alike)
When the design system is **yours to choose** (no user‑fixed brand), vary all of these per build so the output differs structurally AND visually:
- **Section set & variants:** `plan-site … --seed <n>` (omit for a fresh random plan) → random component variant per role + a varied section set (drops some optional roles, sometimes adds the marquee). Different seed → different skeleton.
- **Hue:** `assemble … --hue <deg>` rotates the whole palette to a new hue family (brand/accent/glows shift; neutrals stay). Skips brand/accent if the user fixed them.
- **Fonts:** `assemble … --fonts <grotesk-satoshi|sora-inter|space-inter|poppins|fraunces-inter|clash-satoshi>` swaps the type pairing.
- **Preset:** pick a different base preset from `themes.json` per mood.
If the user gave **brand colors or a logo**, DON'T rotate the brand hue (respect it) — but you can still vary fonts, section set, and section order.

## When the library lacks a section type
Fall back to authoring one against the token contract (see `creative-build.md`), or ingest a new source (`ingest-template`). Then re‑scan.
