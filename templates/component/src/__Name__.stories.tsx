import type { Meta, StoryObj } from '@storybook/react-vite'
import { {{Name}} } from './{{Name}}'

const meta = {
  title: 'Components/{{Name}}',
  component: {{Name}},
  args: { children: '{{Name}}' },
} satisfies Meta<typeof {{Name}}>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
