# Creative Build — design & build a great site from scratch or a template

This is the build guide for **Paths B (template) and C (from scratch)**. Unlike the Figma path, here **you are the designer**: you make confident, tasteful decisions and you **may add beautiful, smooth animations**. The result should feel like a top studio built it.

It reuses the shared foundation from this project — read `DESIGN-SYSTEM.md` for the full system. This file is the practical playbook.

## 0. Setup (don't narrate jargon to the user)

Follow `.claude/rules/phase-init-framework-setup.md`. Default to **Astro** (Next.js only if the interview revealed logins/accounts/dashboards). Move `global.css` into the framework's location and import it from the root layout. To the user, just say "I'm setting up the foundation."

## 1. Build the design system FIRST

Before any sections, lock the design tokens in `global.css` so everything is consistent. Derive them from the interview (mood, colors, references):

- **Colors** — define CSS custom properties: a background, a foreground/text, 1 primary accent, 1–2 supporting neutrals, and states (muted, border). Ensure text/background contrast meets WCAG AA (4.5:1 body, 3:1 large).
- **Typography** — pick a pairing and load via Google Fonts in the root layout. A characterful display/heading face + a highly readable body sans is a safe, premium default. Set a type scale (e.g., a modular scale ~1.25).
- **Spacing & radius** — a consistent scale; generous spacing reads as "premium". Set border-radius to match the mood (sharp for editorial, soft/rounded for friendly).
- **Set `--size-container-ideal`** to your chosen design width (e.g., `1280` or `1440`) and `--size-container-max: 1440px`. Add responsive `--container-padding` (desktop from your design, tablet `1.5em`, mobile `1em`).

All token values in `em` (see Units below). This is the same scaling system the Figma path uses — it makes the whole site scale fluidly across screen sizes.

## 2. Units & layout (shared foundation — CRITICAL)

These rules come from `DESIGN-SYSTEM.md` and apply to every path:

- **Use `em` for sizing** — font-size, padding, margin, gap, width, height, border-radius. `1em = 16px` at the design's ideal width. The body font-size is fluid (`var(--size-font)`), so `em` scales everything proportionally.
- **`letter-spacing` in `px`** for normal text (em compounds with font-size and breaks headings). Exception: giant decorative text > 10em → use em.
- **`line-height` always unitless** (ratio = line-height ÷ font-size). Never em.
- **px only for**: 1px borders, box-shadows, letter-spacing (normal text).
- **Layout model — every section**: an outer full-viewport-width wrapper (backgrounds/gradients/images stretch edge to edge) + an inner `.container` constrained to `var(--size-container)`, centered with `margin-inline: auto`, padded with `var(--container-padding)`. Content never touches the edges.

> **⚠️ Flenski target — author scaling container-relative from the start.** If this site will be published as a Flenski `manual` page (the default host — see `publish.md`), it renders as an **un-sandboxed fragment inside the Flenski app's shared DOM** (not an iframe). So the fluid-scaling system **cannot** live on `:root`/`body`/`*`/`html`, and **`vw`/`vh` are forbidden** — they resolve against the whole app viewport (chrome included) and leak both ways. Keep `--size-*` tokens and the scaling `font-size` on a **single unique root container** (`.ws-root-xxxx`), scope every selector under it, and derive width from the container (`100%` / `cqw` / `clamp()` off `max-width`) — never from the viewport. Replace `--size-container: clamp(min, 100vw, max)` with a container-relative value. Authoring this way now means `publish.md` won't have to rewrite the styles at publish time. (For Vercel/Netlify/Cloudflare fallback hosting this constraint doesn't apply, but authoring container-relative is harmless there.)

## 3. Compose the sections

Build the section set agreed in the interview (see `interview.md` for sensible sets by site type). Build bottom-up: small pieces (buttons, cards) → sections → page.

Quality bar for a "top studio" feel:
- **Strong hero** — clear headline (the value in one line), a supporting sentence, one primary CTA, optionally one secondary. Confident type scale.
- **Visual rhythm** — alternate layouts (text-left/image-right, then flip), vary background tones between sections, keep generous vertical spacing.
- **Real content** — use the user's copy; otherwise write concise, benefit-led draft copy in their voice and clearly mark it as editable draft. Never lorem ipsum in a delivered site.
- **Images** — use the user's images; otherwise use tasteful, appropriately-licensed imagery and store everything locally in the static assets folder. Every `<img>` gets `alt`, `width`, `height`, and `loading="lazy"` below the fold.
- **Semantic HTML** — `<nav> <main> <section> <article> <footer>`, one `<h1>` per page, logical heading order.
- **Components** — PascalCase, scoped/idiomatic styling for the stack, colors only via CSS custom properties (no hardcoded hex in components).

## 4. Add tasteful motion (this is what makes it feel alive)

Animations are **encouraged** here. See `animations.md` for the recipe library and the taste/performance/reduced-motion rules. Defaults that read as premium:
- Soft fade-up on sections as they scroll into view (once, ~0.8s, `power2.out`).
- Subtle stagger on grids/cards.
- Gentle image reveals and a restrained hero entrance.
- Smooth hover transitions on buttons/cards/links.

Keep it tasteful: motion should support the content, never distract. Always respect `prefers-reduced-motion`.

## 5. Responsive from the start

The fluid scaling handles most sizing automatically, but **layout changes still need media queries** (desktop-first, `max-width`):
- Tablet `≤991px`, mobile landscape `≤767px`, mobile portrait `≤479px`.
- Multi-column grids reduce columns → single column. Side-by-side blocks stack. Navigation collapses to a mobile menu at `≤991px`. No horizontal overflow at any width down to 320px. Touch targets ≥ 2.75em.

## 6. Quality pass

Before showing the user:
- **Looks right** — spacing, type, color, alignment consistent and polished across sections (spirit of `phase-3`).
- **Works on every screen** — check tablet and mobile, no overflow, readable text (spirit of `phase-4`).
- **SEO & accessibility** — run the `phase-5-seo.md` checklist: unique title + meta description, Open Graph tags, canonical, `lang`, favicon, alt text, color contrast, focus states, skip-to-content.
- **It builds** — the production build must pass before you call it done.

## 7. Hand off (plain language)

Start the dev server and give the user the local preview link. Then explain — simply — how to change text and images, and offer to publish it (Vercel/Netlify/Cloudflare, free for typical sites). Invite them to ask for tweaks; iterate happily.
