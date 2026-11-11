// Needs a built repo: `npm run test:integration` builds first.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { ROOT, packageDirs, readJson, rootManifest } from '../helpers'

const root = rootManifest()
const dirs = packageDirs()

describe('build output', () => {
  describe.each(dirs)('packages/%s', (dir) => {
    const dist = join(ROOT, 'packages', dir, 'dist')

    it('emits JS, CSS and type declarations', () => {
      expect(existsSync(join(dist, 'index.js')), 'index.js').toBe(true)
      expect(existsSync(join(dist, 'index.d.ts')), 'index.d.ts').toBe(true)
      expect(existsSync(join(dist, 'index.css')), 'index.css').toBe(true)
    })

    it('imports its own CSS so it works without a separate stylesheet import', () => {
      expect(readFileSync(join(dist, 'index.js'), 'utf8')).toMatch(/import ['"]\.\/index\.css['"]/)
    })

    it('does not bundle react or sibling packages', () => {
      const js = readFileSync(join(dist, 'index.js'), 'utf8')
      expect(js).toMatch(/from ["']react["']/)
      expect(js).not.toContain('__SECRET_INTERNALS')
    })

    it('has every file referenced by its exports map', () => {
      const pkg = readJson(join(ROOT, 'packages', dir, 'package.json'))
      for (const target of Object.values(pkg.exports['.']) as string[]) {
        expect(existsSync(join(ROOT, 'packages', dir, target)), target).toBe(true)
      }
    })
  })
})

describe('root package @proxtractor/uikit', () => {
  it('has a dist file for the barrel and for every package export', () => {
    for (const [key, value] of Object.entries(root.exports)) {
      if (key === './package.json') continue
      for (const target of Object.values(value as Record<string, string>)) {
        expect(existsSync(join(ROOT, target)), `${key} -> ${target}`).toBe(true)
      }
    }
  })

  it.each(dirs)('re-exports @proxtractor/uikit-%s from dist/%s.js', (dir) => {
    const shim = readFileSync(join(ROOT, 'dist', `${dir}.js`), 'utf8')
    expect(shim).toContain(`export * from '@proxtractor/uikit-${dir}'`)
  })

  it('resolves the sub-packages through the workspace links', () => {
    for (const dir of dirs) {
      expect(
        existsSync(join(ROOT, 'node_modules', '@proxtractor', `uikit-${dir}`, 'package.json')),
      ).toBe(true)
    }
  })
})

describe('consuming the built kit', () => {
  it('renders Button from the root dist (what @proxtractor/uikit/button points to)', async () => {
    const mod = await import(/* @vite-ignore */ pathToFileURL(join(ROOT, 'dist', 'button.js')).href)
    const html = renderToString(createElement(mod.Button, { variant: 'danger' }, 'Delete'))
    expect(html).toContain('pxt-button')
    expect(html).toContain('data-variant="danger"')
    expect(html).toContain('Delete')
  })

  it('exposes Button from the barrel too', async () => {
    const mod = await import(/* @vite-ignore */ pathToFileURL(join(ROOT, 'dist', 'index.js')).href)
    expect(mod.Button).toBeDefined()
  })
})
