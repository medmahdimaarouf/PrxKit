import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PrxButton } from './Button'
import * as stories from '../stories/Button.stories'

describe('Button', () => {
  it('renders its children as an accessible button', () => {
    render(<PrxButton>Save changes</PrxButton>)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
  })

  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<PrxButton>Save</PrxButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('allows type="submit"', () => {
    render(<PrxButton type="submit">Save</PrxButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('uses primary / md by default', () => {
    render(<PrxButton>Save</PrxButton>)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('data-variant', 'primary')
    expect(button).toHaveAttribute('data-size', 'md')
  })

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)('supports the %s variant', (v) => {
    render(<PrxButton variant={v}>Action</PrxButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', v)
  })

  it.each(['sm', 'md', 'lg'] as const)('supports the %s size', (s) => {
    render(<PrxButton size={s}>Action</PrxButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-size', s)
  })

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn()
    render(<PrxButton onClick={onClick}>Save</PrxButton>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('can be activated with Enter and Space', async () => {
    const onClick = vi.fn()
    render(<PrxButton onClick={onClick}>Save</PrxButton>)
    await userEvent.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()
    render(
      <PrxButton disabled onClick={onClick}>
        Save
      </PrxButton>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toBeDisabled()
    expect(onClick).not.toHaveBeenCalled()
  })

  describe('loading', () => {
    it('is busy, disabled and ignores clicks', async () => {
      const onClick = vi.fn()
      render(
        <PrxButton loading onClick={onClick}>
          Saving
        </PrxButton>,
      )
      const button = screen.getByRole('button', { name: 'Saving' })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('aria-busy', 'true')
      await userEvent.click(button)
      expect(onClick).not.toHaveBeenCalled()
    })

    it('is not busy when idle', () => {
      render(<PrxButton>Save</PrxButton>)
      expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy')
    })

    it('replaces the left icon with a spinner that is hidden from assistive tech', () => {
      const { container } = render(
        <PrxButton loading leftIcon={<svg data-testid="icon" />}>
          Saving
        </PrxButton>,
      )
      expect(screen.queryByTestId('icon')).not.toBeInTheDocument()
      expect(container.querySelector('.pxt-button__spinner')).toHaveAttribute('aria-hidden', 'true')
    })
  })

  it('renders left and right icons hidden from assistive tech', () => {
    render(
      <PrxButton leftIcon={<svg data-testid="left" />} rightIcon={<svg data-testid="right" />}>
        Next
      </PrxButton>,
    )
    expect(screen.getByTestId('left').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('right').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })

  it('sets data-full-width only when fullWidth is true', () => {
    const { rerender } = render(<PrxButton fullWidth>Save</PrxButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-full-width', 'true')
    rerender(<PrxButton>Save</PrxButton>)
    expect(screen.getByRole('button')).not.toHaveAttribute('data-full-width')
  })

  it('merges a custom className and passes native props through', () => {
    render(
      <PrxButton className="custom" data-testid="b" aria-label="Close dialog">
        x
      </PrxButton>,
    )
    const button = screen.getByTestId('b')
    expect(button).toHaveClass('pxt-button', 'custom')
    expect(button).toHaveAccessibleName('Close dialog')
  })

  it('forwards its ref to the <button> element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<PrxButton ref={ref}>Save</PrxButton>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})

describe('Button stories', () => {
  const composed = composeStories(stories)

  it.each(Object.entries(composed))('story "%s" renders without crashing', (_name, Story) => {
    render(<Story />)
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0)
  })
})
