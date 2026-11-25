import { defineConfig } from 'vite';

// Konfigurasi Vite untuk proyek PANEN! Fruit Catcher
export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 5173,
    open: true,
  },
});
