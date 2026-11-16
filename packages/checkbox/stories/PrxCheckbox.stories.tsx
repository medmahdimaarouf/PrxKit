
import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, within } from 'storybook/test';
import { PrxCheckbox, type PrxCheckboxProps } from '../src';
import { withPrxTheme } from './decorators';
import './storybook-theme.css';
import React from 'react';

/* -------------------------------------------------------------------------- */
/*  Story helpers (not part of the package)                                    */
/* -------------------------------------------------------------------------- */

interface ControlledCheckboxProps {
  args: PrxCheckboxProps;
  updateArgs: (updatedArgs: Partial<PrxCheckboxProps>) => void;
}

/**
 * Keeps the Controls panel and checkbox in sync.
 * The Storybook updateArgs callback is provided by the story render function.
 */
function ControlledCheckbox({ args, updateArgs }: ControlledCheckboxProps) {
  const controlled = args.checked !== undefined;

  return (
    <PrxCheckbox
      {...args}
      onCheckedChange={(checked, event) => {
        args.onCheckedChange?.(checked, event);

        if (controlled) {
          updateArgs({ checked, indeterminate: false });
        }
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

const meta = {
  title: 'Components/Form/Checkbox',
  component: PrxCheckbox,
  decorators: [withPrxTheme],

  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A native checkbox with a themed box. Forms, validation, form reset and keyboard behavior work as they do natively.',
      },
    },
  },

  args: {
    label: 'Email me when a run fails',
    size: 'md',
    indeterminate: false,
    invalid: false,
    disabled: false,
    readOnly: false,
    required: false,
    onChange: fn(),
    onCheckedChange: fn(),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label. Without it, provide `aria-label`.',
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },

    description: {
      control: 'text',
      description: 'Secondary text under the label, linked with `aria-describedby`.',
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },

    checked: {
      control: 'boolean',
      description:
        'Controlled state. Leave unset for an uncontrolled checkbox (use `defaultChecked`).',
      table: { category: 'State', type: { summary: 'boolean' } },
    },

    defaultChecked: {
      control: 'boolean',
      description: 'Initial state when uncontrolled.',
      table: { category: 'State', type: { summary: 'boolean' } },
    },

    indeterminate: {
      control: 'boolean',
      description: 'Shows the mixed state (`aria-checked="mixed"`). Clicking toggles `checked`.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    disabled: {
      control: 'boolean',
      description: 'Not focusable, not interactive, not submitted with its form.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    readOnly: {
      control: 'boolean',
      description: 'Visible but not changeable. Still focusable and submitted.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    invalid: {
      control: 'boolean',
      description: 'Sets `aria-invalid` and shows the error color.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    required: {
      control: 'boolean',
      description: 'Native `required`, with an asterisk after the label.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'Size of the box and label.',
      table: {
        category: 'Appearance',
        type: { summary: "'sm' | 'md' | 'lg'" },
        defaultValue: { summary: "'md'" },
      },
    },

    name: {
      control: 'text',
      table: { category: 'Form', type: { summary: 'string' } },
    },

    value: {
      control: 'text',
      table: { category: 'Form', type: { summary: 'string' } },
    },

    onChange: {
      control: false,
      description: 'Native change handler.',
      table: { category: 'Events', type: { summary: '(event) => void' } },
    },

    onCheckedChange: {
      control: false,
      description: 'Called with the new checked state and the event.',
      table: { category: 'Events', type: { summary: '(checked, event) => void' } },
    },

    className: {
      control: false,
      table: { disable: true },
    },

    style: {
      control: false,
      table: { disable: true },
    },
  },

  render: (args:any) => {
    const [, updateArgs] = useArgs<PrxCheckboxProps>();

    return (
      <ControlledCheckbox
        args={args}
        updateArgs={updateArgs}
      />
    );
  },
} satisfies Meta<typeof PrxCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  States                                                                     */
/* -------------------------------------------------------------------------- */

/** Every option is wired to a control. */
export const Playground: Story = {
  args: { checked: false },
};

export const Unchecked: Story = {
  args: { checked: false },
};

export const Checked: Story = {
  args: { checked: true },
};

/** Mixed state. Clicking checks the box and clears the mixed state. */
export const Indeterminate: Story = {
  args: {
    checked: false,
    indeterminate: true,
    label: 'Some statuses selected',
  },
};

export const Disabled: Story = {
  args: {
    checked: false,
    disabled: true,
  },
};

