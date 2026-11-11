import type { InputHTMLAttributes } from 'react'
import './input.css'
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
}
export function PrxInput({ label, hint, error, id, className = '', ...props }: InputProps) {
  const inputId =
    id ?? (label ? `prx-input-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined)
  return (
    <div className="prx-input-field">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input
        id={inputId}
        className={`prx-input ${className}`}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${inputId}-message` : undefined}
        {...props}
      />
      {(error || hint) && (
        <small id={`${inputId}-message`} className={error ? 'prx-input-error' : 'prx-input-hint'}>
          {error || hint}
        </small>
      )}
    </div>
  )
}
