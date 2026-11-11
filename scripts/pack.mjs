// Versioned local artefacts: .artifacts/<version>/*.tgz (root + every package).
//   npm run pack:local [-- --no-build]
// Install in an app with all tarballs in one command (the kit needs its packages):
//   npm install ../uikit/.artifacts/0.1.0/*.tgz
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, listPackages, readRoot, run } from './lib/workspace.mjs'

if (!process.argv.includes('--no-build')) run('npm', ['run', 'build'])

const destination = join(ROOT, '.artifacts', readRoot().version)
mkdirSync(destination, { recursive: true })

for (const cwd of [ROOT, ...listPackages().map((p) => p.path)]) {
  run('npm', ['pack', '--pack-destination', destination], { cwd })
}
console.log(`\nTarballs written to ${destination}`)
