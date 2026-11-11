// Local "deployment": build everything, then `npm link` the root and every package.
//
//   npm run link:local                          link @proxtractor/uikit + all packages
//   npm run link:local -- --only button,input   link just those packages
//   npm run link:local -- --target ../my-app    also link them into that app
//   npm run link:local -- --no-build            skip the build
//   npm run unlink:local [-- --target ../my-app]
import { resolve } from 'node:path'
import { ROOT, ROOT_NAME, fail, listPackages, run } from './lib/workspace.mjs'

const [command, ...args] = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? undefined : (args[i + 1] ?? true)
}

if (!['link', 'unlink'].includes(command))
  fail('Usage: node scripts/link.mjs <link|unlink> [flags]')

const only =
  typeof flag('only') === 'string'
    ? flag('only')
        .split(',')
        .map((s) => s.trim())
    : null
const target = typeof flag('target') === 'string' ? resolve(process.cwd(), flag('target')) : null

let packages = listPackages()
if (only) {
  const unknown = only.filter((o) => !packages.some((p) => p.dir === o))
  if (unknown.length) fail(`Unknown package(s): ${unknown.join(', ')}`)
  packages = packages.filter((p) => only.includes(p.dir))
}

// The kit itself is linked unless a subset was requested. Packages first, kit last.
const units = [...packages.map((p) => ({ name: p.name, cwd: p.path }))]
if (!only) units.push({ name: ROOT_NAME, cwd: ROOT })
const names = units.map((u) => u.name)

if (command === 'link') {
  if (!args.includes('--no-build')) run('npm', ['run', 'build'])
  for (const unit of units) run('npm', ['link'], { cwd: unit.cwd })
  if (target) run('npm', ['link', ...names], { cwd: target })
  console.log(`\nLinked: ${names.join(', ')}`)
  if (!target) console.log('In your app run:  npm link ' + names.join(' '))
} else {
  if (target) run('npm', ['unlink', '--no-save', ...names], { cwd: target })
  run('npm', ['uninstall', '-g', ...names])
  console.log(`\nUnlinked: ${names.join(', ')}`)
}
