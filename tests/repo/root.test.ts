import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROOT, packageDirs, readJson, readText, rootManifest } from '../helpers'

const root = rootManifest()
const dirs = packageDirs()

describe('root package @proxtractor/uikit', () => {
  it('is named, versioned and wired as an npm + turbo workspace', () => {
    expect(root.name).toBe('@proxtractor/uikit')
    expect(root.version).toMatch(/^\d+\.\d+\.\d+/)
    expect(root.workspaces).toEqual(['packages/*'])
    expect(root.packageManager).toMatch(/^npm@/)
    expect(existsSync(join(ROOT, 'turbo.json'))).toBe(true)
  })

  it('has at least one component package', () => {
    expect(dirs.length).toBeGreaterThan(0)
  })

  it.each(dirs)(
    'depends on packages/%s at the same version (installing the kit installs it)',
    (dir) => {
      const pkg = readJson(join(ROOT, 'packages', dir, 'package.json'))
      expect(root.dependencies[pkg.name]).toBe(pkg.version)
    },
  )

  it.each(dirs)('exposes @proxtractor/uikit/%s', (dir) => {
    expect(root.exports[`./${dir}`]).toEqual({
      types: `./dist/${dir}.d.ts`,
      default: `./dist/${dir}.js`,
    })
  })

  it('has no dependencies or exports that point at a missing package', () => {
    const ownDeps = Object.keys(root.dependencies ?? {})
    expect(ownDeps.sort()).toEqual(dirs.map((d) => `@proxtractor/uikit-${d}`).sort())
    const subpaths = Object.keys(root.exports).filter((k) => k !== '.' && k !== './package.json')
    expect(subpaths.sort()).toEqual(dirs.map((d) => `./${d}`).sort())
  })

  it('refuses to be published to a hosted registry', () => {
    expect(root.scripts.prepublishOnly).toContain('no-publish')
  })

  it('is in sync with packages/* (run `npm run sync` if this fails)', () => {
    expect(() =>
      execFileSync('node', ['scripts/sync-root.mjs', '--check'], { cwd: ROOT, stdio: 'pipe' }),
    ).not.toThrow()
  })

  it('has the root scripts every contributor relies on', () => {
    for (const script of [
      'dev',
      'build',
      'lint',
      'typecheck',
      'test',
      'test:unit',
      'test:coverage',
      'test:integration',
      'test:e2e',
      'test:all',
      'verify',
      'new:component',
      'link:local',
      'unlink:local',
      'pack:local',
      'version:bump',
      'clean',
    ]) {
      expect(root.scripts[script], `script "${script}"`).toBeTypeOf('string')
    }
  })
})

describe('root README', () => {
  const readme = readText(join(ROOT, 'README.md'))

  it.each(dirs)('documents @proxtractor/uikit/%s', (dir) => {
    expect(readme).toContain(`@proxtractor/uikit/${dir}`)
    expect(readme).toContain(`packages/${dir}`)
  })

  it('has the package table markers', () => {
    expect(readme).toContain('<!-- packages:start -->')
    expect(readme).toContain('<!-- packages:end -->')
  })
})
