# Template & component sources — licenses & attribution

The component library (`templates/library/`) is built only from **permissively licensed (MIT)** sources — required because this is a website *generator* (premium marketplace templates and GPL/no-license themes forbid that use).

## Currently in the library (tokenized to the shared contract)

| Source | License | URL | Status |
|---|---|---|---|
| Pulsar Lite | MIT | https://github.com/cbetz/pulsar-lite | Vendored & tokenized → `library/pulsar/` (10 sections) |
| AstroWind | MIT | https://github.com/onwidget/astrowind | Designs tokenized to the contract → `library/pulsar/src/components/astrowind/` (7 sections: Steps, FAQ, Content, Stats, Testimonials, Pricing, Contact) |
| HyperUI | MIT | https://github.com/markmead/hyperui | Blocks palette-tokenized via `_base/tokenize-tailwind.mjs` → `library/pulsar/src/components/hyperui/` (9 sections: Features, Stats, Pricing, Team, Logos, FAQ, Cta, Banner, Contact) |
| Vanta.js | MIT | https://github.com/tengbao/vanta | Not vendored — loaded at runtime (pinned `vanta@0.5.24`, `three r134` / `p5 1.1.9`) by `_base/vanta-bg.js`. Attribute the MIT notice in a site's `LICENSES.md` when the files are self-hosted. |

## MIT candidates for future ingestion (block libraries — same tokenizer applies)

| Source | License | URL |
|---|---|---|
| PowerAI | MIT | https://github.com/sitepins/powerai-astro |
| daisyUI | MIT | https://github.com/saadeghi/daisyui |
| Flowbite | MIT | https://github.com/themesberg/flowbite |
| Meraki UI | MIT | https://github.com/merakiui/merakiui |
| Tailblocks | MIT | https://github.com/mertJF/tailblocks |

> Add sources with the `ingest-template` skill — it tokenizes real section code to the shared token contract. **Excluded:** Framer/Webflow/Tailwind Plus (marketplace license bans generator use) and GPL/no-license themes (copyleft / no grant). Always confirm the real SPDX license — "free" ≠ permissive (e.g. Astroship is GPL-3.0, several "free" Astro themes are GPL or custom licenses).
