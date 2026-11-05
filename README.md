# Proxtractor UI Kit

A modular, accessible React component library for Proxtractor applications. The repository is a **pnpm workspace** orchestrated by **Turborepo**. Components live in independent packages, are built with Vite, documented in one Storybook, unit-tested with Vitest, and covered by browser-level Playwright tests.

> Current release line: `0.1.0` (all workspace packages). This project is not published to a hosted npm registry. Development consumption is based on local workspace dependencies and optional global pnpm links.

## Goals

- Small, independently versioned and independently consumable component packages.
- One consistent import convention through the aggregate `@proxtractor/uikit` package.
- Shared conventions for accessibility, styling, documentation, tests, builds and releases.
- No runtime dependency on a hosted component service or hosted npm package.
- A predictable developer experience from the repository root.

## Technology

| Concern | Tool |
| --- | --- |
| Monorepo orchestration | Turborepo |
| Workspace/package manager | pnpm workspaces |
| Components | React + TypeScript |
| Package bundling | Vite (ESM + CommonJS) |
| Documentation | Storybook |
| Unit tests | Vitest + Testing Library + jsdom |
| E2E tests | Playwright |

## Repository structure

```text
.
├── apps/
│   └── storybook/                 # Single Storybook for every component package
├── packages/
│   ├── button/                    # @proxtractor/uikit/button
│   ├── input/                     # @proxtractor/uikit/input
│   ├── tabview/                   # @proxtractor/uikit/tabview
│   └── uikit/                     # @proxtractor/uikit aggregate entry point
├── tests/
│   └── e2e/                       # Repository-level browser tests
├── scripts/                       # Local link/unlink helpers
├── pnpm-workspace.yaml
├── turbo.json
├── playwright.config.ts
└── README.md
```

### Package naming and imports

There are two layers:

1. **Standalone packages** contain and own the implementation. For example, `@proxtractor/uikit/button` can be installed/linked without the aggregate package.
2. **Aggregate package** `@proxtractor/uikit` exposes convenient subpath exports:

```tsx
import { Button } from '@proxtractor/uikit/button';
import { Input } from '@proxtractor/uikit/input';
import { TabView } from '@proxtractor/uikit/tabview';
```

The aggregate package depends on the component packages using `workspace:0.1.0`. This means installing/linking the aggregate package brings its local component dependencies along. Component styles are distributed as each standalone package’s `style.css` export and should be imported by the consuming app. The standalone package names are deliberately distinct: npm package names cannot themselves be nested subpaths such as `@proxtractor/uikit/button`.

## Getting started

### Requirements

- Node.js `20.19+` (or a compatible newer LTS release)
- pnpm `10+`

### Install dependencies

Run once from the repository root:

```bash
pnpm install
```

All workspace packages are resolved locally by pnpm. No component package is fetched from a hosted npm registry. Tooling dependencies are declared in the root manifest and are installed by pnpm as normal development dependencies.

### Start development

```bash
pnpm dev                 # Start all package dev/watch tasks
pnpm storybook           # Start Storybook at http://localhost:6006
```

For an individual package:

```bash
pnpm --filter @proxtractor/uikit/button dev
pnpm --filter @proxtractor/uikit/button test:unit
pnpm --filter @proxtractor/uikit/button build
```

### Build

```bash
pnpm build               # Build packages in dependency order
pnpm typecheck           # Type-check workspace projects
pnpm lint                # Current lint gate (TypeScript checks)
pnpm storybook:build     # Build static Storybook documentation
```

Vite outputs ESM and CommonJS bundles. Type declarations are emitted alongside the bundle. React and React DOM are peer dependencies and are not bundled into component output.

## Component development contract

Each component package should follow this general layout:

```text
packages/<component>/
├── src/
│   ├── Component.tsx
│   ├── Component.test.tsx
│   ├── Component.stories.tsx
│   ├── component.css
│   └── index.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

When adding a component:

1. Create a workspace package under `packages/` with a unique name and version `0.1.0` for the initial release.
2. Export the public API only from `src/index.ts` (or `src/index.tsx`).
3. Add typed props and sensible accessible HTML semantics.
4. Add unit tests for default rendering, user interaction, disabled/error/loading states and edge cases.
5. Add Storybook stories with autodocs and representative variants.
6. Add the package to the aggregate package dependencies and Vite entry points/exports.
7. Add E2E coverage for user-visible behavior that crosses component or application boundaries.
8. Ensure `pnpm build`, `pnpm typecheck` and `pnpm test:unit` pass.

### Current component inventory

| Component | Standalone package | Aggregate import | Status |
| --- | --- | --- | --- |
| Button | `@proxtractor/uikit/button` | `@proxtractor/uikit/button` | Example implemented |
| Input | `@proxtractor/uikit/input` | `@proxtractor/uikit/input` | Starter implementation |
| TabView | `@proxtractor/uikit/tabview` | `@proxtractor/uikit/tabview` | Starter implementation |

The Input and TabView packages are intentionally small starter implementations. Expand their docs and tests to the same standard as Button before treating them as production-ready.

## Button API

```tsx
import { Button } from '@proxtractor/uikit/button';
import '@proxtractor/uikit/button/style.css';

