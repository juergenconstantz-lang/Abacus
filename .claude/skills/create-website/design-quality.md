# Design quality — why sites look "AI-generated" and how to avoid it

Read this before assembling or authoring ANY page. These rules exist because the default output of a generator has a recognizable smell. Every rule below removes one ingredient of that smell.

This file fuses two sources: the original library design rules and the "taste-skill" anti-slop framework. All rules apply to every creative build (Paths B, C, D). Path A (faithful Figma copy) follows the design file, not these rules.

## 0. The Design Read (do this FIRST, before any building)

Before touching components or code, read the room. Most AI design output is bad because the model jumps to a default aesthetic instead of reading the brief.

**Signals to read:** page kind (landing / portfolio / salespage / local business), vibe words the user used ("minimalist", "premium", "playful", "seriös"), reference URLs or screenshots, the audience (B2B buyer vs. design-conscious consumer vs. 60-year-old hobbyist), existing brand assets (logo, colors, fonts), and quiet constraints (accessibility-first, regulated industry, kids).

**State a one-line Design Read internally before generating:**
> "Reading this as: \<page kind> for \<audience>, with a \<vibe> language."

If the read genuinely diverges into two directions, ask the user ONE question ("eher clean wie Linear oder eher mutig/experimentell?"). Never a multi-question dump. If you can infer confidently, don't ask.

**Then set three dials** (internal, guides every choice below):

| Dial | 1 | 10 | Baseline |
|---|---|---|---|
| VARIANCE | perfect symmetry | artsy chaos | 7 |
| MOTION | static | cinematic | 5 |
| DENSITY | art gallery | cockpit | 4 |

Dial inference: "minimalist/calm/clean" → 5/3/3 · "premium/luxury" → 7/6/3 · "playful/experimental/agency" → 9/8/3 · "trust-first/regulated/older audience" → 3/2/4 · salespage/VSL-style → 7/4/5.

**Anti-default discipline:** never default to AI-purple gradients, centered hero over dark mesh, three equal feature cards, glassmorphism on everything, or Inter + slate-900. These are THE LLM defaults. Reach past them deliberately.

## 1. The tells of an AI-generated page (never ship these)

1. **Uniform card grids everywhere.** Three equal cards with icon-title-text, repeated in every section. Break the rhythm: alternate full-bleed bands, split layouts, marquees, physical props, big-type statements.
2. **Filler verbs in headlines.** "Unlock", "Empower", "Elevate", "Supercharge", "Seamlessly", "Revolutionize". Real brands state a concrete outcome: *"Publish a professional book without writing a single word"* beats *"Unlock your publishing potential"* every time.
3. **Round-number soup.** "100+ customers, 50+ projects, 10+ years". Real numbers are jagged: **1,120 customers · 2/2 approved first try · $6,064 total value · 30-day guarantee**. Jagged numbers read as true. But never AI-INVENT fake precision the brand doesn't claim — real data or clearly-plausible mock, not fake engineering specs.
4. **Generic icons.** A lightning bolt on everything. Pick each icon to match the exact claim (package for "no inventory", euro-badge for "money-back"), inline SVG, `stroke="currentColor"`.
5. **Emoji as design elements.** 🚀✨💡 in headings scream template. Use real SVG glyphs, typographic marks (✕ ✓ →), or nothing.
6. **Everything centered, everything symmetric.** Real design has an axis of tension: split heroes, left-aligned copy blocks, off-center props, rotated elements (a −1.4° ticker band, a −2° sticky note).
7. **One texture: flat cards on flat background.** THE SINGLE MOST RELIABLE AI TELL, and the hardest to see because nothing is technically wrong. A flat card on a flat section reads as generated even when the type, color and spacing are all correct. Fixing it is cheap and mechanical, so there is no excuse for shipping it:
   - **Put a pattern INSIDE the surface.** A 20px dot or line grid at 4-6% white, masked with a radial gradient so it fades out. Costs two pseudo-elements.
   - **Add one slow-moving light.** A blurred radial highlight drifting across the card on a 9-12s loop. It must be barely noticeable; if you can watch it move, it is too strong.
   - **Give the card content, not just an icon.** The reference standard (tradingfreaks.com, matthias-aumann.de) puts a small visualization in every card: a dot-matrix map, an avatar cluster, stacked rows, year bars, animating blocks. Icon + heading + two lines is the slop shape. Icon + heading + two lines + a small meaningful graphic is not.
   - **Same rule for primary buttons.** A flat gradient button is the button equivalent. Lay a fine mosaic grid over the gradient and sweep a mask across it (see mission-mittelstand.de). One sweep every 4-5s.
   - Budget: pattern on every card surface, one moving light per card, a mini-visualization on any card that carries a step, stat or claim.
   - Ready-made: `surface-texture` and `mosaic-sweep` in `_base/global.css`. Apply the class, do not re-author the effect.
   - Great salespages also feel *physical*. That's why the library has paper props (receipts, sticky notes, case files, certificates). Use 1 to 3 per page, not more.
