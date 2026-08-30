---
description: Grow the component library the website builder mixes from — by ingesting REAL section code and tokenizing it to the shared token contract. Use when adding sources — "ingest template", "add template to library", "add a component source", "tokenize a section". Primary source is MIT-licensed code-first libraries/themes.
argument-hint: [source-name] [git-url | local-path]
allowed-tools: Read, Write, Edit, Bash, WebFetch, mcp__claude_ai_Figma__get_metadata, mcp__claude_ai_Figma__get_screenshot, mcp__claude_ai_Figma__get_design_context
---

# Ingest Template — add REAL tokenized sections to the library

Maintainer tool (not the end-user flow). It adds **real section components** to the library and **tokenizes them to the shared contract** so the builder (`library-build.md`) can mix them under any generated design system.

> ⛔ **Store real component code, tokenized — NOT prose descriptions.** Storing abstract "structure" and regenerating CSS later produced generic AI slop. The whole value is the real design craft, kept intact and made theme-able.

## The deliverable per section

For each ingested section, produce a **self-contained, tokenized component** the builder can drop in:
```
templates/library/<source>/<category>-<nn>/
├─ component.astro   # REAL markup + styling, all colors/fonts/radius via the shared tokens
├─ notes.md          # short: category, mood, industry, density, deps, content slots
└─ preview.png       # optional (if a browser tool is available)
```
Plus one entry appended to `templates/components.json`.

## The shared token contract (what to tokenize TO)

Colors: `--color-ink/-2, --color-panel/-2, --color-line/-2, --color-fg/-2/-3, --color-brand/-bright, --color-accent/-bright`. Type: `--font-sans, --font-mono` (+ opt `--font-display`). Shape/motion: `--radius, --ease-out-soft`. Shared `@utility`: `glass, text-gradient, shadow-glow, ring-line`. (Canonical definition lives in the library base `global.css`; see `library-build.md`.)

## LICENSING GATE (first — non-negotiable)

- ✅ MIT / Apache-2.0 / BSD / CC0.  ⚠️ Attribution (CC-BY, HTML5 UP) — record in `LICENSES.md`.
- ❌ Refuse: Tailwind Plus, Framer/Webflow marketplace, **GPL/copyleft**, no-license repos. Confirm real SPDX (`curl -s https://api.github.com/repos/<owner>/<repo>/license`); "free" ≠ permissive.

## Categories (closed) & mood tags (match interview.md)

Categories: `nav hero logos features how-it-works bento stats pricing testimonials faq cta gallery team contact footer`
Mood: `minimal elegant bold modern warm friendly dark premium playful creative editorial techy corporate luxury`

## Path A — code repo (PRIMARY, MIT)

1. **Get source + confirm license.** `git clone --depth 1 <url> <scratchpad>/<name>`; read `LICENSE`; gate above. Record `source`, `source_url`, `license`.
2. **Find sections.** Locate real section-level components (`.astro`/`.html`/framework files or `<section>` blocks).
3. **Per section — tokenize:**
   - Identify how the source themes itself. **Well-built Tailwind v4 / Astro themes already use CSS-var tokens** (e.g. pulsar-lite: `--color-ink/panel/line/fg/brand/accent`) → this is a **mapping** of their vars to our contract, cheap.
   - Where colors/fonts/radius are hardcoded → replace with our tokens (`var(--color-...)`, `bg-panel`, `text-fg`, etc.). Keep ALL structure, layout, SVG/dataviz, motion — that's the craft.
   - **Strip brand content:** copy → slot markers, logos/images → neutral placeholders, no source brand text. (Structure/design stays; content leaves.)
   - Bundle any tiny sub-deps the section needs (a Button/Container) or note them in `notes.md`.
4. **Verify tokenization:** dropping the component under a different `@theme` re-themes it fully; no leftover hardcoded hex/fonts. (If a browser tool exists, screenshot under 2 token sets.)
5. **Index:** append the entry to `templates/components.json`; add the source to `LICENSES.md`. Idempotent (de-dupe by `id`).
6. **Report** a table: `id | category | tokenized? | deps | license`.

## Path B — Figma (optional, with redistribution rights)
Open `.fig` in Figma (local `.fig` can't be read directly), get URL/fileKey; `get_design_context`/`get_screenshot` → author a tokenized `component.astro` from the design (structure + tokens only). Update index + `LICENSES.md`.

## `components.json` entry
```json
{ "id": "<source>-<category>-<nn>", "source": "...", "source_url": "...", "license": "MIT",
  "category": "<closed-vocab>", "mood": [".."], "industry": [".."], "density": "spacious|balanced|compact",
  "component": "library/<source>/<category>-<nn>/component.astro",
  "preview": "library/<source>/<category>-<nn>/preview.png" }
```
Paths relative to `templates/`. `preview` may be `null`.

## Rules
- Real tokenized code is the artifact; never ship a source's brand content verbatim.
- Only permissive sources (gate). When unsure, ask.
- Idempotent by `id`. Validate: `components.json` parses; every `component` path resolves; `category` in vocab; no hardcoded colors/fonts left in `component.astro`.
- Stack: Astro + Tailwind v4, Node ≥22, `overrides.vite ^7` (see `library-build.md`).
