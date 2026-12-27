# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-27

### Added

- Minimalist station grid with translucent cards, ghost favorite stars (pinned to top and saved in `localStorage`), and runtime-editable `public/static/radio.json`.
- Stock Webamp 2 (`webamp/butterchurn`) with Milkdrop visualizer, responsive compact Main + Playlist mobile layout, Media Session API, native `.m3u`/`.m3u8` parser, hash deep-linking, and `localStorage` volume persistence.
- Subtle bottom-left ghost controls (hover, click, or `/` expandable search, favorites filter toggle, and conditional Show player button) and unified global keyboard shortcuts (`Space`, `↑`/`↓`, `←`/`→`, `M`, `/`, `Esc`).
- Installable PWA via `vite-plugin-pwa` with `NetworkFirst` runtime caching for `static/radio.json` and optimized WebP artwork.
- GitHub Actions CI & GitHub Pages deployment, Dependabot configuration, ESLint + Prettier quality gates, `.gitattributes`, and `AGENTS.md` / `CLAUDE.md` repository standards.

[Unreleased]: https://github.com/MisterX2000/XRadio/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/MisterX2000/XRadio/releases/tag/v1.0.0
