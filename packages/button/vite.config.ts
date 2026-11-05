import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    cssFileName: 'style',
    lib: { entry: resolve(__dirname, 'src/index.ts'), formats: ['es', 'cjs'], fileName: (format) => format === 'es' ? 'index.js' : 'index.cjs' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] }
  }
});