/** Not changeable, but still focusable and submitted with its form. */
export const ReadOnly: Story = {
  args: {
    checked: true,
    readOnly: true,
    label: 'Managed by your administrator',
  },
};

export const Invalid: Story = {
  args: {
    checked: false,
    invalid: true,
    required: true,
    label: 'I accept the data processing terms',
    description: 'You must accept the terms to continue.',
  },
};

/** An uncontrolled checkbox keeps its own state. */
export const Uncontrolled: Story = {
  args: { defaultChecked: true },
};

/* -------------------------------------------------------------------------- */
/*  Content and size                                                           */
/* -------------------------------------------------------------------------- */

export const WithDescription: Story = {
  args: {
    checked: true,
    label: 'Retry failed runs',
    description: 'Failed runs are retried up to 3 times, 5 minutes apart.',
  },
};

/** Without a visible label, give the checkbox an accessible name. */
export const WithoutVisibleLabel: Story = {
  args: {
    checked: true,
    label: undefined,
    'aria-label': 'Select run 1042',
  },
};

/** The box stays aligned with the first line and the label wraps. */
export const LongLabel: Story = {
  args: {
    checked: true,
    label:
      'Send a summary to the whole data platform team whenever a scheduled run finishes with warnings or partial results',
    description: 'Summaries are sent once per run.',
  },

  decorators: [
    (Story:any) => (
      <div style={{ maxWidth: '22rem' }}>
        <Story />
      </div>
    ),
  ],
};

export const Sizes: Story = {
  render: () => (
    <div className="story-stack">
      <PrxCheckbox
        size="sm"
        defaultChecked
        label="Small"
        description="Compact lists and dense tables."
      />
      <PrxCheckbox
        size="md"
        defaultChecked
        label="Medium"
        description="The default size."
      />
      <PrxCheckbox
        size="lg"
        defaultChecked
        label="Large"
        description="Touch-first layouts."
      />
    </div>
  ),
};

/** Every state at a glance. */
export const AllStates: Story = {
  render: () => {
    const states: Array<[string, Partial<PrxCheckboxProps>]> = [
      ['Default', {}],
      ['Disabled', { disabled: true }],
      ['Read-only', { readOnly: true }],
      ['Invalid', { invalid: true }],
    ];

    const values: Array<[string, Partial<PrxCheckboxProps>]> = [
      ['Unchecked', { defaultChecked: false }],
      ['Checked', { defaultChecked: true }],
      ['Indeterminate', { indeterminate: true }],
    ];

    return (
      <div className="story-matrix">
        <span />

        {values.map(([name]) => (
          <span key={name} className="story-matrix-head">
            {name}
          </span>
        ))}

        {states.map(([stateName, stateProps]) => (
          <div key={stateName} style={{ display: 'contents' }}>
            <span className="story-matrix-head">
              {stateName}
            </span>

            {values.map(([valueName, valueProps]) => (
              <PrxCheckbox
                key={valueName}
                label="Label"
                aria-label={`${stateName} ${valueName}`}
                {...stateProps}
                {...valueProps}
              />
            ))}
          </div>
        ))}
      </div>
    );
  },
};

/* -------------------------------------------------------------------------- */
/*  Patterns                                                                   */
/* -------------------------------------------------------------------------- */

const STATUSES = ['Succeeded', 'Running', 'Failed', 'Paused'];

function SelectAllDemo() {
  const [selected, setSelected] = useState<string[]>([
    'Succeeded',
    'Failed',
  ]);

  const all = selected.length === STATUSES.length;
  const some = selected.length > 0 && !all;

  return (
    <div className="story-group">
      <PrxCheckbox
        label="All statuses"
        checked={all}
        indeterminate={some}
        onCheckedChange={(checked) =>
          setSelected(checked ? STATUSES : [])
        }
      />

      <div className="story-group-items">
        {STATUSES.map((status) => (
          <PrxCheckbox
            key={status}
            label={status}
            checked={selected.includes(status)}
            onCheckedChange={(checked) =>
              setSelected((current) =>
                checked
                  ? [...current, status]
                  : current.filter((item) => item !== status)
              )
            }
          />
        ))}
      </div>
    </div>
  );
}

/** A parent checkbox that shows the mixed state when only some children are selected. */
export const SelectAll: Story = {
  render: () => <SelectAllDemo />,
};

