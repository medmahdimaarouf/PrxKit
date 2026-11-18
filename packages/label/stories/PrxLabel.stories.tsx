import type { Meta, StoryObj } from '@storybook/react'
import { PrxLabel } from '../src/'
import React from 'react'

const meta = {
  title: 'Form/Label',
  component: PrxLabel,
  tags: ['autodocs'],
  argTypes: {
    htmlFor: {
      control: 'text',
      description: 'ID of the associated form control.',
    },
    children: {
      control: 'text',
      description: 'Label content.',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Label typography size.',
    },
    unstyled: {
      control: 'boolean',
      description: 'Removes the default visual styling.',
    },
    className: {
      control: 'text',
    },
  },
  args: {
    htmlFor: 'username',
    children: 'Username',
    size: 'md',
    unstyled: false,
  },
} satisfies Meta<typeof PrxLabel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: { size: 'sm' },
}

export const Medium: Story = {
  args: { size: 'md' },
}

export const Large: Story = {
  args: { size: 'lg' },
}

export const Unstyled: Story = {
  args: { unstyled: true },
}

export const WithInput: Story = {
  render: (args:any) => (
    <div style={{ display: 'grid', gap: '8px', maxWidth: '320px' }}>
      <PrxLabel {...args} />
      <input id="username" type="text" placeholder="Enter your username" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Username')
    if (!input) throw new Error('Label is not associated with its input')
  },
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px' }}>
      <PrxLabel htmlFor="small" size="sm">
        Small label
      </PrxLabel>
      <PrxLabel htmlFor="medium" size="md">
        Medium label
      </PrxLabel>
      <PrxLabel htmlFor="large" size="lg">
        Large label
      </PrxLabel>
    </div>
  ),
}
