import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: {
    // Same output folder create-react-app used, so the Netlify and gh-pages setup keeps working.
    outDir: 'build',
    // semantic.min.css is already minified, and contains a selector Vite's CSS minifier rejects.
    cssMinify: false
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts'
  }
});
