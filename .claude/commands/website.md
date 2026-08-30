---
description: Start building a website — guided, beginner-friendly (from scratch, a template, a Figma design, or an existing site URL)
argument-hint: [figma-url | website-url | template-name | description]
---

Start the guided website builder for: $ARGUMENTS

Invoke the **`create-website`** skill and follow it. Treat the user as non-technical: speak their language, avoid jargon, and guide them with a short friendly interview before building.

If `$ARGUMENTS` is provided, use it to skip ahead:
- A **Figma URL** → Path A (faithful build from the design).
- A **website URL** → Path D (recreate an existing site).
- A **template name** from the catalog → Path B.
- A **plain description** (or empty) → run the interview, default to Path C (design from scratch).

Default to building on **Astro**. Beautiful, tasteful animations are encouraged for non-Figma builds.
