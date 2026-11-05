import { render, screen } from '@testing-library/react'; import userEvent from '@testing-library/user-event'; import { describe, expect, it, vi } from 'vitest'; import { TabView } from './index';
const tabs = [{ id: 'one', label: 'One', content: 'First panel' }, { id: 'two', label: 'Two', content: 'Second panel' }];
describe('TabView', () => {
  it('renders the active tab panel', () => { render(<TabView tabs={tabs} />); expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel'); });
  it('changes active panel and notifies the consumer', async () => { const user = userEvent.setup(); const onChange = vi.fn(); render(<TabView tabs={tabs} onChange={onChange} />); await user.click(screen.getByRole('tab', { name: 'Two' })); expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel'); expect(onChange).toHaveBeenCalledWith('two'); });
});
