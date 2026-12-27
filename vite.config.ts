import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

function preloadBackgroundAvif(): Plugin {
  return {
    name: 'preload-bg-avif',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const bgAvif = Object.keys(ctx.bundle).find((file) =>
          /^assets\/bg-[^/]+\.avif$/i.test(file),
        );
        if (!bgAvif) return html;
        return [
          {
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: `./${bgAvif}`,
              type: 'image/avif',
              fetchpriority: 'high',
            },
            injectTo: 'head',
          },
        ];
      },
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    tailwindcss(),
    svelte(),
    preloadBackgroundAvif(),
    VitePWA({
      registerType: 'autoUpdate',
      pwaAssets: {
        image: 'src/assets/icon.png',
        integration: {
          publicDir: 'src/assets',
        },
        overrideManifestIcons: true,
        preset: {
          transparent: {
            sizes: [64, 192, 512],
            favicons: [[48, 'favicon.ico']],
            padding: 0,
          },
          maskable: {
            sizes: [512],
            padding: 0.2,
            resizeOptions: {
              fit: 'contain',
              background: '#1c1c1e',
            },
          },
          apple: {
            sizes: [180],
            padding: 0,
            resizeOptions: {
              fit: 'contain',
              background: '#1c1c1e',
            },
          },
        },
      },
      manifest: {
        id: './',
        name: 'XRadio',
        short_name: 'XRadio',
        description: "Mister X's Webamp Radio App",
        categories: ['music', 'entertainment'],
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: './',
        scope: './',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,avif,woff2}'],
        globIgnores: ['static/radio.json'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /static\/radio\.json$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'radio-stations',
              expiration: {
                maxEntries: 4,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
        ],
      },
    }),
  ],
});
