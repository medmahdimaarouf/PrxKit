// Bump the version of the whole kit (root + every package move together).
//   npm run version:bump -- patch | minor | major | 1.2.3
import { join } from 'node:path'
import { ROOT, fail, listPackages, readJson, readRoot, run, writeJson } from './lib/workspace.mjs'

const input = process.argv[2]
const root = readRoot()
const [major, minor, patch] = root.version.split('.').map(Number)

const versions = {
  patch: `${major}.${minor}.${patch + 1}`,
  minor: `${major}.${minor + 1}.0`,
  major: `${major + 1}.0.0`,
}
const next = versions[input] ?? (/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(input ?? '') ? input : null)
if (!next) fail('Usage: npm run version:bump -- <patch|minor|major|x.y.z>')

for (const pkg of listPackages()) {
  const path = join(pkg.path, 'package.json')
  writeJson(path, { ...readJson(path), version: next })
}
writeJson(join(ROOT, 'package.json'), { ...readRoot(), version: next })

run('node', ['scripts/sync-root.mjs'])
run('npm', ['install', '--package-lock-only', '--ignore-scripts'])
console.log(`\nKit version: ${root.version} -> ${next}`)
