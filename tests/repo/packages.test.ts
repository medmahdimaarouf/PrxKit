import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PACKAGES, filesIn, packageDirs, readJson, readText, rootManifest } from '../helpers'

const root = rootManifest()

const REQUIRED_SCRIPTS = [
  'dev',
  'build',
  'build:watch',
  'typecheck',
  'lint',
  'test',
  'test:watch',
  'test:coverage',
  'test:e2e',
  'clean',
  'prepublishOnly',
]

const REQUIRED_FILES = [
  'README.md',
  'package.json',
  'tsconfig.json',
  'tsconfig.build.json',
  'vite.config.ts',
  'vitest.config.ts',
  'src/index.ts',
]

describe.each(packageDirs())('packages/%s', (dir) => {
  const base = join(PACKAGES, dir)
  const pkg = readJson(join(base, 'package.json'))

  it('is named @proxtractor/uikit-<dir> and shares the kit version', () => {
    expect(pkg.name).toBe(`@proxtractor/uikit-${dir}`)
    expect(pkg.version).toBe(root.version)
  })

  it('is an ESM package with types, a single entry and side-effectful CSS', () => {
    expect(pkg.type).toBe('module')
    expect(pkg.exports['.']).toEqual({ types: './dist/index.d.ts', default: './dist/index.js' })
    expect(pkg.types).toBe('./dist/index.d.ts')
    expect(pkg.files).toContain('dist')
    expect(pkg.sideEffects).toContain('**/*.css')
  })

  it('declares react as a peer dependency, never bundles it, has no runtime dependencies on it', () => {
    expect(pkg.peerDependencies?.react).toBeTypeOf('string')
    expect(pkg.dependencies?.react).toBeUndefined()
  })

  it('refuses to be published to a hosted registry', () => {
    expect(pkg.scripts.prepublishOnly).toContain('no-publish')
  })

  it.each(REQUIRED_SCRIPTS)('has the "%s" script', (script) => {
    expect(pkg.scripts[script], `script "${script}"`).toBeTypeOf('string')
  })

  it('scopes its dev and e2e scripts to itself', () => {
    expect(pkg.scripts.dev).toContain(`STORYBOOK_PACKAGE=${dir}`)
    expect(pkg.scripts['test:e2e']).toContain(`STORYBOOK_PACKAGE=${dir}`)
    expect(pkg.scripts['test:e2e']).toContain(`packages/${dir}/e2e`)
  })

  it.each(REQUIRED_FILES)('has %s', (file) => {
    expect(existsSync(join(base, file)), file).toBe(true)
  })

  it('has a unit test, a story, a docs page and an e2e spec', () => {
    expect(filesIn(join(base, 'src'), /\.test\.tsx?$/).length, 'unit test').toBeGreaterThan(0)
    expect(filesIn(join(base, 'src'), /\.stories\.tsx$/).length, 'stories').toBeGreaterThan(0)
    expect(filesIn(join(base, 'src'), /\.mdx$/).length, 'MDX docs').toBeGreaterThan(0)
    expect(filesIn(join(base, 'e2e'), /\.spec\.ts$/).length, 'e2e spec').toBeGreaterThan(0)
  })

  it('has a README that names the package and the import path', () => {
    const readme = readText(join(base, 'README.md'))
    expect(readme).toContain(pkg.name)
    expect(readme).toContain(`@proxtractor/uikit/${dir}`)
    expect(readme).toMatch(/^## Install/m)
    expect(readme).toMatch(/^## Usage/m)
  })

  it('uses only the shared build and test config', () => {
    expect(readText(join(base, 'vite.config.ts'))).toContain('createLibConfig')
    expect(readText(join(base, 'vitest.config.ts'))).toContain('createTestConfig')
  })

  it('does not depend on sibling packages by a path outside the workspace', () => {
    const all = { ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.devDependencies }
    for (const [name, spec] of Object.entries(all)) {
      if (name.startsWith('@proxtractor/')) expect(spec, name).toBe(root.version)
    }
  })
})
