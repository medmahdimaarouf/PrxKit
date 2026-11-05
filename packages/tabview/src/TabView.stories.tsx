import type { Meta, StoryObj } from '@storybook/react'; import { TabView } from './index';
const meta = { title: 'Components/Navigation/TabView', component: TabView, tags: ['autodocs'], args: { tabs: [{ id: 'overview', label: 'Overview', content: 'Overview content' }, { id: 'activity', label: 'Activity', content: 'Recent activity' }, { id: 'settings', label: 'Settings', content: 'Settings content' }] } } satisfies Meta<typeof TabView>;
export default meta; type Story = StoryObj<typeof meta>; export const Default: Story = {};
