# Redesign — upgrade an existing site without breaking it

For when the user has an EXISTING site or codebase and wants it improved ("mach meine Seite schöner", "modernisier das", "upgrade my site"). This is different from Path D (clone-site.md), which rebuilds someone ELSE'S site as a fresh build. Redesign works inside the user's existing project and preserves what works.

## 1. Detect the mode (first action)

- **Preserve** — modernize without breaking the brand. Audit first, extract brand tokens, evolve gradually. (Default when unclear and the site has real traffic/customers.)
- **Overhaul** — new visual language on top of existing content. Treat visuals as greenfield; preserve content and information architecture.

If ambiguous, ask ONCE (in the user's language, no jargon): *"Soll das Redesign deine bestehende Marke behalten, oder starten wir optisch komplett neu?"*

## 2. Audit before touching anything

Document the current state first — never start editing blind:

- **Brand tokens** — primary/accent colors, fonts, logo treatment, corner radii. Extract them; they're starting material, not suggestions to discard.
- **Information architecture** — page tree, nav, key conversion paths.
- **Content blocks** — what exists, what's doing work, what's filler.
- **Patterns to preserve** — signature interactions, recognizable hero, copy voice.
- **Objective baseline** — `npx -y impeccable detect <path-or-live-URL>` (add `--viewport 390x844` for the mobile pass, `--json` to diff later). Save the finding count: it is the before-number that proves the redesign worked, and it names the retire-list mechanically (contrast, icon-tile-stack, nested-cards, overused-font, tiny-text, skipped-heading, buzzwords).
- **Patterns to retire** — run the full tells list from `design-quality.md` §1 against the site: filler verbs, round numbers, generic icons, em-dashes, uniform card grids, AI-purple, dead symmetry, flat texture, broken/dead links, `#` buttons, missing hover/focus states, stock "diverse team" photos.
- **Tech reality** — framework, styling method (Tailwind version!, vanilla CSS, styled-components). Work WITH the existing stack. Never migrate frameworks as part of a redesign.
- **SEO baseline** — ranking pages, meta titles, structured data, OG cards. **SEO migration is the #1 redesign risk.** The `seo-audit` skill in this project can do this pass.

## 3. Preservation rules (non-negotiable in Preserve mode)

- Keep page slugs, anchor IDs, and primary nav labels stable (SEO + muscle memory).
- A brand that is already purple STAYS purple — brand color overrides the palette rules.
- Preserve copy voice unless a rewrite was requested. Visual modernization ≠ content rewrite.
- Never regress accessibility: focus states, alt text, keyboard nav, contrast.
- Never rename form fields, button IDs, or section IDs that analytics may depend on.
- **Never change silently:** URL structure, nav labels, form field names/order, the logo, legal/cookie copy. Each needs explicit user approval.

## 4. Modernization levers (apply in order, stop when satisfied)

1. **Font swap** — biggest visual lift per unit of risk. Replace default/Inter-everywhere with a characterful pairing (see `design-quality.md` §4).
2. **Spacing & rhythm** — double section padding, fix vertical rhythm, add max-width container if missing, align baselines in side-by-side cards.
3. **Color recalibration** — desaturate accents (<80%), unify to one gray family, off-black instead of `#000`, tinted shadows, kill the AI-purple.
4. **States & micro-interactions** — hover lift, active press, focus rings, smooth 200–300ms transitions, current-page nav indicator, smooth anchor scroll.
5. **Component upgrades** — swap the most generic patterns: 3-equal-cards → asymmetric split or zigzag (max 2), accordion FAQ → side-by-side list, 3-tower pricing → highlighted recommended tier, footer link farm → focused footer.
6. **Hero & key-section recomposition** — restructure top-of-funnel per `design-quality.md` §2 hero discipline.
7. **Full block replacement** — only when a block is unsalvageable; prefer assembling a matching library section.
8. **Animated hero backdrop** (last lever, dark/techy/premium brands only) — a single Vanta.js background bound to the site's own tokens can modernize a flat hero in one move. Taste gate, runtime and fallback rules: `backgrounds.md`. Never apply it to a site that already has heavy motion, and never on more than the hero.

Quick-win sweep alongside (low risk, always worth it): favicon, meta/OG tags, alt texts, custom 404, form validation, legal links in footer, `100dvh` instead of `100vh`, semantic HTML for div soup, remove dead code, check every import exists.

## 5. Decision tree

- IA, content, and SEO are sound → **targeted evolution** (levers 1–4). ~70% of the value at ~40% of the risk.
- Visual debt is structural (broken mobile, no system, broken IA) → **full redesign** with strict content preservation.
- The brand itself is changing → treat as a new build (back to `SKILL.md` Path B with the new brief).

## 6. Verify

- Test after every lever — do not break existing functionality.
- Run the full pre-flight check from `design-quality.md` §9 on the result.
- Compare before/after screenshots at desktop and mobile widths and show the user both.
- Re-run `npx -y impeccable detect` and report the before → after finding count next to the screenshots. A redesign that leaves the number unchanged only moved pixels.
