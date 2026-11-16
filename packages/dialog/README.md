# @prxkit/dialog

Dialog component of the Proxtractor UI kit. A window layered over the page, modal by default.

## Usage

```tsx
import { useState } from 'react';
import { PrxDialog } from '@prxkit/dialog';

export function Example() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <PrxDialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <PrxDialog.Trigger>
        <Button>Open settings</Button>
      </PrxDialog.Trigger>

      <PrxDialog.Portal>
        <PrxDialog.Content>
          <PrxDialog.Header>
            <PrxDialog.Title>Profile settings</PrxDialog.Title>
            <PrxDialog.Close />
          </PrxDialog.Header>

          <PrxDialog.Body>
            <form id="profile-form">…</form>
          </PrxDialog.Body>

          <PrxDialog.Footer>
            <PrxDialog.Close>
              <Button>Cancel</Button>
            </PrxDialog.Close>
            <Button type="submit" form="profile-form">Save</Button>
          </PrxDialog.Footer>
        </PrxDialog.Content>
        <PrxDialog.Backdrop />
      </PrxDialog.Portal>
    </PrxDialog.Root>
  );
}
```

Omit `open` and the dialog manages its own state; the trigger just works:

```tsx
<PrxDialog.Root defaultOpen={false}>…</PrxDialog.Root>
```

## Parts and class names

| Part | Class | Notes |
| --- | --- | --- |
| `Root` | none | Options and state. Renders no element. |
| `Trigger` | none | Pass one element; it receives `onClick` and ARIA attributes. Other children are wrapped in a `<button>`. |
| `Portal` | `.prx-dialog` | Viewport-sized layer. |
| `Backdrop` | `.prx-dialog-backdrop` | Optional mask. |
| `Content` | `.prx-dialog-content` | `role="dialog"`. |
| `Header` | `.prx-dialog-header` | Drag handle when `draggable`. |
| `Title` | `.prx-dialog-title` | `h2`, labels the dialog. |
| `Description` | `.prx-dialog-description` | Describes the dialog. |
| `Body` | `.prx-dialog-body` | Padded main area. |
| `Footer` | `.prx-dialog-footer` | Actions. |
| `Close` | `.prx-dialog-close` | Icon button, or wraps the element you pass. |

State is exposed through attributes: `data-state="open|closed"` on the layer, backdrop and content,
`data-modal`, `data-position` and `data-scroll` on the layer.

## `PrxDialog.Root` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Controls visibility. Leave unset for an uncontrolled dialog. |
| `defaultOpen` | `boolean` | `false` | Initial visibility when `open` is not provided. |
| `modal` | `boolean` | `true` | Traps focus, locks page scroll, hides the background from assistive tech. When `false` the page stays interactive. |
| `dismissable` | `boolean` | `true` | Clicking the backdrop closes a modal dialog. |
| `closeOnEscape` | `boolean` | `true` | Escape closes the dialog. |
| `draggable` | `boolean` | `false` | Drag the header (or use the arrow keys) to move the dialog. Ignored with `fullScreen`. |
| `position` | `'center' \| 'left' \| 'right' \| 'top' \| 'bottom' \| 'topleft' \| 'topright' \| 'bottomleft' \| 'bottomright'` | `'center'` | Placement in the viewport. |
| `fullScreen` | `boolean` | `false` | Cover the whole viewport. |
| `scrollBehavior` | `'inside' \| 'outside'` | `'inside'` | Scroll the dialog's content, or the whole layer. |
| `appendTo` | `'self' \| 'body'` | `'body'` | Mount in a portal on `document.body`, or in place. |
| `baseZIndex` | `number` | `1000` | Base z-index. Later dialogs stack above earlier ones. |
| `onOpenChange` | `(open: boolean) => void` | | Called whenever the dialog asks to open or close. |
| `onOpen` | `() => void` | | Called when the dialog opens. |
| `onDismiss` | `(reason: 'outside' \| 'escape' \| 'close') => void` | | Called when the dialog is dismissed. |

### Controlled and uncontrolled

With `open`, the dialog never changes itself: `onOpenChange` and `onDismiss` are requests, and you update
`open`. Without it, the dialog tracks its own state. `onDismiss` runs after `onOpenChange(false)`.

### Closing from code

```tsx
const { open, setOpen, close } = usePrxDialog();
```

`close()` dismisses with reason `'close'`. The hook works anywhere inside `Root`.

## Behavior

- **Modal.** Siblings of the dialog's branch of the DOM get `inert` and `aria-hidden` (counted, so nested
  dialogs restore correctly). Page scroll is locked and the scrollbar width compensated.
- **Non-modal.** No focus trap, no scroll lock, no background hiding. The backdrop, if rendered, is visual
  only. Escape only closes the dialog while focus is inside it.
- **Focus.** On open, focus goes to `[data-prx-autofocus]` / `[autofocus]`, else the first focusable
  element, else the dialog. On close it returns to the previously focused element.
- **Dismiss clicks.** A backdrop click only counts if the press also started on the backdrop, so selecting
  text and releasing outside does not close the dialog.
- **Stacking.** Each dialog opened while another is open sits 10 above it. Escape only closes the top-most.
- **Animation.** The dialog stays mounted until its exit animation ends. `prefers-reduced-motion` is
  respected.
- **Scrolling.** In `inside` mode `Content` scrolls, and `Header` and `Footer` are sticky. A `<form>` placed
  directly in `Content` scrolls too, but gets no padding, so wrap fields in `Body`.
- **Server rendering.** Nothing is rendered on the server.

## Accessibility

`role="dialog"` (pass `role="alertdialog"` to `Content` for urgent confirmations), labelled by `Title` or
`Header` and described by `Description`. Modal dialogs set `aria-modal="true"`. A draggable header gets
`tabIndex={0}` so the arrow keys can move the dialog. Give icon-only buttons an `aria-label`.

## Theming

Colors, sizes and motion come from `--prx-dialog-*` variables backed by `--prx-*` tokens. See
`doc/Theming.mdx`, or the **Theming** page in Storybook.

```tsx
<PrxDialog.Content style={{ '--prx-dialog-width': '48rem' }}>
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every option and state. The **Theme** toolbar item switches light and dark,
**Controls** drive every prop, **Actions** logs `onOpen`, `onOpenChange` and `onDismiss`, and the
**Interactions** panel runs the play tests. Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
