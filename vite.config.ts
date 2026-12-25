import { defineConfig } from 'vitest/config';

// The files that a page loads: one classic script and one style sheet, in public/.
export default defineConfig({
  publicDir: false,
  build: {
    target: 'es2020',
    outDir: 'public',
    emptyOutDir: true,
    lib: {
      entry: 'assets/entry.ts',
      formats: ['iife'],
      name: 'LubomirfialaConsent',
      fileName: () => 'consent.js',
      cssFileName: 'consent',
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
