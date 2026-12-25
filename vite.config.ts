import { defineConfig } from 'vite';

export default defineConfig({
  build: { rollupOptions: { input: { impossible: 'index.html', escape: 'escape.html', escapeV2: 'escape-v2.html' } } },
});
