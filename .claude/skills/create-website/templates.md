# Templates — building from ready-made design (Path B)

Some users would rather start from polished, proven design than describe one from scratch. Path B gives the agent a **built-in component library** and lets it **mix the best-fitting sections** into one cohesive site.

## Two sources

1. **Component library (DEFAULT — mix-and-match).** The project ships a readable library of MIT-licensed components at `templates/library/` indexed by `templates/components.json`. The agent reads the index, picks a coherent set of sections (hero from one source, pricing from another, …), and rebuilds their structure under one design system. **This is the default Path B — see `library-build.md`.**
   - Source of the library: **MIT-licensed, code-first** component libraries and Astro themes (e.g. AstroWind, PowerAI, Pulsar-Lite). MIT because this is a website *generator* — premium marketplace templates (Framer, Webflow, Tailwind Plus) and GPL/no-license themes forbid or encumber that use. See `LICENSES.md`.
   - To grow the library, use the **`ingest-template`** skill (maintainer flow).

2. **Faithful single-template (legacy/optional).** If the user wants ONE specific design reproduced exactly and provides it via **Figma MCP** (a Figma URL/fileKey), run the faithful pipeline (Path A: `phase-0` → `phase-5`). Note: local `.fig` files can't be read directly — they must be opened in Figma and accessed through the MCP. The legacy `catalog.json` lists such `.fig` templates.

## How to run Path B (default: mix from the library)

1. **Load the library.** Read `templates/components.json`. If missing/empty → tell the user and offer Path C (design from scratch, `creative-build.md`), or suggest ingesting a source. Then follow **`library-build.md`** end to end: match a coherent set to the interview brief → lock one design system → rebuild each section's structure with the user's content → assemble → publish.
2. **Personalize.** Swap in the user's brand colors, logo, copy, and images from the interview. Components provide structure and polish, never the user's identity or content.

## Honesty rules

- Use only components that are actually in `components.json` / on disk — never claim a section exists if it isn't there.
- Every library component is MIT (recorded in `LICENSES.md`); reuse structure, adapt content — don't ship a source theme's copy/brand/images verbatim.
- If a needed section category isn't in the library, say so and build it from scratch (`creative-build.md`) or ingest a new source — don't silently substitute something different.
- Never ingest or build from a forbidden-license source (Framer/Webflow/Tailwind Plus/GPL/no-license) — see `ingest-template`.
