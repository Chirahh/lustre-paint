import { defineConfig } from 'vite';

// Relative base so the built site works from any path:
// https://<user>.github.io/<repo>/, a custom domain, or a sub-folder on any host.
// `npm run build` writes the ready-to-host site into ./docs, which GitHub Pages
// serves straight from the main branch (Settings → Pages → main / docs).
export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
});
