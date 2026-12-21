import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local-first setup:
// - `npm run dev` serves the app on http://localhost:5173
// - Any /api/* request is proxied to the local Cloudflare Worker (wrangler dev on :8787)
// - If the worker is not running, the frontend automatically falls back to its built-in
//   local engine (see src/lib/api.ts), so every feature works with zero backend setup.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});
