import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface PrxButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight of the button. Use one `primary` per view. */
  variant?: ButtonVariant
  /** Control height and padding. */
  size?: ButtonSize
  /** Shows a spinner, sets `aria-busy` and blocks clicks while work is in progress. */
  loading?: boolean
  /** Stretch to the full width of the container. */
  fullWidth?: boolean
  /** Decorative element shown before the label. Hidden from assistive tech. */
  leftIcon?: ReactNode
  /** Decorative element shown after the label. Hidden from assistive tech. */
  rightIcon?: ReactNode
}

/**
 * Triggers an action. Renders a native `<button>`, so keyboard and form behaviour come for free.
 * `type` defaults to `"button"` so it never submits a form by accident.
 */
export const PrxButton = forwardRef<HTMLButtonElement, PrxButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    type = 'button',
    className,
    children,
    ...rest
  },
  ref,
) {
  const classes = ['pxt-button', className].filter(Boolean).join(' ')

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-loading={loading || undefined}
    >
      {loading ? (
        <span className="pxt-button__spinner" aria-hidden="true" />
      ) : leftIcon ? (
        <span className="pxt-button__icon" aria-hidden="true">
          {leftIcon}
        </span>
      ) : null}
      {children}
      {rightIcon ? (
        <span className="pxt-button__icon" aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </button>
  )
})