<Button variant="primary" size="medium" onClick={() => save()}>
  Save changes
</Button>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `primary \| secondary \| ghost \| danger` | `primary` | Visual treatment |
| `size` | `small \| medium \| large` | `medium` | Button dimensions |
| `loading` | `boolean` | `false` | Displays a spinner and disables the button |
| `leadingIcon` | `ReactNode` | - | Optional leading icon/content |
| `trailingIcon` | `ReactNode` | - | Optional trailing icon/content |
| `disabled` | `boolean` | `false` | Native disabled state |
| `type` | `button \| submit \| reset` | `button` | Native button type |

All standard button HTML attributes are supported. The component uses a visible keyboard focus indicator and respects reduced-motion preferences. Import the standalone package stylesheet (`@proxtractor/uikit/button/style.css`) in your application entry point.

## Testing strategy

### Unit tests

Unit tests live beside their implementation in each package and run through Vitest:

```bash
pnpm test:unit
pnpm --filter @proxtractor/uikit/button test:unit
```

Use Testing Library to test observable behavior rather than implementation details. Cover rendering, accessible roles/names, keyboard and pointer interaction, disabled states, controlled props and relevant edge cases.

### End-to-end tests

Repository-level E2E tests live in `tests/e2e/`. Playwright starts Storybook automatically when it is not already running:

```bash
pnpm test:e2e
pnpm test:e2e:ui
```

The initial suite exercises Button, Input and TabView Storybook stories in Chromium, including a tab change and form-field validation feedback. Add browser projects (Firefox/WebKit) and application-level test fixtures as the repository grows. Component-level interaction tests belong primarily in Vitest; E2E tests should validate browser integration and real user journeys rather than duplicate every unit assertion.

### Full validation

```bash
pnpm check               # lint + typecheck + unit tests
pnpm test                # unit tests + E2E tests
```

## Local deployment and consumption

There is no remote publish step in this phase. The `link:global` task builds and registers each package in the local pnpm global package directory:

```bash
pnpm deploy:link
```

Then, from a separate local consumer project, link the required package(s):

```bash
pnpm link --global @proxtractor/uikit
# Or use only one component package:
pnpm link --global @proxtractor/uikit/button
```

Remove global links with:

```bash
pnpm deploy:unlink
```

For projects that live in the same workspace, prefer `workspace:` dependencies rather than global links. Global links are a local development convenience, not a production deployment mechanism. A future release pipeline can replace this with private registry publishing or versioned tarballs without changing component APIs.

## Versioning and releases

- All packages begin at `0.1.0`.
- Keep package versions aligned during the initial development phase unless a package needs an intentionally independent release cadence.
- Update the aggregate package's workspace dependency versions whenever a component version changes.
- Use changesets (or an equivalent release tool) when independent package release management becomes necessary.
- Do not commit generated `dist/` output unless a consumer workflow explicitly requires it.

## Styling principles

- Keep component styles scoped with a stable `prx-` prefix.
- Avoid global element selectors and leaking resets.
- Prefer design tokens/CSS custom properties as the design system matures.
- Keep styling framework-agnostic; consumers should not need Tailwind or another CSS framework.
- Document theming hooks and supported CSS variables with each component.

## Accessibility principles

- Prefer native HTML elements and semantics.
- Ensure keyboard operation and visible focus states.
- Associate labels, descriptions and validation messages with form controls.
- Use ARIA only when native semantics are insufficient.
- Test accessible names, roles, disabled states and keyboard interaction.

## Contribution checklist

- [ ] Public API exported from package entry point.
- [ ] Props and public types documented.
- [ ] Accessible behavior and keyboard support verified.
- [ ] Unit tests added and passing.
- [ ] Storybook stories and autodocs added.
- [ ] E2E tests added where user journeys require them.
- [ ] Build and typecheck pass.
- [ ] Package and aggregate exports updated.
- [ ] README/changelog updated when public behavior changes.

## License

Proprietary. Copyright belongs to the Proxtractor project owners. Add the project's approved license and contribution terms before external distribution.
