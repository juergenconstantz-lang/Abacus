# Publish — putting the finished site online

Goal: get the user's site live with as little friction as possible. **Flenski is the primary host** — Claude builds the site, then publishes it as a Flenski **Page** (via the Flenski MCP), same idea as Vercel: Flenski serves the finished site and gives back a live URL (`frontendUrl`). Vercel / Netlify / Cloudflare are fallbacks if the Flenski MCP isn't connected.

This is the **simplest version**: Claude is the builder; Flenski is the host. We use a **`manual`** Flenski Page and place our own HTML on it. We do **not** route through Flenski's AI page builder (`type: "ai"` + `agent_*` tools) — that's Flenski building the page, not us.

> **STATUS (confirmed against Flenski source code, 2026-06-30):**
>
> - ✅ **Our page payload is correct.** `Page.template` is exactly `{rows:[{columns:[{classes:'col-12', widgets:[{type:'embed', code, settings, …}]}], options}]}` — the same structure Flenski's AI agent persists (`EmbedCodeBuilder::wrapTemplate`). The embed widget was never the problem.
> - ✅ **The blocker was ACCESS, not rendering.** A page only renders when the viewer passes the access gate (`PublicBaseLayout` → `entity.isAccessAllowed`); otherwise `CustomPage` never renders (lock/empty screen). For a guest, `access:["free"]` means *free for **logged-in** users*, NOT anonymous — so a guest gets `view: denied`. (`CheckerPageTrait` / `canGuestViewEntity`.)
> - ⏳ **So content should already render for a logged-in member/owner** — that's the decisive check we haven't run (we only tested the guest view). **Do this first.**
> - 🔓 **A truly public (anonymous) site needs the APP to grant guest access** (Flenski app setting) + page `isActive: true`, `access:["free"]`, `isLockedForGuest:false`. `isStandalone:true` bypasses app-status/`isActive` checks but does **not** by itself open anonymous viewing.
> - 🧱 **Two render paths.** `type:"manual"` injects the embed `code` into the shared Quasar DOM (→ CSS scoping required, see below). **`type:"ai"` renders in an isolated `<iframe>`** (app-custom-page SSR) → fully CSS-isolated, **no scoping needed**. Prefer `type:"ai"`-style isolation for a real site.
> - 🤖 **To mirror the AI agent exactly**, content ideally goes through `PageSectionPersister` (neutralizes `vw/vh`→px, wires forms, injects the iframe-resizer runtime, tags sections for search) — **not exposed via MCP yet.**
>
> **Root cause of the empty render (code-confirmed):**
> - The **working** stored shape is **flat** `{rows:[{columns:[{classes:'col-12', widgets:[{type:'embed', code, …}]}], options}]}` — the AI agent writes exactly this to `Page.template` and the renderer reads `template.rows`. `type:'embed'` → `EmbedWidget`; the widget survives `filterTemplate`.
> - BUT the MCP/API `page_create`/`page_update` document `template` as `{desktopTemplate, tabletTemplate, mobileTemplate}` (OpenAPI) and store `$dto->getTemplate()` **as-is**. Combined with MCP serialization struggles on a huge nested JSON + escaped HTML string, our `page_update` most likely persisted a **malformed/empty** `template` → `template.rows` empty → empty-dashboard placeholder even for the owner.
>
> **RECOMMENDED PATH (cleanest, matches the AI agent): add a `PageSectionPersister`-style MCP tool** — input `html`, `css`, `js` (+ pageId/slug); the backend wraps + persists (handles vw/vh, forms, iframe-resizer, the exact template shape). Our agent produces html/css/js (its strength) and makes ONE call — no fragile client-side template JSON, no scoping needed. **Until that exists**, the fallback is to replicate a **known-good AI page's exact `template`** (dump it via `page_get` on a working AI page) and send that identical JSON via `page_update`, then verify with an owner preview.
>
Root cause (narrowed by a 2nd test, 2026-06-30): it's the **access layer, not the widget structure**. Adding UUID `id`s to row/column/widget did **not** change anything. The anonymous router API (`/api/v1/router?url=…`) returns our `template` + embed widget with the HTML intact, but the same response carries `permissions.can: ["show"]` with `restrictions: [{attribute:"view", action:"denied"}, …]` for guests — so the frontend falls back to the empty-state placeholder. This happened **even with `isStandalone: true`**, which contradicts its documented behavior (it's supposed to bypass all app/item access checks and be always-public). So either the `permissions` gate is a separate system standalone doesn't bypass, or the standalone bypass isn't reached before the render-vs-placeholder decision — **a Flenski-side question**, not a skill bug.

