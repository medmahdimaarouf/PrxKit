import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const ROOT = resolve(import.meta.dirname, '..')
export const PACKAGES = join(ROOT, 'packages')

export const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
export const readText = (path: string) => readFileSync(path, 'utf8')

export const rootManifest = () => readJson(join(ROOT, 'package.json'))

export function packageDirs(): string[] {
  return readdirSync(PACKAGES, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(PACKAGES, d.name, 'package.json')))
    .map((d) => d.name)
    .sort()
}

export const filesIn = (dir: string, pattern: RegExp): string[] =>
  existsSync(dir) ? readdirSync(dir).filter((f) => pattern.test(f)) : []
