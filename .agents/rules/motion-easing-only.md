---
trigger: always_on
description: Project-wide motion design rule — all transitions and micro-interactions must use smooth easing motion, never abrupt cuts or jitter.
---

# Motion Design Principle: Easing-Only Smoothness

For **this entire portfolio project**, every UI transition and micro-interaction MUST use **smooth easing motion** (`cubic-bezier(0.22, 1, 0.36, 1)` / `cubic-bezier(0.23, 1, 0.32, 1)`):

1. **No abrupt cuts, no fast snaps, no jitter:**
   - Never use `transition: all`. Always specify exact properties (`opacity`, `transform`, `background-color`, `border-color`, `color`).
   - Hover, active, focus, toggle, slider, carousel, zoom/magnification, page transition, and overlay fade-in/fade-out states must all transition smoothly with easing curves (typically `280ms–460ms` `cubic-bezier(0.22, 1, 0.36, 1)`).
   - Never animate `width`/`height` for zoom/magnification; use `transform: scale(...)` with `transition: transform ... cubic-bezier(0.22, 1, 0.36, 1)`.
   - Never combine `backdrop-filter` or `translateY`/`scale` on fading hover-overlay pills if it causes subpixel hover-out jitter — use pure `opacity` easing (`380ms cubic-bezier(0.22, 1, 0.36, 1)`) for rock-solid fades.
2. **No spring bounces on UI controls:**
   - Keep UI interactions purely easing-based (no spring overshoot/bounce on buttons, toggles, modals, or image viewers).
3. **Always pair with `prefers-reduced-motion: reduce`:**
   - Respect reduced motion by using gentle opacity fades or `motion-reduce:transition-none` without spatial movement.