> **Decisive isolation test:** view the page as a logged-in **member** (not guest). If the widget renders → the render pipeline is fine and the only issue is guest access (an app-level auth gate / standalone not honored). If it still shows the placeholder → the render itself is the problem. Also check **App settings → Access/Privacy** for a global "authorized users only" gate overriding page-level `access: ["free"]`.

## How Flenski renders a manual page (verified in the frontend code)

Flenski is a **Vue/Quasar single-page app (SPA)**. A public slug URL is served by `CustomPage.vue` inside the Quasar shell; `EmbedWidget.vue` branches on page type:

- **`type: "manual"` (our case)** — the `code` is injected **raw into the shared app DOM** via `createContextualFragment` + `node.append`. **No iframe, no sandbox, no scoping from Flenski's side.** Scripts execute; styles share the document with Quasar.
- `type: "ai"` — rendered in an **isolated `<iframe>`** (full isolation). Not our path.

This makes three things hard requirements (all confirmed in code):

1. **Fragment, not a document.** Provide markup + inline `<style>` + inline `<script>` — never `<!doctype html>`/`<head>`/`<body>`. It's appended into an existing document.
2. **CSS scoping is mandatory** (since there's no isolation): everything under one uniquely-named root container, every selector scoped under it. **Forbidden**: styling `body` / `html` / `*` / `:root`, and **viewport units (`vw`/`vh`)** — they relate to the whole app viewport (including chrome) and leak both ways. The starter's fluid-scaling system lives on `:root`/`body` and uses `100vw` — **it must be moved entirely onto the root container** and `100vw` replaced with container-relative `100%`, or it will leak into the Quasar shell and back.
3. **`isStandalone` is optional** — don't fixate on it. It bundles two things: *access* (always-public, bypassing checks) and *layout* (removes the Quasar `container` wrapper → full-bleed). Neither is needed to **verify the build** — the owner previews the page while logged in (`isActive: false` keeps it a draft until they're happy). Set `isStandalone: true` only if/when the finished site must be **full-bleed and public to anonymous visitors**.

**CSP** only restricts `manifest-src`, so inline `<style>`/`<script>` and the GSAP CDN are allowed.

## Step 1 — Build the site content

Run the production build (Astro: `npm run build` → `dist/`). The build must pass first.

Produce the page content as a **single embed fragment** (not a document) — this exact order inside `code`:

```
<link …>            ← font links
<style> … </style>  ← all CSS, every selector scoped under .ws-root-XXXX
<section class="ws-root-XXXX"> … the whole site markup … </section>
<script> … </script> ← one script at the end (GSAP CDN allowed)
```

