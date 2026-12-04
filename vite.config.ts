/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Lookout Landing',
        short_name: 'Lookout',
        description: 'Trạm tra cứu TOTK: vũ khí, Fuse, nguyên liệu, nấu ăn và bản đồ korok, đền thờ cho Zelda: Tears of the Kingdom',
        lang: 'vi',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f3ead7',
        theme_color: '#2a2118',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell: every built file, so the app opens with no network.
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        globIgnores: ['**/og.png', 'vi/**', 'en/**', 'armor/**'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/sitemap\.xml$/, /^\/robots\.txt$/],
        runtimeCaching: [
          {
            // Map picture (about 1 MB): fetched when the map page opens, then kept for offline use.
            urlPattern: ({ url }) => url.pathname.startsWith('/map/') && url.pathname.endsWith('.webp'),
            handler: 'CacheFirst',
            options: { cacheName: 'map-images', expiration: { maxEntries: 4 }, cacheableResponse: { statuses: [0, 200] } },
          },
          {
            // Armor icons (135 small PNGs, ~2 MB together): cached as you see them instead of up front.
            urlPattern: ({ url }) => url.pathname.startsWith('/armor/') && url.pathname.endsWith('.png'),
            handler: 'CacheFirst',
            options: { cacheName: 'armor-icons', expiration: { maxEntries: 200 }, cacheableResponse: { statuses: [0, 200] } },
          },
          {
            // Compendium pictures: keep for 60 days once seen.
            urlPattern: ({ url }) => url.hostname === 'api.hyrule-compendium.com' && url.pathname.endsWith('/image'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'compendium-images',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Compendium JSON: show cached data at once, refresh in the background.
            urlPattern: ({ url }) => url.hostname === 'api.hyrule-compendium.com',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'compendium-data',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Self-hosted font files: only the subsets a page needs get fetched, then kept.
            urlPattern: ({ url }) => url.pathname.endsWith('.woff2'),
            handler: 'CacheFirst',
            options: { cacheName: 'fonts', expiration: { maxEntries: 40 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
