import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Builds the minimal separate integration host (host-fixture/) used by the browser tests.
 * It has no Service Worker and shares nothing with the demo bench except the module itself.
 */
/** Same as in vite.config.ts: the module loads its own smaller WASM build from /muse-ai/ort/. */
const dropUnusedOrtWasm = (): Plugin => ({
  name: 'muse-ai-drop-unused-ort-wasm',
  generateBundle(_options, bundle) {
    for (const file of Object.keys(bundle)) {
      if (/ort-wasm.*\.wasm$/.test(file)) delete bundle[file];
    }
  },
});

export default defineConfig({
  root: 'host-fixture',
  publicDir: '../public',
  plugins: [react(), dropUnusedOrtWasm()],
  worker: { format: 'es', plugins: () => [dropUnusedOrtWasm()] },
  build: { outDir: '../dist-host', emptyOutDir: true, target: 'es2022', sourcemap: false },
  preview: { port: 4174, strictPort: true },
});
