import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { IconCheck, IconMinus } from '@tabler/icons-react';
import './prx-checkbox.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxCheckboxSize = 'sm' | 'md' | 'lg';

export interface PrxCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'className' | 'style' | 'children'> {
  /** Visible label. Without it, provide `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  /** Secondary text under the label. Linked to the input with `aria-describedby`. */
  description?: ReactNode;
  /** Controlled checked state. Use with `onCheckedChange`. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /**
   * Shows the "mixed" state, e.g. a select-all box when only some children are selected.
   * Exposed to assistive tech as `aria-checked="mixed"`. Clicking still toggles `checked`.
   * @default false
   */
  indeterminate?: boolean;
  /** Marks the value as invalid (`aria-invalid`) and shows the error color. @default false */
  invalid?: boolean;
  /** Visible but not changeable. Still focusable and submitted with its form. @default false */
  readOnly?: boolean;
  /** Size of the box and label. @default 'md' */
  size?: PrxCheckboxSize;
  /** Called with the new checked state. Called after the native `onChange`. */
  onCheckedChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Class name for the root element (`.prx-checkbox`). Other props go to the `<input>`. */
  className?: string;
  /** Style for the root element. Use it to override `--prx-checkbox-*` variables. */
  style?: CSSProperties;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * A native `<input type="checkbox">` with a custom box. Because the real input is
 * underneath, forms, validation, `FormData`, form reset, autofill and keyboard
 * behavior all work as they do natively.
 */
export const PrxCheckbox = forwardRef<HTMLInputElement, PrxCheckboxProps>(function PrxCheckbox(
  {
    label,
    description,
    indeterminate = false,
    invalid = false,
    readOnly = false,
    size = 'md',
    disabled,
    required,
    id: idProp,
    onChange,
    onCheckedChange,
    onClick,
    className,
    style,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  forwardedRef,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const descriptionId = `${id}-description`;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const indeterminateRef = useRef(indeterminate);

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  // `indeterminate` is a DOM property, not an attribute. The browser clears it on
  // click, so it is re-applied after every render.
  useEffect(() => {
    indeterminateRef.current = indeterminate;
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    onCheckedChange?.(event.target.checked, event);
    // If the parent keeps `indeterminate` true, put it back after the browser cleared it.
    queueMicrotask(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminateRef.current;
    });
  };

  // `readOnly` is not supported on native checkboxes, so block the toggle instead.
  const handleClick = (event: ReactMouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    if (readOnly) event.preventDefault();
  };

  const describedBy = [ariaDescribedBy, description ? descriptionId : undefined].filter(Boolean).join(' ');

  return (
    <div
      className={cx('prx-checkbox', className)}
      style={style}
      data-size={size}
      data-disabled={disabled ? '' : undefined}
      data-invalid={invalid ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
    >
      <span className="prx-checkbox-control">
        <input
          {...rest}
          ref={setRefs}
          id={id}
          type="checkbox"
          className="prx-checkbox-input"
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-readonly={readOnly || undefined}
          aria-describedby={describedBy || undefined}
          onChange={handleChange}
          onClick={handleClick}
        />
        <span className="prx-checkbox-box" aria-hidden="true">
          <IconCheck className="prx-checkbox-icon prx-checkbox-icon--check" stroke={3} />
          <IconMinus className="prx-checkbox-icon prx-checkbox-icon--minus" stroke={3} />
        </span>
      </span>

      {label != null && (
        <label className="prx-checkbox-label" htmlFor={id} data-required={required ? '' : undefined}>
          {label}
        </label>
      )}

      {description != null && (
        <div id={descriptionId} className="prx-checkbox-description">
          {description}
        </div>
      )}
    </div>
  );
});
PrxCheckbox.displayName = 'PrxCheckbox';
