import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { PrxDialog, usePrxDialog, type PrxDialogRootProps } from '../src';
import { withPrxTheme } from './decorators';
import './storybook-theme.css';
import React from 'react';

/* -------------------------------------------------------------------------- */
/*  Demo building blocks (story-only, not part of the package)                 */
/* -------------------------------------------------------------------------- */

const PARAGRAPHS = [
  'Extraction jobs run on the schedule you set. Each run is isolated, retried up to three times, and its records are written to the warehouse before the run is marked as succeeded.',
  'Runs that exceed their time limit are stopped and reported as failed. Partial results are kept for seven days so you can inspect what was collected before the limit was reached.',
  'Source credentials are stored encrypted and are only decrypted inside the worker that performs the run. They are never included in logs, exports or notification emails.',
  'Changing a job creates a new version. Earlier versions stay available in the run history, so you can compare results and roll back when a change turns out to be a mistake.',
  'Notifications are sent to every member of the owning team unless a member has opted out. Digest emails are grouped per day and never contain record data.',
  'Deleting a job removes its schedule immediately. Run history and extracted records follow the retention policy of your workspace before they are permanently deleted.',
];

function LongText() {
  return (
    <div className="story-prose">
      {Array.from({ length: 12 }, (_, index) => (
        <p key={index}>{PARAGRAPHS[index % PARAGRAPHS.length]}</p>
      ))}
    </div>
  );
}

