
# @proxtractor/uikit-label

A semantic label component for the Proxtractor UI Kit.

## Installation

```bash
pnpm add @proxtractor/uikit-label
```

## Usage

```tsx
import { PrxLabel } from '@proxtractor/uikit-label';

function LoginForm() {
  return (
    <div>
      <PrxLabel htmlFor="username">
        Username
      </PrxLabel>

      <input id="username" name="username" />
    </div>
  );
}
```

## Properties

| Property | Type | Default |
|---|---|---|
| htmlFor | string | Required |
| children | ReactNode | Required |
| size | sm, md, lg | md |
| unstyled | boolean | false |
| className | string | undefined |

All other native HTML label attributes are supported.

## Sizes

```tsx
<PrxLabel htmlFor="name" size="sm">Name</PrxLabel>
<PrxLabel htmlFor="name" size="md">Name</PrxLabel>
<PrxLabel htmlFor="name" size="lg">Name</PrxLabel>
```

## Unstyled

```tsx
<PrxLabel htmlFor="name" unstyled>
  Name
</PrxLabel>
```

Removes the component's default styling while preserving native label behavior.

## CSS API

The component supports the following CSS custom properties:

- --prx-label-color
- --prx-label-font-family
- --prx-label-font-weight
- --prx-label-line-height
- --prx-label-font-size-sm
- --prx-label-font-size-md
- --prx-label-font-size-lg

All component variables inherit their default values from global semantic tokens.

## Accessibility

- Uses the native HTML label element.
- Supports htmlFor association.
- Preserves native label attributes.
- Does not replace or simulate native form controls.
