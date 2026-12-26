import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'serve-project-exports',
        apply: 'serve',
        configureServer(server) {
          const allowed = new Set([
            'gitaclarity-ai-full-project.zip',
            'gitaclarity-frontend.zip',
            'gitaclarity-worker.zip',
          ]);
          const exportsDir = path.resolve(import.meta.dirname, 'exports');
          server.middlewares.use('/downloads', (req, res, next) => {
            const rawName = (req.url ?? '').split('?')[0].replace(/^\/+/, '');
            if (!allowed.has(rawName)) {
              return next();
            }
            const filePath = path.resolve(exportsDir, rawName);
            if (!filePath.startsWith(exportsDir + path.sep) || !fs.existsSync(filePath)) {
              res.statusCode = 404;
              res.end('Not found');
              return;
            }
            const stat = fs.statSync(filePath);
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Length', String(stat.size));
            res.setHeader('Content-Disposition', `attachment; filename="${rawName}"`);
            res.setHeader('X-Content-Type-Options', 'nosniff');
            fs.createReadStream(filePath).pipe(res);
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      sourcemap: false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'core-meta',
                test: /src[\\/](data[\\/]chapters|utils[\\/]checksum)\.ts$/,
                priority: 35,
              },
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'vendor-three',
                test: /node_modules[\\/]three[\\/]/,
                priority: 25,
              },
              {
                name: 'vendor-motion',
                test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 25,
              },
              {
                name: 'vendor-icons',
                test: /node_modules[\\/]lucide-react[\\/]/,
                priority: 20,
              },
              {
                name: 'corpus-verses',
                test: /src[\\/]data[\\/]verses\.ts$/,
                priority: 20,
              },
              {
                name: 'knowledge-core',
                test: /src[\\/]core[\\/](upadeshPlaybooks|doubtResolver|gitaEncyclopedia|sanskritGlossary|discourseTemplates|krishnaAtlas|krishna108Names)\.ts$/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
