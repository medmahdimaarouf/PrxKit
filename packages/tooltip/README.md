# @prxkit/tooltip

Tooltip component of the Proxtractor UI kit. A small popup that describes its trigger on hover and keyboard
focus. Positioning is done by [Floating UI](https://floating-ui.com/).

## Usage

```tsx
import { PrxTooltip } from '@prxkit/tooltip';

<PrxTooltip.Manager>
  <PrxTooltip.Root>
    <PrxTooltip.Trigger as={Button} variant="outlined" severity="secondary">
      Hover me
    </PrxTooltip.Trigger>
    <PrxTooltip.Portal>
      <PrxTooltip.Positioner sideOffset={8}>
        <PrxTooltip.Popup>
          <div className="font-semibold text-sm">Quick Tip</div>
          <div className="opacity-75 text-sm mt-1">
            You can use tooltips to display helpful information on hover.
          </div>
          <PrxTooltip.Arrow />
        </PrxTooltip.Popup>
      </PrxTooltip.Positioner>
    </PrxTooltip.Portal>
  </PrxTooltip.Root>
</PrxTooltip.Manager>
```

`Manager` is optional. A single tooltip needs only `Root`, `Trigger`, `Portal`, `Positioner` and `Popup`.

## Parts and class names

| Part | Class | Notes |
| --- | --- | --- |
| `Manager` | none | Shared delays and instant switching between tooltips. Renders no element. |
| `Root` | none | State and behavior of one tooltip. Renders no element. |
| `Trigger` | none | A `<button>`, or the element or component passed as `as`. |
| `Portal` | none | Mounts on `document.body` (or `container`) while open. |
| `Positioner` | `.prx-tooltip-positioner` | Places the tooltip. |
| `Popup` | `.prx-tooltip-popup` | `role="tooltip"`. |
| `Arrow` | `.prx-tooltip-arrow` | Optional. Place inside `Popup`. |

State is exposed through attributes: `data-state="open|closed"` on the trigger, positioner and popup;
`data-side` and `data-align` (the final placement) on the positioner, popup and arrow;
`data-interactive` and `data-unstyled` where they apply.

## `PrxTooltip.Root` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | | Controls visibility. Leave unset for an uncontrolled tooltip. |
| `defaultOpen` | `boolean` | `false` | Initial visibility when uncontrolled. |
| `disabled` | `boolean` | `false` | Never opens, and closes if open. |
| `openDelay` | `number` | `600` | Ms the pointer must rest on the trigger. Keyboard focus is immediate. |
| `closeDelay` | `number` | `100` | Ms before closing after the pointer leaves. |
| `interactive` | `boolean` | `false` | The pointer can move onto the tooltip without closing it. |
| `unstyled` | `boolean` | `false` | Removes the default popup and arrow styling. |
| `anchor` | `Element \| VirtualElement \| ref` | trigger | Anchor the tooltip elsewhere. |
| `onOpenChange` | `(open, reason) => void` | | Reason: `hover`, `focus`, `press`, `escape`, `manager`. |
| `onExitComplete` | `() => void` | | Called after the closing animation, when the tooltip is removed. |

## `PrxTooltip.Positioner` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | Preferred side. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment along that side. |
| `sideOffset` | `number` | `0` | Distance (px) from the anchor. |
| `alignOffset` | `number` | `0` | Shift (px) along the alignment axis. |
| `flip` | `boolean` | `true` | Move to the opposite side when there is no room. |
| `shift` | `boolean` | `true` | Slide along the side to stay inside the boundary. |
| `hideWhenDetached` | `boolean` | `false` | Hide while the anchor is scrolled out of view. |
| `strategy` | `'absolute' \| 'fixed'` | `'absolute'` | CSS positioning strategy. |
| `boundary` | `Element \| Element[] \| ref \| 'clippingAncestors'` | `'clippingAncestors'` | Area the tooltip must stay inside. |
| `anchor` | `Element \| VirtualElement \| ref` | | Anchor override. Wins over `Root`'s `anchor`. |
| `content` | `HTMLElement \| ref` | the positioner | Advanced: the element that is positioned. |
| `arrow` | `HTMLElement \| ref` | `PrxTooltip.Arrow` | Advanced: the arrow element. |
| `autoZIndex` | `boolean` | `true` | Stack above other tooltips, starting from `baseZIndex`. |
| `baseZIndex` | `number` | `1100` | Base z-index. |
| `unstyled` | `boolean` | | Removes the default motion. |
| `onPlacementChange` | `({ side, align }) => void` | | Called when the final placement changes, e.g. after a flip. |

## `PrxTooltip.Manager` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `openDelay` | `number` | | Default `openDelay` for every tooltip inside. |
| `closeDelay` | `number` | | Default `closeDelay` for every tooltip inside. |
| `timeout` | `number` | `400` | After a tooltip closes, the next one opens with no delay for this many ms. |
| `unstyled` | `boolean` | | Default `unstyled` for every tooltip inside. |

A tooltip's own props win over the Manager's. Only one tooltip inside a Manager is open at a time.

## The trigger

`PrxTooltip.Trigger` renders a `<button>`. Use `as` for another element name or a component:

```tsx
<PrxTooltip.Trigger as="span" tabIndex={0}>Plain text</PrxTooltip.Trigger>
<PrxTooltip.Trigger as={Button} variant="outlined">Hover me</PrxTooltip.Trigger>
```

A custom component must forward its `ref` and spread unknown props onto a DOM element, because the
trigger attaches its handlers, `aria-describedby` and `ref` to it.

## Behavior

- **Hover** opens after `openDelay` and closes after `closeDelay`. Touch does not open tooltips.
- **Focus.** Only `:focus-visible` focus opens the tooltip, immediately. Blur closes it.
- **Press and Escape** close it. Escape is handled in the capture phase and prevented, so a dialog or
  drawer around the trigger stays open.
- **Interactive.** The pointer can cross onto the tooltip; an invisible bridge covers the `sideOffset`
  gap. Focus inside the tooltip keeps it open.
- **Not interactive.** The tooltip has `pointer-events: none`, so it never blocks clicks beneath it.
- **Positioning.** Coordinates are applied straight to the DOM and updated on scroll, resize and layout
  changes. The tooltip stays hidden until its first position is computed.
- **Animation.** It stays mounted until its exit animation ends. `prefers-reduced-motion` is respected.
- **Server rendering.** Nothing is rendered on the server.

## Accessibility

`role="tooltip"`, and while open the trigger has `aria-describedby` pointing at it. A tooltip describes its
trigger; it does not name it, so give icon-only triggers an `aria-label`. Tooltips are not shown on touch
devices, so never put essential information in one. Disabled buttons do not fire pointer events: use
`as="span"` with `tabIndex={0}`, or wrap the button.

## Theming

Colors, sizes and motion come from `--prx-tooltip-*` variables backed by `--prx-*` tokens. By default the
tooltip uses the inverse of the page (text color as background). See `doc/Theming.mdx`, or the **Theming**
page in Storybook.

```tsx
<PrxTooltip.Positioner style={{ '--prx-tooltip-max-width': '30rem' }}>
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every option, the Manager, collisions, anchors, and a fully custom unstyled look.
The **Theme** toolbar item switches light and dark, **Controls** drive the options, **Actions** logs
`onOpenChange`, `onExitComplete` and `onPlacementChange`, and the **Interactions** panel runs the play tests.
Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
