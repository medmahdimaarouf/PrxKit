// Generates the root package's dist/: one tiny re-export file per package.
//   dist/index.js    export * from every package
//   dist/<dir>.js    export * from '@proxtractor/uikit-<dir>'
// Run after `turbo run build` (the root `npm run build` does both).
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, fail, listPackages } from './lib/workspace.mjs'

const packages = listPackages()
const missing = packages.filter((p) => !existsSync(join(p.path, 'dist', 'index.js')))
if (missing.length) {
  fail(`These packages are not built yet: ${missing.map((p) => p.dir).join(', ')}`)
}

const dist = join(ROOT, 'dist')
rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })

const reexport = (names) => names.map((n) => `export * from '${n}'`).join('\n') + '\n'
const write = (file, names) => {
  const content = reexport(names)
  writeFileSync(join(dist, `${file}.js`), content)
  writeFileSync(join(dist, `${file}.d.ts`), content)
}

write(
  'index',
  packages.map((p) => p.name),
)
for (const p of packages) write(p.dir, [p.name])

console.log(
  `Root dist generated for ${packages.length} package(s): ${packages.map((p) => p.dir).join(', ')}`,
)
