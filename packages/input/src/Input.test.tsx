import { render, screen } from '@testing-library/react'; import { describe, expect, it } from 'vitest'; import { Input } from './index';
describe('Input', () => {
  it('associates its label with the input', () => { render(<Input label="Email" />); expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument(); });
  it('exposes validation errors accessibly', () => { render(<Input label="Email" error="Invalid email" />); expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true'); expect(screen.getByText('Invalid email')).toBeInTheDocument(); });
});
