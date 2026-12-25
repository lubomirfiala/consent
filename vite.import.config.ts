import { defineConfig } from 'vite';

// The file that website code imports, in dist/. The type declarations come from tsc.
export default defineConfig({
  publicDir: false,
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: 'assets/index.ts',
      formats: ['es'],
      fileName: () => 'index.js',
    },
  },
});
