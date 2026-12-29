# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.3] - 2026-12-29

### Changed

- Make station card hover and click feedback more tactile (`-4px` lift, brighter glass tint/rim/shadow, `1.07x` artwork zoom, and snappy `0.94x` press-down).

## [1.1.2] - 2026-12-29

### Changed

- Simplify station cards to stock Tailwind `backdrop-blur-xl` with subtle tint/press transitions and artwork hover zoom (removing card lift transforms and custom compositing overrides) for clean, glitch-free Safari rendering.

### Fixed

- Remove `corner-shape: squircle` from station cards to fix a Safari 27 compositor bug where `corner-shape: squircle` combined with `backdrop-filter: blur()` clipped off the card's top and left blurred margins.
- Place `.touch-target` inside `@layer components` so coarse-pointer hit-area rules do not override Tailwind `.absolute` positioning on touch devices (iOS/iPadOS).

## [1.1.1] - 2026-12-27

### Fixed

- Fix Safari `backdrop-filter` flickering, lag, and rounded-corner clipping on station cards by moving the fixed wallpaper from `body { background-attachment: fixed }` to a dedicated `body::before` fixed layer and stabilizing GPU-composited card/artwork transforms with a permanent subtle idle tint.

## [1.1.0] - 2026-12-27

### Added

- Auto-dismissing frosted stream error pill (`role="alert"`) and a non-color alert badge on failing station cards, plus a polite screen-reader status region announcing favorite and filter updates.
- Progressive AVIF background delivery (`image-set()` with WebP fallback and `<link rel="preload" fetchpriority="high">`), OS text-scale opt-in (`<meta name="text-scale" content="scale">`), page description metadata, and PWA manifest `id` and `categories`.
- High-contrast (`prefers-contrast: more`), Forced Colors Mode (`forced-colors: active`), and native browser UI theming (`accent-color`, `scrollbar-color`, `::selection`) support.

### Changed

- Dynamically code-split `webamp/butterchurn` out of the initial entry bundle and defer downloading it on mobile viewports until a station or the player is opened.
- Replace the loading icon with a native indeterminate `<progress>` spinner, switch the search control wrapper to a semantic `<search>` landmark, and share a single reduced-motion media query instance.
- Improve touch ergonomics and WCAG compliance: keep favorite stars visible on touch devices (`@media (hover: none)`), expand compact control hit areas to meet minimum target sizes (≥24px desktop, ≥44px coarse pointers), add `viewport-fit=cover` safe-area offsets and `scroll-padding-bottom`, and raise idle contrast on floating controls and footer links.
- Eagerly load above-the-fold station artwork, widen station cards slightly with balanced wrapping so `Deutschlandfunk` stays on one line on desktop, add progressive squircle corners, and re-compress `radiopsr.webp` and `hitradiortl.webp`.
- Remove the dark `bg-slate-900/40` background box behind station icons so transparent logos sit cleanly on the frosted card.
- Add `touch-action: manipulation` and `1rem` coarse-pointer search input font sizing to prevent accidental double-tap and iOS input focus zoom while preserving accessible pinch-zoom.

### Fixed

- Remove the thick white border on iOS home-screen and Android maskable app icons by generating a seamless full-bleed dark-charcoal source icon (`src/assets/icon.png`), setting `apple` padding to `0` and `maskable` padding to `0.2` (W3C 80% safe zone) on `#1c1c1e`, and dropping `public/icon.png` from the build and service worker precache.
- Avoid duplicating toggle state inside `aria-label` on `aria-pressed` favorite and favorites-filter buttons, and mark loading station links with `aria-busy="true"`.

## [1.0.1] - 2026-12-27

### Changed

- Replace the dark ring on the active playing indicator dot with a soft sky glow (and a calm dimmer dot when paused).
- Style the empty search/favorites state as a high-contrast dark frosted pill with an icon and inline Reset button.

### Fixed

- Remove the sudden image brightness flash on station card hover while keeping the smooth `1.03x` zoom with isolated rounded-corner clipping.

## [1.0.0] - 2026-12-27

### Added

- Minimalist station grid with translucent cards, ghost favorite stars (pinned to top with FLIP reordering animation and saved in `localStorage`), subtle card lift with crisp artwork zoom, tactile press feedback, star pop animation, native hover tooltips, and runtime-editable `public/static/radio.json`.
- Stock Webamp 2 (`webamp/butterchurn`) with Milkdrop visualizer, responsive compact Main + Playlist mobile layout, pause-aware active blue bubble with dark contrast ring and smooth scale transitions, Media Session API, native `.m3u`/`.m3u8` parser, hash deep-linking, and `localStorage` volume persistence.
- Zero-shift bottom-left ghost controls (hover, click, or `/` expandable search with hidden native cancel icon, favorites filter toggle, and conditional Show player button) and unified global keyboard shortcuts (`Space`, `↑`/`↓`, `←`/`→`, `M`, `/`, `Esc`).
- Curated Germany-wide and online station lineup (including Deutschlandfunk, ENERGY, ROCK ANTENNE, SomaFM, and SUNSHINE LIVE) with optimized WebP artwork and an installable PWA via `vite-plugin-pwa` (`NetworkFirst` runtime caching for `static/radio.json`).
- App version link (`v1.0.0`) in the bottom-right credits footer, GitHub Actions CI & GitHub Pages deployment, Dependabot configuration, ESLint + Prettier quality gates, `.gitattributes`, and `AGENTS.md` / `CLAUDE.md` repository standards.

[Unreleased]: https://github.com/MisterX2000/XRadio/compare/v1.1.3...HEAD
[1.1.3]: https://github.com/MisterX2000/XRadio/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/MisterX2000/XRadio/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/MisterX2000/XRadio/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/MisterX2000/XRadio/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/MisterX2000/XRadio/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/MisterX2000/XRadio/releases/tag/v1.0.0
