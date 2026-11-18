import {
  forwardRef,
  useCallback,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type InputHTMLAttributes,
} from 'react';
import './prx-switch.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxSwitchSize = 'sm' | 'md' | 'lg';

export interface PrxSwitchProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'role' | 'id' | 'size' | 'className' | 'style' | 'children' | 'aria-label' | 'aria-labelledby'
  > {
  /** Controlled state. Use with `onCheckedChange`. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Not focusable, not interactive, not submitted with its form. @default false */
  disabled?: boolean;
  /** Native `required`: a form cannot be submitted while the switch is off. @default false */
  required?: boolean;
  /** Sets `aria-invalid` and shows the error color. @default false */
  invalid?: boolean;
  /** Size of the track and thumb. @default 'md' */
  size?: PrxSwitchSize;
  /** `id` of the native input. Use it to connect an external `<label htmlFor>`. */
  inputId?: string;
  /**
   * Removes all default styling, including the rule that hides the native input, so you can
   * style every part yourself. Class names and structure are unchanged.
   * @default false
   */
  unstyled?: boolean;
  /** `tabIndex` of the native input. */
  tabIndex?: number;
  /** Value submitted with the form when on (together with `name`). */
  value?: string | number | readonly string[];
  /** Inline style for the native input. */
  inputStyle?: CSSProperties;
  /** Class name for the native input. */
  inputClassName?: string;
  /** Accessible name when there is no visible label (`aria-label`). */
  ariaLabel?: string;
  /** Id of the element that names the switch (`aria-labelledby`). */
  ariaLabelledby?: string;
  /** Called when the input receives focus. */
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Called when the input loses focus. */
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Called with the new checked state. Called after the native `onChange`. */
  onCheckedChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Class name for the root element (`.prx-switch`). Other props go to the `<input>`. */
  className?: string;
  /** Style for the root element. Use it to override `--prx-switch-*` variables. */
  style?: CSSProperties;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * An on/off control. It is a native `<input type="checkbox" role="switch">` with a track and
 * thumb on top, so forms, validation, form reset and keyboard behavior (Space) work natively.
 */
export const PrxSwitch = forwardRef<HTMLInputElement, PrxSwitchProps>(function PrxSwitch(
  {
    checked,
    defaultChecked,
    disabled = false,
    required = false,
    invalid = false,
    size = 'md',
    inputId,
    unstyled = false,
    tabIndex,
    value,
    inputStyle,
    inputClassName,
    ariaLabel,
    ariaLabelledby,
    onFocus,
    onBlur,
    onChange,
    onCheckedChange,
    className,
    style,
    ...rest
  },
  ref,
) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      onCheckedChange?.(event.target.checked, event);
    },
    [onChange, onCheckedChange],
  );

  return (
    <span
      className={cx('prx-switch', className)}
      style={style}
      data-size={size}
      data-disabled={disabled ? '' : undefined}
      data-invalid={invalid ? '' : undefined}
      data-unstyled={unstyled ? '' : undefined}
    >
      <input
        {...rest}
        ref={ref}
        id={inputId}
        type="checkbox"
        role="switch"
        className={cx('prx-switch-input', inputClassName)}
        style={inputStyle}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        tabIndex={tabIndex}
        value={value}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-invalid={invalid || undefined}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      <span className="prx-switch-slider" aria-hidden="true">
        <span className="prx-switch-handle" />
      </span>
    </span>
  );
});
PrxSwitch.displayName = 'PrxSwitch';
