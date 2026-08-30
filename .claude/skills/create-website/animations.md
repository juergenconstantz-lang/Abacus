# Animations — tasteful motion that makes a site feel alive

For **Paths B, C, and D** (creative builds). **Not for Path A** (Figma faithful copy — never add motion that isn't in the design).

Great motion is invisible: it guides attention, adds polish, and never distracts. Aim for the feel of a high-end studio site — calm, smooth, confident — not a demo reel.

## Taste rules (the most important part)

- **Subtle and slow beats fast and flashy.** Durations 0.6–1.2s, gentle eases (`power2.out`, `power3.out`).
- **Animate on enter, once.** Scroll-triggered reveals should fire one time (`once: true`), not replay every scroll.
- **Move a little.** Fade-ups of ~20–40px, not whole-screen flights. Opacity 0→1 plus a small translate is the workhorse.
- **Stagger groups gently** (~0.08–0.15s between items) so grids and lists feel orchestrated.
- **One hero moment, then calm.** A restrained entrance on the hero; everything below reveals quietly on scroll.
- **Hover = quick and soft.** 150–250ms transitions on buttons/cards/links (lift, color, shadow). Nothing janky.
- **Never block content.** Text must be readable even if JS fails — animate from a visible-by-default baseline or ensure a no-JS fallback shows content.

## Accessibility — ALWAYS respect reduced motion

Wrap all motion so it's skipped when the user prefers reduced motion:

```js
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // skip animations — show everything in final state
} else {
  // run GSAP animations
}
```

Also provide a CSS fallback for non-JS / reduced-motion so content is never stuck invisible:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

## Performance rules

- **Animate only `transform` and `opacity`** (GPU-friendly). Avoid animating `width`, `height`, `top`, `left`, `margin`, `box-shadow` in loops.
- Use `will-change: transform` sparingly on elements you actively animate; remove after.
- Keep ScrollTrigger counts reasonable; batch similar elements.

## Loading GSAP (CDN, framework-specific)

GSAP 3.12 + ScrollTrigger via CDN in the root layout. Watch the per-framework gotcha:
- **Astro**: `<script>` tags that use CDN globals MUST have `is:inline` (otherwise Astro bundles them as modules and `gsap` is undefined). Load GSAP, then your animation script — both `is:inline`.
- **Next.js**: `<Script src=... strategy="beforeInteractive">` from `next/script`, or load in `app/layout.tsx`.
- **SvelteKit**: add in `app.html`, or run in `onMount`.
- **Vue/Nuxt**: `nuxt.config.ts` `app.head.script`, or the root layout.

In all cases the GSAP CDN script must load **before** any code that calls `gsap`.

## Recipe library

Assume GSAP + ScrollTrigger are loaded and you've registered the plugin: `gsap.registerPlugin(ScrollTrigger)`.

### Section fade-up on scroll (the workhorse)
```js
gsap.utils.toArray('[data-anim="fade-up"]').forEach((el) => {
  gsap.from(el, {
    opacity: 0, y: 32, duration: 0.9, ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  });
});
```

### Staggered cards / grid items
```js
gsap.utils.toArray('[data-anim="stagger"]').forEach((group) => {
  gsap.from(group.children, {
    opacity: 0, y: 28, duration: 0.8, ease: 'power2.out', stagger: 0.1,
    scrollTrigger: { trigger: group, start: 'top 80%', once: true },
  });
});
```

### Hero entrance (timeline, on load)
```js
const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
tl.from('.hero h1', { opacity: 0, y: 40 })
  .from('.hero p',  { opacity: 0, y: 24 }, '-=0.6')
  .from('.hero .cta',{ opacity: 0, y: 16 }, '-=0.6');
```

### Image reveal (clip / scale)
```js
gsap.from('[data-anim="reveal"]', {
  opacity: 0, scale: 1.04, duration: 1.1, ease: 'power2.out',
  scrollTrigger: { trigger: '[data-anim="reveal"]', start: 'top 85%', once: true },
});
```

### Subtle parallax (use sparingly)
```js
gsap.utils.toArray('[data-anim="parallax"]').forEach((el) => {
  gsap.to(el, {
    yPercent: -12, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
  });
});
```

### Count-up stats
```js
gsap.utils.toArray('[data-count]').forEach((el) => {
  const end = +el.dataset.count;
  gsap.fromTo(el, { textContent: 0 }, {
    textContent: end, duration: 1.6, ease: 'power1.out', snap: { textContent: 1 },
    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
  });
});
```

### Hover polish (CSS, not JS)
```css
.btn, .card, a.link { transition: transform .2s ease, box-shadow .2s ease, color .2s ease; }
.btn:hover  { transform: translateY(-2px); }
.card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,.12); }
```

## How to apply

Tag elements in your components with `data-anim="fade-up"`, `data-anim="stagger"`, etc., then run one small inline script in the root layout that wires up all the recipes (guarded by the reduced-motion check). This keeps motion centralized and consistent site-wide.

## Animated backgrounds

A living WebGL backdrop (Vanta.js — net, fog, waves, halo …) is a different tool with different rules: **max one per page**, hero only, colors bound to the design tokens, static fallback mandatory, off on mobile and under reduced motion. Everything about it — the taste gate, the effect catalog, and the `vanta-bg.js` drop-in runtime — lives in `backgrounds.md`. A page with a Vanta hero has spent its signature motion: no marquee, no second flourish.
