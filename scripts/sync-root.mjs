// Keeps the root package (@proxtractor/uikit) in sync with packages/*:
//   - dependencies   one entry per package, same version
//   - exports        "./<dir>" per package (plus "." and "./package.json")
//   - README table   between <!-- packages:start --> and <!-- packages:end -->
//
//   node scripts/sync-root.mjs           write changes
//   node scripts/sync-root.mjs --check   exit 1 if anything is out of date
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, fail, listPackages, readRoot, writeJson } from './lib/workspace.mjs'

const check = process.argv.includes('--check')
const packages = listPackages()
const root = readRoot()

const entry = (file) => ({ types: `./dist/${file}.d.ts`, default: `./dist/${file}.js` })

const next = structuredClone(root)
next.dependencies = Object.fromEntries(packages.map((p) => [p.name, p.manifest.version]))
next.exports = {
  '.': entry('index'),
  ...Object.fromEntries(packages.map((p) => [`./${p.dir}`, entry(p.dir)])),
  './package.json': './package.json',
}

const readmePath = join(ROOT, 'README.md')
const readme = readFileSync(readmePath, 'utf8')
const START = '<!-- packages:start -->'
const END = '<!-- packages:end -->'
const [before, rest] = readme.split(START)
const after = rest?.split(END)[1]
if (before === undefined || after === undefined) {
  fail(`README.md must contain ${START} and ${END}`)
}

const rows = packages.map((p) => {
  const description = (p.manifest.description ?? '').replace(/\|/g, '\\|')
  return `| \`@proxtractor/uikit/${p.dir}\` | \`${p.name}\` | \`${p.manifest.version}\` | [\`packages/${p.dir}\`](packages/${p.dir}) | ${description} |`
})
const table = [
  '| Import path | Package | Version | Folder | Description |',
  '| --- | --- | --- | --- | --- |',
  ...rows,
].join('\n')
const nextReadme = `${before}${START}\n${table}\n${END}${after}`

const rootChanged = JSON.stringify(root) !== JSON.stringify(next)
const readmeChanged = readme !== nextReadme

if (check) {
  if (rootChanged || readmeChanged) {
    fail(
      `Root package is out of sync with packages/*${rootChanged ? ' (package.json)' : ''}${
        readmeChanged ? ' (README.md package table)' : ''
      }.\nRun: npm run sync`,
    )
  }
  console.log('Root package is in sync.')
} else {
  if (rootChanged) writeJson(join(ROOT, 'package.json'), next)
  if (readmeChanged) writeFileSync(readmePath, nextReadme)
  console.log(
    rootChanged || readmeChanged ? 'Synced root package.json and README.' : 'Already in sync.',
  )
}
