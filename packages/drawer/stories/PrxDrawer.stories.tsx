
import { useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { IconX } from '@tabler/icons-react';
import { PrxDrawer, usePrxDrawer, type PrxDrawerRootProps } from '../src';
import { withPrxTheme } from './decorators';
import './storybook-theme.css';
import React from 'react';

/* -------------------------------------------------------------------------- */
/*  Demo building blocks (story-only, not part of the package)                 */
/* -------------------------------------------------------------------------- */

function JobDetails() {
  return (
    <dl className="story-dl">
      <div>
        <dt>Source</dt>
        <dd>https://shop.example.com/catalog</dd>
      </div>
      <div>
        <dt>Schedule</dt>
        <dd>Every day at 06:00 UTC</dd>
      </div>
      <div>
        <dt>Last run</dt>
        <dd>Succeeded 2 minutes ago</dd>
      </div>
      <div>
        <dt>Records</dt>
        <dd>12,480 extracted</dd>
      </div>
      <div>
        <dt>Owner</dt>
        <dd>Data platform team</dd>
      </div>
    </dl>
  );
}

function Filters() {
  return (
    <form className="story-form" onSubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend>Status</legend>
        {['Succeeded', 'Running', 'Failed', 'Paused'].map((status) => (
          <label key={status} className="story-check">
            <input type="checkbox" defaultChecked={status === 'Succeeded'} />
            {status}
          </label>
        ))}
      </fieldset>
      <label className="story-field">
        Schedule
        <select defaultValue="any">
          <option value="any">Any schedule</option>
          <option value="hourly">Hourly</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </label>
    </form>
  );
}

function EditForm() {
  return (
    <form className="story-form" onSubmit={(event) => event.preventDefault()}>
      <label className="story-field">
        Job name
        <input defaultValue="Product catalog sync" />
      </label>
      <label className="story-field">
        Source URL
        <input type="url" defaultValue="https://shop.example.com/catalog" />
      </label>
      <label className="story-field">
        Schedule
        <select defaultValue="daily">
          <option value="hourly">Hourly</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </label>
      <label className="story-check">
        <input type="checkbox" defaultChecked />
        Email me when a run fails
      </label>
    </form>
  );
}

function RunHistory() {
  return (
    <ul className="story-list">
      {Array.from({ length: 30 }, (_, index) => {
        const run = 1042 - index;
        const failed = index % 7 === 3;

        return (
          <li key={run}>
            Run {run}:{' '}
            {failed
              ? 'failed after 3 retries'
              : `succeeded, ${12480 - index * 37} records`}
          </li>
        );
      })}
    </ul>
  );
}

function QuickActions() {
  const { dismiss } = usePrxDrawer();

  return (
    <div className="story-actions">
      {['Run now', 'Duplicate job', 'Pause schedule', 'Export results'].map((label) => (
        <button
          key={label}
          type="button"
          className="story-btn"
          onClick={dismiss}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

type DemoContent = 'details' | 'filters' | 'form' | 'history' | 'actions';

const CONTENT: Record<
  DemoContent,
  {
    title: string;
    Body: ComponentType;
    secondary: string | null;
    primary: string;
  }
> = {
  details: {
    title: 'Job details',
    Body: JobDetails,
    secondary: null,
    primary: 'Close',
  },
  filters: {
    title: 'Filters',
    Body: Filters,
    secondary: 'Cancel',
    primary: 'Apply filters',
  },
  form: {
    title: 'Edit job',
    Body: EditForm,
    secondary: 'Cancel',
    primary: 'Save changes',
  },
  history: {
    title: 'Run history',
    Body: RunHistory,
    secondary: null,
    primary: 'Close',
  },
  actions: {
    title: 'Job actions',
    Body: QuickActions,
    secondary: null,
    primary: 'Close',
  },
};

/** Close icon button for headers. Uses the hook, so it works in any drawer. */
function HeaderClose() {
  const { dismiss } = usePrxDrawer();

  return (
    <button
      type="button"
      className="story-icon-btn"
      aria-label="Close drawer"
      onClick={dismiss}
    >
      <IconX size={18} stroke={1.75} />
    </button>
  );
}

function DefaultFooter({ content }: { content: DemoContent }) {
  const { dismiss } = usePrxDrawer();
  const { secondary, primary } = CONTENT[content];

  return (
    <>
      {secondary && (
        <button type="button" className="story-btn" onClick={dismiss}>
          {secondary}
        </button>
      )}
      <button
        type="button"
        className="story-btn story-btn--primary"
        onClick={dismiss}
      >
        {primary}
      </button>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stage page                                                                 */
/* -------------------------------------------------------------------------- */

interface StagePageProps {
  onOpen: () => void;
  tall?: boolean;
  interactive?: boolean;
  barZ?: number;
}

function StagePage({
  onOpen,
  tall,
  interactive,
  barZ,
}: StagePageProps) {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="story-page">
      <header
        className="story-bar"
        data-fixed={barZ ? '' : undefined}
        style={barZ ? { zIndex: barZ } : undefined}
      >
        <strong>Extraction jobs</strong>
        <button
          type="button"
          className="story-btn story-btn--primary"
          onClick={onOpen}
        >
          Open drawer
        </button>
      </header>

      <main className="story-main">
        <h1>Product catalog sync</h1>
        <p>
          Runs every morning and writes the extracted records to the shared
          warehouse.
        </p>

        {interactive && (
          <div className="story-interactive">
            <p>
              There is no overlay, so this area stays usable while the drawer
              is open.
            </p>
            <button
              type="button"
              className="story-btn"
              onClick={() => setClicks((count) => count + 1)}
            >
              Clicked {clicks} times
            </button>
            <label className="story-field">
              <span className="sr-only">Notes</span>
              <input placeholder="Type here with the drawer open" />
            </label>
          </div>
        )}

        {Array.from({ length: tall ? 40 : 4 }, (_, index) => (
          <div key={index} className="story-row">
            Run {1042 - index}
          </div>
        ))}
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Drawer demo                                                                */
/* -------------------------------------------------------------------------- */

interface DemoProps extends PrxDrawerRootProps {
  /** Render <PrxDrawer.Overlay />. Without it the page stays interactive. */
  overlay?: boolean;
  content?: DemoContent;
  title?: string;
  footer?: boolean;
  footerContent?: ReactNode;
  tall?: boolean;
  barZ?: number;
}

interface DrawerDemoProps extends DemoProps {
  updateArgs: (updatedArgs: Partial<DemoProps>) => void;
}

/**
 * DrawerDemo is a regular React component.
 *
 * Storybook's useArgs hook is intentionally NOT called here.
 * The updateArgs callback is provided by the story render function.
 */
function DrawerDemo({
  overlay = true,
  content = 'details',
  title,
  footer = true,
  footerContent,
  tall,
  barZ,
  updateArgs,
  ...rootProps
}: DrawerDemoProps) {
  const config = CONTENT[content];

  return (
    <>
      <StagePage
        onOpen={() => updateArgs({ open: true })}
        tall={tall}
        interactive={!overlay}
        barZ={barZ}
      />

      <PrxDrawer.Root
        {...rootProps}
        onDismiss={(reason) => {
          rootProps.onDismiss?.(reason);
          updateArgs({ open: false });
        }}
      >
        <PrxDrawer.Popup>
          <PrxDrawer.Header>
            <span>{title ?? config.title}</span>
            <HeaderClose />
          </PrxDrawer.Header>

          <PrxDrawer.Content>
            <config.Body />
          </PrxDrawer.Content>

          {footer && (
            <PrxDrawer.Footer>
              {footerContent ?? <DefaultFooter content={content} />}
            </PrxDrawer.Footer>
          )}
        </PrxDrawer.Popup>

        {overlay && <PrxDrawer.Overlay />}
      </PrxDrawer.Root>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

const meta = {
  title: 'Components/Overlay/Drawer',
  component: PrxDrawer.Root,
  decorators: [withPrxTheme],

  parameters: {
    layout: 'fullscreen',
    docs: {
      // Drawers are position: fixed, so every docs story gets its own iframe.
      story: {
        inline: false,
        iframeHeight: 520,
      },
      description: {
        component:
          'A panel that slides in from an edge of the viewport. Compose it from `Root`, `Popup`, `Header`, `Content`, `Footer` and an optional `Overlay`.',
      },
    },
  },

  args: {
    open: false,
    position: 'right',
    dismissable: true,
    baseZIndex: 1000,
    autoZIndex: true,
    scrollable: true,
    overlay: true,
    content: 'details',
    footer: true,
    onOpen: fn(),
    onDismiss: fn(),
  },

  argTypes: {
    open: {
      control: 'boolean',
      description:
        'Controls visibility. The component is controlled: set it to `false` from `onDismiss`.',
      table: {
        category: 'State',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },

    position: {
      control: 'inline-radio',
      options: ['right', 'left', 'top', 'bottom', 'full'],
      description:
        'Edge the drawer is attached to, or `full` to cover the viewport.',
      table: {
        category: 'Behavior',
        type: { summary: "'left' | 'right' | 'top' | 'bottom' | 'full'" },
        defaultValue: { summary: "'right'" },
      },
    },

    dismissable: {
      control: 'boolean',
      description:
        'Clicking the overlay (or pressing Escape) requests a dismiss.',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },

    scrollable: {
      control: 'boolean',
      description:
        'When true, the drawer blocks scrolling of the body while it is open.',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },

    baseZIndex: {
      control: { type: 'number', step: 100 },
      description: 'Base z-index of the drawer.',
      table: {
        category: 'Stacking',
        type: { summary: 'number' },
        defaultValue: { summary: '1000' },
      },
    },

    autoZIndex: {
      control: 'boolean',
      description:
        'Later drawers stack above earlier ones, starting from `baseZIndex`.',
      table: {
        category: 'Stacking',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },

    onOpen: {
      control: false,
      description: 'Called when the drawer opens.',
      table: {
        category: 'Events',
        type: { summary: '() => void' },
      },
    },

    onDismiss: {
      control: false,
      description:
        "Called when the drawer asks to close, with the reason: 'overlay', 'escape' or 'programmatic'.",
      table: {
        category: 'Events',
        type: { summary: '(reason) => void' },
      },
    },

    overlay: {
      control: 'boolean',
      description:
        'Story control: render <PrxDrawer.Overlay />. Omit it for a non-modal drawer.',
      table: {
        category: 'Composition',
        type: { summary: 'boolean' },
      },
    },

    content: {
      control: 'select',
      options: ['details', 'filters', 'form', 'history', 'actions'],
      description: 'Story control: sample content rendered in the drawer.',
      table: {
        category: 'Composition',
      },
    },

    footer: {
      control: 'boolean',
      description: 'Story control: render <PrxDrawer.Footer />.',
      table: {
        category: 'Composition',
        type: { summary: 'boolean' },
      },
    },

    title: {
      control: 'text',
      table: { category: 'Composition' },
    },

    footerContent: {
      control: false,
      table: { disable: true },
    },

    tall: {
      control: 'boolean',
      table: { category: 'Composition' },
    },

    barZ: {
      control: false,
      table: { disable: true },
    },

    className: {
      control: false,
      table: { disable: true },
    },

    style: {
      control: false,
      table: { disable: true },
    },

    children: {
      control: false,
      table: { disable: true },
    },
  },

  render: (args:any) => {
    const [, updateArgs] = useArgs<DemoProps>();

    return <DrawerDemo {...args} updateArgs={updateArgs} />;
  },
} satisfies Meta<DemoProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  Stories                                                                    */
/* -------------------------------------------------------------------------- */

/** Starts closed. Use the button, or flip open in Controls. */
export const Playground: Story = {};

/* ---- positions --------------------------------------------------------- */

export const Right: Story = {
  args: {
    open: true,
    position: 'right',
    content: 'details',
  },
};

export const Left: Story = {
  args: {
    open: true,
    position: 'left',
    content: 'filters',
  },
};

export const Top: Story = {
  args: {
    open: true,
    position: 'top',
    content: 'details',
  },
};

export const Bottom: Story = {
  args: {
    open: true,
    position: 'bottom',
    content: 'actions',
    footer: false,
  },
};

export const Full: Story = {
  args: {
    open: true,
    position: 'full',
    content: 'form',
  },
};

/* ---- behavior ---------------------------------------------------------- */

/** No overlay: the page behind stays interactive. */
export const WithoutOverlay: Story = {
  args: {
    open: true,
    overlay: false,
    scrollable: false,
    content: 'details',
  },
};

/** Overlay clicks and Escape are ignored. */
export const NotDismissable: Story = {
  args: {
    open: true,
    dismissable: false,
    content: 'form',
  },
};

/** Header and footer stay put; only the content area scrolls. */
export const ScrollableContent: Story = {
  args: {
    open: true,
    content: 'history',
  },
};

/** The page behind cannot scroll while the drawer is open. */
export const BodyScrollLocked: Story = {
  args: {
    open: true,
    tall: true,
    scrollable: true,
  },
};

/** The page keeps scrolling behind the overlay. */
export const BodyScrollUnlocked: Story = {
  args: {
    open: true,
    tall: true,
    scrollable: false,
  },
};

/** A fixed page header at z-index 1500. */
export const BaseZIndex: Story = {
  args: {
    open: true,
    baseZIndex: 2000,
  },

  render: (args:any) => {
    const [, updateArgs] = useArgs<DemoProps>();

    return (
      <DrawerDemo
        {...args}
        barZ={1500}
        updateArgs={updateArgs}
      />
    );
  },
};

/* ---- footer actions ---------------------------------------------------- */

function SaveButton() {
  const { dismiss } = usePrxDrawer();
  const [saving, setSaving] = useState(false);

  const save = () => {
    setSaving(true);

    window.setTimeout(() => {
      setSaving(false);
      dismiss();
    }, 900);
  };

  return (
    <button
      type="button"
      className="story-btn story-btn--primary"
      disabled={saving}
      onClick={save}
    >
      {saving ? 'Saving…' : 'Save changes'}
    </button>
  );
}

function FormFooter() {
  const { dismiss } = usePrxDrawer();

  return (
    <>
      <button
        type="button"
        className="story-btn story-btn--danger"
        onClick={dismiss}
      >
        Delete job
      </button>

      <button
        type="button"
        className="story-btn"
        onClick={dismiss}
      >
        Cancel
      </button>

      <SaveButton />
    </>
  );
}

/** Any footer element can close the drawer through usePrxDrawer(). */
export const FooterActions: Story = {
  args: {
    open: true,
    content: 'form',
  },

  render: (args:any) => {
    const [, updateArgs] = useArgs<DemoProps>();

    return (
      <DrawerDemo
        {...args}
        footerContent={<FormFooter />}
        updateArgs={updateArgs}
      />
    );
  },
};

/* ---- stacking ---------------------------------------------------------- */

function StackedDemo(args: DemoProps) {
  const [first, setFirst] = useState(true);
  const [second, setSecond] = useState(false);

  return (
    <>
      <StagePage onOpen={() => setFirst(true)} />

      <PrxDrawer.Root
        position={args.position}
        autoZIndex={args.autoZIndex}
        baseZIndex={args.baseZIndex}
        open={first}
        onDismiss={(reason) => {
          args.onDismiss?.(reason);
          setFirst(false);
        }}
      >
        <PrxDrawer.Popup>
          <PrxDrawer.Header>
            <span>Edit job</span>
            <HeaderClose />
          </PrxDrawer.Header>

          <PrxDrawer.Content>
            <EditForm />
          </PrxDrawer.Content>

          <PrxDrawer.Footer>
            <button
              type="button"
              className="story-btn"
              onClick={() => setSecond(true)}
            >
              Review schedule
            </button>
          </PrxDrawer.Footer>
        </PrxDrawer.Popup>

        <PrxDrawer.Overlay />
      </PrxDrawer.Root>

      <PrxDrawer.Root
        position="left"
        autoZIndex={args.autoZIndex}
        baseZIndex={args.baseZIndex}
        open={second}
        onDismiss={() => setSecond(false)}
        style={{ '--prx-drawer-size': '20rem' } as CSSProperties}
      >
        <PrxDrawer.Popup>
          <PrxDrawer.Header>
            <span>Schedule</span>
            <HeaderClose />
          </PrxDrawer.Header>

          <PrxDrawer.Content>
            <JobDetails />
          </PrxDrawer.Content>

          <PrxDrawer.Footer>
            <DefaultFooter content="details" />
          </PrxDrawer.Footer>
        </PrxDrawer.Popup>

        <PrxDrawer.Overlay />
      </PrxDrawer.Root>
    </>
  );
}

/** With autoZIndex, the drawer opened last is on top. */
export const Stacked: Story = {
  render: (args:any) => <StackedDemo {...args} />,
};

/* ---- themes ------------------------------------------------------------ */

export const LightTheme: Story = {
  args: {
    open: true,
    position: 'left',
    content: 'filters',
  },
  globals: {
    theme: 'light',
  },
};

export const DarkTheme: Story = {
  args: {
    open: true,
    position: 'left',
    content: 'filters',
  },
  globals: {
    theme: 'dark',
  },
};

/* -------------------------------------------------------------------------- */
/*  Interaction tests                                                          */
/* -------------------------------------------------------------------------- */

const getOverlay = () =>
  document.querySelector<HTMLElement>('.prx-drawer-overlay');

export const AccessibilityContract: Story = {
  args: {
    open: true,
    content: 'details',
  },

  play: async () => {
    const body = within(document.body);
    const dialog = await body.findByRole('dialog', {
      name: 'Job details',
    });

    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await waitFor(() => expect(dialog).toHaveFocus());
  },
};

export const DismissesOnOverlayClick: Story = {
  args: {
    open: true,
  },

  play: async ({ args }) => {
    const body = within(document.body);

    await body.findByRole('dialog');
    await userEvent.click(getOverlay()!);

    await waitFor(() =>
      expect(args.onDismiss).toHaveBeenCalledWith('overlay'),
    );

    await waitFor(() =>
      expect(body.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  },
};

export const DismissesOnEscape: Story = {
  args: {
    open: true,
  },

  play: async ({ args }) => {
    const body = within(document.body);

    await body.findByRole('dialog');
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(args.onDismiss).toHaveBeenCalledWith('escape'),
    );

    await waitFor(() =>
      expect(body.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  },
};

export const DismissesFromFooterButton: Story = {
  args: {
    open: true,
    content: 'form',
  },

  play: async ({ args }) => {
    const body = within(document.body);

    await body.findByRole('dialog');

    await userEvent.click(
      body.getByRole('button', { name: 'Cancel' }),
    );

    await waitFor(() =>
      expect(args.onDismiss).toHaveBeenCalledWith('programmatic'),
    );

    await waitFor(() =>
      expect(body.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  },
};

export const IgnoresOverlayAndEscapeWhenNotDismissable: Story = {
  args: {
    open: true,
    dismissable: false,
  },

  play: async ({ args }) => {
    const body = within(document.body);

    await body.findByRole('dialog');
    await userEvent.click(getOverlay()!);
    await userEvent.keyboard('{Escape}');

    await expect(args.onDismiss).not.toHaveBeenCalled();
    await expect(body.getByRole('dialog')).toBeInTheDocument();
  },
};

export const OpensFromTrigger: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', {
        name: 'Open drawer',
      }),
    );

    await within(document.body).findByRole('dialog');

    await waitFor(() => expect(args.onOpen).toHaveBeenCalled());
  },
};
