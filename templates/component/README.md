# {{package}}

The {{Name}} component of the Proxtractor UI kit. Works on its own, or through the whole kit as
`@proxtractor/uikit/{{name}}`.

- Version: `{{version}}`
- Peer dependency: `react >= 18`

## Install

Not on a hosted registry. Link it from the `uikit` repo (see the [root README](../../README.md#deploy-locally)):

```bash
npm run link:local            # in the uikit repo
npm link {{package}}          # in your app
```

## Usage

```tsx
import { {{Name}} } from '{{package}}'
```

## Props

| Prop      | Type      | Default | Description |
| --------- | --------- | ------- | ----------- |
| `example` | `boolean` | `false` | Replace me. |

## Scripts

Same as every package: `dev`, `build`, `build:watch`, `test`, `test:watch`, `test:coverage`,
`test:e2e`, `lint`, `typecheck`, `clean`. See the [root README](../../README.md#scripts).