function FormDemo() {
  const [output, setOutput] = useState(
    'Submit the form to see its values.'
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const entries = Array.from(
      new FormData(event.currentTarget).entries()
    );

    setOutput(
      entries.length
        ? entries
            .map(([key, value]) => `${key}=${String(value)}`)
            .join('\n')
        : '(no fields submitted)'
    );
  };

  return (
    <form
      className="story-stack"
      onSubmit={handleSubmit}
      onReset={() => setOutput('Form reset.')}
    >
      <PrxCheckbox
        name="notify"
        value="failures"
        label="Email me when a run fails"
        defaultChecked
      />

      <PrxCheckbox
        name="notify"
        value="success"
        label="Email me when a run succeeds"
      />

      <PrxCheckbox
        name="terms"
        value="accepted"
        label="I accept the data processing terms"
        required
      />

      <PrxCheckbox
        name="locked"
        value="on"
        label="Locked by policy"
        defaultChecked
        disabled
      />

      <div className="story-actions">
        <button
          type="submit"
          className="story-btn story-btn--primary"
        >
          Submit
        </button>

        <button type="reset" className="story-btn">
          Reset
        </button>
      </div>

      <output className="story-output">
        {output}
      </output>
    </form>
  );
}

/**
 * Real form behavior: checked boxes are submitted with their name and value,
 * required blocks submission, a disabled box is left out, and Reset restores
 * the initial state.
 */
export const InForm: Story = {
  render: () => <FormDemo />,
};

/* -------------------------------------------------------------------------- */
/*  Themes                                                                     */
/* -------------------------------------------------------------------------- */

const themeRender: Story['render'] = () => (
  <div className="story-stack">
    <PrxCheckbox defaultChecked label="Checked" />
    <PrxCheckbox label="Unchecked" />
    <PrxCheckbox indeterminate label="Indeterminate" />
    <PrxCheckbox
      invalid
      label="Invalid"
      description="Something needs your attention."
    />
    <PrxCheckbox disabled defaultChecked label="Disabled" />
  </div>
);

export const LightTheme: Story = {
  render: themeRender,
  globals: { theme: 'light' },
};

export const DarkTheme: Story = {
  render: themeRender,
  globals: { theme: 'dark' },
};

/* -------------------------------------------------------------------------- */
/*  Interaction tests (Interactions panel and the test runner)                 */
/* -------------------------------------------------------------------------- */

export const TogglesOnClick: Story = {
  args: { checked: false },

  play: async ({ args, canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: 'Email me when a run fails',
    });

    await expect(checkbox).not.toBeChecked();

    await userEvent.click(checkbox);

    await expect(checkbox).toBeChecked();

    await expect(args.onCheckedChange).toHaveBeenCalledWith(
      true,
      expect.anything()
    );

    await userEvent.click(checkbox);

    await expect(checkbox).not.toBeChecked();

    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(
      false,
      expect.anything()
    );
  },
};

export const TogglesOnLabelClick: Story = {
  args: {
    defaultChecked: false,
    checked: undefined,
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByText('Email me when a run fails')
    );

    await expect(
      canvas.getByRole('checkbox')
    ).toBeChecked();
  },
};

export const TogglesWithSpaceKey: Story = {
  args: { checked: false },

  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');

    await userEvent.tab();

    await expect(checkbox).toHaveFocus();

    await userEvent.keyboard(' ');

    await expect(checkbox).toBeChecked();
  },
};

export const IgnoresInputWhenDisabled: Story = {
  args: {
    checked: false,
    disabled: true,
  },

  play: async ({ args, canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');

    await expect(checkbox).toBeDisabled();

    await userEvent.click(checkbox);

    await expect(checkbox).not.toBeChecked();

    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const IgnoresInputWhenReadOnly: Story = {
  args: {
    checked: true,
    readOnly: true,
  },

  play: async ({ args, canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');

    await expect(checkbox).toHaveAttribute(
      'aria-readonly',
      'true'
    );

    await userEvent.click(checkbox);

    await expect(checkbox).toBeChecked();

    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const ExposesMixedState: Story = {
  args: {
    checked: false,
    indeterminate: true,
  },

  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');

    await expect(checkbox).toBePartiallyChecked();

    await userEvent.click(checkbox);

    await expect(checkbox).toBeChecked();

    await expect(checkbox).not.toBePartiallyChecked();
  },
};

export const LinksDescriptionAndInvalidState: Story = {
  args: {
    invalid: true,
    description: 'You must accept the terms to continue.',
  },

  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');

    await expect(checkbox).toBeInvalid();

    await expect(checkbox).toHaveAccessibleDescription(
      'You must accept the terms to continue.'
    );
  },
};
