# Recreate from an existing website (Path D)

The user gives a live URL (e.g. `https://room30.ai/offer`) and wants a site like it, built on our stack. You analyze the real page and rebuild it — adapting it to their brand and content, not blindly copying.

## Step 0 — You need to actually SEE the page. Check for a browser tool first.

A faithful recreation needs the **rendered** page (layout, fonts, colors, spacing, images as they actually appear) — not just raw HTML. That requires a browser automation tool (MCP). Check whether one is connected (e.g. Playwright, Chrome DevTools, or Claude-in-Chrome).

**If a browser tool IS connected** → great, proceed to Step 1.

**If NO browser tool is connected → propose installing one before continuing.** Do not silently fall back to plain HTML fetching. Say something like:

> To copy this site accurately I need to actually *see* how it looks — its layout, fonts, and colors as they render in a real browser. That needs a small one-time add-on. Want me to help you set it up? It takes a minute.

Then give the simple setup. The **Playwright** browser tool is the easiest:

1. In Claude Code, run `/mcp` (this opens the connectors screen), **or** run this once in your terminal:
   ```
   claude mcp add playwright -- npx @playwright/mcp@latest
   ```
2. Restart/reconnect so the tool loads, then come back and I'll continue.

(Chrome DevTools MCP or the Claude-in-Chrome extension work too — any of them gives me real rendered access.)

**Only if the user explicitly declines** the setup → offer the limited fallback: *"No problem — I can still recreate it roughly from the page's text and structure, but the look won't be exact. Want me to go ahead that way?"* Use `WebFetch` for HTML/text only, and **set expectations clearly** that fidelity will be approximate.

## Step 1 — Capture the page

With a browser tool:
- Load the URL. Take **full-page screenshots** at desktop (~1440px) and mobile (~390px) widths.
- Capture computed styles for key elements where possible: colors (background, text, accents), font families & sizes, spacing, border-radius.
- Inventory the **sections** top to bottom (hero, features, testimonials, pricing, footer, …).
- Extract the **text content** verbatim (you'll adapt it — see legal note).
- Collect **image URLs** and download them locally to the static assets folder (verify file type with `file`, check sizes — same rules as the Figma image pipeline in `phase-1`).

## Step 2 — Derive the design system

From the captures, build `global.css` tokens (same shared foundation as `creative-build.md`):
- Colors → CSS custom properties. Fonts → load matching/closest Google Fonts. Spacing scale, radius, container width.
- Set `--size-container-ideal` to the observed content width, `--size-container-max: 1440px`, responsive `--container-padding`.
- All values in `em`; `letter-spacing` in px; `line-height` unitless (see `creative-build.md` Units).

## Step 3 — Rebuild section by section

Recreate each section on **Astro** with the shared layout model (full-width wrapper + centered container) and responsive breakpoints, matching the screenshots for structure, proportion, and visual treatment.

- Build responsive from the start (tablet ≤991px, mobile ≤767px / ≤479px). No horizontal overflow.
- You **may add tasteful motion** consistent with the original's feel (this is a creative recreation — see `animations.md`), unless the user wants a strict static copy.
- Wire up the downloaded images with `alt`, `width`, `height`, `loading="lazy"`.

## Step 4 — Make it theirs (legal & honesty note — IMPORTANT)

Tell the user plainly: a live website's **text, brand name, logo, and photos are usually protected by copyright/trademark**. You should recreate the **structure, layout, and style** as a foundation, but:
- Replace the original's brand name, logo, and proprietary copy with **the user's own** (collect via the interview).
- Use the original text only as a placeholder/reference, and flag it as "to be replaced".
- Don't reproduce the original's photos/logos in the user's published site unless the user owns the rights.

Frame this positively: *"I'll use that site as the blueprint for layout and style, and we'll make the content yours — that gives you something just as polished but actually yours to use."*

## Step 5 — Quality pass & hand off

Run the same quality pass as `creative-build.md` (looks right, works on all screens, `phase-5` SEO & accessibility, production build passes). Then start the preview, share the link, and offer to publish.
