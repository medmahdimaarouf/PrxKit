import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { PrxSwitch, type PrxSwitchProps } from '../src';
import { withPrxTheme } from './decorators';
import './storybook-theme.css';

/* -------------------------------------------------------------------------- */
/*  Story helpers (not part of the package)                                    */
/* -------------------------------------------------------------------------- */

const LABEL = 'Email me when a run fails';

/**
 * Keeps the Controls panel and the switch in sync. When `checked` is set in args the switch
 * is controlled; leave it undefined for an uncontrolled switch.
 */
type UpdateSwitchArgs = (updatedArgs: Partial<PrxSwitchProps>) => void;

interface ControlledSwitchProps {
  args: PrxSwitchProps;
  updateArgs: UpdateSwitchArgs;
}

function ControlledSwitch({ args, updateArgs }: ControlledSwitchProps) {
  const controlled = args.checked !== undefined;

  return (
    <PrxSwitch
      {...args}
      onCheckedChange={(checked, event) => {
        args.onCheckedChange?.(checked, event);
        if (controlled) updateArgs({ checked });
      }}
    />
  );
}

/** The switch plus an external label connected through `inputId`. */
function LabeledSwitch({ args, updateArgs }: ControlledSwitchProps) {
  return (
    <div className="story-inline">
      <ControlledSwitch args={args} updateArgs={updateArgs} />
      {args.inputId && (
        <label htmlFor={args.inputId} className="story-switch-label">
          {LABEL}
        </label>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

const meta = {
  title: 'Form/Switch',
  component: PrxSwitch,
  decorators: [withPrxTheme],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An on/off control. A native checkbox with `role="switch"` and a themed track and thumb, so forms, validation and keyboard behavior work natively.',
      },
    },
  },
  args: {
    inputId: 'basic-switch',
    disabled: false,
    required: false,
    invalid: false,
    unstyled: false,
    size: 'md',
    onCheckedChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Controlled state. Leave unset for an uncontrolled switch (use `defaultChecked`).',
      table: { category: 'State', type: { summary: 'boolean' } },
    },
    defaultChecked: {
      control: 'boolean',
      description: 'Initial state when uncontrolled.',
      table: { category: 'State', type: { summary: 'boolean' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Not focusable, not interactive, not submitted with its form.',
      table: { category: 'State', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'Native `required`: a form cannot be submitted while the switch is off.',
      table: { category: 'State', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    invalid: {
      control: 'boolean',
      description: 'Sets `aria-invalid` and shows the error color.',
      table: { category: 'State', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    inputId: {
      control: 'text',
      description: 'Id of the native input. Connects an external `<label htmlFor>`.',
      table: { category: 'Accessibility', type: { summary: 'string' } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name when there is no visible label (`aria-label`).',
      table: { category: 'Accessibility', type: { summary: 'string' } },
    },
    ariaLabelledby: {
      control: 'text',
      description: 'Id of the element that names the switch (`aria-labelledby`).',
      table: { category: 'Accessibility', type: { summary: 'string' } },
    },
    tabIndex: {
      control: 'number',
      description: 'Tab order of the native input.',
      table: { category: 'Accessibility', type: { summary: 'number' } },
    },
    value: {
      control: 'text',
      description: 'Value submitted with the form when on, together with `name`.',
      table: { category: 'Form', type: { summary: 'string | number | string[]' } },
    },
    name: { control: 'text', table: { category: 'Form', type: { summary: 'string' } } },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'Size of the track and thumb.',
      table: { category: 'Appearance', type: { summary: "'sm' | 'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    unstyled: {
      control: 'boolean',
      description: 'Removes all default styling, including hiding the native input. You style every part.',
      table: { category: 'Appearance', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    inputClassName: {
      control: 'text',
      description: 'Class name for the native input.',
      table: { category: 'Appearance', type: { summary: 'string' } },
    },
    inputStyle: {
      control: 'object',
      description: 'Inline style for the native input.',
      table: { category: 'Appearance', type: { summary: 'CSSProperties' } },
    },
    onCheckedChange: {
      control: false,
      description: 'Called with the new checked state and the event.',
      table: { category: 'Events', type: { summary: '(checked, event) => void' } },
    },
    onFocus: {
      control: false,
      description: 'Called when the input receives focus.',
      table: { category: 'Events', type: { summary: '(event) => void' } },
    },
    onBlur: {
      control: false,
      description: 'Called when the input loses focus.',
      table: { category: 'Events', type: { summary: '(event) => void' } },
    },
    onChange: { control: false, table: { category: 'Events', type: { summary: '(event) => void' } } },
    className: { control: false, table: { disable: true } },
    style: { control: false, table: { disable: true } },
  },
  render: (args) => {
    const [, updateArgs] = useArgs<PrxSwitchProps>();
    return <LabeledSwitch args={args} updateArgs={updateArgs} />;
  },
} satisfies Meta<typeof PrxSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  States                                                                     */
/* -------------------------------------------------------------------------- */

/** Every option is wired to a control. */
export const Playground: Story = {
  args: { checked: false },
};

/** An external label connected with `inputId` (`basic-switch`). Clicking the label toggles the switch. */
export const Basic: Story = {
  args: { checked: false, inputId: 'basic-switch' },
};

export const Off: Story = {
  args: { checked: false },
};

export const On: Story = {
  args: { checked: true },
};

/** An uncontrolled switch keeps its own state. Use `defaultChecked` for the initial value. */
export const DefaultChecked: Story = {
  args: { defaultChecked: true },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true },
};

export const Invalid: Story = {
  args: { checked: false, invalid: true, required: true },
};

/* -------------------------------------------------------------------------- */
/*  Sizes                                                                      */
/* -------------------------------------------------------------------------- */

/** `size` accepts `sm`, `md` (default) and `lg`. Each is shown off and on. */
export const Sizes: Story = {
  render: () => {
    const sizes: Array<[PrxSwitchProps['size'], string]> = [
      ['sm', 'Small'],
      ['md', 'Medium'],
      ['lg', 'Large'],
    ];
    return (
      <div className="story-stack">
        {sizes.map(([size, name]) => (
          <div key={size} className="story-inline">
            <PrxSwitch size={size} ariaLabel={`${name} off`} />
            <PrxSwitch size={size} defaultChecked ariaLabel={`${name} on`} />
            <span className="story-switch-label">{name}</span>
          </div>
        ))}
      </div>
    );
  },
};

/** Sizes next to text, to check alignment with the label. */
export const SizesWithLabels: Story = {
  render: () => (
    <div className="story-stack">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="story-inline">
          <PrxSwitch size={size} inputId={`size-${size}`} defaultChecked />
          <label htmlFor={`size-${size}`} className="story-switch-label">
            {LABEL}
          </label>
        </div>
      ))}
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/*  Accessibility options                                                      */
/* -------------------------------------------------------------------------- */

/** No visible label: give the switch an accessible name with `ariaLabel`. */
export const WithAriaLabel: Story = {
  args: { checked: true, inputId: undefined, ariaLabel: 'Enable notifications' },
};

/** Name the switch with another element through `ariaLabelledby`. */
export const WithAriaLabelledby: Story = {
  args: { checked: true, inputId: undefined, ariaLabelledby: 'notifications-heading' },
  render: (args) => {
    const [, updateArgs] = useArgs<PrxSwitchProps>();
    return (
      <div className="story-inline">
        <h3 id="notifications-heading" className="story-heading">
          Notifications
        </h3>
        <ControlledSwitch args={args} updateArgs={updateArgs} />
      </div>
    );
  },
};

/** `tabIndex={-1}` removes the switch from the Tab order. It can still be clicked. */
export const CustomTabIndex: Story = {
  args: { checked: false, tabIndex: -1 },
};

/* -------------------------------------------------------------------------- */
/*  Styling                                                                    */
/* -------------------------------------------------------------------------- */

/** `inputClassName` and `inputStyle` reach the native input. Here: an amber focus ring and a grab cursor. */
export const InputClassAndStyle: Story = {
  args: {
    checked: true,
    inputClassName: 'story-amber-focus',
    inputStyle: { cursor: 'grab' },
  },
};

/** `unstyled` drops all default CSS. The look below comes entirely from the story's own stylesheet. */
export const Unstyled: Story = {
  args: { checked: true, unstyled: true, className: 'custom-switch' },
};

/** Every state at a glance. */
export const AllStates: Story = {
  render: () => {
    const states: Array<[string, Partial<PrxSwitchProps>]> = [
      ['Default', {}],
      ['Disabled', { disabled: true }],
      ['Invalid', { invalid: true }],
    ];
    const values: Array<[string, boolean]> = [
      ['Off', false],
      ['On', true],
    ];

    return (
      <div className="story-matrix" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)' }}>
        <span />
        {values.map(([name]) => (
          <span key={name} className="story-matrix-head">
            {name}
          </span>
        ))}
        {states.map(([stateName, stateProps]) => (
          <div key={stateName} style={{ display: 'contents' }}>
            <span className="story-matrix-head">{stateName}</span>
            {values.map(([valueName, on]) => (
              <PrxSwitch
                key={valueName}
                defaultChecked={on}
                ariaLabel={`${stateName} ${valueName}`}
                {...stateProps}
              />
            ))}
          </div>
        ))}
      </div>
    );
  },
};

/* -------------------------------------------------------------------------- */
/*  Events and forms                                                           */
/* -------------------------------------------------------------------------- */

function EventsDemo(args: PrxSwitchProps) {
  const [log, setLog] = useState<string[]>([]);
  const push = (line: string) => setLog((current) => [...current.slice(-4), line]);

  return (
    <div className="story-stack">
      <div className="story-inline">
        <PrxSwitch
          {...args}
          inputId="events-switch"
          onFocus={(event) => {
            args.onFocus?.(event);
            push('onFocus');
          }}
          onBlur={(event) => {
            args.onBlur?.(event);
            push('onBlur');
          }}
          onCheckedChange={(checked, event) => {
            args.onCheckedChange?.(checked, event);
            push(`onCheckedChange(${checked})`);
          }}
        />
        <label htmlFor="events-switch" className="story-switch-label">
          {LABEL}
        </label>
      </div>
      <output className="story-output">{log.length ? log.join('\n') : 'Focus, toggle or blur the switch.'}</output>
    </div>
  );
}

/** `onFocus`, `onBlur` and `onCheckedChange` (also logged in the Actions panel). */
export const Events: Story = {
  render: (args) => <EventsDemo {...args} />,
};

function FormDemo() {
  const [output, setOutput] = useState('Submit the form to see its values.');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entries = Array.from(new FormData(event.currentTarget).entries());
    setOutput(entries.length ? entries.map(([key, value]) => `${key}=${String(value)}`).join('\n') : '(no fields submitted)');
  };

  const row = (id: string, label: string, props: PrxSwitchProps) => (
    <div className="story-inline">
      <PrxSwitch inputId={id} {...props} />
      <label htmlFor={id} className="story-switch-label">
        {label}
      </label>
    </div>
  );

  return (
    <form className="story-stack" onSubmit={handleSubmit} onReset={() => setOutput('Form reset.')}>
      {row('form-failures', 'Email me when a run fails', { name: 'notify', value: 'failures', defaultChecked: true })}
      {row('form-success', 'Email me when a run succeeds', { name: 'notify', value: 'success' })}
      {row('form-terms', 'I accept the data processing terms', { name: 'terms', value: 'accepted', required: true })}
      {row('form-locked', 'Managed by policy', { name: 'locked', value: 'on', defaultChecked: true, disabled: true })}
      <div className="story-actions">
        <button type="submit" className="story-btn story-btn--primary">
          Submit
        </button>
        <button type="reset" className="story-btn">
          Reset
        </button>
      </div>
      <output className="story-output">{output}</output>
    </form>
  );
}

/**
 * Real form behavior: a switch that is on is submitted with its `name` and `value`, `required`
 * blocks submission while it is off, a disabled switch is left out, and Reset restores the initial state.
 */
export const InForm: Story = {
  render: () => <FormDemo />,
};

/* -------------------------------------------------------------------------- */
/*  Themes                                                                     */
/* -------------------------------------------------------------------------- */

const themeRender: Story['render'] = () => (
  <div className="story-stack">
    <PrxSwitch defaultChecked ariaLabel="On" />
    <PrxSwitch ariaLabel="Off" />
    <PrxSwitch invalid ariaLabel="Invalid" />
    <PrxSwitch defaultChecked disabled ariaLabel="Disabled" />
  </div>
);

export const LightTheme: Story = { render: themeRender, globals: { theme: 'light' } };
export const DarkTheme: Story = { render: themeRender, globals: { theme: 'dark' } };

/* -------------------------------------------------------------------------- */
/*  Interaction tests (Interactions panel and the test runner)                 */
/* -------------------------------------------------------------------------- */

export const TogglesOnClick: Story = {
  args: { checked: false },
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: LABEL });
    await expect(control).not.toBeChecked();
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    await userEvent.click(control);
    await expect(control).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

export const TogglesOnLabelClick: Story = {
  args: { checked: undefined, defaultChecked: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText(LABEL));
    await expect(canvas.getByRole('switch')).toBeChecked();
  },
};

export const TogglesWithSpaceKey: Story = {
  args: { checked: false },
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(control).toBeChecked();
  },
};

export const IgnoresInputWhenDisabled: Story = {
  args: { checked: false, disabled: true },
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await expect(control).toBeDisabled();
    await userEvent.click(control);
    await expect(control).not.toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const CallsFocusAndBlur: Story = {
  args: { checked: false },
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(args.onFocus).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await waitFor(() => expect(args.onBlur).toHaveBeenCalledTimes(1));
  },
};

export const AppliesRequiredAndInvalid: Story = {
  args: { checked: false, required: true, invalid: true },
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await expect(control).toBeRequired();
    await expect(control).toBeInvalid();
  },
};

export const NamesSwitchFromAriaLabel: Story = {
  args: { inputId: undefined, ariaLabel: 'Enable notifications' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('switch', { name: 'Enable notifications' })).toBeInTheDocument();
  },
};

export const NamesSwitchFromAriaLabelledby: Story = {
  args: { inputId: undefined, ariaLabelledby: 'notifications-heading' },
  render: WithAriaLabelledby.render,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('switch', { name: 'Notifications' })).toBeInTheDocument();
  },
};

export const AppliesTabIndexAndInputClass: Story = {
  args: { tabIndex: -1, inputClassName: 'story-amber-focus' },
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await expect(control).toHaveAttribute('tabindex', '-1');
    await expect(control).toHaveClass('prx-switch-input', 'story-amber-focus');
    await userEvent.tab();
    await expect(control).not.toHaveFocus();
  },
};

export const MarksRootWhenUnstyled: Story = {
  args: { unstyled: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.prx-switch')).toHaveAttribute('data-unstyled');
  },
};

export const AppliesSize: Story = {
  args: { size: 'lg' },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.prx-switch')!;
    await expect(root).toHaveAttribute('data-size', 'lg');
    // 3rem x 1.75rem at the default 16px root font size
    const style = getComputedStyle(root);
    await expect(style.width).toBe('48px');
    await expect(style.height).toBe('28px');
  },
};
