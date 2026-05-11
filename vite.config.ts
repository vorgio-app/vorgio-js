import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'Vorgio',
      formats: ['umd', 'es', 'cjs'],
      fileName: (format) => {
        if (format === 'umd') return 'vorgio.js';
        if (format === 'es') return 'vorgio.mjs';
        return 'vorgio.cjs';
      },
    },
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        exports: 'named',
        globals: {},
      },
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
    },
  },
});
