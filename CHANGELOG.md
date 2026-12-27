# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/MisterX2000/XRadio/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/MisterX2000/XRadio/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/MisterX2000/XRadio/releases/tag/v1.0.0