function ProfileForm() {
  const { close } = usePrxDialog();
  return (
    <form
      id="profile-form"
      className="story-form"
      onSubmit={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <label className="story-field">
        Display name
        <input name="name" defaultValue="Amira Haddad" />
      </label>
      <label className="story-field">
        Email
        <input name="email" type="email" defaultValue="amira@example.com" />
      </label>
      <label className="story-field">
        Role
        <select name="role" defaultValue="editor">
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <label className="story-check">
        <input name="notify" type="checkbox" defaultChecked />
        Email me when a run fails
      </label>
    </form>
  );
}

type DemoContent = 'form' | 'long' | 'terms';

const COPY: Record<DemoContent, { title: string; description: string }> = {
  form: { title: 'Profile settings', description: 'Update how you appear to your team.' },
  long: { title: 'Data handling', description: 'How extraction jobs treat your data.' },
  terms: {
    title: 'Review before continuing',
    description: 'This change affects every member of your workspace.',
  },
};

/** The dialog's own parts. Lives inside the Root so it can use `usePrxDialog`. */
function DialogParts({ content, backdrop }: { content: DemoContent; backdrop: boolean }) {
  const { close } = usePrxDialog();
  const strict = content === 'terms';

  return (
    <PrxDialog.Portal>
      <PrxDialog.Content>
        <PrxDialog.Header>
          <div>
            <PrxDialog.Title>{COPY[content].title}</PrxDialog.Title>
            <PrxDialog.Description>{COPY[content].description}</PrxDialog.Description>
          </div>
          {!strict && <PrxDialog.Close />}
        </PrxDialog.Header>

        <PrxDialog.Body>
          {content === 'form' && <ProfileForm />}
          {content === 'long' && <LongText />}
          {content === 'terms' && (
            <p className="story-terms">
              Switching this workspace to the shared warehouse moves all future runs to the new region. Existing
              records are copied over within 24 hours. You can only revert this change by contacting support.
            </p>
          )}
        </PrxDialog.Body>

        <PrxDialog.Footer>
          {content === 'form' && (
            <>
              <PrxDialog.Close>
                <button type="button" className="story-btn">
                  Cancel
                </button>
              </PrxDialog.Close>
              {/* Lives outside the <form>, linked by id */}
              <button type="submit" form="profile-form" className="story-btn story-btn--primary">
                Save changes
              </button>
            </>
          )}
          {content === 'long' && (
            <PrxDialog.Close>
              <button type="button" className="story-btn story-btn--primary">
                Done
              </button>
            </PrxDialog.Close>
          )}
          {content === 'terms' && (
            <button type="button" className="story-btn story-btn--primary" data-prx-autofocus onClick={close}>
              I understand
            </button>
          )}
        </PrxDialog.Footer>
      </PrxDialog.Content>
      {backdrop && <PrxDialog.Backdrop />}
    </PrxDialog.Portal>
  );
}

function OpenButton({ label = 'Open settings' }: { label?: string }) {
  return (
    <PrxDialog.Trigger>
      <button type="button" className="story-btn story-btn--primary">
        {label}
      </button>
    </PrxDialog.Trigger>
  );
}

interface StagePageProps {
  trigger: ReactNode;
  tall?: boolean;
  interactive?: boolean;
  barZ?: number;
}

/** A page behind the dialog so the backdrop, scroll lock and click-through are visible. */
function StagePage({ trigger, tall, interactive, barZ }: StagePageProps) {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="story-page">
      <header className="story-bar" data-fixed={barZ ? '' : undefined} style={barZ ? { zIndex: barZ } : undefined}>
        <strong>Extraction jobs</strong>
        {trigger}
      </header>
      <main className="story-main">
        <h1>Product catalog sync</h1>
        <p>Runs every morning and writes the extracted records to the shared warehouse.</p>
        {interactive && (
          <div className="story-interactive">
            <p>The dialog is not modal, so this area stays usable while it is open.</p>
            <button type="button" className="story-btn" onClick={() => setClicks((count) => count + 1)}>
              Clicked {clicks} times
            </button>
            <label className="story-field">
              <span className="sr-only">Notes</span>
              <input placeholder="Type here with the dialog open" />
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

interface DemoProps extends Omit<PrxDialogRootProps, 'children'> {
  /** Story control: sample content. */
  content?: DemoContent;
  /** Story control: render `<PrxDialog.Backdrop />`. */
  backdrop?: boolean;
  tall?: boolean;
  barZ?: number;
}

/**
 * Wires the dialog to Storybook's args so Controls and the dialog's own open/close requests
 * stay in sync. When `open` is not in args, the dialog manages its own state.
 */
type UpdateDemoArgs = (updatedArgs: Partial<DemoProps>) => void;

interface DialogDemoProps extends DemoProps {
  updateArgs: UpdateDemoArgs;
}

function DialogDemo({ content = 'form', backdrop = true, tall, barZ, updateArgs, ...rootProps }: DialogDemoProps) {
  const controlled = rootProps.open !== undefined;

  return (
    <PrxDialog.Root
      {...rootProps}
      onOpenChange={(open) => {
        rootProps.onOpenChange?.(open);
        if (controlled) updateArgs({ open });
      }}
    >
      <StagePage trigger={<OpenButton />} tall={tall} interactive={rootProps.modal === false} barZ={barZ} />
      <DialogParts content={content} backdrop={backdrop} />
    </PrxDialog.Root>
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

const POSITIONS = ['center', 'left', 'right', 'top', 'bottom', 'topleft', 'topright', 'bottomleft', 'bottomright'];

const meta = {
  title: 'Components/Overlay/PrxDialog',
  component: PrxDialog.Root,
  decorators: [withPrxTheme],
  parameters: {
    layout: 'fullscreen',
    docs: {
      // Dialogs are position: fixed, so every docs story gets its own iframe.
      story: { inline: false, iframeHeight: 560 },
      description: {
        component:
          'A window layered over the page. Compose it from `Root`, `Trigger`, `Portal`, `Content`, `Header`, `Body`, `Footer` and `Backdrop`.',
      },
    },
  },
  args: {
    open: false,
    modal: true,
    dismissable: true,
    closeOnEscape: true,
    draggable: false,
    position: 'center',
    fullScreen: false,
    scrollBehavior: 'inside',
    appendTo: 'body',
    baseZIndex: 1000,
    content: 'form',
    backdrop: true,
    onOpen: fn(),
    onOpenChange: fn(),
    onDismiss: fn(),
  },
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controls visibility. Leave it unset for an uncontrolled dialog (see `defaultOpen`).',
      table: { category: 'State', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    modal: {
      control: 'boolean',
      description:
        'When true: traps focus, locks background scroll, blocks and hides the background from screen readers. When false the page stays interactive.',
      table: { category: 'Behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    dismissable: {
      control: 'boolean',
      description: 'Clicking the backdrop (mask) of a modal dialog closes it.',
      table: { category: 'Behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    closeOnEscape: {
      control: 'boolean',
      description: 'Pressing Escape closes the dialog. Disable when strict acknowledgment is required.',
      table: { category: 'Behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    draggable: {
      control: 'boolean',
      description: 'Drag the header (or focus it and use the arrow keys) to move the dialog.',
      table: { category: 'Behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    position: {
      control: 'select',
      options: POSITIONS,
      description: 'Where the dialog sits in the viewport.',
      table: { category: 'Layout', type: { summary: POSITIONS.map((p) => `'${p}'`).join(' | ') }, defaultValue: { summary: "'center'" } },
    },
    fullScreen: {
      control: 'boolean',
      description: 'Cover the whole viewport.',
      table: { category: 'Layout', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    scrollBehavior: {
      control: 'inline-radio',
      options: ['inside', 'outside'],
      description: '`inside`: the dialog scrolls its content. `outside`: the whole layer scrolls.',
      table: { category: 'Layout', type: { summary: "'inside' | 'outside'" }, defaultValue: { summary: "'inside'" } },
    },
    appendTo: {
      control: 'inline-radio',
      options: ['body', 'self'],
      description: 'Where the portal mounts: a portal on `document.body`, or in place.',
      table: { category: 'Layout', type: { summary: "'body' | 'self'" }, defaultValue: { summary: "'body'" } },
    },
    baseZIndex: {
      control: { type: 'number', step: 100 },
      description: 'Base z-index. Dialogs opened later stack above earlier ones.',
      table: { category: 'Stacking', type: { summary: 'number' }, defaultValue: { summary: '1000' } },
    },
    onOpen: {
      control: false,
      description: 'Called when the dialog opens.',
      table: { category: 'Events', type: { summary: '() => void' } },
    },
    onOpenChange: {
      control: false,
      description: 'Called with the requested state whenever the dialog asks to open or close.',
      table: { category: 'Events', type: { summary: '(open: boolean) => void' } },
    },
    onDismiss: {
      control: false,
      description: "Called when the dialog is dismissed, with the reason: `'outside'`, `'escape'` or `'close'`.",
      table: { category: 'Events', type: { summary: '(reason) => void' } },
    },
    content: {
      control: 'inline-radio',
      options: ['form', 'long', 'terms'],
      description: 'Story control: sample content.',
      table: { category: 'Composition' },
    },
    backdrop: {
      control: 'boolean',
      description: 'Story control: render `<PrxDialog.Backdrop />`.',
      table: { category: 'Composition', type: { summary: 'boolean' } },
    },
    tall: { control: 'boolean', table: { category: 'Composition' } },
    defaultOpen: { control: false, table: { disable: true } },
    barZ: { control: false, table: { disable: true } },
    children: { control: false, table: { disable: true } },
  },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoProps>();
    return <DialogDemo {...args} updateArgs={updateArgs} />;
  },
} satisfies Meta<DemoProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  Stories                                                                    */
/* -------------------------------------------------------------------------- */

/** Starts closed. Use the trigger, or flip `open` in Controls. Every option is wired to a control. */
export const Playground: Story = {};

/** Open on load: header with title and description, a form in the body, actions in the footer. */
export const Default: Story = {
  args: { open: true },
};

/** No `open` prop: the dialog keeps its own state and the trigger just works. */
export const Uncontrolled: Story = {
  args: { open: undefined },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoProps>();
    return <DialogDemo {...args} defaultOpen={false} updateArgs={updateArgs} />;
  },
};

/* ---- positions --------------------------------------------------------- */

export const PositionCenter: Story = { args: { open: true, position: 'center' } };
export const PositionLeft: Story = { args: { open: true, position: 'left' } };
export const PositionRight: Story = { args: { open: true, position: 'right' } };
export const PositionTop: Story = { args: { open: true, position: 'top' } };
export const PositionBottom: Story = { args: { open: true, position: 'bottom' } };
export const PositionTopLeft: Story = { args: { open: true, position: 'topleft' } };
export const PositionTopRight: Story = { args: { open: true, position: 'topright' } };
export const PositionBottomLeft: Story = { args: { open: true, position: 'bottomleft' } };
export const PositionBottomRight: Story = { args: { open: true, position: 'bottomright' } };

export const FullScreen: Story = {
  args: { open: true, fullScreen: true },
};

/* ---- modal and dismissal ----------------------------------------------- */

/** `modal: false`: no focus trap, no scroll lock, and the page behind stays interactive. */
export const NonModal: Story = {
  args: { open: true, modal: false, position: 'bottomright' },
};

/** `dismissable: false`: backdrop clicks are ignored. Escape and the buttons still close it. */
export const NotDismissable: Story = {
  args: { open: true, dismissable: false },
};

/** Both off: the only way out is the explicit button, e.g. for an acknowledgment. */
export const StrictAcknowledgment: Story = {
  args: { open: true, dismissable: false, closeOnEscape: false, content: 'terms' },
};

/* ---- draggable ---------------------------------------------------------- */

/** Drag the header, or Tab to it and use the arrow keys (Shift for bigger steps). The dialog stays inside the viewport. */
export const Draggable: Story = {
  args: { open: true, draggable: true },
};

/** A draggable, non-modal dialog behaves like a floating window. */
export const DraggableNonModal: Story = {
  args: { open: true, draggable: true, modal: false, backdrop: false, position: 'topright' },
};

/* ---- scrolling ---------------------------------------------------------- */

/** `scrollBehavior: 'inside'`: the dialog caps its height; header and footer stay visible while the content scrolls. */
export const ScrollInside: Story = {
  args: { open: true, content: 'long', scrollBehavior: 'inside' },
};

/** `scrollBehavior: 'outside'`: the dialog keeps its full height and the whole layer scrolls. */
export const ScrollOutside: Story = {
  args: { open: true, content: 'long', scrollBehavior: 'outside' },
};

/** The page behind cannot scroll while a modal dialog is open. */
export const BodyScrollLocked: Story = {
  args: { open: true, tall: true },
};

/* ---- mounting and stacking --------------------------------------------- */

interface SelfDemoProps extends DemoProps {
  updateArgs: UpdateDemoArgs;
}

function SelfDemo({ updateArgs, ...args }: SelfDemoProps) {
  return (
    <PrxDialog.Root
      {...args}
      appendTo="self"
      onOpenChange={(open) => {
        args.onOpenChange?.(open);
        updateArgs({ open });
      }}
    >
      <div className="story-frame">
        <div className="story-frame-inner">
          <p className="story-note">
            <code>appendTo=&quot;self&quot;</code> renders the dialog in place. Inside an element with a transform (or
            <code> contain</code>), <code>position: fixed</code> is relative to that element, so the dialog is scoped to this
            frame.
          </p>
          <OpenButton />
        </div>
        <DialogParts content="form" backdrop />
      </div>
    </PrxDialog.Root>
  );
}

export const AppendToSelf: Story = {
  args: { open: true },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoProps>();
    return <SelfDemo {...args} updateArgs={updateArgs} />;
  },
};

/** A fixed page header at z-index 1500. `baseZIndex: 2000` keeps the dialog above it; try 1000 to see it slip underneath. */
export const BaseZIndex: Story = {
  args: { open: true, baseZIndex: 2000 },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoProps>();
    return <DialogDemo {...args} barZ={1500} updateArgs={updateArgs} />;
  },
};

function StackedDemo(args: DemoProps) {
  return (
    <PrxDialog.Root defaultOpen baseZIndex={args.baseZIndex} onDismiss={args.onDismiss}>
      <StagePage trigger={<OpenButton />} />
      <PrxDialog.Portal>
        <PrxDialog.Content>
          <PrxDialog.Header>
            <PrxDialog.Title>Job settings</PrxDialog.Title>
            <PrxDialog.Close />
          </PrxDialog.Header>
          <PrxDialog.Body>
            <p className="story-note">
              Open the second dialog from here. It stacks above this one; Escape and backdrop clicks only affect the
              top-most dialog.
            </p>
          </PrxDialog.Body>
          <PrxDialog.Footer>
            <PrxDialog.Root onDismiss={args.onDismiss}>
              <PrxDialog.Trigger>
                <button type="button" className="story-btn story-btn--danger">
                  Delete job
                </button>
              </PrxDialog.Trigger>
              <PrxDialog.Portal>
                <PrxDialog.Content role="alertdialog" style={{ '--prx-dialog-width': '24rem' } as CSSProperties}>
                  <PrxDialog.Header>
                    <div>
                      <PrxDialog.Title>Delete this job?</PrxDialog.Title>
                      <PrxDialog.Description>Its schedule stops immediately. This cannot be undone.</PrxDialog.Description>
                    </div>
                  </PrxDialog.Header>
                  <PrxDialog.Footer>
                    <PrxDialog.Close>
                      <button type="button" className="story-btn">
                        Keep job
                      </button>
                    </PrxDialog.Close>
                    <PrxDialog.Close>
                      <button type="button" className="story-btn story-btn--primary">
                        Delete
                      </button>
                    </PrxDialog.Close>
                  </PrxDialog.Footer>
                </PrxDialog.Content>
                <PrxDialog.Backdrop />
              </PrxDialog.Portal>
            </PrxDialog.Root>
            <PrxDialog.Close>
              <button type="button" className="story-btn">
                Close
              </button>
            </PrxDialog.Close>
          </PrxDialog.Footer>
        </PrxDialog.Content>
        <PrxDialog.Backdrop />
      </PrxDialog.Portal>
    </PrxDialog.Root>
  );
}

/** Nested dialogs stack automatically. */
export const Stacked: Story = {
  render: (args) => <StackedDemo {...args} />,
};

/* ---- themes ------------------------------------------------------------ */

export const LightTheme: Story = {
  args: { open: true },
  globals: { theme: 'light' },
};

export const DarkTheme: Story = {
  args: { open: true },
  globals: { theme: 'dark' },
};

/* -------------------------------------------------------------------------- */
/*  Interaction tests (Interactions panel and the test runner)                 */
/* -------------------------------------------------------------------------- */

const getDialog = () => within(document.body).findByRole('dialog');
const getBackdrop = () => document.querySelector<HTMLElement>('.prx-dialog-backdrop')!;

export const OpensFromTrigger: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open settings' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Profile settings' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription('Update how you appear to your team.');
    await waitFor(() => expect(args.onOpen).toHaveBeenCalled());
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
  },
};

export const ClosesWithCloseButton: Story = {
  args: { open: true },
  play: async ({ args }) => {
    const body = within(document.body);
    await getDialog();
    await userEvent.click(body.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith('close'));
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
  },
};

export const ClosesOnEscape: Story = {
  args: { open: true },
  play: async ({ args }) => {
    await getDialog();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith('escape'));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument());
  },
};

export const ClosesOnBackdropClick: Story = {
  args: { open: true },
  play: async ({ args }) => {
    await getDialog();
    await userEvent.click(getBackdrop());
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith('outside'));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument());
  },
};

export const IgnoresBackdropWhenNotDismissable: Story = {
  args: { open: true, dismissable: false },
  play: async ({ args }) => {
    await getDialog();
    await userEvent.click(getBackdrop());
    await expect(args.onDismiss).not.toHaveBeenCalled();
    await expect(within(document.body).getByRole('dialog')).toBeInTheDocument();
  },
};

export const IgnoresEscapeWhenDisabled: Story = {
  args: { open: true, closeOnEscape: false },
  play: async ({ args }) => {
    await getDialog();
    await userEvent.keyboard('{Escape}');
    await expect(args.onDismiss).not.toHaveBeenCalled();
    await expect(within(document.body).getByRole('dialog')).toBeInTheDocument();
  },
};

export const MovesFocusInAndRestoresIt: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Open settings' });
    await userEvent.click(trigger);
    const dialog = await getDialog();
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const TrapsFocusWhenModal: Story = {
  args: { open: true },
  play: async () => {
    const dialog = await getDialog();
    for (let step = 0; step < 10; step += 1) {
      await userEvent.tab();
      await expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  },
};

export const HidesBackgroundWhenModal: Story = {
  args: { open: true },
  play: async ({ canvasElement }) => {
    await getDialog();
    await expect(canvasElement).toHaveAttribute('aria-hidden', 'true');
    await expect(canvasElement).toHaveAttribute('inert');
  },
};

export const KeepsBackgroundInteractiveWhenNonModal: Story = {
  args: { open: true, modal: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await getDialog();
    await expect(canvasElement).not.toHaveAttribute('aria-hidden');
    await userEvent.click(canvas.getByRole('button', { name: 'Clicked 0 times' }));
    await expect(canvas.getByRole('button', { name: 'Clicked 1 times' })).toBeInTheDocument();
  },
};

export const MovesWithArrowKeysWhenDraggable: Story = {
  args: { open: true, draggable: true },
  play: async () => {
    const dialog = await getDialog();
    const header = dialog.querySelector<HTMLElement>('.prx-dialog-header')!;
    header.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(dialog.style.getPropertyValue('--prx-dialog-drag-x')).toBe('16px');
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    await expect(dialog.style.getPropertyValue('--prx-dialog-drag-y')).toBe('64px');
  },
};
