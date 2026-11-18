import { forwardRef, useMemo, useState, type ButtonHTMLAttributes } from 'react';
import type { VirtualElement } from '@floating-ui/dom';
import {
  IconCopy,
  IconCreditCard,
  IconDownload,
  IconLogout,
  IconPlug,
  IconSettings,
  IconTrash,
  IconUser,
  IconUsers,
} from '@tabler/icons-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  PrxMenu,
  usePrxMenu,
  type PrxMenuAnchor,
  type PrxMenuAlign,
  type PrxMenuBoundary,
  type PrxMenuPlacement,
  type PrxMenuRootProps,
  type PrxMenuSelectEvent,
  type PrxMenuSide,
  type PrxMenuStrategy,
} from '../src';
import { withPrxTheme } from './decorators';
import './storybook-theme.css';

/* -------------------------------------------------------------------------- */
/*  Demo building blocks (story-only, not part of the package)                 */
/* -------------------------------------------------------------------------- */

/** A stand-in for your Button: it forwards its ref and spreads props, which `as={...}` requires. */
const StoryButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'filled' | 'outlined' }
>(function StoryButton({ variant = 'outlined', className, ...rest }, ref) {
  const classes = ['story-btn', variant === 'filled' ? 'story-btn--primary' : 'story-btn--outlined', className];
  return <button type="button" ref={ref} className={classes.filter(Boolean).join(' ')} {...rest} />;
});

type Variant = 'account' | 'checkable' | 'simple' | 'links' | 'long' | 'disabled';

function CheckableContent() {
  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState(false);
  const [theme, setTheme] = useState('light');

  return (
    <>
      <PrxMenu.Group>
        <PrxMenu.Label>Preferences</PrxMenu.Label>
        <PrxMenu.CheckboxItem checked={notifications} onCheckedChange={setNotifications} value="notifications">
          Notifications
        </PrxMenu.CheckboxItem>
        <PrxMenu.CheckboxItem checked={sound} onCheckedChange={setSound} value="sound">
          Sound
        </PrxMenu.CheckboxItem>
      </PrxMenu.Group>
      <PrxMenu.Separator />
      <PrxMenu.RadioGroup value={theme} onValueChange={setTheme}>
        <PrxMenu.Label>Theme</PrxMenu.Label>
        <PrxMenu.RadioItem value="light">Light</PrxMenu.RadioItem>
        <PrxMenu.RadioItem value="dark">Dark</PrxMenu.RadioItem>
        <PrxMenu.RadioItem value="system">System</PrxMenu.RadioItem>
      </PrxMenu.RadioGroup>
    </>
  );
}

function MenuContent({ variant }: { variant: Variant }) {
  switch (variant) {
    case 'checkable':
      return <CheckableContent />;
    case 'simple':
      return (
        <>
          <PrxMenu.Item value="copy">
            <IconCopy />
            Duplicate
          </PrxMenu.Item>
          <PrxMenu.Item value="download">
            <IconDownload />
            Export
          </PrxMenu.Item>
          <PrxMenu.Separator />
          <PrxMenu.Item value="delete">
            <IconTrash />
            Delete
          </PrxMenu.Item>
        </>
      );
    case 'links':
      return (
        <PrxMenu.Group>
          <PrxMenu.Label>Docs</PrxMenu.Label>
          <PrxMenu.Item as="a" href="#getting-started">
            Getting started
          </PrxMenu.Item>
          <PrxMenu.Item as="a" href="#api">
            API reference
          </PrxMenu.Item>
          <PrxMenu.Item as="a" href="#changelog">
            Changelog
          </PrxMenu.Item>
        </PrxMenu.Group>
      );
    case 'long':
      return (
        <>
          {Array.from({ length: 30 }, (_, index) => (
            <PrxMenu.Item key={index} value={`run-${1042 - index}`}>
              Run {1042 - index}
            </PrxMenu.Item>
          ))}
        </>
      );
    case 'disabled':
      return (
        <>
          <PrxMenu.Item value="profile">Profile</PrxMenu.Item>
          <PrxMenu.Item value="billing" disabled>
            Billing
          </PrxMenu.Item>
          <PrxMenu.Item value="settings">Settings</PrxMenu.Item>
          <PrxMenu.Item value="delete" disabled>
            Delete account
          </PrxMenu.Item>
        </>
      );
    default:
      return (
        <>
          <PrxMenu.Group>
            <PrxMenu.Label>My Account</PrxMenu.Label>
            <PrxMenu.Item value="profile">
              <IconUser />
              Profile
            </PrxMenu.Item>
            <PrxMenu.Item value="billing">
              <IconCreditCard />
              Billing
            </PrxMenu.Item>
            <PrxMenu.Item value="settings">
              <IconSettings />
              Settings
            </PrxMenu.Item>
          </PrxMenu.Group>
          <PrxMenu.Separator />
          <PrxMenu.Group>
            <PrxMenu.Label>Workspace</PrxMenu.Label>
            <PrxMenu.Item value="team">
              <IconUsers />
              Team
            </PrxMenu.Item>
            <PrxMenu.Item value="integrations">
              <IconPlug />
              Integrations
            </PrxMenu.Item>
            <PrxMenu.Item value="signout">
              <IconLogout />
              Sign out
            </PrxMenu.Item>
          </PrxMenu.Group>
        </>
      );
  }
}

