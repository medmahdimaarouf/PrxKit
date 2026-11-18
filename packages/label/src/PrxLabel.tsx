
import type { LabelHTMLAttributes, ReactNode } from 'react';
import './prx-label.style.css';

export type PrxLabelSize = 'sm' | 'md' | 'lg';

export interface PrxLabelProps
  extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children' | 'htmlFor'> {
  htmlFor: string;
  children: ReactNode;
  unstyled?: boolean;
  size?: PrxLabelSize;
}

export function PrxLabel({
  htmlFor,
  children,
  unstyled = false,
  size = 'md',
  className,
  ...props
}: PrxLabelProps) {
  const classes = [
    'prx-label',
    !unstyled && `prx-label--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label
      {...props}
      htmlFor={htmlFor}
      className={classes}
      data-unstyled={unstyled || undefined}
    >
      {children}
    </label>
  );
}
