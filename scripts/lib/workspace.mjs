import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const ROOT_NAME = '@proxtractor/uikit'
export const PACKAGES_DIR = join(ROOT, 'packages')

/** `button` -> `@proxtractor/uikit-button` */
export const packageName = (dir) => `${ROOT_NAME}-${dir}`

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

export function readRoot() {
  return readJson(join(ROOT, 'package.json'))
}

/** Every directory under packages/ that has a package.json, sorted by name. */
export function listPackages() {
  if (!existsSync(PACKAGES_DIR)) return []
  return readdirSync(PACKAGES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(PACKAGES_DIR, d.name, 'package.json')))
    .map((d) => {
      const path = join(PACKAGES_DIR, d.name)
      const manifest = readJson(join(path, 'package.json'))
      return { dir: d.name, path, name: manifest.name, manifest }
    })
    .sort((a, b) => a.dir.localeCompare(b.dir))
}

/** Run a command, inherit stdio, throw on failure. */
export function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    cwd: ROOT,
    ...options,
  })
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command} ${args.join(' ')}`)
  }
}

export function fail(message) {
  console.error(`\n${message}\n`)
  process.exit(1)
}
