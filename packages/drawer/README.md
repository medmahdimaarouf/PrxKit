# @prxkit/drawer

Drawer component of the Proxtractor UI kit. A panel that slides in from the left, right, top or
bottom edge, or covers the viewport.

## Usage

```tsx
import { useState } from 'react';
import { PrxDrawer, usePrxDrawer } from '@prxkit/drawer';

function CancelButton() {
  const { dismiss } = usePrxDrawer();
  return <button onClick={dismiss}>Cancel</button>;
}

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>

      <PrxDrawer.Root open={open} position="right" onDismiss={() => setOpen(false)}>
        <PrxDrawer.Popup>
          <PrxDrawer.Header>Job details</PrxDrawer.Header>
          <PrxDrawer.Content>…</PrxDrawer.Content>
          <PrxDrawer.Footer>
            <CancelButton />
            <button onClick={() => setOpen(false)}>Save</button>
          </PrxDrawer.Footer>
        </PrxDrawer.Popup>
        <PrxDrawer.Overlay /> {/* optional */}
      </PrxDrawer.Root>
    </>
  );
}
```

Leave out `<PrxDrawer.Overlay />` and the drawer becomes non-modal: the page behind stays
interactive and focus is not trapped.

## Anatomy and class names

| Component | Class |
| --- | --- |
| `PrxDrawer.Root` | `.prx-drawer` |
| `PrxDrawer.Popup` | `.prx-drawer-popup` |
| `PrxDrawer.Header` | `.prx-drawer-header` |
| `PrxDrawer.Content` | `.prx-drawer-content` |
| `PrxDrawer.Footer` | `.prx-drawer-footer` |
| `PrxDrawer.Overlay` | `.prx-drawer-overlay` |

State is exposed through attributes for styling: `data-state="open|closed"`,
`data-position="left|right|top|bottom|full"` and, on the root, `data-modal="true|false"`.

## `PrxDrawer.Root` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Controls visibility. |
| `position` | `'left' \| 'right' \| 'top' \| 'bottom' \| 'full'` | `'right'` | Edge the drawer is attached to. |
| `dismissable` | `boolean` | `true` | Overlay click and Escape request a dismiss. |
| `baseZIndex` | `number` | `1000` | Base z-index. |
| `autoZIndex` | `boolean` | `true` | Later drawers stack above earlier ones, starting from `baseZIndex`. |
| `scrollable` | `boolean` | `true` | When `true`, the drawer blocks scrolling of the body while open. |
| `onOpen` | `() => void` | | Called when the drawer opens. |
| `onDismiss` | `(reason: 'overlay' \| 'escape' \| 'programmatic') => void` | | Called when the drawer asks to close. |

`Root` also accepts `className`, `style` and any other `div` attribute. Every other part accepts
`div` attributes and a `ref`.

### Controlled `open`

The drawer never closes itself. `onDismiss` is a request; set `open` to `false` in response.
Setting `open` to `false` yourself does not call `onDismiss`.

### Closing from the footer

Put any element in the footer. Either set your own state, or call `dismiss()` from
`usePrxDrawer()`, which calls `onDismiss('programmatic')`:

```tsx
const { dismiss, open, position, dismissable } = usePrxDrawer();
```

## Behavior

- **Portal.** The drawer renders into `document.body`, so ancestors with `transform` or
  `overflow` cannot clip it. Nothing is rendered on the server.
- **Animation.** The drawer stays mounted until its exit animation ends. `prefers-reduced-motion`
  is respected.
- **Scroll lock.** Shared between drawers and released after the last one has closed. The scrollbar
  width is compensated to avoid layout shift.
- **Stacking.** With `autoZIndex`, each drawer opened while another is open sits 10 above the
  previous one. Escape only closes the top-most drawer.
- **Focus.** Focus moves to the popup on open and returns on close. With an overlay, Tab is
  trapped inside the popup.

## Accessibility

`role="dialog"`, labelled by `PrxDrawer.Header`; `aria-modal="true"` only when an overlay is present.
Give icon-only buttons an `aria-label`.

## Theming

All colors, sizes and motion come from `--prx-drawer-*` variables backed by `--prx-*` tokens. See
`doc/Theming.mdx`, or the **Theming** page in Storybook.

```scss
.my-wide-drawer {
  --prx-drawer-size: 40rem;
}
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every option and state. The **Theme** toolbar item switches
light and dark, **Controls** drive every prop, **Actions** logs `onOpen` and `onDismiss`, and
the **Interactions** panel runs the play tests. Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
