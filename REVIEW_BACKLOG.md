# Portfolio Review & Deferred Items Backlog

Single source of truth for everything intentionally **hidden**, **archived**, or **deferred** while refining the core portfolio experience. Review this checklist before final launch so nothing is forgotten.

## 1. Hidden `/about` Page Sections (`src/pages/AboutPage.tsx`)
Controlled by `const SHOW_DEFERRED_ABOUT_SECTIONS = false;` (zero code deleted — flip to `true` or extract individually to review/salvage):
- [ ] **Design Philosophy** (Interactive principle deck)
- [ ] **Capabilities** (4×2 disciplines & craft grid)
- [ ] **Collaborations** (3-column engagement triptych)
- [ ] **Tools & Technologies** (Everyday stack panel)
- [ ] **Outside the screen** (Personal interests list)
- [ ] **Interested in working together?** (Closing CTA card)

## 2. Archived Showcase Playback Controls (`FeaturedWorkRail.tsx`)
- [x] **V4** (dot-divider underline bar) — **Removed completely** per user decision.
- [ ] **V1** (circular border enclosure) — Archived from homepage switcher (keep for reference/studio review if ever needed).
- [ ] **V3** (soft capsule track) — Archived from homepage switcher.
- Active live options on `/`: **`V2`** (default frameless gliding box), **`V2B`** (soft squircle highlight + larger icon), **`V2C`** (ringed subtle border + directional arrow nudge).

## 3. Hidden Pages & Homepage Sections (Previously Parked)
- [ ] **`/contact` page & footer Contact link** — Hidden for now while email copy & resume printer handle outreach.
- [ ] **`/play` Community Garden section** — Hidden for now (`NotesPage.tsx`), to be revisited later from the design system.
- [ ] **Homepage Interactive Lab section** — Removed from `/` for cleaner focus.
- [ ] **StallSync Brand V2 hidden mockups** — Two-sided business card mockup hidden; rejected logo sketches & future outdoor/stationery/ID card mockups awaiting final assets.

## 4. Final Launch Reminders & Deferred Wiring
- [ ] **Wire real PDF Resume auto-download** on clicking the footer printer (`Copier`) or the printed resume sheet / `ResumeLightbox` once the final resume PDF is uploaded (intentionally disabled during frontend polish to avoid spamming Downloads).
- [ ] **Replace placeholder Featured Work card metrics** (`PROJECT_CARD_METRICS` in `src/utils/caseStudyCardTexture.ts`) with verified real case-study metrics.
- [ ] **Replace reference watercolor stickers** around the 3D journal (`AboutStickerShowcase.tsx`) with Rohit's final custom illustrations.
- [ ] **Check `onOpenResume` usage** across remaining `Footer.tsx` variants (`split`, `stage`, `colophon`) and align all CTAs once footer direction is locked.