interface DemoMenuProps extends Omit<PrxMenuRootProps, 'children'> {
  label?: string;
  variant?: Variant;
  showArrow?: boolean;
  popupClassName?: string;
  side?: PrxMenuSide;
  align?: PrxMenuAlign;
  sideOffset?: number;
  alignOffset?: number;
  flip?: boolean;
  shift?: boolean;
  hideWhenDetached?: boolean;
  strategy?: PrxMenuStrategy;
  boundary?: PrxMenuBoundary;
  positionerAnchor?: PrxMenuAnchor;
  onPlacementChange?: (placement: PrxMenuPlacement) => void;
}

/** One complete menu: Root, Trigger, Portal, Positioner, Popup and List, with sample content. */
function DemoMenu({
  label = 'Account',
  variant = 'account',
  showArrow = false,
  popupClassName,
  side,
  align,
  sideOffset = 4,
  alignOffset,
  flip,
  shift,
  hideWhenDetached,
  strategy,
  boundary,
  positionerAnchor,
  onPlacementChange,
  ...root
}: DemoMenuProps) {
  return (
    <PrxMenu.Root {...root}>
      <PrxMenu.Trigger as={StoryButton}>{label}</PrxMenu.Trigger>
      <PrxMenu.Portal>
        <PrxMenu.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          flip={flip}
          shift={shift}
          hideWhenDetached={hideWhenDetached}
          strategy={strategy}
          boundary={boundary}
          anchor={positionerAnchor}
          onPlacementChange={onPlacementChange}
        >
          <PrxMenu.Popup className={popupClassName}>
            <PrxMenu.List>
              <MenuContent variant={variant} />
            </PrxMenu.List>
            {showArrow && <PrxMenu.Arrow />}
          </PrxMenu.Popup>
        </PrxMenu.Positioner>
      </PrxMenu.Portal>
    </PrxMenu.Root>
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

/** Keeps Controls and the menu in sync. Storybook hooks are called by the story render function. */
function PlaygroundDemo({
  args,
  updateArgs,
}: {
  args: DemoMenuProps;
  updateArgs: (patch: Partial<DemoMenuProps>) => void;
}) {
  const controlled = args.open !== undefined;

  return (
    <div className="story-center">
      <DemoMenu
        {...args}
        onOpenChange={(open, reason) => {
          args.onOpenChange?.(open, reason);
          if (controlled) updateArgs({ open });
        }}
      />
    </div>
  );
}

const SIDES = ['top', 'right', 'bottom', 'left'];
const ALIGNS = ['start', 'center', 'end'];

const meta = {
  title: 'Components/Menu/PrxMenu',
  component: PrxMenu.Root,
  decorators: [withPrxTheme],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A list of actions that opens from a trigger. Compose it from `Root`, `Trigger`, `Portal`, `Positioner`, `Popup`, `List`, `Group`, `Label`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Separator` and `Arrow`.',
      },
    },
  },
  args: {
    composite: true,
    appendTo: 'body',
    baseZIndex: 1050,
    autoZIndex: true,
    tabIndex: -1,
    openDelay: 100,
    closeDelay: 0,
    openOnHover: false,
    closeOnSelect: true,
    unstyled: false,
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    alignOffset: 0,
    flip: true,
    shift: true,
    hideWhenDetached: false,
    strategy: 'absolute',
    variant: 'account',
    showArrow: false,
    onOpenChange: fn(),
    onSelect: fn(),
    onPlacementChange: fn(),
  },
  argTypes: {
    /* Root */
    open: {
      control: 'boolean',
      description: 'Controls visibility. Leave it unset for an uncontrolled menu.',
      table: { category: 'Root: state', type: { summary: 'boolean' } },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Initial visibility when uncontrolled.',
      table: { category: 'Root: state', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    composite: {
      control: 'boolean',
      description:
        'true: a WAI-ARIA menu (role="menu", arrow keys, Home/End, typeahead, one tab stop). false: a disclosure (no menu roles, items are ordinary tab stops).',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    openOnHover: {
      control: 'boolean',
      description: 'Also open when the trigger is hovered.',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    closeOnSelect: {
      control: 'boolean',
      description: 'Selecting an item closes the menu. Checkbox and radio items stay open unless they say otherwise.',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    unstyled: {
      control: 'boolean',
      description: 'Removes the default styling of every part.',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    tabIndex: {
      control: 'number',
      description: 'tabIndex of the menu list. -1 keeps it out of the tab order.',
      table: { category: 'Root: behavior', type: { summary: 'number' }, defaultValue: { summary: '-1' } },
    },
    openDelay: {
      control: { type: 'number', step: 100 },
      description: 'Milliseconds the pointer must rest on the trigger (with `openOnHover`).',
      table: { category: 'Root: timing', type: { summary: 'number' }, defaultValue: { summary: '100' } },
    },
    closeDelay: {
      control: { type: 'number', step: 100 },
      description: 'Milliseconds before a hover-opened menu closes after the pointer leaves.',
      table: { category: 'Root: timing', type: { summary: 'number' }, defaultValue: { summary: '0' } },
    },
    appendTo: {
      control: 'inline-radio',
      options: ['body', 'self'],
      description: 'Where the portal mounts: on `document.body`, or in place.',
      table: { category: 'Root: stacking', type: { summary: "'body' | 'self'" }, defaultValue: { summary: "'body'" } },
    },
    autoZIndex: {
      control: 'boolean',
      description: 'Stack above other menus, starting from `baseZIndex`.',
      table: { category: 'Root: stacking', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    baseZIndex: {
      control: { type: 'number', step: 100 },
      description: 'Base z-index.',
      table: { category: 'Root: stacking', type: { summary: 'number' }, defaultValue: { summary: '1050' } },
    },
    onOpenChange: {
      control: false,
      description: 'Called with the requested state and the reason.',
      table: { category: 'Events', type: { summary: '(open, reason) => void' } },
    },
    onSelect: {
      control: false,
      description: 'Called when an item is selected. `event.preventDefault()` keeps the menu open.',
      table: { category: 'Events', type: { summary: '(event) => void' } },
    },
    /* Positioner */
    side: {
      control: 'inline-radio',
      options: SIDES,
      description: 'Preferred side of the anchor.',
      table: { category: 'Positioner', type: { summary: "'top' | 'right' | 'bottom' | 'left'" }, defaultValue: { summary: "'bottom'" } },
    },
    align: {
      control: 'inline-radio',
      options: ALIGNS,
      description: 'Alignment along that side.',
      table: { category: 'Positioner', type: { summary: "'start' | 'center' | 'end'" }, defaultValue: { summary: "'start'" } },
    },
    sideOffset: {
      control: { type: 'number', step: 2 },
      description: 'Distance in px between anchor and menu.',
      table: { category: 'Positioner', type: { summary: 'number' }, defaultValue: { summary: '0' } },
    },
    alignOffset: {
      control: { type: 'number', step: 2 },
      description: 'Shift in px along the alignment axis.',
      table: { category: 'Positioner', type: { summary: 'number' }, defaultValue: { summary: '0' } },
    },
    flip: {
      control: 'boolean',
      description: 'Move to the opposite side when there is no room.',
      table: { category: 'Positioner', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    shift: {
      control: 'boolean',
      description: 'Slide along the side to stay inside the boundary.',
      table: { category: 'Positioner', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    hideWhenDetached: {
      control: 'boolean',
      description: 'Hide the menu when the anchor scrolls out of view.',
      table: { category: 'Positioner', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    strategy: {
      control: 'inline-radio',
      options: ['absolute', 'fixed'],
      description: 'CSS positioning strategy.',
      table: { category: 'Positioner', type: { summary: "'absolute' | 'fixed'" }, defaultValue: { summary: "'absolute'" } },
    },
    boundary: { control: false, table: { category: 'Positioner', type: { summary: 'Element | Element[] | ref | "clippingAncestors"' } } },
    positionerAnchor: { control: false, table: { category: 'Positioner', type: { summary: 'Element | VirtualElement | ref' } } },
    onPlacementChange: {
      control: false,
      description: 'Called when the final placement changes, e.g. after a flip.',
      table: { category: 'Events', type: { summary: '({ side, align }) => void' } },
    },
    /* Story controls */
    variant: {
      control: 'select',
      options: ['account', 'checkable', 'simple', 'links', 'long', 'disabled'],
      description: 'Story control: sample content.',
      table: { category: 'Composition' },
    },
    showArrow: {
      control: 'boolean',
      description: 'Story control: render `<PrxMenu.Arrow />` inside the popup.',
      table: { category: 'Composition', type: { summary: 'boolean' } },
    },
    label: { control: 'text', table: { category: 'Composition' } },
    popupClassName: { control: false, table: { disable: true } },
    children: { control: false, table: { disable: true } },
  },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoMenuProps>();
    return <PlaygroundDemo args={args} updateArgs={updateArgs} />;
  },
} satisfies Meta<DemoMenuProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  Basics                                                                     */
/* -------------------------------------------------------------------------- */

/** Every option is wired to a control. */
export const Playground: Story = {};

/** Two groups with labels, icons and a separator. */
export const Account: Story = {
  args: { popupClassName: 'story-w-40' },
};

/** `defaultOpen`: starts open and then behaves like any uncontrolled menu. */
export const DefaultOpen: Story = {
  args: { defaultOpen: true },
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('none yet');

  return (
    <div className="story-stack">
      <div className="story-actions">
        <button type="button" className="story-btn" onClick={() => setOpen(true)}>
          Open from outside
        </button>
        <button type="button" className="story-btn" onClick={() => setOpen(false)}>
          Close from outside
        </button>
      </div>
      <div className="story-center" style={{ minHeight: '14rem' }}>
        <DemoMenu
          open={open}
          onOpenChange={(next, reason) => {
            setOpen(next);
            setLast(`open=${next}, reason=${reason}`);
          }}
        />
      </div>
      <output className="story-output">Last request: {last}</output>
    </div>
  );
}

/** `open` with `onOpenChange`: you own the state. Every request reports a reason. */
export const Controlled: Story = {
  render: () => <ControlledDemo />,
};

/** `showArrow`: an arrow that follows the anchor. Leave out `PrxMenu.Arrow` to remove it. */
export const WithArrow: Story = {
  args: { defaultOpen: true, showArrow: true, sideOffset: 10 },
};

/* -------------------------------------------------------------------------- */
/*  Items                                                                      */
/* -------------------------------------------------------------------------- */

/** `CheckboxItem` and `RadioGroup` with `RadioItem`. They stay open when selected, so several can be changed in one visit. */
export const CheckboxAndRadioItems: Story = {
  args: { variant: 'checkable', defaultOpen: true },
};

/** `as="a"`: items can be links. Selecting one still navigates, and closes the menu. */
export const ItemsAsLinks: Story = {
  args: { variant: 'links', defaultOpen: true },
};

/** `disabled` items cannot be selected and are skipped by the arrow keys. */
export const DisabledItems: Story = {
  args: { variant: 'disabled', defaultOpen: true },
};

/** The popup caps its height and the list scrolls. Typeahead and arrow keys scroll the focused item into view. */
export const LongList: Story = {
  args: { variant: 'long', defaultOpen: true },
};

function SelectionBehaviorDemo() {
  const [log, setLog] = useState('Select an item in any menu.');
  const record = (menu: string) => (event: PrxMenuSelectEvent) => setLog(`${menu}: onSelect("${event.value}")`);

  return (
    <div className="story-stack">
      <div className="story-row-gap">
        <PrxMenu.Root onSelect={record('Default')}>
          <PrxMenu.Trigger as={StoryButton}>closeOnSelect (default)</PrxMenu.Trigger>
          <PrxMenu.Portal>
            <PrxMenu.Positioner sideOffset={4}>
              <PrxMenu.Popup>
                <PrxMenu.List>
                  <PrxMenu.Item value="one">Closes the menu</PrxMenu.Item>
                  <PrxMenu.Item value="two">Closes the menu</PrxMenu.Item>
                </PrxMenu.List>
              </PrxMenu.Popup>
            </PrxMenu.Positioner>
          </PrxMenu.Portal>
        </PrxMenu.Root>

        <PrxMenu.Root closeOnSelect={false} onSelect={record('Stays open')}>
          <PrxMenu.Trigger as={StoryButton}>closeOnSelect=false</PrxMenu.Trigger>
          <PrxMenu.Portal>
            <PrxMenu.Positioner sideOffset={4}>
              <PrxMenu.Popup>
                <PrxMenu.List>
                  <PrxMenu.Item value="stay">Stays open</PrxMenu.Item>
                  <PrxMenu.Item value="close" closeOnSelect>
                    Item override: closes
                  </PrxMenu.Item>
                </PrxMenu.List>
              </PrxMenu.Popup>
            </PrxMenu.Positioner>
          </PrxMenu.Portal>
        </PrxMenu.Root>

        <PrxMenu.Root onSelect={record('preventDefault')}>
          <PrxMenu.Trigger as={StoryButton}>event.preventDefault()</PrxMenu.Trigger>
          <PrxMenu.Portal>
            <PrxMenu.Positioner sideOffset={4}>
              <PrxMenu.Popup>
                <PrxMenu.List>
                  <PrxMenu.Item value="keep-open" onSelect={(event) => event.preventDefault()}>
                    Keeps the menu open
                  </PrxMenu.Item>
                  <PrxMenu.Item value="normal">Closes as usual</PrxMenu.Item>
                </PrxMenu.List>
              </PrxMenu.Popup>
            </PrxMenu.Positioner>
          </PrxMenu.Portal>
        </PrxMenu.Root>
      </div>
      <output className="story-output">{log}</output>
    </div>
  );
}

/**
 * `closeOnSelect` on `Root`, overridden per item. `onSelect` on an item can call `event.preventDefault()` to
 * keep the menu open for that selection.
 */
export const SelectionBehavior: Story = {
  render: () => <SelectionBehaviorDemo />,
};

function EventsDemo() {
  const [log, setLog] = useState<string[]>([]);
  const push = (line: string) => setLog((current) => [...current.slice(-5), line]);

  return (
    <div className="story-stack">
      <DemoMenu
        variant="checkable"
        onOpenChange={(open, reason) => push(`onOpenChange(${open}, "${reason}")`)}
        onSelect={(event) => push(`onSelect({ value: "${event.value}" })`)}
      />
      <output className="story-output" style={{ minWidth: '22rem' }}>
        {log.length ? log.join('\n') : 'Open the menu and select an item.'}
      </output>
    </div>
  );
}

/** `onOpenChange` (with reasons) and `onSelect`. */
export const Events: Story = {
  render: () => <EventsDemo />,
};

/* -------------------------------------------------------------------------- */
/*  Opening                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * `openOnHover`: the menu opens after `openDelay` and closes `closeDelay` after the pointer leaves the trigger
 * and the menu. Clicking the trigger pins it open.
 */
export const OpenOnHover: Story = {
  args: { openOnHover: true, openDelay: 100, closeDelay: 150 },
};

/* -------------------------------------------------------------------------- */
/*  Keyboard and accessibility                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Tab to the button, then: Enter, Space or ArrowDown opens with the first item focused, ArrowUp with the last.
 * Inside: arrow keys (they wrap), Home, End, and typing a letter to jump to an item. Enter or Space selects.
 * Escape closes and returns focus to the button. Tab closes.
 */
export const KeyboardNavigation: Story = {
  render: () => (
    <div className="story-stack">
      <p className="story-note">
        Tab to the button and press Enter or ArrowDown. Then try the arrow keys, Home, End, and typing “s”, “b” or “t”.
      </p>
      <DemoMenu />
    </div>
  ),
};

/**
 * `composite={false}`: a disclosure of links or buttons. No menu roles and no arrow-key handling; the items
 * are ordinary tab stops, and Tab moves through them. Leaving the popup closes it.
 */
export const NotComposite: Story = {
  args: { composite: false, variant: 'links', label: 'Docs' },
};

/** `tabIndex={0}` puts the menu list in the tab order. The default `-1` keeps it out. */
export const ListInTabOrder: Story = {
  args: { tabIndex: 0 },
};

/* -------------------------------------------------------------------------- */
/*  Placement                                                                  */
/* -------------------------------------------------------------------------- */

/** `side` places the menu on any side of the trigger. */
export const Sides: Story = {
  render: () => (
    <div className="story-cross" style={{ gap: '12rem 14rem', padding: '10rem 14rem' }}>
      {(['top', 'left', 'right', 'bottom'] as const).map((side) => (
        <DemoMenu key={side} open side={side} label={side} variant="simple" />
      ))}
    </div>
  ),
};

/** `align` positions the menu along that side. */
export const Alignments: Story = {
  render: () => (
    <div className="story-align-grid" style={{ columnGap: '12rem', padding: '3rem 6rem 12rem' }}>
      {(['start', 'center', 'end'] as const).map((align) => (
        <DemoMenu key={align} open align={align} label={`align ${align}`} variant="simple" />
      ))}
    </div>
  ),
};

/** Both triggers sit at the bottom edge. Left: `flip` and `shift` keep the menu visible. Right: both off, so it is cut off. */
export const FlipAndShift: Story = {
  render: () => (
    <>
      <div style={{ position: 'fixed', bottom: '1rem', left: '1rem' }}>
        <DemoMenu open side="bottom" label="flip + shift" variant="simple" />
      </div>
      <div style={{ position: 'fixed', bottom: '1rem', right: '1rem' }}>
        <DemoMenu open side="bottom" flip={false} shift={false} label="flip off, shift off" variant="simple" />
      </div>
    </>
  ),
};

function BoundaryDemo() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const area = { alignItems: 'end', paddingBottom: '0.75rem', height: '12rem' } as const;

  return (
    <div className="story-row-gap" style={{ justifyContent: 'center', padding: '3rem 1rem 8rem' }}>
      <div ref={setBox} className="story-hover-area" style={area}>
        <DemoMenu open side="bottom" label="boundary set" variant="simple" boundary={box ?? undefined} />
      </div>
      <div className="story-hover-area" style={area}>
        <DemoMenu open side="bottom" label="default boundary" variant="simple" />
      </div>
    </div>
  );
}

/** `boundary` limits where the menu may go. Left: it must stay inside the dashed area. Right: only the viewport applies. */
export const Boundary: Story = {
  render: () => <BoundaryDemo />,
};

/** Scroll the box until the button leaves it: with `hideWhenDetached` the menu goes with it. */
export const HideWhenDetached: Story = {
  render: () => (
    <div className="story-center">
      <div className="story-scrollbox story-scrollbox--tall">
        <div className="story-scrollbox-inner">
          <DemoMenu open hideWhenDetached side="right" label="Scroll me away" variant="simple" />
          <p className="story-note">Keep scrolling inside this box.</p>
        </div>
      </div>
    </div>
  ),
};

/** `strategy="fixed"` for an anchor inside a fixed container, such as a toolbar. */
export const FixedStrategy: Story = {
  render: () => (
    <>
      <div className="story-fixed-bar">
        <DemoMenu open strategy="fixed" label="Fixed toolbar" variant="simple" />
      </div>
      <div style={{ height: '120vh', paddingTop: '14rem' }}>
        <p className="story-note">Scroll the page: the toolbar and its menu stay in place.</p>
      </div>
    </>
  ),
};

function ContextMenuDemo() {
  const [open, setOpen] = useState(false);
  const [point, setPoint] = useState({ x: 0, y: 0 });
  const anchor = useMemo<VirtualElement>(
    () => ({
      getBoundingClientRect: () => DOMRect.fromRect({ x: point.x, y: point.y, width: 0, height: 0 }),
    }),
    [point],
  );

  return (
    <div className="story-center">
      <div
        className="story-context-area"
        data-testid="context-area"
        onContextMenu={(event) => {
          event.preventDefault();
          setPoint({ x: event.clientX, y: event.clientY });
          setOpen(true);
        }}
      >
        Right-click anywhere in this area
      </div>
      <PrxMenu.Root open={open} onOpenChange={(next) => setOpen(next)}>
        <PrxMenu.Portal>
          <PrxMenu.Positioner anchor={anchor} side="right" align="start">
            <PrxMenu.Popup>
              <PrxMenu.List aria-label="Row actions">
                <MenuContent variant="simple" />
              </PrxMenu.List>
            </PrxMenu.Popup>
          </PrxMenu.Positioner>
        </PrxMenu.Portal>
      </PrxMenu.Root>
    </div>
  );
}

/** No trigger: `anchor` on the Positioner takes any element, ref or virtual element, here the pointer position. */
export const ContextMenu: Story = {
  render: () => <ContextMenuDemo />,
};

/** `appendTo="self"` renders in place. Inside an element with a transform, `position: fixed` and offsets are scoped to it. */
export const AppendToSelf: Story = {
  render: () => (
    <div className="story-frame" style={{ height: '18rem' }}>
      <div className="story-frame-inner">
        <p className="story-note">
          <code>appendTo=&quot;self&quot;</code> mounts the menu next to the trigger instead of on the body.
        </p>
        <DemoMenu appendTo="self" defaultOpen variant="simple" />
      </div>
    </div>
  ),
};

/** A fixed header at z-index 1500. Root's `baseZIndex: 2000` keeps the menu above it; try 1000 to see it slip under. */
export const BaseZIndex: Story = {
  args: { defaultOpen: true, baseZIndex: 2000, side: 'top', sideOffset: 4 },
  render: (args) => {
    const [, updateArgs] = useArgs<DemoMenuProps>();
    return (
      <>
        <div className="story-fixed-bar" style={{ zIndex: 1500, height: '3.5rem' }}>
          <strong>Fixed header (z-index 1500)</strong>
        </div>
        <div style={{ paddingTop: '9rem' }}>
          <PlaygroundDemo args={args} updateArgs={updateArgs} />
        </div>
      </>
    );
  },
};

function CloseButton() {
  const { close } = usePrxMenu();
  return (
    <button type="button" className="story-btn" onClick={close}>
      Close the menu
    </button>
  );
}

/** `usePrxMenu()` gives custom content access to the menu, e.g. a button that closes it (reason `programmatic`). */
export const CustomContentWithHook: Story = {
  render: () => (
    <div className="story-center">
      <PrxMenu.Root defaultOpen>
        <PrxMenu.Trigger as={StoryButton}>Account</PrxMenu.Trigger>
        <PrxMenu.Portal>
          <PrxMenu.Positioner sideOffset={4}>
            <PrxMenu.Popup>
              <PrxMenu.List>
                <MenuContent variant="simple" />
              </PrxMenu.List>
              <div style={{ padding: '0.5rem' }}>
                <CloseButton />
              </div>
            </PrxMenu.Popup>
          </PrxMenu.Positioner>
        </PrxMenu.Portal>
      </PrxMenu.Root>
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/*  Styling                                                                    */
/* -------------------------------------------------------------------------- */

/** `unstyled` drops the default look of every part. The look below comes entirely from the story's own stylesheet. */
export const Unstyled: Story = {
  render: () => (
    <div className="story-center">
      <PrxMenu.Root unstyled defaultOpen>
        <PrxMenu.Trigger as={StoryButton}>Unstyled menu</PrxMenu.Trigger>
        <PrxMenu.Portal>
          <PrxMenu.Positioner sideOffset={6}>
            <PrxMenu.Popup className="custom-menu-popup">
              <PrxMenu.List>
                <PrxMenu.Group>
                  <PrxMenu.Label className="custom-menu-label">Account</PrxMenu.Label>
                  <PrxMenu.Item className="custom-menu-item" value="profile">
                    Profile
                  </PrxMenu.Item>
                  <PrxMenu.Item className="custom-menu-item" value="billing" disabled>
                    Billing
                  </PrxMenu.Item>
                </PrxMenu.Group>
                <PrxMenu.Separator className="custom-menu-separator" />
                <PrxMenu.Item className="custom-menu-item" value="signout">
                  Sign out
                </PrxMenu.Item>
              </PrxMenu.List>
            </PrxMenu.Popup>
          </PrxMenu.Positioner>
        </PrxMenu.Portal>
      </PrxMenu.Root>
    </div>
  ),
};

/* ---- themes -------------------------------------------------------------- */

export const LightTheme: Story = {
  args: { defaultOpen: true, popupClassName: 'story-w-40' },
  globals: { theme: 'light' },
};

export const DarkTheme: Story = {
  args: { defaultOpen: true, popupClassName: 'story-w-40' },
  globals: { theme: 'dark' },
};

/* -------------------------------------------------------------------------- */
/*  Interaction tests (Interactions panel and the test runner)                 */
/* -------------------------------------------------------------------------- */

const body = () => within(document.body);
const getTrigger = (canvasElement: HTMLElement, name = 'Account') => within(canvasElement).getByRole('button', { name });
const menuGone = () => waitFor(() => expect(body().queryByRole('menu')).not.toBeInTheDocument());

/** Opens the menu from the keyboard and returns its first item. */
async function openWithKeyboard() {
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  const first = await body().findByRole('menuitem', { name: 'Profile' });
  await waitFor(() => expect(first).toHaveFocus());
  return first;
}

export const OpensOnClickWithMenuSemantics: Story = {
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    const menu = await body().findByRole('menu', { name: 'Account' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveAttribute('aria-controls', menu.id);
    await waitFor(() => expect(menu).toHaveFocus());
  },
};

export const GroupsAreLabelled: Story = {
  args: { defaultOpen: true },
  play: async () => {
    await expect(await body().findByRole('group', { name: 'My Account' })).toBeInTheDocument();
    await expect(body().getByRole('group', { name: 'Workspace' })).toBeInTheDocument();
    await expect(body().getAllByRole('separator')).toHaveLength(1);
  },
};

export const ClosesOnEscapeAndReturnsFocus: Story = {
  play: async ({ args, canvasElement }) => {
    await openWithKeyboard();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'escape'));
    await menuGone();
    await expect(getTrigger(canvasElement)).toHaveFocus();
  },
};

export const ClosesOnOutsidePress: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(getTrigger(canvasElement));
    await body().findByRole('menu');
    await userEvent.click(document.body);
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'outside'));
    await menuGone();
  },
};

export const ClosesOnTabAndReturnsToTrigger: Story = {
  play: async ({ args, canvasElement }) => {
    await openWithKeyboard();
    await userEvent.tab();
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'keyboard'));
    await menuGone();
    await expect(getTrigger(canvasElement)).toHaveFocus();
  },
};

export const ArrowDownAndArrowUpOpenAtEitherEnd: Story = {
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    trigger.focus();
    await userEvent.keyboard('{ArrowUp}');
    const last = await body().findByRole('menuitem', { name: 'Sign out' });
    await waitFor(() => expect(last).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await menuGone();
    await userEvent.keyboard('{ArrowDown}');
    const first = await body().findByRole('menuitem', { name: 'Profile' });
    await waitFor(() => expect(first).toHaveFocus());
  },
};

export const ArrowKeysHomeAndEndMoveFocus: Story = {
  play: async () => {
    const profile = await openWithKeyboard();
    await userEvent.keyboard('{ArrowDown}');
    await expect(body().getByRole('menuitem', { name: 'Billing' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(body().getByRole('menuitem', { name: 'Sign out' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}'); // wraps
    await expect(profile).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}'); // wraps back
    await expect(body().getByRole('menuitem', { name: 'Sign out' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(profile).toHaveFocus();
  },
};

export const TypeaheadJumpsToMatchingItem: Story = {
  play: async () => {
    await openWithKeyboard();
    await userEvent.keyboard('s');
    await expect(body().getByRole('menuitem', { name: 'Settings' })).toHaveFocus();
    await userEvent.keyboard('s'); // same letter again: the next item that starts with it
    await expect(body().getByRole('menuitem', { name: 'Sign out' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await userEvent.keyboard('t');
    await expect(body().getByRole('menuitem', { name: 'Team' })).toHaveFocus();
  },
};

export const DisabledItemsAreSkipped: Story = {
  args: { variant: 'disabled' },
  play: async () => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const profile = await body().findByRole('menuitem', { name: 'Profile' });
    await waitFor(() => expect(profile).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(body().getByRole('menuitem', { name: 'Settings' })).toHaveFocus();
    await expect(body().getByRole('menuitem', { name: 'Billing' })).toHaveAttribute('aria-disabled', 'true');
  },
};

export const SelectsWithEnterAndClosesTheMenu: Story = {
  play: async ({ args, canvasElement }) => {
    await openWithKeyboard();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'billing' })));
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'select'));
    await menuGone();
    await expect(getTrigger(canvasElement)).toHaveFocus();
  },
};

export const SelectsWithClick: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(getTrigger(canvasElement));
    await userEvent.click(await body().findByRole('menuitem', { name: 'Settings' }));
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'settings' }));
    await menuGone();
  },
};

export const StaysOpenWhenCloseOnSelectIsFalse: Story = {
  args: { closeOnSelect: false },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(getTrigger(canvasElement));
    await userEvent.click(await body().findByRole('menuitem', { name: 'Profile' }));
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(body().getByRole('menu')).toBeInTheDocument();
  },
};

export const PreventDefaultKeepsTheMenuOpen: Story = {
  render: SelectionBehavior.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'event.preventDefault()' }));
    await userEvent.click(await body().findByRole('menuitem', { name: 'Keeps the menu open' }));
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(body().getByRole('menu')).toBeInTheDocument();
    await userEvent.click(body().getByRole('menuitem', { name: 'Closes as usual' }));
    await menuGone();
  },
};

export const CheckboxAndRadioItemsToggleAndStayOpen: Story = {
  args: { variant: 'checkable' },
  play: async ({ canvasElement }) => {
    await userEvent.click(getTrigger(canvasElement));
    const notifications = await body().findByRole('menuitemcheckbox', { name: 'Notifications' });
    await expect(notifications).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(notifications);
    await expect(notifications).toHaveAttribute('aria-checked', 'false');

    const dark = body().getByRole('menuitemradio', { name: 'Dark' });
    await expect(body().getByRole('menuitemradio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(dark);
    await expect(dark).toHaveAttribute('aria-checked', 'true');
    await expect(body().getByRole('menuitemradio', { name: 'Light' })).toHaveAttribute('aria-checked', 'false');
    await expect(body().getByRole('menu')).toBeInTheDocument();
  },
};

export const OpensOnHoverAndStaysWhilePointerIsOnTheMenu: Story = {
  args: { openOnHover: true, openDelay: 50, closeDelay: 50 },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await userEvent.hover(trigger);
    const menu = await body().findByRole('menu');
    await userEvent.hover(menu);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(body().getByRole('menu')).toBeInTheDocument();
    await userEvent.unhover(menu);
    await menuGone();
  },
};

export const ClickingAHoverOpenedMenuPinsIt: Story = {
  args: { openOnHover: true, openDelay: 50, closeDelay: 50 },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await userEvent.hover(trigger);
    await body().findByRole('menu');
    await userEvent.click(trigger);
    await userEvent.unhover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(body().getByRole('menu')).toBeInTheDocument();
  },
};

export const NotCompositeHasNoMenuRoles: Story = {
  args: { composite: false, variant: 'links', label: 'Docs' },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement, 'Docs');
    await expect(trigger).not.toHaveAttribute('aria-haspopup');
    await userEvent.click(trigger);
    const links = await body().findAllByRole('link');
    await expect(links).toHaveLength(3);
    await expect(body().queryByRole('menu')).not.toBeInTheDocument();
    links.forEach((link) => expect(link).toHaveAttribute('tabindex', '0'));
  },
};

export const FlipsWhenThereIsNoRoom: Story = {
  render: FlipAndShift.render,
  play: async () => {
    await waitFor(() => {
      expect(document.querySelector('.prx-menu-positioner')).toHaveAttribute('data-side', 'top');
    });
  },
};

export const ContextMenuOpensAtTheAnchor: Story = {
  render: () => <ContextMenuDemo />,
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByTestId('context-area');
    await userEvent.pointer({ keys: '[MouseRight]', target: area });
    const menu = await body().findByRole('menu', { name: 'Row actions' });
    await expect(menu).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await menuGone();
  },
};

export const UnstyledMarksEveryPart: Story = {
  render: Unstyled.render,
  play: async () => {
    const menu = await body().findByRole('menu');
    await expect(menu).toHaveAttribute('data-unstyled');
    await expect(menu.closest('.prx-menu-popup')).toHaveAttribute('data-unstyled');
    await expect(body().getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('data-unstyled');
    await expect(body().getByRole('separator')).toHaveAttribute('data-unstyled');
    await expect(body().getByRole('group', { name: 'Account' })).toHaveAttribute('data-unstyled');
  },
};