- `ws-root-XXXX` = one unique root class for this site. **Every** style selector is nested under it. No `body`/`html`/`*`/`:root`, no `vw`/`vh`.
- **Port the fluid-scaling system onto the root container**: move the `--size-*` tokens and font-size off `:root`/`body` onto `.ws-root-XXXX`, and replace `--size-container: clamp(min, 100vw, max)` with a container-relative `100%`. Set the scaling font-size on `.ws-root-XXXX` itself.
- **Inline the JS** into the closing `<script>`. Keep the GSAP CDN `<script>` (allowed by CSP). Guard animations with the `prefers-reduced-motion` check (see `animations.md`).
- **Images**:
  - **Preferred (once available): upload via the Flenski MCP** file-upload tool and reference the returned URLs. *(Flenski is adding MCP file upload soon — use it as the primary path when present; check the live tool list.)*
  - **Interim, until upload exists**: small images as **data URIs** (base64 inline); larger ones via absolute `https://` URLs (the user's existing CDN, or files already in their Flenski Cloud — get URLs via `file_list`/`file_get`).
  - Never ship broken images — if heavy photos can't be inlined or uploaded yet, tell the user the plain options.
- One Flenski Page = one web page. One-page site → one Page (common case). Multi-page → one Page per route, linked by slug.

## Step 2 — Confirm the Flenski MCP is connected

Look for the Flenski `page_*` tools. If absent, the MCP isn't connected in this environment → tell the user and either help connect Flenski or use the Vercel/Netlify fallback (see "Fallback hosts" below). Don't silently skip Flenski.

## Step 3 — Create the Page (`page_create`)

Use these exact values (from the verified `page_create` schema):

- `name` — the site/page name.
- `type: "manual"` — **required choice**; do NOT use `"ai"`.
- `access`:
  ```json
  { "planIds": [], "access": ["free"], "guestLockScreenId": null,
    "userLockScreenId": null, "isLockedForGuest": false, "rewardAccess": null }
  ```
  (public, open to everyone). Note `access.access` is an **array** → `["free"]`.
- `slug` — clean slug from the site name.
- `isCustomCodeEnabled: true` — allow our HTML/CSS/JS.
- `isActive: true` — publish it live.
- **SEO meta** (map from the Phase-5 / `creative-build.md` SEO pass): `metaTitle`, `metaDescription`, `isMetaTagsEnabled: true`, `noindex: false`, `opengraphTitle`, `opengraphDescription`, `openGraphImageId` (uuid of an OG image in Flenski Cloud, if available).
- **The site body goes in `template`** — a single embed widget carrying the fragment from Step 1. **Do NOT use `header`/`footer`** for fonts/styles/scripts: on the public SPA path only app-level analytics injection was found in the code — `header`/`footer` for a manual page are **not confirmed to render**. Keep the `<link>`/`<style>`/`<script>` *inside* the embed `code`, not in `header`/`footer`.

  The exact `template` shape (verified — this is what Flenski's own `EmbedCodeBuilder` produces and the SPA renders). The whole site is **one** embed widget in **one** column of **one** row:

  ```json
  {
    "rows": [
      {
        "columns": [
          {
            "classes": "col-12",
            "widgets": [
              {
                "type": "embed",
                "title": "Generated Page",
                "code": "<<the Step-1 fragment: <link>…<style>…</style><section class=\"ws-root-XXXX\">…</section><script>…</script>>>",
                "enableTitle": false,
                "settings": {
                  "desktop": { "height": "100%" },
                  "tablet":  { "height": "100%" },
                  "mobile":  { "height": "100%" }
                }
              }
            ]
          }
        ],
        "options": {
          "type": "one",
          "visible": [],
          "showHead": false,
          "style": {
            "desktop": { "fontSize": 16, "textAlign": "left" },
            "tablet":  { "fontSize": 16, "textAlign": "left" },
            "mobile":  { "fontSize": 16, "textAlign": "left" }
          }
        }
      }
    ]
  }
  ```

  - `widgets[0].type` **must** be `"embed"` and the full fragment goes in `widgets[0].code` (a single string). The SPA matches the widget by `type: "embed"` and reads `code`.
  - `code` order is strict: `<link>` … then `<style>` … then the `<section class="ws-root-XXXX">` markup … then one trailing `<script>`. No `<!doctype html>`/`<head>`/`<body>`.
  - Escape any literal `</script>` inside JS as `<\/script>` (Flenski does this; do the same to avoid truncating the block).

`page_create` returns the new `pageId`. **`page_create` has no `isStandalone` field**, so immediately follow with `page_update` to set **`isStandalone: true`** (Step 3b) — required for both full-bleed layout and always-public access.

### Step 3b — (optional) `page_update` with `isStandalone: true`

Only needed if the finished site must be **full-bleed AND public to anonymous visitors**. It does two things: removes the Quasar `container` wrapper (→ full-bleed) and bypasses access checks (→ always-public). For building/verifying, **skip it** — the owner previews while logged in. If you do want it, call `page_get`, then `page_update` resending all required fields with `isStandalone: true`. Remember the `pageId`/`slug` for this session.

> **⚠️ Proven pitfalls (from a live test — do NOT repeat):**
> - **Content goes in `template`, never in `header`.** `header` injects into `<head>`: a `<style>` survives but `<div>`/`<section>` body markup is **discarded** → nothing renders. (A live test put the stub in `header` and the markup never reached the DOM.)
> - **An empty `template: []` shows Flenski's own "dashboard is still empty" placeholder** — not your site. The body MUST be a widget in `template`.
> - **You do NOT need a separate widget-creation tool.** `template` is a **direct array parameter** of `page_create`/`page_update` — pass the embed-widget JSON above into it yourself. (There is no per-widget MCP tool; don't go looking for one, and don't fall back to the AI builder.)
> - **Verify in a logged-OUT / incognito view.** When you're logged in as Admin, Flenski draws its admin shell (sidebar, toolbar, "View as: Admin") *over* the page — that is NOT the public render. Check the public URL while logged out (or the `previewUrl`/screenshotter while unauthenticated) to see what guests actually get and whether `isStandalone` removed the chrome.

## Step 4 — Verify it actually renders

Right after creating, call `page_get` (returns `frontendUrl`) and **open that URL to confirm the site renders as intended**.

> Flenski pages are **client-rendered (SPA)** — a plain `WebFetch` of `frontendUrl` returns an empty shell, not the content. To actually see the rendered page you need a **browser tool** (Playwright / Chrome DevTools MCP — same as Path D in `clone-site.md`). If none is connected, propose installing one; if the user declines, fall back to: trust `page_get` success, then ask the user to eyeball the live link and tell you if anything looks wrapped/broken.

Check the rendered page:
- ✅ Renders full-bleed as the whole site → done.
- ❌ Boxed in a narrow column / has side padding → `isStandalone` didn't take; confirm the `page_update` set `isStandalone: true` and re-check.
- ❌ Styles leaking into/from the app shell, or app styles bleeding into the site → CSS isn't fully scoped under `.ws-root-XXXX` (or it still uses `body`/`*`/`:root`/`vw`/`vh`). Tighten scoping and re-publish.
- ❌ Content blank → the embed widget shape in `template` is off; check it matches the Step-3 JSON exactly (`widgets[0].type === "embed"`, fragment in `widgets[0].code`).

> **Calibration status:** the rendering model is fully resolved from the Flenski front/back-end code — raw fragment append into the shared SPA DOM, full-bleed via `isStandalone`, mandatory scoping, and the exact `template` embed-widget JSON (Step 3). The only thing the code can't tell you is how a *specific* site looks rendered, so a browser tool on the live `frontendUrl` remains the final check (the page is client-rendered — `WebFetch` won't show it).

## Step 5 — Re-publish (updates) via `page_update`

`page_update` is a **full-state replacement** — call `page_get` first, then resend **all** required fields with your changes:
`access, footer, header, isActive, isCustomCodeEnabled, isMetaTagsEnabled, metaDescription, metaTitle, name, noindex, openGraphImageId, opengraphDescription, opengraphTitle, pageId, slug, template` (+ `isStandalone`).

- Find the page with `page_list` (match by `slug` or remembered `pageId`) so you **update the same page**, never create duplicates.
- Always keep **`isStandalone: true`** (full-bleed + always-public).

## Step 6 — Hand off

- Give the user the live link in plain language: *"Your site is live here: <frontendUrl>"*.
- Tell them they can ask for any change and you'll re-publish to the **same page**.
- Custom domain: point them to Flenski's domain settings.

## Fallback hosts (only if Flenski isn't available)

- **Vercel** — `npm i -g vercel` then `vercel` (`vercel --prod` for production).
- **Netlify** — `npm i -g netlify-cli` then `netlify deploy`.
- **Cloudflare Pages** — connect the repo via the dashboard.

These serve the normal multi-file `dist/` build (no inlining needed), free for typical sites.

## Honesty rules

- Never claim the site is published until `page_get` returns a `frontendUrl` you've confirmed loads correctly.
- Trust the **live tool schema** over this document if anything differs, and adapt.
- Keep it jargon-free with the user: "I'm putting your site online in your Flenski", "here's your live link".