8. **THE EM-DASH (`—`).** Completely banned in all visible page copy: headlines, eyebrows, body, quotes, attribution, captions, button text, alt text. It is the #1 LLM stylistic fingerprint. Restructure: two sentences, a comma, a colon, or parentheses. En-dash as separator (`2018–2026`) also banned — use a plain hyphen. Zero tolerance; one `—` on the page = not done.
9. **Section-numbering and meta-labels.** `00 / INDEX`, `001 · Capabilities`, `SECTION 04`, `Step 1 / Step 2 / Step 3`, `01/4` pagination on images. Banned. Labels name the topic in plain language or don't exist. For step flows, the verb IS the label ("Install", "Configure", "Ship"), never "Stage 1: Install".
10. **Fake product UI made of divs.** Fake task lists, fake dashboards, fake terminal windows built from styled `<div>`s to simulate a screenshot. Use a real screenshot, a generated image, or editorial photography instead. Same for fake version footers ("v0.6.2-rc.1 · last sync 4s ago").
11. **Agency-portfolio decoration clichés.** Scroll cues ("↓ Scroll to explore"), locale/weather strips ("LIS 14:23 · 18°C"), vertical rotated text, crosshair hairlines as decoration, decoration strips at hero bottom ("DESIGN · BUILD · SHIP"), pills/tags overlaid on photos ("Plate 03 · House archive"), photo-credit captions for stock images, version labels in the hero (V0.6, BETA) without a launch brief. All banned by default.
12. **Performative-craftsman copy.** "Quietly trusted by", "From the field", "Field notes", "Currently on the bench", mock-humble asides ("We respect the French ones"). Use plain functional language ("Trusted by", "Testimonials", "Latest writing") or no label.
13. **Decorative status dots.** A colored dot before nav items, list rows, or badges conveys nothing. Allowed only for real semantic state (live availability), max one per page. Middle-dot (`·`) separators: max 1 per line, never "foo · bar · baz · qux".

## 2. Composition & layout rules (assembling any page)

- **Pacing:** never place two visually identical section shapes back-to-back. After a card grid → a full-bleed band, a prop, or a split layout. Reference rhythm: hero → ticker → problem-split → prop-wall → graph → paper-prop → big reveal → cards → VS-split → …
- **Section-layout-repetition ban:** a layout family (3-col cards, full-width quote, split text+image) appears at most ONCE per page as the primary treatment. A page with 8 sections needs at least 4 different layout families.
- **Zigzag cap:** max 2 consecutive image+text-split sections. The 3rd consecutive zigzag is a fail — break with a full-bleed band, prop, marquee, or big-type statement.
- **Split-header ban:** "left big headline + right small floating explainer paragraph" as a section header is banned by default. Stack vertically (headline, then body at max 65ch), unless the right column carries a real visual.
- **Hero discipline (hard rules):**
  - Headline max 2–3 lines on desktop, in a WIDE container. A 4+ line headline is a font-size or container-width error, never a copy problem. Subtext max ~20 words.
  - Max 4 text elements total: (eyebrow OR brand strip — zero or one), headline, subtext, CTAs (1 primary + max 1 secondary). No trust micro-strip, no pricing teaser, no feature bullets, no tagline under the CTAs — those get their own sections below.
  - CTA visible without scrolling. Hero fits the initial viewport.
  - Logo wall ("bekannt aus", "trusted by") lives UNDER the hero, never inside it.
  - Hero needs a real visual. Text + gradient blob is a placeholder, not a hero.
