import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { libInjectCss } from 'vite-plugin-lib-inject-css'

/**
 * Shared Vite library build for every `@proxtractor/uikit-*` package.
 *
 * - ESM only, one entry (`src/index.ts`) -> `dist/index.js`
 * - CSS is emitted next to the JS and imported by it, so a package works
 *   alone without a separate stylesheet import.
 * - `react` and sibling `@proxtractor/*` packages are never bundled.
 *
 * Type declarations are emitted by `tsc` (see `tsconfig.build.json`).
 */
export function createLibConfig(packageDir: string) {
  return defineConfig({
    plugins: [react(), libInjectCss()],
    build: {
      target: 'es2022',
      sourcemap: true,
      minify: false,
      emptyOutDir: true,
      lib: {
        entry: resolve(packageDir, 'src/index.ts'),
        formats: ['es'],
        fileName: () => 'index.js',
      },
      rollupOptions: {
        external: [/^react($|\/)/, /^react-dom($|\/)/, /^@proxtractor\//],
      },
    },
  })
}
