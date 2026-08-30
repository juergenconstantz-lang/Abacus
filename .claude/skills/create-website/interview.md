# The Interview — guiding a non-technical person

Your goal: collect just enough to build something they'll love, **without overwhelming them**. Ask in small batches. Always give examples and concrete options. Offer a "just decide for me" escape on every question. Reply in the user's language.

Use `AskUserQuestion` when it's available (nice clickable options); otherwise ask in chat with numbered options.

## How to run it

- **Batch the questions.** 2–4 at a time, never a giant wall.
- **Lead with examples.** "A site like a restaurant menu? A personal portfolio? A product landing page?"
- **Offer defaults.** End hard questions with "…or I can choose what works best — just say the word."
- **Mirror back.** After enough answers, summarize in one short paragraph and ask "Did I get that right?" before building.
- **Stop early if they're vague and impatient.** Some users want magic. If they say "just make something great for a coffee shop", make confident expert choices and build. You can refine after they see it.

## Question set (adapt to the path)

Ask only what's relevant. For Path A (Figma) and Path D (existing site), skip the design-taste questions — the source already answers them; focus on goal, content ownership, and contact details.

### 0. How to start (the first question)
Offer these (in their language, no jargon). **All except Figma/URL route to the component library** (Path B) — that's the engine that designs from real, professional sections:
- **"Design it for me"** — they describe the idea; you plan the sections and build. *(Path B — the default; best for "I just have an idea".)*
- **"Show me ready styles to tailor"** — you assemble a couple of options and they pick/steer. *(Path B, curated.)*
- **"I have a Figma design"** — *(Path A.)*
- **"Copy a site I like"** — they paste a URL. *(Path D.)*
Do **not** offer a "from scratch / generate everything" option — building from the real component library always beats hand-generated CSS, so idea-only users go to Path B. Author-from-scratch (`creative-build.md`) is only an internal per-section fallback when the library lacks a section.
**Site type** for the library builder — infer it from their answers and pass to `plan-site --type`: `saas · offer · course · coaching · webinar · agency · portfolio · startup`. If they're selling an info-product / online course / coaching program / VSL offer, use `offer`/`course`/`coaching` so the funnel sections (problem → results → value-stack → for-whom → guarantee → enrollment) are included.

### 1. What & why (always ask)
- **What is the site for?** (examples: business/landing page, personal portfolio, blog, restaurant/cafe, online store front, event, app waitlist)
- **What's the one thing a visitor should do?** (call you, book, buy, sign up, read, contact) → this becomes the main call-to-action.

### 2. Who's it for
- **Who's the audience?** (customers, clients, fans, recruiters, investors) — shapes tone and content.

### 3. Look & feel (Path B — the library build)
- **Mood / style?** Give a short menu with vivid labels:
  - *Minimal & elegant* (lots of white space, refined type)
  - *Bold & modern* (big headlines, strong color, motion)
  - *Warm & friendly* (rounded, soft colors, approachable)
  - *Dark & premium* (dark background, glow, luxury feel)
  - *Playful & creative* (color, character, fun)
- **Colors — follow this priority order (do NOT skip to guessing):**
  1. **Explicit colors win.** If the user names/gives brand colors (hex, "our green", a brand guide), use exactly those as the base palette.
  2. **Else, if they uploaded a LOGO → derive the palette FROM the logo.** Extract the logo's dominant brand color and theme the whole site around it (base neutrals + that brand color) so the site matches the logo. Tool: `templates/library/_base/logo-palette.mjs <logo>` → returns `{brand, brandBright}`; feed into the builder as `assemble.mjs --brand <hex> --brand-bright <hex>`. The builder auto-picks readable button text (dark text on a light/yellow brand) via `--color-on-brand`. Never leave the site's base colors clashing with an uploaded logo.
  3. **Else (no explicit colors AND no logo) → ASK the user before building anything.** Offer a short menu of palette options tied to their mood and let them pick/approve. Do NOT silently invent a palette and start building — confirm the color direction first.
- **Any sites they love?** A reference URL or two helps enormously — capture them as inspiration (not to copy verbatim).

### 4. Content
- **Do they have text & images,** or should you write placeholder copy and use tasteful stock/AI-described imagery? Most non-technical users have little ready — be ready to draft strong placeholder copy in their voice and flag it clearly as "draft text you can edit".
- **Logo?** If yes, get the file. If no, offer a simple text logo for now.
- **Sections they definitely want?** (e.g., menu, pricing, team, FAQ, testimonials, contact form). Otherwise propose a sensible set for their site type.

### 5. Practical
- **Languages?** One or several? (sets up translation if needed.)
- **Contact details** for the footer / contact section (email, phone, address, social links) — only what they want public.
- **Do they need logins / user accounts / a dashboard?** If yes → this is an app; build on Next.js instead of Astro. If no → Astro.
- **Domain?** Do they already own one, or will they decide later? (Affects deploy step, not the build.)

## Good defaults when the user won't decide

- **Site type unclear** → one-page landing site.
- **Mood unclear** → *Minimal & elegant* with one confident accent color.
- **No colors** → do NOT just pick silently. If a logo was uploaded, derive the palette from it (see §3 priority). If there's neither a logo nor stated colors, ASK first: offer 2–3 palette options for their mood and let them choose before you build.
- **No fonts** → a refined pairing (e.g., a characterful display for headings + a highly readable sans for body), loaded from Google Fonts.
- **No content** → draft concise, benefit-led placeholder copy and clearly mark it as editable draft.
- **Sections** → Hero → value/features → social proof (testimonials/logos) → about → call-to-action → footer.

## Sensible section sets by site type

- **Business / landing**: Hero, Benefits/Features, How it works, Testimonials, Pricing/CTA, FAQ, Footer.
- **Portfolio**: Hero/intro, Selected work (grid), About, Services, Contact, Footer.
- **Restaurant / cafe**: Hero, Menu highlights, Atmosphere/gallery, Hours & location (map), Reservations CTA, Footer.
- **Blog**: Hero/intro, Latest posts, Categories, About, Newsletter CTA, Footer.
- **App waitlist**: Hero with email capture, Problem/solution, Features, FAQ, Footer.

Always confirm the chosen set with the user in one short sentence before building.