- **Navigation:** one line at desktop, height ≤ 80px. No huge nav bars eating 15% of the viewport. A floating detached pill nav (`mt-6`, rounded-full, subtle blur) is a premium alternative to the glued-to-top bar.
- **Bento/card grids:** exactly as many cells as content (N items → N cells, re-shape the grid rather than leave a void; `grid-auto-flow: dense` where supported). 3–5 intentional cards beat 8 messy ones. At least 2–3 cells need real visual variation (image, tinted background, pattern) — an all-white-cards-on-white grid is a tell.
- **Eyebrows are RATIONED.** Not every section header gets the small uppercase label — that identical rhythm above every headline is a top AI tell. Use an eyebrow on roughly every 2nd–3rd section at most; the others carry the headline alone. When you DO use one, make it a fresh, specific phrase ("SOUND FAMILIAR?", "CASE FILE #001", "FRESH OFF THE PRESS"), never the generic section name ("FEATURES", "TESTIMONIALS") and never a number.
- **One accent color, used sparingly.** The brand color appears in: eyebrow, 1–2 words of a headline, primary CTA, small dots/lines. If a whole section is drenched in accent, reserve that as THE single "money moment". **Color consistency lock:** once chosen, the accent is THE accent for the whole page — no surprise teal badge in the footer of a rose-accented page.
- **Shape consistency lock:** ONE corner-radius system per page (all-sharp, all-soft ~12–16px, or all-pill for interactive) — or a documented rule ("buttons pill, cards 16px, inputs 8px") applied everywhere. Random mixed radii = broken.
- **Page theme lock:** ONE theme for the whole page. Dark pages need light relief (a paper prop, a bright CTA card) and light pages need one dark anchor section — but that's a planned counterpoint within the composition, not a random luminance flip mid-scroll that feels like a different website.
- **Repeat the CTA 3–5×** across a long page, in different forms (pill button, full-width card, price box, final banner) — never the identical block twice. **But: one label per intent.** "Kontakt aufnehmen" + "Schreib uns" + "Let's talk" on one page = fail. Pick ONE label per intent (contact / signup / view work) and reuse it verbatim.
- **Whitespace is the cheapest premium signal.** Generous section padding (think py-24 to py-40 equivalents); let the page breathe. Dense layouts are for dashboards, not marketing pages.

## 3. Color rules

- **No pure `#000000` and no pure `#ffffff`** as large surfaces — off-black and off-white keep depth.
- **Saturation < 80%** on accents by default; desaturate so accents blend with neutrals.
- **The Lila rule:** the "AI purple/blue glow" aesthetic is banned as a default. Neutral bases with ONE high-contrast accent (emerald, electric blue, deep rose, burnt orange…). If the BRAND is purple, embrace it — with intent, not gradient slop.
- **One gray family per page** — warm or cool, never both.
- **Premium-consumer palette ban:** for premium/artisan/wellness/luxury briefs the LLM default is warm-beige/cream + brass/clay/oxblood + espresso text. Banned as the automatic reach. Rotate real alternatives instead: cold luxury (silver/chrome/smoke), forest (deep green + bone + amber), black & tan, cobalt + cream, terracotta + slate, olive + brick + paper, or monochrome + one saturated pop. Beige+brass only when the brand explicitly is warm-craft AND you can say why.
- **Shadows tinted to the background hue.** No pure-black drop shadows on light backgrounds; soft, diffused, ambient.

## 4. Typography rules

- **Two typefaces max**: one display (headings), one text. The theme presets pair them already — never introduce a third except for a deliberate prop accent (handwriting on a sticky note, monospace on a receipt).
- **Never default to Inter/Roboto/Arial/Open Sans.** Fonts with character: Geist, Satoshi, Cabinet Grotesk, Outfit, Plus Jakarta Sans, or the preset pairings. Inter only if the user explicitly wants maximum-neutral.
- **Serif discipline:** "creative/premium brief = serif" is a tested AI tell. Default to a characterful sans display. Serif ONLY when the brand names one or the brief is genuinely editorial/luxury/publication — and then NOT Fraunces or Instrument Serif (the two LLM-favorite serifs).
- **Emphasis inside a headline** = italic or bold of the SAME font. Never inject a serif word into a sans headline for "visual interest".
- **Scale contrast sells.** Hero display at clamp(34–58px), body at 15–18px. Timid 24px "headlines" are a template tell.
- **Letter-spacing:** tight on display (−0.02em), wide only on small uppercase labels (+0.1em). Never wide-track a headline.
- **Italic descender clearance:** italic display words containing `y g j p q` clip at line-height 1. Use ≥1.1 and reserve a little bottom padding.
- Body text max ~65ch. Fix orphaned last words (`text-wrap: balance`).
- Section header = (optional rationed eyebrow) + headline + one-sentence lead. The headline is free to be a real sentence with a point of view.

