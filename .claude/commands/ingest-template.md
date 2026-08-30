---
description: Add a source to the built-in component library (maintainer tool) — MIT code repos, Figma, or live demos
argument-hint: [source-name] [git-url | figma-url | demo-url | local-path]
---

Grow the component library for: $ARGUMENTS

Invoke the **`ingest-template`** skill and follow it.

- **Check the license FIRST** — only MIT/Apache/BSD/CC0 (or attribution, recorded in `LICENSES.md`). Refuse Framer/Webflow/Tailwind Plus/GPL/no-license sources.
- Primary path: MIT code repo/library → parse sections → write `structure.md` + copy `reference.astro` + update `templates/components.json`.
- Figma and live-demo crawl are optional paths (see the skill).

If `$ARGUMENTS` is empty, ask the maintainer for a source name and a git URL (or Figma/demo URL).
