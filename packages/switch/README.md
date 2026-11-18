# @prxkit/switch

Switch component of the Proxtractor UI kit. A native `<input type="checkbox" role="switch">` with a
themed track and thumb, so forms, validation, form reset and keyboard behavior work natively.

## Usage

```tsx
import { useState } from 'react';
import { PrxSwitch } from '@prxkit/switch';

export function Example() {
  const [checked, setChecked] = useState(false);

  return (
    <>
      <PrxSwitch inputId="basic-switch" checked={checked} onCheckedChange={setChecked} />
      <label htmlFor="basic-switch">Email me when a run fails</label>
    </>
  );
}
```

Without a visible label:

```tsx
<PrxSwitch ariaLabel="Enable notifications" defaultChecked />
```

In a form (a switch that is on is submitted as `name=value`):

```tsx
<form onSubmit={handleSubmit}>
  <PrxSwitch name="notify" value="failures" ariaLabel="Failure emails" defaultChecked />
  <PrxSwitch name="terms" value="accepted" ariaLabel="Accept the terms" required />
</form>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Controlled state. Use with `onCheckedChange`. |
| `defaultChecked` | `boolean` | | Initial state when uncontrolled. |
| `disabled` | `boolean` | `false` | Not interactive, not submitted with its form. |
| `required` | `boolean` | `false` | Native `required`: the form cannot be submitted while off. |
| `invalid` | `boolean` | `false` | Sets `aria-invalid` and the error color. |
| `inputId` | `string` | | `id` of the native input. Connects a `<label htmlFor>`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size of the track and thumb. |
| `unstyled` | `boolean` | `false` | Removes all default styling. |
| `tabIndex` | `number` | | Tab order of the native input. |
| `value` | `string \| number \| string[]` | | Value submitted with the form when on, together with `name`. |
| `inputStyle` | `CSSProperties` | | Inline style for the native input. |
| `inputClassName` | `string` | | Class name for the native input. |
| `ariaLabel` | `string` | | Accessible name when there is no visible label. |
| `ariaLabelledby` | `string` | | Id of the element that names the switch. |
| `onFocus` | `(event) => void` | | Called when the input receives focus. |
| `onBlur` | `(event) => void` | | Called when the input loses focus. |
| `onCheckedChange` | `(checked: boolean, event) => void` | | Called with the new state. |
| `className`, `style` | | | Applied to the root element. |

Every other prop (`name`, `form`, `aria-describedby`, `onChange`, …) goes to the `<input>`, and the `ref`
points at it. The native `onChange` runs before `onCheckedChange`.

## Anatomy and class names

| Element | Class |
| --- | --- |
| Root | `.prx-switch` |
| Native input | `.prx-switch-input` |
| Track | `.prx-switch-slider` |
| Thumb | `.prx-switch-handle` |

The root exposes `data-size`, `data-disabled`, `data-invalid` and `data-unstyled`. Checked state is styled from the
input itself: `.prx-switch-input:checked + .prx-switch-slider`.

## Unstyled

`unstyled` removes every default style, **including the rule that hides the native input**. Markup and class
names are unchanged, so you can build any look on top of them:

```css
.custom-switch .prx-switch-input { position: absolute; inset: 0; opacity: 0; }
.custom-switch .prx-switch-input:checked + .prx-switch-slider { background: green; }
.custom-switch .prx-switch-input:focus-visible + .prx-switch-slider { outline: 2px solid; }
```

Keep a visible focus indicator.

## Accessibility

Native checkbox with `role="switch"`: Space toggles it. Name it with an external `<label htmlFor={inputId}>`,
`ariaLabel` or `ariaLabelledby`. `invalid` is exposed as `aria-invalid`. The focus ring uses
`:focus-visible`, and reduced motion and forced colors are handled in the styles.

## Theming

Colors, size and motion come from `--prx-switch-*` variables backed by `--prx-*` tokens. See
`doc/Theming.mdx`, or the **Theming** page in Storybook.

```tsx
<PrxSwitch ariaLabel="Large" style={{ '--prx-switch-width': '3.5rem', '--prx-switch-height': '2rem' }} />
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every option, a form, and a fully custom unstyled look. The **Theme** toolbar
item switches light and dark, **Controls** drive every prop, **Actions** logs `onCheckedChange`, `onFocus`
and `onBlur`, and the **Interactions** panel runs the play tests. Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
