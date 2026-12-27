# AGENTS.md

## Project Overview

XRadio is a minimalist static web radio launcher powered by Webamp 2 and Butterchurn (Milkdrop). It fetches station definitions at runtime from `public/static/radio.json`, builds to static assets in `dist/`, and deploys to GitHub Pages.

## Technology Stack

- **Framework**: Svelte 5 (Runes mode enforced via `svelte.config.js`) + TypeScript + Vite 8
- **Styling & Icons**: Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide (`@lucide/svelte`)
- **Player & Visualizer**: Stock `webamp@2` (`webamp/butterchurn`) with lazy-loaded `butterchurn-presets`
- **PWA**: `vite-plugin-pwa` with `NetworkFirst` runtime caching for `static/radio.json`
- **Quality Gates**: `svelte-check`, ESLint (`eslint-plugin-svelte`), Prettier (`prettier-plugin-svelte`, `prettier-plugin-tailwindcss`)
- **Browser Support**: Baseline Widely Available without fallbacks; Newly Available features allowed when progressively enhanced or with a lightweight fallback (consult `modern-web-guidance` when available).
- **Deployment**: GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages (`./` relative base)

## Commands & Routines

```bash
npm install                   # Install dependencies
npm run dev                   # Start Vite dev server
npm run check                 # Run svelte-check / TypeScript check
npm run lint                  # Check Prettier formatting and ESLint rules
npm run format                # Format code with Prettier
npm run build                 # Build static output to dist/
npm run preview               # Preview the production build locally
npx skills check --project --yes  # Check installed project skills for updates
```

## Architecture Map

- App shell & global shortcuts: `src/App.svelte` — owns unified shortcuts (`Space`, `ArrowUp`/`Down`, `ArrowLeft`/`Right`, `M`, `/`), hash sync, and Webamp mount.
- Webamp controller: `src/lib/player.svelte.ts` — manages `webamp/butterchurn` (`enableHotkeys: false`), responsive mobile layout, volume persistence, and stream error state.
- Station state: `src/lib/stations.svelte.ts` — loads `public/static/radio.json`, filters search/favorites, and pins favorites to top.
- Native M3U resolver: `src/lib/m3u.ts` — parses `.m3u`/`.m3u8` playlists with timeouts and `Promise.allSettled`.
- Storage helpers: `src/lib/storage.ts` — safe `localStorage` access for `volume` (default `20`) and `xradio:favorites`.
- UI components: `src/lib/components/` (`StationGrid.svelte`, `StationCard.svelte`, `FloatingControls.svelte`).
- Runtime station config & logos: `public/static/radio.json` and `public/img/` (editable post-build without rebuilding).
- CI & Pages: `.github/workflows/deploy.yml` and `.github/dependabot.yml`.

## Skills

Cross-project workflow skills (`conventional-commits`, `changelog-release`, `find-skills`, `modern-web-guidance`) are installed globally or provided via IDE/agent plugins. Stack-specific project skills are tracked in `skills-lock.json` under `.agents/skills/`:

- `conventional-commits` — mandatory for all commit messages (`<type>[scope]: <description>`)
- `changelog-release` — Keep a Changelog v1.1.0 (`## [Unreleased]`) and SemVer releases
- `svelte-code-writer` — run `svelte-autofixer` after editing `.svelte` or `.svelte.ts` files
- `svelte-core-bestpractices` — modern Svelte 5 Runes, `{@attach}`, and reactivity conventions

## Guardrails & Non-Negotiables

- **Latest dependencies**: Keep `package.json` and `package-lock.json` current and committed.
- **No production CDNs**: Bundle all JS/CSS/icons via Vite (only live radio streams and external credits links are remote).
- **Keep `CHANGELOG.md` current**: Record every user-facing change under `## [Unreleased]`.
- **Mandatory pre-commit gate**: Run `npm run check && npm run lint && npm run build` and resolve all failures before committing.
- **No secrets in Git**: Never commit tokens, credentials, or local environment overrides.
- **Keep this file short**: Add deep-dives under `docs/architecture/` and link them instead of bloating `AGENTS.md`.
