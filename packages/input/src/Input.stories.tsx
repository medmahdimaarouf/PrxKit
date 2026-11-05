import type { Meta, StoryObj } from '@storybook/react'; import { Input } from './index';
const meta = { title: 'Components/Forms/Input', component: Input, tags: ['autodocs'], args: { label: 'Email', placeholder: 'you@example.com' } } satisfies Meta<typeof Input>;
export default meta; type Story = StoryObj<typeof meta>;
export const Default: Story = {}; export const WithHint: Story = { args: { hint: 'We will never share your email.' } }; export const WithError: Story = { args: { error: 'Enter a valid email address.' } };
