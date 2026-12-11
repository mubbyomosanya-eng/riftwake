import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2019',
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
});
