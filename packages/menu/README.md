# @prxkit/menu

Menu component of the Proxtractor UI kit. A list of actions that opens from a trigger, with full keyboard
support. Positioning is done by [Floating UI](https://floating-ui.com/).

## Usage

```tsx
import { PrxMenu } from '@prxkit/menu';

<PrxMenu.Root>
  <PrxMenu.Trigger as={Button} severity="secondary" variant="outlined">
    Account
  </PrxMenu.Trigger>
  <PrxMenu.Portal>
    <PrxMenu.Positioner sideOffset={4}>
      <PrxMenu.Popup className="w-40">
        <PrxMenu.List>
          <PrxMenu.Group>
            <PrxMenu.Label>My Account</PrxMenu.Label>
            <PrxMenu.Item value="profile">
              <User />
              Profile
            </PrxMenu.Item>
            <PrxMenu.Item value="billing">
              <CreditCard />
              Billing
            </PrxMenu.Item>
          </PrxMenu.Group>
          <PrxMenu.Separator />
          <PrxMenu.Group>
            <PrxMenu.Label>Workspace</PrxMenu.Label>
            <PrxMenu.Item value="settings">
              <Cog />
              Settings
            </PrxMenu.Item>
          </PrxMenu.Group>
        </PrxMenu.List>
      </PrxMenu.Popup>
    </PrxMenu.Positioner>
  </PrxMenu.Portal>
</PrxMenu.Root>
```

Checkbox and radio items:

```tsx
const [notifications, setNotifications] = useState(true);
const [theme, setTheme] = useState('light');

<PrxMenu.CheckboxItem checked={notifications} onCheckedChange={setNotifications}>
  Notifications
</PrxMenu.CheckboxItem>
<PrxMenu.RadioGroup value={theme} onValueChange={setTheme}>
  <PrxMenu.Label>Theme</PrxMenu.Label>
  <PrxMenu.RadioItem value="light">Light</PrxMenu.RadioItem>
  <PrxMenu.RadioItem value="dark">Dark</PrxMenu.RadioItem>
</PrxMenu.RadioGroup>
```

## Parts and class names

| Part | Class | Notes |
| --- | --- | --- |
| `Root` | none | State and behavior. Renders no element. |
| `Trigger` | none | A `<button>`, or the element or component passed as `as`. |
| `Portal` | none | Mounts on `document.body` (or in place with `appendTo="self"`). |
| `Positioner` | `.prx-menu-positioner` | Places the menu. |
| `Popup` | `.prx-menu-popup` | The visible surface. |
| `List` | `.prx-menu-list` | `role="menu"`. |
| `Group` | `.prx-menu-group` | `role="group"`, named by its `Label`. |
| `Label` | `.prx-menu-label` | Group heading. |
| `Item` | `.prx-menu-item` | `role="menuitem"`. `div` by default, or `as`. |
| `CheckboxItem` | `.prx-menu-item` | `role="menuitemcheckbox"`. |
| `RadioGroup`, `RadioItem` | `.prx-menu-group`, `.prx-menu-item` | `role="menuitemradio"`. |
| `Separator` | `.prx-menu-separator` | A line between groups. |
| `Arrow` | `.prx-menu-arrow` | Optional. Place inside `Popup`. |

State is exposed through attributes: `data-state="open|closed"` on the trigger, positioner and popup;
`data-side` and `data-align` (the final placement); on items `data-highlighted`, `data-disabled`,
`data-checked` and `data-kind`; `data-unstyled` where it applies.

## `PrxMenu.Root` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | | Controls visibility. Leave unset for an uncontrolled menu. |
| `defaultOpen` | `boolean` | `false` | Initial visibility when uncontrolled. |
| `composite` | `boolean` | `true` | `true`: a WAI-ARIA menu (arrow keys, typeahead, one tab stop). `false`: a disclosure of ordinary tab stops. |
| `appendTo` | `'body' \| 'self'` | `'body'` | Mount in a portal on `document.body`, or in place. |
| `baseZIndex` | `number` | `1050` | Default `baseZIndex` for the positioner. |
| `autoZIndex` | `boolean` | `true` | Default `autoZIndex` for the positioner. |
| `tabIndex` | `number` | `-1` | `tabIndex` of the menu list. |
| `openDelay` | `number` | `100` | Ms before `openOnHover` opens the menu. |
| `closeDelay` | `number` | `0` | Ms before a hover-opened menu closes. |
| `openOnHover` | `boolean` | `false` | Also open when the trigger is hovered. |
| `closeOnSelect` | `boolean` | `true` | Selecting an item closes the menu. Checkbox and radio items stay open. |
| `unstyled` | `boolean` | `false` | Removes the default styling of every part. |
| `onSelect` | `(event) => void` | | Called when an item is selected. |
| `onOpenChange` | `(open, reason) => void` | | Reason: `trigger`, `hover`, `keyboard`, `select`, `escape`, `outside`, `blur`, `programmatic`. |

### `onSelect(event)`

```ts
interface PrxMenuSelectEvent {
  value: string | undefined;     // the item's `value`
  element: HTMLElement;          // the item element
  originalEvent: MouseEvent;     // the click (Enter and Space count as a click)
  defaultPrevented: boolean;
  preventDefault(): void;        // keeps the menu open
}
```

Items accept `onSelect` too; it runs before `Root`'s.

## `PrxMenu.Positioner` props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Preferred side. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Alignment along that side. |
| `sideOffset` | `number` | `0` | Distance (px) from the anchor. |
| `alignOffset` | `number` | `0` | Shift (px) along the alignment axis. |
| `flip` | `boolean` | `true` | Move to the opposite side when there is no room. |
| `shift` | `boolean` | `true` | Slide along the side to stay inside the boundary. |
| `hideWhenDetached` | `boolean` | `false` | Hide while the anchor is scrolled out of view. |
| `strategy` | `'absolute' \| 'fixed'` | `'absolute'` | CSS positioning strategy. |
| `boundary` | `Element \| Element[] \| ref \| 'clippingAncestors'` | `'clippingAncestors'` | Area the menu must stay inside. |
| `anchor` | `Element \| VirtualElement \| ref` | trigger | Anchor override. |
| `arrow` | `HTMLElement \| ref` | `PrxMenu.Arrow` | Advanced: the arrow element. |
| `autoZIndex` | `boolean` | `Root`'s | Stack above other menus. |
| `baseZIndex` | `number` | `Root`'s | Base z-index. |
| `unstyled` | `boolean` | | Removes the default motion. |
| `onPlacementChange` | `({ side, align }) => void` | | Called when the final placement changes. |

## Items

| Prop | Type | Applies to | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | all items | Cannot be selected, skipped by arrow keys. |
| `value` | `string` | all items | Identifies the item in `onSelect`. Required on `RadioItem`. |
| `label` | `string` | all items | Text used by typeahead, when it differs from the content. |
| `closeOnSelect` | `boolean` | all items | Overrides `Root`'s `closeOnSelect`. |
| `onSelect` | `(event) => void` | all items | Called when the item is selected. |
| `as` | element or component | `Item` | Render a link (`as="a"`) or your own component. |
| `checked`, `defaultChecked`, `onCheckedChange` | | `CheckboxItem` | Controlled or uncontrolled state. |
| `indicator` | `ReactNode \| false` | `CheckboxItem`, `RadioItem` | Replaces the default check or dot. |

`RadioGroup` takes `value`, `defaultValue` and `onValueChange`.

## Keyboard

With `composite` (default): Enter, Space or ArrowDown on the trigger opens with the first item focused
(ArrowUp: the last). Inside, arrow keys move between items and wrap, Home and End jump to the ends, typing a
letter jumps to the next item that starts with it, Enter or Space selects, Escape closes and focuses the
trigger, and Tab closes. Opening by pointer focuses the list itself; opening by hover moves no focus.

## Behavior

- **Trigger.** `as` takes an element name or a component, which must forward its `ref` and spread unknown
  props onto a DOM element.
- **Hover.** With `openOnHover`, the menu closes again when the pointer leaves, unless the trigger was
  clicked. An invisible bridge covers the `sideOffset` gap.
- **Closing.** Escape (captured and prevented, so a surrounding dialog or drawer stays open), a press
  outside, and focus leaving all close the menu. Focus returns to the trigger except after an outside press.
- **Positioning.** Coordinates are applied straight to the DOM and updated on scroll, resize and layout
  changes. The menu is transparent until its first position is computed.
- **Animation.** It stays mounted until its exit animation ends. `prefers-reduced-motion` is respected.
- **Server rendering.** Nothing is rendered on the server.

## Accessibility

Trigger: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`. List: `role="menu"`, named by the
trigger. Items: `menuitem`, `menuitemcheckbox` (`aria-checked`) or `menuitemradio`. Groups are named by
their `Label`. With `composite={false}` the roles are dropped and the popup is a plain disclosure. Focus is
real DOM focus; the highlighted item is the focused one.

## Theming

Colors, sizes and motion come from `--prx-menu-*` variables backed by `--prx-*` tokens. See
`doc/Theming.mdx`, or the **Theming** page in Storybook.

```tsx
<PrxMenu.Positioner style={{ '--prx-menu-min-width': '16rem' }}>
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every option, all item types, keyboard behavior, collisions, anchors and a
fully custom unstyled look. The **Theme** toolbar item switches light and dark, **Controls** drive the options,
**Actions** logs `onOpenChange`, `onSelect` and `onPlacementChange`, and the **Interactions** panel runs the
play tests. Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
