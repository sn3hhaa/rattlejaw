import { defineConfig, type Plugin } from 'vite';

// GitHub Pages serves the game from /<repo>/, so the built game must load its models by relative path.
// Only the built output changes; the game source stays exactly as written.
const relativeAssets: Plugin = {
  name: 'relative-assets',
  apply: 'build',
  enforce: 'pre',
  transform(code, id) {
    if (!/[\\/]app[\\/]src[\\/].*\.ts$/.test(id) || !code.includes("'/assets/")) return null;
    return { code: code.replaceAll("'/assets/", "'./assets/"), map: null };
  },
};

// envDir is false and no variable is exposed: the browser build can never contain GMI settings.
export default defineConfig({
  root: 'app',
  base: './',
  envDir: false,
  plugins: [relativeAssets],
  server: { host: '127.0.0.1', port: 5273, strictPort: true },
  preview: { host: '127.0.0.1', port: 5274, strictPort: true },
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2022' },
});
