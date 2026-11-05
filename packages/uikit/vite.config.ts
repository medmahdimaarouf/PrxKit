import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  build: {
    lib: {
      entry: {
        'index': resolve(__dirname, 'src/index.ts'),
        'button/index': resolve(__dirname, 'src/button/index.ts'),
        'input/index': resolve(__dirname, 'src/input/index.ts'),
        'tabview/index': resolve(__dirname, 'src/tabview/index.ts')
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`
    },
    rollupOptions: { external: [/^react/, /^@proxtractor\//] }
  }
});
