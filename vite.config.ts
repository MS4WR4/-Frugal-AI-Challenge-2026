import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Transformers.js references ONNX Runtime's 27 MB "asyncify" WASM build, which the bundler then
 * copies into dist/. MUSE AI loads the smaller plain build from /muse-ai/ort/ instead
 * (see scripts/prepare-assets.ts), so the bundled copy is dead weight: drop it from the output.
 */
const dropUnusedOrtWasm = (): Plugin => ({
  name: 'muse-ai-drop-unused-ort-wasm',
  generateBundle(_options, bundle) {
    for (const file of Object.keys(bundle)) {
      if (/ort-wasm.*\.wasm$/.test(file)) delete bundle[file];
    }
  },
});

export default defineConfig({
  plugins: [
    react(),
    dropUnusedOrtWasm(),
    // Service Worker for the DEMO host. The module does not depend on this plugin.
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/demo',
      filename: 'sw.ts',
      injectRegister: false,
      manifest: {
        name: 'MUSE — banc d’essai',
        short_name: 'MUSE',
        lang: 'fr',
        display: 'standalone',
        start_url: '/',
        theme_color: '#1b1b1a',
        background_color: '#f7f6f2',
        icons: [
          { src: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icons/icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      injectManifest: {
        // Essential shell only. The optional semantic pack (worker chunk, WASM runtime,
        // embeddings, model) is never precached: it is fetched when the visitor installs it.
        globPatterns: ['index.html', 'assets/index-*.{js,css}', 'assets/*.woff2', 'favicon.svg', 'icons/*.svg'],
      },
    }),
  ],
  worker: { format: 'es', plugins: () => [dropUnusedOrtWasm()] },
  build: { target: 'es2022', sourcemap: false },
});
