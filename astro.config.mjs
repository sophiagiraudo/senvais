// @ts-check
import { defineConfig } from 'astro/config';

// Static site for GitHub Pages: https://sophiagiraudo.github.io/senvais/
export default defineConfig({
  site: 'https://sophiagiraudo.github.io',
  base: '/senvais',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
