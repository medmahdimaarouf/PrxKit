// Scaffold a new component package from templates/component.
//   npm run new:component -- input
//   npm run new:component -- tab-view --no-install
import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { PACKAGES_DIR, ROOT, fail, packageName, readRoot, run } from './lib/workspace.mjs'

const args = process.argv.slice(2)
const name = args.find((a) => !a.startsWith('--'))
const noInstall = args.includes('--no-install')

if (!name || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
  fail('Usage: npm run new:component -- <kebab-case-name>   e.g. input, tab-view')
}
const target = join(PACKAGES_DIR, name)
if (existsSync(target)) fail(`packages/${name} already exists.`)

const pascal = name
  .split('-')
  .map((w) => w[0].toUpperCase() + w.slice(1))
  .join('')
const tokens = {
  '{{name}}': name,
  '{{Name}}': pascal,
  '{{storyId}}': pascal.toLowerCase(),
  '{{package}}': packageName(name),
  '{{version}}': readRoot().version,
}
const replaceTokens = (text) =>
  Object.entries(tokens).reduce((out, [token, value]) => out.replaceAll(token, value), text)

cpSync(join(ROOT, 'templates', 'component'), target, { recursive: true })

// Rename __Name__ / __name__ in file names, replace tokens in file contents.
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      walk(full)
      continue
    }
    writeFileSync(full, replaceTokens(readFileSync(full, 'utf8')))
    const renamed = entry.replaceAll('__Name__', pascal).replaceAll('__name__', name)
    if (renamed !== entry) renameSync(full, join(dir, renamed))
  }
}
walk(target)

run('node', ['scripts/sync-root.mjs'])
if (!noInstall) run('npm', ['install'])

console.log(`
Created packages/${name}  (${packageName(name)})

Next:
  npm run dev -w ${packageName(name)}    open its Storybook
  edit packages/${name}/src/${pascal}.tsx
  add the component to the table in README.md "Roadmap" if it was planned
`)
