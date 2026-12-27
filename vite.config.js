import { defineConfig } from 'vite';

// Relative base so the built site works from any path:
// https://<user>.github.io/<repo>/, a custom domain, or a sub-folder on any host.
export default defineConfig({
  base: './',
});
