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
} from 'react'
import { IconCheck, IconMinus } from '@tabler/icons-react'
import './prx-checkbox.style.scss'
import { ClassNameUtils } from '@prxkit/utils'
/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxCheckboxSize = 'sm' | 'md' | 'lg'

export interface PrxCheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'className' | 'style' | 'children'
> {
  label?: ReactNode
  description?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  invalid?: boolean
  readOnly?: boolean
  size?: PrxCheckboxSize
  onCheckedChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  className?: string
  style?: CSSProperties
}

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
  const autoId = useId()
  const id = idProp ?? autoId
  const descriptionId = `${id}-description`

  const inputRef = useRef<HTMLInputElement | null>(null)
  const indeterminateRef = useRef(indeterminate)

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof forwardedRef === 'function') forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef],
  )

  // `indeterminate` is a DOM property, not an attribute. The browser clears it on
  // click, so it is re-applied after every render.
  useEffect(() => {
    indeterminateRef.current = indeterminate
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    onCheckedChange?.(event.target.checked, event)
    // If the parent keeps `indeterminate` true, put it back after the browser cleared it.
    queueMicrotask(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminateRef.current
    })
  }

  // `readOnly` is not supported on native checkboxes, so block the toggle instead.
  const handleClick = (event: ReactMouseEvent<HTMLInputElement>) => {
    onClick?.(event)
    if (readOnly) event.preventDefault()
  }

  const describedBy = [ariaDescribedBy, description ? descriptionId : undefined]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={ClassNameUtils.of('prx-checkbox', className)}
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
        <label
          className="prx-checkbox-label"
          htmlFor={id}
          data-required={required ? '' : undefined}
        >
          {label}
        </label>
      )}

      {description != null && (
        <div id={descriptionId} className="prx-checkbox-description">
          {description}
        </div>
      )}
    </div>
  )
})
PrxCheckbox.displayName = 'PrxCheckbox'
