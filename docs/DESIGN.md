# Campus Connect: "Frost Bento" design system

A mix of **glassmorphism** (frosted panels over a soft mesh gradient) and **bento grids** (modular tiles of mixed sizes, one idea per tile). It comes from a second Pinterest research pass that looked at general design pins for style and at social and community apps for layout only.

## What we took from the research

| Pattern seen in pins | How Campus Connect uses it |
| --- | --- |
| Soft mesh-gradient backdrops (lilac / sky / pink / mint blobs), with content on frosted panels | A fixed `body` mesh layer, light in the app and vivid on the landing page; every `.card` is frosted glass |
| Glass panels with a 1px bright rim, an inner top highlight and almost no drop shadow | `.card` / `.glass-strong`: `backdrop-filter: blur() saturate()`, a white rim, an `inset 0 1px` highlight and a soft ambient shadow |
| Bento: mixed spans, big numerals with small labels, one saturated "pop" tile per grid | Home overview, landing features and admin stats. The brand gradient tile and the lime pop tile are the accents; everything else is glass |
| Liquid-glass pill controls | Buttons, segmented controls, vote pills and nav items are all pills; the active segment is a raised white pill |
| Floating pill navigation (community app pins) | The sidebar is a floating glass panel. On mobile a floating glass dock with a centre create button replaces the edge-to-edge tab bar |
| Overlapping floating cards in hero sections | Landing hero and auth panel: tilted glass cards that drift, with mouse parallax |
| Aurora blobs drifting, a glowing border sweep, staggered tile reveals | Landing-page motion (see below) |

## Cards & backgrounds (research pass 3)

| Reference pattern | Implementation |
| --- | --- |
| Glass only reads as glass over colour (glass-card pins) | `<Orbs>` (`src/components/ui/orbs.tsx`) puts crisp gradient orbs *behind* a card inside a `relative isolate` wrapper; the card's backdrop blur frosts them. Used on the profile, post detail (club-coloured), create post, latest announcement, admin club editor, club request preview and empty states |
| Iridescent pastel wave backgrounds + grainy gradients | The `body::before` mesh has 5 blobs plus a white conic sheen; `body::after` adds an SVG film-grain layer (`--grain-opacity`) |
| Profile cards: pastel sky header, rounded-square avatar, stats row | Profile page card |
| Event tickets | `.ticket` mask cuts notches at the stub edge, with a dashed perforation and a big date stub |
| Stacked notification cards | Notifications are separate glass cards grouped by Today / Earlier, with a gradient unread dot |
| Chat-bubble comments | Comments sit in soft bubbles with a flat top-left corner |

## Tokens

- **Base:** `--bg` is a cool neutral (`#f3f4f8` light, `#0a0b12` dark). Never warm.
- **Glass:** `--glass` (about 62% white), `--glass-strong` (about 84%), `--glass-rim`, `--glass-hi` (inner highlight). Dark mode uses translucent navy with 8% white rims.
- **Ink:** `#12132a` / `#3a3c55` / `#6b6e86` / `#9a9db3`.
- **Brand:** violet `#5b4bff` to blue `#2f7bff`, the same two colours as the linked-rings logo. `--grad-brand` is used for the primary accent.
- **Pop:** lime `#d6ff5c` on ink. Use it once per view at most, as the "look here" tile.
- **Club pastels:** six translucent pastel pairs that sit well on glass.
- **Radius:** tiles 28px, cards 24px, controls pill or 14px.

## Type

- **Display:** *Bricolage Grotesque*, 600–800, tracking −0.035em. Used for headings and big bento numerals.
- **UI / body:** *Manrope*, 400–700. A rounded geometric face that suits glass.

## Motion (landing page)

The landing page is editorial and motion-led (an "Awwwards" style). Big Geist headlines are paired with *Instrument Serif* italics for accent words. Code: `src/app/page.tsx`, `src/app/landing.css`, `src/components/landing/motion.tsx`.

1. **Preloader:** a pure-CSS 0→100 counter and wordmark, then a curtain wipes up (about 2s, with no flash before hydration).
2. **Smooth scroll:** Lenis, driven from the same rAF loop as the scroll effects.
3. **Masked headline:** lines rise out of clipped boxes, and the gradient word shimmers. The headline size follows both the width and the height of the screen (`min(11vw, 15.5svh)`), so the headline and the card fan fit on the first screen.
4. **Hero card fan:** five product cards sit at the bottom of the first screen and run past it. They are dealt in, then lean, tilt and spread with the cursor. On scroll they fly apart at different depths. A hovered card lifts and straightens.
5. **Crossing marquee bands:** two tilted tapes (lime and ink) whose speed, skew and direction follow scroll velocity.
6. **Scroll-lit manifesto:** words go from faint to full ink as you scroll.
7. **Sticky stacked cards:** the four feature cards stick and stack, and each covered card shrinks and dims. Each card holds a live mini-demo (join toggle, request approval, upvotes and replies, notification stack, RSVP and calendar).
8. **Pinned horizontal club rail:** vertical scroll moves the club cards sideways, with a sine wave, 3D tilt, glare and a progress bar. On mobile it is a native swipe row.
9. **Footer:** a magnetic orb CTA with a spinning glow, and a giant wordmark whose letters rise as the page bottoms out.
10. **Custom cursor, magnetic buttons and text-roll links.** The cursor ring grows over links and shows a label over `[data-cursor]` elements. Fine pointers only.

Scroll effects are declarative: add `data-fx="progress|exit|enter|pin|hscroll|stack"` to an element and read `--p` (0–1) in CSS. All of it respects `prefers-reduced-motion`: no preloader, no smooth scroll, and static layouts.

## App UX rules

- The app gets only small motion (fade-up, press-scale, optimistic updates), with nothing that slows a task down.
- Glass panels sit on a stable backdrop, so text contrast stays at AA. Body text is never placed directly on the mesh.
- One primary action per view: the brand-gradient pill.
