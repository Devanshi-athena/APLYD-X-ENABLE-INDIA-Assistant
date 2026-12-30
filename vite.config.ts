import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

// base './' + hash routing = the build works on any static host or sub-path,
// and later inside a Capacitor (Android) wrapper, with no server rewrites.
export default defineConfig({
  base: './',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registered in src/main.tsx
      includeAssets: ['icons/favicon.svg'],
      manifest: {
        name: 'Assist Prototype: MyVoice, MyDay, DeviceCare',
        short_name: 'Assist',
        description: 'Offline assistive prototype: MyVoice, MyDay and DeviceCare.',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#fbfaf6',
        theme_color: '#2c2f6e',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache everything so all three modules, pictures and audio work offline.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,json,mp3,ogg,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
});
