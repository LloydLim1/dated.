# App shell cleanup (Dec 1, 2026)

Source: Lloyd's annotated screenshots of For you, Explore, Map discovery, Planning studio, For locations, the sign-up dialog and the location dialog. Work happens in the `dated-app-landing-motion` worktree on top of the uncommitted brand/landing work.

Status: phases 1–6 implemented and verified locally; not committed.

## Phase 1 — Remove duplicated and unneeded content ✅

- For you: removed the welcome line ("Good places. Better company." / "A little inspiration for you, Lloyd." and "Take the scenic route.") and the hero footnote.
- Sign-up dialog: removed the "Find your places. Keep your moments." block; the dialog title already introduces it.
- Location dialog: "Makati" and "Makati City" (and similar) now collapse into one city through `canonicalCity`, used by both the list and the filter.
- Planning studio: removed the "A good day. A beautiful plan." headline and badge that repeated the page heading. The "Your journal" tool is renamed "Your insights" so it no longer duplicates My journal.
- For locations: removed the "Know your place. Grow with your people." headline and store icon.
- Sidebar: removed the "Make a day of it" card (My outings already offers Plan an outing) and the guest "Your story starts here" card (the header shows Join Dated).
- Footer: removed the duplicate logo, the Planning studio link and "Made for little discoveries."
- Map: hid the scale bar, which repeated the zoom guide's distance.

## Phase 2 — App shell ✅

- Sidebar: 200px wide, collapsible to a 72px icon rail with tooltips. The choice is remembered on the device.
- Profile: a compact row pinned to the bottom, shown only when signed in; avatar only when collapsed.
- Header: no bar or border. A rounded search field floats on the left; location, notifications and account sit in one rounded cluster on the right, including on Map discovery.
- Scrollbars: thin sage scrollbars across the app; the sidebar and dialogs scroll without a visible bar.

## Phase 3 — For you slideshow ✅

- `hero-carousel.tsx` replaces the static hero. It opens on the original photo, then rotates through up to five places with different photos (cafés, restaurants, museums, cinemas) every 6 seconds.
- Each place slide links to the place. Dots show progress; it pauses on hover or focus, has a pause button, and starts paused with reduced motion.

## Phase 4 — Explore and map fixes ✅

- "Copy search link" is an icon beside the grid/map toggle on Explore and inside the map search field.
- Location dialog rows have hover states and the check mark is right-aligned.
- Map: the discovery notice moved to the top under the category chips; Near me and Street View stack above the attribution without overlap; the page footer is hidden on the map.

## Phase 5 — Footer and form polish ✅

- One-line footer with 14px padding, pinned to the bottom of short desktop pages.
- Period/View selects in Your insights match the other inputs.

## Phase 6 — Verify ✅

- Typecheck, ESLint on changed files, `test:commerce`, `test:catalog`, and Playwright `critical-flows`, `revised-platform`, `discovery-posts` (17/17) pass.
- Screenshots checked at 1280×800 (guest and signed in), collapsed sidebar, 1720×960 and 390×844.

