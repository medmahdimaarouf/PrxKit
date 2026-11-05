import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  /** Visual treatment of the button. */
  variant?: ButtonVariant;
  /** Button size. */
  size?: ButtonSize;
  /** Shows a compact loading state and prevents interaction. */
  loading?: boolean;
  /** Optional leading content, such as an icon. */
  leadingIcon?: ReactNode;
  /** Optional trailing content, such as an icon. */
  trailingIcon?: ReactNode;
}

/** Accessible, themeable button primitive for Proxtractor applications. */
export function Button({
  variant = 'primary', size = 'medium', loading = false, disabled = false,
  leadingIcon, trailingIcon, className = '', children, type = 'button', ...props
}: ButtonProps) {
  const classes = ['prx-button', `prx-button--${variant}`, `prx-button--${size}`, className].filter(Boolean).join(' ');
  return (
    <button className={classes} type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <span className="prx-button__spinner" aria-hidden="true" />}
      {!loading && leadingIcon && <span className="prx-button__icon" aria-hidden="true">{leadingIcon}</span>}
      <span className="prx-button__label">{children}</span>
      {!loading && trailingIcon && <span className="prx-button__icon" aria-hidden="true">{trailingIcon}</span>}
    </button>
  );
}
