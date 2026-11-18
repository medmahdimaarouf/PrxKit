
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { PrxLabel } from '../src/';
import React from 'react';

describe('PrxLabel', () => {
  it('renders its children', () => {
    render(<PrxLabel htmlFor="username">Username</PrxLabel>);
    expect(screen.getByText('Username')).toBeInTheDocument();
  });

  it('associates with the corresponding input', () => {
    render(
      <>
        <PrxLabel htmlFor="username">Username</PrxLabel>
        <input id="username" />
      </>
    );

    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('uses medium size by default', () => {
    render(<PrxLabel htmlFor="username">Username</PrxLabel>);
    expect(screen.getByText('Username')).toHaveClass('prx-label--md');
  });

  it.each(['sm', 'md', 'lg'] as const)(
    'supports %s size',
    (size) => {
      render(
        <PrxLabel htmlFor="username" size={size}>
          Username
        </PrxLabel>
      );

      expect(screen.getByText('Username')).toHaveClass(
        `prx-label--${size}`
      );
    }
  );

  it('does not apply size styling when unstyled', () => {
    render(
      <PrxLabel htmlFor="username" size="lg" unstyled>
        Username
      </PrxLabel>
    );

    const label = screen.getByText('Username');

    expect(label).not.toHaveClass('prx-label--lg');
    expect(label).toHaveAttribute('data-unstyled', 'true');
  });

  it('supports custom class names', () => {
    render(
      <PrxLabel htmlFor="username" className="custom-label">
        Username
      </PrxLabel>
    );

    expect(screen.getByText('Username')).toHaveClass('custom-label');
  });
});
