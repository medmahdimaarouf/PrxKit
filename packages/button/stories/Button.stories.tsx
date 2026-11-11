import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { PrxButton } from '../src/Button'

const meta = {
  title: 'Components/Button',
  component: PrxButton,
  args: {
    children: 'Save changes',
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    leftIcon: { control: false },
    rightIcon: { control: false },
    onClick: { action: 'clicked' },
  },
} satisfies Meta<typeof PrxButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary' } }

export const Ghost: Story = { args: { variant: 'ghost' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Delete project' } }

export const Small: Story = { args: { size: 'sm' } }

export const Large: Story = { args: { size: 'lg' } }

export const Loading: Story = { args: { loading: true, children: 'Saving' } }

export const Disabled: Story = { args: { disabled: true } }

export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: 'padded' },
}

const Arrow = () => (
  <svg width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor">
    <path d="M3 8h10M9 4l4 4-4 4" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const WithIcons: Story = {
  args: { children: 'Continue', rightIcon: <Arrow /> },
}

/** Counts clicks, used by the docs and by the E2E tests. */
export const Interactive: Story = {
  render: (args) => {
    const [count, setCount] = useState(0)
    return (
      <PrxButton {...args} onClick={() => setCount((c) => c + 1)}>
        Clicked {count} {count === 1 ? 'time' : 'times'}
      </PrxButton>
    )
  },
}