## 5. Copy rules (filling content)

- **Specific beats grand.** "my-first-book-FINAL-v3.docx — last edited 8 months ago" is a story in one line. Write details a human would recognize from their own life. (Note: that filename dash is a hyphen, not an em-dash.)
- **Numbers with units and context**, never bare: "$2,000–$10,000 per book" (hyphen!), "6×9″, mirrored margins", "spine width correct to the millimeter".
- **Testimonials must sound overheard, not written.** One flaw, one concrete detail, one emotion: *"I'm 63 and not technical… my grandkids are finally impressed."* Vary length — some 1 line, some 3, max ~3 lines each. Vary roles (teacher, retired engineer, studio owner), never "CEO, Company". Attribution = name + role, never name alone. Real typographic quotes („…" / "…"), never straight ASCII.
- **No generic names/brands:** no "John Doe", "Max Mustermann", "Acme", "Nexus". Realistic, locale-appropriate names; believable invented brand names.
- **Microcopy under CTAs** does the trust work: "30-day money-back guarantee · instant download". Never leave a naked button.
- **Honesty disclaimers** ("Results vary by individual…") paradoxically increase perceived authenticity. Add them under testimonials and case studies.
- Write in the customer's language, at the customer's altitude. Ban internal jargon. Sentence case for headers, not Title Case On Everything. No "Oops!" errors, no exclamation-mark celebrations.
- **Copy self-audit (mandatory before ship):** re-read EVERY visible string. Flag and rewrite anything grammatically broken, with unclear referents, or that reads like an LLM trying to sound thoughtful (forced metaphors, mock-poetic micro-meta, passive-aggressive humility). Plain functional copy beats cute-but-wrong copy every time.
- **One copy register per page.** Don't mix technical-mono, editorial prose, and marketing punch unless the brand voice calls for it.

## 6. Imagery rules

- Real photos > AI photos > illustrations > gray boxes. Never gray boxes.
- AI-generated images must contain **no text/letters/numbers** (they come out garbled) — concrete objects, one clear subject, consistent lighting across the page.
- Photos of *people doing the thing* beat abstract 3D renders. For "who is this for" cards, one consistent photographic treatment across all three.
- Product shots: give the product physicality — a box, a device frame, a floating card with real UI. Add believable detail (platform icons, a version string on the box art — NOT as page furniture).
- Stock photos get a treatment so they don't look like stock: consistent filter (subtle grayscale, contrast, or brand-tinted overlay) across the page.
- **Logo walls use real logos.** Real SVG marks (e.g. Simple Icons for known brands), not plain styled text spans. Invented brand → generate a simple SVG monogram. Logos only — no industry labels printed under each logo.
- **Even minimalist pages need 2–3 real images.** Pure text is not minimalism, it's incomplete work.
- If an image can't be sourced, say so plainly and leave a labeled placeholder slot — never a broken image, never silent.

## 7. Buttons, forms, states

- **Button contrast check:** every CTA label readable against its background, WCAG AA (4.5:1). White-on-white, ghost buttons vanishing over photos → banned. Ghost over photo needs a scrim or stroke.
- **CTA wrap ban:** primary CTA labels fit one line at desktop — max ~3 words. A wrapped button is broken.
- **Forms:** label ABOVE input, error below, helper text present. Never placeholder-as-label. Inputs, placeholders, focus rings pass AA contrast.
- **States exist:** hover (lift −2 to −5px / shadow deepen), active press (`scale(0.98)` or 1px down — physical feel), visible focus ring, and for apps: loading (skeletons matching layout, not spinners), empty, and error states.
- **Premium touches (use when the vibe supports them):** the "double-bezel" nested card (outer hairline shell with slight padding + inner core with its own radius = machined-hardware feel), the button-in-button trailing icon (arrow in its own small circle inside the pill CTA), spotlight borders, subtle grain overlay (fixed, pointer-events-none, ~3% opacity). 1–2 of these per page, not all at once.

## 8. Motion rules

- On-load staggered reveals only (translateY + opacity, `both` fill, 60–90ms stagger). Content must be visible with JS off and in full-page screenshots.
- One or two *signature* motions per page maximum (marquee ticker, floating badge). Everything else: restrained hovers. **Marquee max ONCE per page.**
- **Motion must be motivated.** Every animation answers "what does this communicate?" (hierarchy, storytelling, feedback, state change). "It looked cool" = drop it. A static page done well beats a janky animated one.
- Durations 0.6–1.2s, gentle eases; smooth transitions (200–300ms) on interactive elements — never instant, never `linear`.
- Animate only `transform` and `opacity`. Never `window.addEventListener('scroll')` — use ScrollTrigger/IntersectionObserver (see `animations.md`).
- **Animated WebGL background (Vanta.js): max ONE per page, hero only** — and it *is* the page's signature motion, so no marquee alongside it. Every color slot bound to the brand tokens (a stock-colored `BIRDS`/`NET` is an instant AI tell), a static gradient fallback underneath, off below 900px and under reduced motion. Rules + runtime: `backgrounds.md`.
- `prefers-reduced-motion` kills all of it. Always.

## 9. The final pre-flight check (before showing the user)

**Automated gate first** (no install, ~20s, catches what the eye skims past):

```bash
npx -y impeccable detect <site-dir>            # static HTML/CSS pass
npx -y impeccable detect http://localhost:8000 --viewport 390x844   # rendered mobile pass
```

[Impeccable](https://impeccable.style/) (Apache-2.0, `pbakaus/impeccable`) flags the same slop this file bans, but mechanically: `low-contrast`, `icon-tile-stack` (the rounded-square-icon-above-heading feature card), `nested-cards`, `overused-font` (Inter/Geist/Plus Jakarta/Space Grotesk), `dark-glow`, `gpt-thin-border-wide-shadow`, `tiny-text` / `undersized-ui-text`, `tight-leading`, `skipped-heading`, `marketing-buzzword`, `em-dash-overuse` (advisory). Exit code 2 = findings.

How to treat the output: **fix every finding or justify it in one line.** A library section that genuinely wants its pattern gets an inline waiver that travels with the file — `<!-- impeccable-disable icon-tile-stack -- three-up feature band, icon carries the meaning -->` — never a blanket `--no-config`. Its "advisory" section is not optional here: `em-dash-overuse` firing means the em-dash ban (§1) was violated. If the machine finds nothing, you still owe the 19 boxes below — the detector reads code, not composition.

Then scroll the full page and verify EVERY box. If one fails, fix it before presenting — the page is not done.

**Identity & composition**
1. Could I name the brand from the design alone? (Looks like any template → re-theme, add props.)
2. Is there one moment a visitor would screenshot and send to a friend? (No signature section → add one prop/band.)
3. Do any two adjacent sections share the same silhouette? At least 4 layout families across the page? No 3× zigzag?
4. ONE theme, ONE accent (used identically everywhere), ONE radius system, ONE gray family?

**Copy**
5. Any headline with "unlock/empower/elevate/seamless"? (Rewrite concrete.)
6. All numbers jagged and unit-bearing, none AI-invented fake-precise?
7. **ZERO em-dashes (`—`/`–`) anywhere in visible copy?** (Mechanical scan — non-negotiable.)
8. Copy self-audit done — no broken grammar, no LLM-poetic filler, no "Quietly trusted by"?
9. One CTA label per intent (no "Kontakt" + "Let's talk" both on the page)?

**Layout mechanics**
10. Hero: headline ≤ 2–3 lines in a wide container, ≤ 4 text elements, CTA above the fold, real visual present?
11. Nav on one line, ≤ 80px?
12. Eyebrow count rationed (≈ every 2nd–3rd section max), all fresh phrases, zero numbered/meta labels?
13. Grids gapless (N items → N cells), 2–3 cells visually varied?
14. **Does every raised surface carry a texture?** Zero flat cards on flat backgrounds. Grid or dot pattern inside, one slow drifting light, and a small visualization on any card that carries a step, stat or claim. Primary buttons carry `mosaic-sweep`. (This is §1.7 and it is the tell that survives everything else being right.)
15. No decoration tells: no scroll cues, no locale strips, no pills on photos, no photo credits, no status dots, no div-fake screenshots?

**Craft**
16. Every CTA and form element passes contrast; no wrapped buttons?
17. Icons meaning-matched, one family, one stroke width? Real logos in the logo wall?
18. Motion motivated, ≤ 1 marquee, reduced-motion respected, content visible with JS off? If there's an animated WebGL background: exactly one, token-colored, headline still AA over its brightest frame, static fallback finished-looking at 390px (`backgrounds.md` §11)?
19. Mobile: single-column collapse clean, no horizontal scrollbar, `100dvh` not `100vh`?
