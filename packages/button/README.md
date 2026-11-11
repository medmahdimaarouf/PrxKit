# @prxkit/button

The Button component of the Proxtractor UI kit. It can be installed and used on its own,
or through the whole kit as `@proxtractor/uikit/button`.

- Version: `0.1.0`
- Peer dependency: `react >= 18`
- ESM only, ships its own CSS and TypeScript types

## Install

This package is not on a hosted registry. Link it from the `uikit` repo
(see the [root README](../../README.md#deploy-locally)):

```bash
# in the uikit repo
npm install
npm run link:local

# in your app
npm link @prxkit/button
```

## Usage

```tsx
import { Button } from '@prxkit/button'
// or, with the whole kit installed:
// import { Button } from '@proxtractor/uikit/button'

export function SaveBar({ onSave, saving }: { onSave: () => void; saving: boolean }) {
  return (
    <Button onClick={onSave} loading={saving}>
      Save changes
    </Button>
  )
}
```

No separate stylesheet import is needed: the CSS ships inside the package and your bundler
picks it up through the component import.

## Props

`Button` accepts every native `<button>` attribute plus:

| Prop        | Type                                         | Default     | Description                                                |
| ----------- | -------------------------------------------- | ----------- | ---------------------------------------------------------- |
| `variant`   | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | Visual weight. Use one `primary` per view.                 |
| `size`      | `'sm' \| 'md' \| 'lg'`                       | `'md'`      | Control height and padding.                                |
| `loading`   | `boolean`                                    | `false`     | Shows a spinner, sets `aria-busy`, disables the button.    |
| `fullWidth` | `boolean`                                    | `false`     | Fills the width of its container.                          |
| `leftIcon`  | `ReactNode`                                  | -           | Decorative icon before the label (hidden from screen readers). |
| `rightIcon` | `ReactNode`                                  | -           | Decorative icon after the label (hidden from screen readers).  |
| `type`      | `'button' \| 'submit' \| 'reset'`            | `'button'`  | Native button type.                                        |
| `ref`       | `Ref<HTMLButtonElement>`                     | -           | Forwarded to the `<button>`.                               |

## Theming

Set kit-wide tokens once on `:root` (or any ancestor):

| Token                       | Default   |
| --------------------------- | --------- |
| `--pxt-color-primary`       | `#0b6e64` |
| `--pxt-color-primary-hover` | `#095a52` |
| `--pxt-color-danger`        | `#b42318` |
| `--pxt-color-danger-hover`  | `#912018` |
| `--pxt-color-ink`           | `#14211f` |
| `--pxt-color-border`        | `#aebbb8` |
| `--pxt-color-focus`         | `#0b6e64` |
| `--pxt-radius-md`           | `6px`     |

Per-button overrides: `--pxt-button-bg`, `--pxt-button-fg`, `--pxt-button-border`,
`--pxt-button-radius`.

## Scripts

Run from `packages/button` (or from the root with `npm run <script> -w @prxkit/button`).

| Script                  | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Storybook with only this package's stories on `:6006`     |
| `npm run build`         | Vite build to `dist/` + TypeScript declarations           |
| `npm run build:watch`   | Rebuild on change (use with a linked consumer app)        |
| `npm run test`          | Unit tests (Vitest, Testing Library, jsdom)               |
| `npm run test:watch`    | Unit tests in watch mode                                  |
| `npm run test:coverage` | Unit tests with coverage thresholds                       |
| `npm run test:e2e`      | Playwright E2E + axe accessibility checks against Storybook |
| `npm run lint`          | ESLint                                                    |
| `npm run typecheck`     | `tsc --noEmit`                                            |
| `npm run clean`         | Remove `dist/`, `coverage/`, `.turbo/`                    |

## Files

```
packages/button/
├── src/
│   ├── Button.tsx           component
│   ├── Button.css           styles and tokens
│   ├── Button.test.tsx      unit tests (also renders every story)
│   ├── Button.stories.tsx   Storybook stories
│   ├── Button.mdx           Storybook docs page
│   └── index.ts             public API
├── e2e/button.spec.ts       Playwright + axe
├── vite.config.ts           build (shared config in /config)
├── vitest.config.ts         unit tests (shared config in /config)
└── tsconfig.json
```
