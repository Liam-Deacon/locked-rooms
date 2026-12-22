import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works from any sub-path, including GitHub Pages.
  base: './',
  build: {
    target: 'es2022',
    // Keep engine.wasm as a real file rather than an inlined data: URL.
    assetsInlineLimit: 0,
  },
});
