import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const versionManifestPath = path.resolve(__dirname, 'public/version.json');
  let webVersion = '1.0.0';
  let webBuildId = '2026.12.21-1';
  let webReleaseDate = '2026-12-21';
  if (fs.existsSync(versionManifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(versionManifestPath, 'utf8'));
      if (typeof parsed.version === 'string' && parsed.version.trim()) webVersion = parsed.version.trim();
      if (typeof parsed.buildId === 'string' && parsed.buildId.trim()) webBuildId = parsed.buildId.trim();
      if (typeof parsed.releaseDate === 'string' && parsed.releaseDate.trim()) webReleaseDate = parsed.releaseDate.trim();
    } catch {
      // Fallback to defaults if manifest cannot be read at build time.
    }
  }

  return {
    define: {
      __NOOR_WEB_VERSION__: JSON.stringify(webVersion),
      __NOOR_WEB_BUILD_ID__: JSON.stringify(webBuildId),
      __NOOR_WEB_RELEASE_DATE__: JSON.stringify(webReleaseDate),
    },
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
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'serve-migration-zip',
        configureServer(server) {
          const zipPath = path.resolve(__dirname, 'noor-ai-github-migration.zip');
          server.middlewares.use('/noor-ai-github-migration.zip', (req, res, next) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              next();
              return;
            }
            if (!fs.existsSync(zipPath)) {
              res.statusCode = 404;
              res.end('Archive not found');
              return;
            }
            const stat = fs.statSync(zipPath);
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', 'attachment; filename="noor-ai-github-migration.zip"');
            res.setHeader('Content-Length', String(stat.size));
            res.setHeader('Cache-Control', 'no-store');
            if (req.method === 'HEAD') {
              res.statusCode = 200;
              res.end();
              return;
            }
            fs.createReadStream(zipPath).pipe(res);
          });
        },
        configurePreviewServer(server) {
          const zipPath = path.resolve(__dirname, 'noor-ai-github-migration.zip');
          server.middlewares.use('/noor-ai-github-migration.zip', (req, res, next) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              next();
              return;
            }
            if (!fs.existsSync(zipPath)) {
              res.statusCode = 404;
              res.end('Archive not found');
              return;
            }
            const stat = fs.statSync(zipPath);
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', 'attachment; filename="noor-ai-github-migration.zip"');
            res.setHeader('Content-Length', String(stat.size));
            res.setHeader('Cache-Control', 'no-store');
            if (req.method === 'HEAD') {
              res.statusCode = 200;
              res.end();
              return;
            }
            fs.createReadStream(zipPath).pipe(res);
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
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
