# @prxkit/checkbox

Checkbox component of the Proxtractor UI kit. A native `<input type="checkbox">` with a themed box,
so forms, validation, form reset and keyboard behavior work as they do natively.

## Usage

```tsx
import { useState } from 'react';
import { PrxCheckbox } from '@prxkit/checkbox';

export function Example() {
  const [checked, setChecked] = useState(false);

  return (
    <PrxCheckbox
      label="Email me when a run fails"
      description="Sent to the address on your account."
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
}
```

Uncontrolled, in a form:

```tsx
<form onSubmit={handleSubmit}>
  <PrxCheckbox name="notify" value="failures" label="Email me when a run fails" defaultChecked />
  <PrxCheckbox name="terms" value="accepted" label="I accept the terms" required />
</form>
```

Select all, using the mixed state:

```tsx
<PrxCheckbox
  label="All statuses"
  checked={all}
  indeterminate={some}
  onCheckedChange={(checked) => setSelected(checked ? STATUSES : [])}
/>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | | Visible label. Without it, provide `aria-label`. |
| `description` | `ReactNode` | | Secondary text, linked with `aria-describedby`. |
| `checked` | `boolean` | | Controlled state. Use with `onCheckedChange`. |
| `defaultChecked` | `boolean` | | Initial state when uncontrolled. |
| `indeterminate` | `boolean` | `false` | Mixed state (`aria-checked="mixed"`). Clicking toggles `checked`. |
| `disabled` | `boolean` | `false` | Not interactive, not submitted with its form. |
| `readOnly` | `boolean` | `false` | Not changeable, but focusable and submitted. |
| `invalid` | `boolean` | `false` | Sets `aria-invalid` and the error color. |
| `required` | `boolean` | `false` | Native `required`, with an asterisk after the label. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size of the box and label. |
| `onCheckedChange` | `(checked: boolean, event) => void` | | Called with the new state. |
| `onChange` | `(event) => void` | | Native change handler. Runs before `onCheckedChange`. |
| `className`, `style` | | | Applied to the root element. |

Every other prop (`name`, `value`, `id`, `aria-*`, `onFocus`, …) goes to the `<input>`, and the `ref`
points at it.

## Anatomy and class names

| Element | Class |
| --- | --- |
| Root | `.prx-checkbox` |
| Control (input and box) | `.prx-checkbox-control` |
| Native input | `.prx-checkbox-input` |
| Visual box | `.prx-checkbox-box` |
| Icons | `.prx-checkbox-icon` |
| Label | `.prx-checkbox-label` |
| Description | `.prx-checkbox-description` |

The root exposes `data-size`, `data-disabled`, `data-invalid` and `data-readonly`. Checked and mixed
state is styled from the input itself (`:checked`, `:indeterminate`).

## Behavior

- **Indeterminate** is a DOM property that the browser clears on click. The component re-applies it
  after every render, and again after a click if the parent keeps `indeterminate` true.
- **Read-only** is not supported by native checkboxes, so the toggle is blocked and `aria-readonly`
  is set.
- **Form reset** works because uncontrolled state lives in the native input.

## Accessibility

Real checkbox semantics; the label is linked with `htmlFor` and the description with
`aria-describedby`. The focus ring uses `:focus-visible`. Reduced motion and forced colors are
handled in the styles.

## Theming

Colors, size and motion come from `--prx-checkbox-*` variables backed by `--prx-*` tokens. See
`doc/Theming.mdx`, or the **Theming** page in Storybook.

```tsx
<PrxCheckbox label="Compact" style={{ '--prx-checkbox-radius': '9999px' }} />
```

## Storybook

```sh
npm run dev
```

Stories in `stories/` cover every state, size, a select-all pattern and a real form. The **Theme**
toolbar item switches light and dark, **Controls** drive every prop, **Actions** logs
`onChange` and `onCheckedChange`, and the **Interactions** panel runs the play tests. Docs live in `doc/`.

## Development

```sh
npm run typecheck
npm run lint
npm run build
```
