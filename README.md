# XRadio

[![CI & Deploy](https://github.com/MisterX2000/XRadio/actions/workflows/deploy.yml/badge.svg)](https://github.com/MisterX2000/XRadio/actions/workflows/deploy.yml)

**Live Demo:** https://misterx2000.github.io/XRadio/

Minimalist static web radio launcher powered by [Webamp](https://github.com/captbaritone/webamp) and Butterchurn (Milkdrop).

## Features

- **Clean station grid** with translucent cards and ghost favorite stars (favorites pin to the top and persist in `localStorage`)
- **Subtle bottom-left controls**: hover, click, or press `/` to expand search, toggle favorites-only view, or reopen Webamp when closed
- **Webamp 2 + Milkdrop (Butterchurn)**: full desktop layout on wider screens and a compact Main + Playlist layout on mobile (starting closed until you tap a station)
- **Smart playback**: native `.m3u`/`.m3u8` playlist resolution, URL hash deep-linking (`#<stationId>`), Media Session API support for OS/lock-screen controls, and `localStorage` volume persistence
- **Installable PWA**: generated manifest/icons and `NetworkFirst` runtime caching for `static/radio.json`

## Keyboard Shortcuts

| Key       | Action                                     |
| --------- | ------------------------------------------ |
| `Space`   | Play / Pause                               |
| `↑` / `↓` | Volume `+5%` / `-5%`                       |
| `←` / `→` | Previous / Next channel in current station |
| `M`       | Mute / Unmute                              |
| `/`       | Open & focus search                        |
| `Esc`     | Clear & close search                       |

Shortcuts are ignored while typing in search or using modifier keys, and `Space` preserves normal activation for focused buttons and links.

## Development & Build

Requires Node.js and `npm`.

```sh
npm install        # install dependencies
npm run dev        # start Vite dev server
npm run check      # run svelte-check / TypeScript check
npm run build      # build static output to dist/
npm run preview    # preview the production build locally
```

The production build outputs to `dist/` with a relative `./` base, so it can be deployed directly to a root domain `/` or any subfolder.

## Configuring Stations

Stations are fetched at runtime from `public/static/radio.json` (with logos in `public/img/`). After building, you can edit `dist/static/radio.json` directly on your server without rebuilding.

```json
[
  {
    "id": "MyStation",
    "img": "img/mystation.webp",
    "text": "My Station",
    "playlist": [
      {
        "name": "Main Stream",
        "url": "https://example.com/stream.mp3"
      },
      {
        "name": "M3U Channel",
        "url": "https://example.com/channel.m3u"
      }
    ]
  }
]
```

## Tech Stack

Svelte 5, TypeScript, Vite 8, Tailwind CSS v4, Webamp 2 (`webamp/butterchurn`), Lucide (`@lucide/svelte`), and `vite-plugin-pwa`.

## Credits

- Developed by [Mister X](https://github.com/MisterX2000)
- Player powered by [Webamp](https://github.com/captbaritone/webamp) & [Butterchurn](https://github.com/jberg/butterchurn)
- Background photo from [Pexels](https://pexels.com/photo/1389429)
- Icons by [Lucide](https://lucide.dev)
