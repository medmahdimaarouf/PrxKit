import { forwardRef, useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { VirtualElement } from '@floating-ui/dom';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  PrxTooltip,
  type PrxTooltipAlign,
  type PrxTooltipAnchor,
  type PrxTooltipBoundary,
  type PrxTooltipPlacement,
  type PrxTooltipRootProps,
  type PrxTooltipSide,
  type PrxTooltipStrategy,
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

function Tip({ title = 'Quick Tip', children }: { title?: string; children?: ReactNode }) {
  return (
    <>
      <div className="story-tip-title">{title}</div>
      <div className="story-tip-body">
        {children ?? 'You can use tooltips to display helpful information on hover.'}
      </div>
    </>
  );
}

interface DemoTooltipProps extends Omit<PrxTooltipRootProps, 'children'> {
  label?: string;
  title?: string;
  body?: ReactNode;
  showArrow?: boolean;
  side?: PrxTooltipSide;
  align?: PrxTooltipAlign;
  sideOffset?: number;
  alignOffset?: number;
  flip?: boolean;
  shift?: boolean;
  hideWhenDetached?: boolean;
  strategy?: PrxTooltipStrategy;
  autoZIndex?: boolean;
  baseZIndex?: number;
  boundary?: PrxTooltipBoundary;
  positionerAnchor?: PrxTooltipAnchor;
  onPlacementChange?: (placement: PrxTooltipPlacement) => void;
  popupClassName?: string;
  arrowClassName?: string;
}

/** One complete tooltip: Root, Trigger, Portal, Positioner, Popup and an optional Arrow. */
function DemoTooltip({
  label = 'Hover me',
  title,
  body,
  showArrow = true,
  side,
  align,
  sideOffset = 8,
  alignOffset,
  flip,
  shift,
  hideWhenDetached,
  strategy,
  autoZIndex,
  baseZIndex,
  boundary,
  positionerAnchor,
  onPlacementChange,
  popupClassName,
  arrowClassName,
  ...root
}: DemoTooltipProps) {
  return (
    <PrxTooltip.Root {...root}>
      <PrxTooltip.Trigger as={StoryButton} variant="outlined">
        {label}
      </PrxTooltip.Trigger>
      <PrxTooltip.Portal>
        <PrxTooltip.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          flip={flip}
          shift={shift}
          hideWhenDetached={hideWhenDetached}
          strategy={strategy}
          autoZIndex={autoZIndex}
          baseZIndex={baseZIndex}
          boundary={boundary}
          anchor={positionerAnchor}
          onPlacementChange={onPlacementChange}
        >
          <PrxTooltip.Popup className={popupClassName}>
            <Tip title={title}>{body}</Tip>
            {showArrow && <PrxTooltip.Arrow className={arrowClassName} />}
          </PrxTooltip.Popup>
        </PrxTooltip.Positioner>
      </PrxTooltip.Portal>
    </PrxTooltip.Root>
  );
}

/** A small tooltip around any trigger element. */
function SimpleTip({ trigger, text, ...root }: Omit<PrxTooltipRootProps, 'children'> & { trigger: ReactNode; text: ReactNode }) {
  return (
    <PrxTooltip.Root {...root}>
      {trigger}
      <PrxTooltip.Portal>
        <PrxTooltip.Positioner sideOffset={8}>
          <PrxTooltip.Popup>
            {text}
            <PrxTooltip.Arrow />
          </PrxTooltip.Popup>
        </PrxTooltip.Positioner>
      </PrxTooltip.Portal>
    </PrxTooltip.Root>
  );
}

/* -------------------------------------------------------------------------- */
/*  Meta                                                                       */
/* -------------------------------------------------------------------------- */

interface PlaygroundArgs extends DemoTooltipProps {
  managerOpenDelay?: number;
  managerCloseDelay?: number;
  managerTimeout?: number;
  managerUnstyled?: boolean;
}

type UpdatePlaygroundArgs = (updatedArgs: Partial<PlaygroundArgs>) => void;

interface PlaygroundDemoProps {
  args: PlaygroundArgs;
  updateArgs: UpdatePlaygroundArgs;
}

/** Keeps Controls and the tooltip in sync. When `open` is set in args the tooltip is controlled. */
function PlaygroundDemo({ args, updateArgs }: PlaygroundDemoProps) {
  const { managerOpenDelay, managerCloseDelay, managerTimeout, managerUnstyled, ...demo } = args;
  void managerOpenDelay;
  void managerCloseDelay;
  void managerTimeout;
  void managerUnstyled;
  const controlled = demo.open !== undefined;

  return (
    <div className="story-center">
      <DemoTooltip
        {...demo}
        onOpenChange={(open, reason) => {
          demo.onOpenChange?.(open, reason);
          if (controlled) updateArgs({ open });
        }}
      />
    </div>
  );
}

const SIDES = ['top', 'right', 'bottom', 'left'];
const ALIGNS = ['start', 'center', 'end'];

const meta = {
  title: 'Overlay/Tooltip',
  component: PrxTooltip.Root,
  decorators: [withPrxTheme],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A small popup that describes its trigger on hover and keyboard focus. Compose it from `Manager`, `Root`, `Trigger`, `Portal`, `Positioner`, `Popup` and `Arrow`.',
      },
    },
  },
  args: {
    disabled: false,
    openDelay: 600,
    closeDelay: 100,
    interactive: false,
    unstyled: false,
    showArrow: true,
    side: 'top',
    align: 'center',
    sideOffset: 8,
    alignOffset: 0,
    flip: true,
    shift: true,
    hideWhenDetached: false,
    strategy: 'absolute',
    autoZIndex: true,
    baseZIndex: 1100,
    onOpenChange: fn(),
    onExitComplete: fn(),
    onPlacementChange: fn(),
  },
  argTypes: {
    /* Root */
    open: {
      control: 'boolean',
      description: 'Controls visibility. Leave it unset for an uncontrolled tooltip.',
      table: { category: 'Root: state', type: { summary: 'boolean' } },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Initial visibility when uncontrolled.',
      table: { category: 'Root: state', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'A disabled tooltip never opens, and closes if it is open.',
      table: { category: 'Root: state', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    openDelay: {
      control: { type: 'number', step: 100 },
      description: 'Milliseconds the pointer must rest on the trigger. Keyboard focus opens it immediately.',
      table: { category: 'Root: timing', type: { summary: 'number' }, defaultValue: { summary: '600' } },
    },
    closeDelay: {
      control: { type: 'number', step: 50 },
      description: 'Milliseconds before it closes after the pointer leaves.',
      table: { category: 'Root: timing', type: { summary: 'number' }, defaultValue: { summary: '100' } },
    },
    interactive: {
      control: 'boolean',
      description: 'The pointer can move onto the tooltip without closing it.',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    unstyled: {
      control: 'boolean',
      description: 'Removes the default styling of the popup and arrow.',
      table: { category: 'Root: behavior', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    anchor: { control: false, table: { category: 'Root: behavior', type: { summary: 'Element | VirtualElement | ref' } } },
    onOpenChange: {
      control: false,
      description: 'Called with the requested state and the reason: hover, focus, press, escape or manager.',
      table: { category: 'Events', type: { summary: '(open, reason) => void' } },
    },
    onExitComplete: {
      control: false,
      description: 'Called after the closing animation has finished and the tooltip is removed.',
      table: { category: 'Events', type: { summary: '() => void' } },
    },
    /* Positioner */
    side: {
      control: 'inline-radio',
      options: SIDES,
      description: 'Preferred side of the anchor.',
      table: { category: 'Positioner', type: { summary: "'top' | 'right' | 'bottom' | 'left'" }, defaultValue: { summary: "'top'" } },
    },
    align: {
      control: 'inline-radio',
      options: ALIGNS,
      description: 'Alignment along that side.',
      table: { category: 'Positioner', type: { summary: "'start' | 'center' | 'end'" }, defaultValue: { summary: "'center'" } },
    },
    sideOffset: {
      control: { type: 'number', step: 2 },
      description: 'Distance in px between anchor and tooltip.',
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
      description: 'Hide the tooltip when the anchor scrolls out of view.',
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
    autoZIndex: {
      control: 'boolean',
      description: 'Stack above other tooltips, starting from `baseZIndex`.',
      table: { category: 'Positioner: stacking', type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    baseZIndex: {
      control: { type: 'number', step: 100 },
      description: 'Base z-index.',
      table: { category: 'Positioner: stacking', type: { summary: 'number' }, defaultValue: { summary: '1100' } },
    },
    onPlacementChange: {
      control: false,
      description: 'Called when the final placement changes, e.g. after a flip.',
      table: { category: 'Events', type: { summary: '({ side, align }) => void' } },
    },
    /* Story controls */
    showArrow: {
      control: 'boolean',
      description: 'Story control: render `<PrxTooltip.Arrow />` inside the popup.',
      table: { category: 'Composition', type: { summary: 'boolean' } },
    },
    label: { control: 'text', table: { category: 'Composition' } },
    title: { control: 'text', table: { category: 'Composition' } },
    body: { control: 'text', table: { category: 'Composition' } },
    managerOpenDelay: { control: false, table: { disable: true } },
    managerCloseDelay: { control: false, table: { disable: true } },
    managerTimeout: { control: false, table: { disable: true } },
    managerUnstyled: { control: false, table: { disable: true } },
    popupClassName: { control: false, table: { disable: true } },
    arrowClassName: { control: false, table: { disable: true } },
    children: { control: false, table: { disable: true } },
  },
  render: (args) => {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    return <PlaygroundDemo args={args} updateArgs={updateArgs} />;
  },
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/*  Basics                                                                     */
/* -------------------------------------------------------------------------- */

/** Hover or focus the button. Every option is wired to a control. */
export const Playground: Story = {};

/** `defaultOpen`: starts visible and then behaves like any uncontrolled tooltip. */
export const DefaultOpen: Story = {
  args: { defaultOpen: true },
};

/** `disabled`: never opens. Toggle it in Controls to see an open tooltip close. */
export const Disabled: Story = {
  args: { disabled: true },
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('none yet');

  return (
    <div className="story-stack">
      <div className="story-actions">
        <button type="button" className="story-btn" onClick={() => setOpen(true)}>
          Show tooltip
        </button>
        <button type="button" className="story-btn" onClick={() => setOpen(false)}>
          Hide tooltip
        </button>
      </div>
      <div className="story-center" style={{ minHeight: '8rem' }}>
        <DemoTooltip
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

/** `open` with `onOpenChange`: you own the state. Hover, focus and Escape all report a reason. */
export const Controlled: Story = {
  render: () => <ControlledDemo />,
};

/* -------------------------------------------------------------------------- */
/*  Placement                                                                  */
/* -------------------------------------------------------------------------- */

/** `side` places the tooltip on any side of the trigger. */
export const Sides: Story = {
  render: () => (
    <div className="story-cross">
      {(['top', 'left', 'right', 'bottom'] as const).map((side) => (
        <DemoTooltip key={side} open side={side} label={side} title={`side="${side}"`} body="Placed on this side." />
      ))}
    </div>
  ),
};

/** `align` positions the tooltip along that side: the start, centre or end of the trigger. */
export const Alignments: Story = {
  render: () => (
    <div className="story-align-grid">
      {(['start', 'center', 'end'] as const).map((align) => (
        <DemoTooltip key={align} open align={align} label={`align ${align}`} title={`align="${align}"`} body="Along the side." />
      ))}
    </div>
  ),
};

/** `sideOffset` moves the tooltip away from the trigger, `alignOffset` slides it along the side. */
export const Offsets: Story = {
  render: () => (
    <div className="story-align-grid">
      <DemoTooltip open sideOffset={4} label="sideOffset 4" title="sideOffset 4" body="Close to the trigger." />
      <DemoTooltip open sideOffset={24} label="sideOffset 24" title="sideOffset 24" body="Further away." />
      <DemoTooltip open sideOffset={8} alignOffset={24} label="alignOffset 24" title="alignOffset 24" body="Slid along the side." />
    </div>
  ),
};

/** The arrow follows the anchor, even when `shift` moves the tooltip sideways. Remove it by leaving out `PrxTooltip.Arrow`. */
export const WithoutArrow: Story = {
  args: { open: true, showArrow: false },
};

/* ---- collisions ---------------------------------------------------------- */

/** Both triggers sit at the top edge. Left: `flip` and `shift` keep the tooltip visible. Right: both off, so it is cut off. */
export const FlipAndShift: Story = {
  render: () => (
    <div className="story-edge-top">
      <DemoTooltip open side="top" label="flip + shift" title="Flipped below" body="No room above, so it moved to the bottom." />
      <DemoTooltip
        open
        side="top"
        flip={false}
        shift={false}
        label="flip off, shift off"
        title="Cut off"
        body="No room above, and it is not allowed to move."
      />
    </div>
  ),
};

function BoundaryDemo() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const area = { alignItems: 'start', paddingTop: '0.75rem' } as const;

  return (
    <div className="story-row-gap" style={{ justifyContent: 'center', padding: '3rem 1rem' }}>
      <div ref={setBox} className="story-hover-area" style={area}>
        <DemoTooltip open side="top" label="boundary set" title="Stays in the box" body="Flipped inside the dashed area." boundary={box ?? undefined} />
      </div>
      <div className="story-hover-area" style={area}>
        <DemoTooltip open side="top" label="default boundary" title="Leaves the box" body="Only the viewport limits it." />
      </div>
    </div>
  );
}

/** `boundary` limits where the tooltip may go. Left: it must stay inside the dashed area. Right: only the viewport applies. */
export const Boundary: Story = {
  render: () => <BoundaryDemo />,
};

/** Scroll the box until the button leaves it: with `hideWhenDetached` the tooltip goes with it. */
export const HideWhenDetached: Story = {
  render: () => (
    <div className="story-center">
      <div className="story-scrollbox">
        <div className="story-scrollbox-inner">
          <DemoTooltip open hideWhenDetached side="right" label="Scroll me away" title="Attached" body="Hidden once the button is out of view." />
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
        <DemoTooltip open strategy="fixed" side="bottom" label="Fixed toolbar" title="strategy: fixed" body="Stays with its fixed anchor." />
      </div>
      <div style={{ height: '120vh', paddingTop: '5rem' }}>
        <p className="story-note">Scroll the page: the toolbar and its tooltip stay in place.</p>
      </div>
    </>
  ),
};

/* ---- anchors ------------------------------------------------------------- */

function CustomAnchorDemo() {
  const rootDot = useRef<HTMLSpanElement>(null);
  const positionerDot = useRef<HTMLSpanElement>(null);

  return (
    <div className="story-row-gap" style={{ padding: '4rem 2rem', justifyContent: 'center' }}>
      <PrxTooltip.Root anchor={rootDot}>
        <PrxTooltip.Trigger as={StoryButton}>Root anchor</PrxTooltip.Trigger>
        <PrxTooltip.Portal>
          <PrxTooltip.Positioner sideOffset={10}>
            <PrxTooltip.Popup>
              <Tip title="Anchored to the dot">Set with `anchor` on Root.</Tip>
              <PrxTooltip.Arrow />
            </PrxTooltip.Popup>
          </PrxTooltip.Positioner>
        </PrxTooltip.Portal>
      </PrxTooltip.Root>
      <span ref={rootDot} className="story-dot" />

      <PrxTooltip.Root>
        <PrxTooltip.Trigger as={StoryButton}>Positioner anchor</PrxTooltip.Trigger>
        <PrxTooltip.Portal>
          <PrxTooltip.Positioner sideOffset={10} anchor={positionerDot}>
            <PrxTooltip.Popup>
              <Tip title="Anchored to the dot">Set with `anchor` on Positioner.</Tip>
              <PrxTooltip.Arrow />
            </PrxTooltip.Popup>
          </PrxTooltip.Positioner>
        </PrxTooltip.Portal>
      </PrxTooltip.Root>
      <span ref={positionerDot} className="story-dot" />
    </div>
  );
}

/** Hovering the button shows the tooltip next to the dot instead. `Positioner`'s `anchor` wins over `Root`'s. */
export const CustomAnchor: Story = {
  render: () => <CustomAnchorDemo />,
};

function FollowCursorDemo() {
  const [point, setPoint] = useState({ x: 0, y: 0 });
  const anchor = useMemo<VirtualElement>(
    () => ({
      getBoundingClientRect: () => DOMRect.fromRect({ x: point.x, y: point.y, width: 0, height: 0 }),
    }),
    [point],
  );

  return (
    <div className="story-center">
      <PrxTooltip.Root openDelay={0} closeDelay={0}>
        <PrxTooltip.Trigger
          as="div"
          className="story-hover-area"
          onPointerMove={(event: { clientX: number; clientY: number }) => setPoint({ x: event.clientX, y: event.clientY })}
        >
          Move the pointer over this area
        </PrxTooltip.Trigger>
        <PrxTooltip.Portal>
          <PrxTooltip.Positioner anchor={anchor} side="bottom" align="start" sideOffset={14}>
            <PrxTooltip.Popup>Following the cursor</PrxTooltip.Popup>
          </PrxTooltip.Positioner>
        </PrxTooltip.Portal>
      </PrxTooltip.Root>
    </div>
  );
}

/** A virtual anchor: any object with `getBoundingClientRect`, here the pointer position. */
export const FollowCursor: Story = {
  render: () => <FollowCursorDemo />,
};

/* ---- stacking ------------------------------------------------------------ */

/** A fixed header at z-index 1500. `baseZIndex: 2000` keeps the tooltip above it; try 1000 to see it slip underneath. */
export const BaseZIndex: Story = {
  args: { open: true, baseZIndex: 2000, side: 'top', label: 'Under the header', title: 'baseZIndex', body: 'Above the fixed header.' },
  render: (args) => {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    return (
      <>
        <div className="story-fixed-bar" style={{ zIndex: 1500, height: '3.5rem' }}>
          <strong>Fixed header (z-index 1500)</strong>
        </div>
        <div style={{ paddingTop: '4.5rem' }}>
          <PlaygroundDemo args={args} updateArgs={updateArgs} />
        </div>
      </>
    );
  },
};

/* -------------------------------------------------------------------------- */
/*  Timing and interaction                                                     */
/* -------------------------------------------------------------------------- */

/** `openDelay` and `closeDelay` per tooltip. Keyboard focus ignores `openDelay`. */
export const Delays: Story = {
  render: () => (
    <div className="story-row-gap" style={{ padding: '4rem 2rem', justifyContent: 'center' }}>
      <SimpleTip
        openDelay={0}
        closeDelay={0}
        trigger={<PrxTooltip.Trigger as={StoryButton}>No delay</PrxTooltip.Trigger>}
        text="openDelay 0, closeDelay 0"
      />
      <SimpleTip
        trigger={<PrxTooltip.Trigger as={StoryButton}>Defaults</PrxTooltip.Trigger>}
        text="openDelay 600, closeDelay 100"
      />
      <SimpleTip
        openDelay={1200}
        closeDelay={600}
        trigger={<PrxTooltip.Trigger as={StoryButton}>Slow</PrxTooltip.Trigger>}
        text="openDelay 1200, closeDelay 600"
      />
    </div>
  ),
};

/** `interactive`: move the pointer onto the tooltip to select text or use the link. Without it the tooltip closes as soon as you leave the trigger. */
export const Interactive: Story = {
  render: () => (
    <div className="story-row-gap" style={{ padding: '5rem 2rem', justifyContent: 'center' }}>
      <PrxTooltip.Root interactive>
        <PrxTooltip.Trigger as={StoryButton}>Interactive</PrxTooltip.Trigger>
        <PrxTooltip.Portal>
          <PrxTooltip.Positioner sideOffset={12}>
            <PrxTooltip.Popup>
              <Tip title="Retry policy">
                Failed runs retry 3 times. <a href="#retry-policy">Read the guide</a>
              </Tip>
              <PrxTooltip.Arrow />
            </PrxTooltip.Popup>
          </PrxTooltip.Positioner>
        </PrxTooltip.Portal>
      </PrxTooltip.Root>
      <SimpleTip
        trigger={<PrxTooltip.Trigger as={StoryButton}>Not interactive</PrxTooltip.Trigger>}
        text="Closes when you leave the trigger."
      />
    </div>
  ),
};

function EventsDemo() {
  const [log, setLog] = useState<string[]>([]);
  const push = (line: string) => setLog((current) => [...current.slice(-5), line]);

  return (
    <div className="story-stack" style={{ marginTop: '-1rem' }}>
      <DemoTooltip
        side="top"
        label="Hover me (flips below)"
        onOpenChange={(open, reason) => push(`onOpenChange(${open}, "${reason}")`)}
        onPlacementChange={({ side, align }) => push(`onPlacementChange({ side: "${side}", align: "${align}" })`)}
        onExitComplete={() => push('onExitComplete()')}
        openDelay={200}
      />
      <output className="story-output">{log.length ? log.join('\n') : 'Hover, focus or press the button.'}</output>
    </div>
  );
}

/** `onOpenChange`, `onPlacementChange` (the trigger sits at the top edge, so the tooltip flips) and `onExitComplete`. */
export const Events: Story = {
  render: () => <EventsDemo />,
};

/** `as` accepts an element name or a component. The component must forward its ref and spread props onto a DOM element. */
export const AsPolymorphic: Story = {
  render: () => (
    <div className="story-row-gap" style={{ padding: '4rem 2rem', justifyContent: 'center' }}>
      <SimpleTip trigger={<PrxTooltip.Trigger className="story-btn">Default button</PrxTooltip.Trigger>} text="A plain button" />
      <SimpleTip
        trigger={
          <PrxTooltip.Trigger as="span" tabIndex={0} className="story-btn">
            as=&quot;span&quot;
          </PrxTooltip.Trigger>
        }
        text="A focusable span"
      />
      <SimpleTip
        trigger={
          <PrxTooltip.Trigger as="a" href="#docs" className="story-btn">
            as=&quot;a&quot;
          </PrxTooltip.Trigger>
        }
        text="A link"
      />
      <SimpleTip
        trigger={
          <PrxTooltip.Trigger as={StoryButton} variant="filled">
            as={'{Button}'}
          </PrxTooltip.Trigger>
        }
        text="Your own component, with its own props"
      />
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/*  Manager                                                                    */
/* -------------------------------------------------------------------------- */

function ManagerDemo(args: PlaygroundArgs) {
  const { managerOpenDelay, managerCloseDelay, managerTimeout, managerUnstyled } = args;
  const trigger = (label: string) => (
    <PrxTooltip.Trigger as={StoryButton} variant="outlined">
      {label}
    </PrxTooltip.Trigger>
  );
  const popup = (title: string) => (
    <PrxTooltip.Portal>
      <PrxTooltip.Positioner sideOffset={8}>
        <PrxTooltip.Popup>
          <Tip title={title} />
          <PrxTooltip.Arrow />
        </PrxTooltip.Popup>
      </PrxTooltip.Positioner>
    </PrxTooltip.Portal>
  );

  return (
    <div className="story-center">
      <PrxTooltip.Manager
        openDelay={managerOpenDelay}
        closeDelay={managerCloseDelay}
        timeout={managerTimeout}
        unstyled={managerUnstyled}
      >
        <div className="story-row-gap">
          <PrxTooltip.Root>
            {trigger('Hover me')}
            {popup('Quick Tip')}
          </PrxTooltip.Root>
          <PrxTooltip.Root>
            {trigger('Hover me 2')}
            {popup('Quick Tip 2')}
          </PrxTooltip.Root>
          <PrxTooltip.Root>
            {trigger('Hover me 3')}
            {popup('Quick Tip 3')}
          </PrxTooltip.Root>
        </div>
      </PrxTooltip.Manager>
    </div>
  );
}

const managerArgTypes = {
  managerOpenDelay: {
    control: { type: 'number', step: 100 },
    description: 'Manager: default `openDelay` for every tooltip inside.',
    table: { category: 'Manager', type: { summary: 'number' } },
  },
  managerCloseDelay: {
    control: { type: 'number', step: 50 },
    description: 'Manager: default `closeDelay` for every tooltip inside.',
    table: { category: 'Manager', type: { summary: 'number' } },
  },
  managerTimeout: {
    control: { type: 'number', step: 100 },
    description: 'Manager: after a tooltip closes, the next one opens with no delay for this many ms.',
    table: { category: 'Manager', type: { summary: 'number' }, defaultValue: { summary: '400' } },
  },
  managerUnstyled: {
    control: 'boolean',
    description: 'Manager: default `unstyled` for every tooltip inside.',
    table: { category: 'Manager', type: { summary: 'boolean' } },
  },
};

/**
 * Tooltips inside a `Manager` share their delays. Rest on the first button, then move to the next:
 * its tooltip opens at once and the previous one closes. Wait longer than `timeout` and the delay returns.
 */
export const Manager: Story = {
  args: { managerOpenDelay: 500, managerCloseDelay: 100, managerTimeout: 600, managerUnstyled: undefined },
  argTypes: managerArgTypes,
  render: (args:any) => <ManagerDemo {...args} />,
};

/** A tooltip's own `openDelay` wins over the Manager's. */
export const ManagerWithOverrides: Story = {
  render: () => (
    <div className="story-center">
      <PrxTooltip.Manager openDelay={800}>
        <div className="story-row-gap">
          <SimpleTip
            trigger={<PrxTooltip.Trigger as={StoryButton}>Manager default (800 ms)</PrxTooltip.Trigger>}
            text="Waits for the Manager's openDelay"
          />
          <SimpleTip
            openDelay={0}
            trigger={<PrxTooltip.Trigger as={StoryButton}>Own openDelay (0 ms)</PrxTooltip.Trigger>}
            text="Its own openDelay wins"
          />
        </div>
      </PrxTooltip.Manager>
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/*  Styling                                                                    */
/* -------------------------------------------------------------------------- */

/** `unstyled` drops the default popup and arrow styling. The look below comes entirely from the story's own stylesheet. */
export const Unstyled: Story = {
  args: { open: true, unstyled: true, popupClassName: 'custom-tooltip-popup', arrowClassName: 'custom-tooltip-arrow' },
};

/** `unstyled` on a `Manager` is the default for every tooltip inside. */
export const UnstyledViaManager: Story = {
  render: () => (
    <div className="story-center">
      <PrxTooltip.Manager unstyled>
        <PrxTooltip.Root open>
          <PrxTooltip.Trigger as={StoryButton}>Unstyled by the Manager</PrxTooltip.Trigger>
          <PrxTooltip.Portal>
            <PrxTooltip.Positioner sideOffset={10}>
              <PrxTooltip.Popup className="custom-tooltip-popup">
                Styled by you
                <PrxTooltip.Arrow className="custom-tooltip-arrow" />
              </PrxTooltip.Popup>
            </PrxTooltip.Positioner>
          </PrxTooltip.Portal>
        </PrxTooltip.Root>
      </PrxTooltip.Manager>
    </div>
  ),
};

/* ---- themes -------------------------------------------------------------- */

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

const body = () => within(document.body);
const getTrigger = (canvasElement: HTMLElement, name = 'Hover me') => within(canvasElement).getByRole('button', { name });
const tooltipGone = () => waitFor(() => expect(body().queryByRole('tooltip')).not.toBeInTheDocument());

export const ShowsAfterOpenDelay: Story = {
  args: { openDelay: 200 },
  play: async ({ canvasElement }) => {
    await userEvent.hover(getTrigger(canvasElement));
    await expect(body().queryByRole('tooltip')).not.toBeInTheDocument();
    await expect(await body().findByRole('tooltip')).toHaveTextContent('Quick Tip');
  },
};

export const HidesWhenPointerLeaves: Story = {
  args: { openDelay: 50, closeDelay: 50 },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await userEvent.hover(trigger);
    await body().findByRole('tooltip');
    await userEvent.unhover(trigger);
    await tooltipGone();
  },
};

export const ShowsOnKeyboardFocusWithoutDelay: Story = {
  args: { openDelay: 5000 },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(getTrigger(canvasElement)).toHaveFocus();
    await body().findByRole('tooltip', {}, { timeout: 500 });
  },
};

export const ClosesOnEscape: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.tab();
    await body().findByRole('tooltip', {}, { timeout: 500 });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'escape'));
    await tooltipGone();
    await expect(getTrigger(canvasElement)).toHaveFocus();
  },
};

export const ClosesWhenTriggerIsPressed: Story = {
  args: { openDelay: 50 },
  play: async ({ args, canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await userEvent.hover(trigger);
    await body().findByRole('tooltip');
    await userEvent.click(trigger);
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'press'));
    await tooltipGone();
  },
};

export const DescribesTheTrigger: Story = {
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await expect(trigger).not.toHaveAttribute('aria-describedby');
    await userEvent.tab();
    const tooltip = await body().findByRole('tooltip', {}, { timeout: 500 });
    await expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
    await expect(trigger).toHaveAccessibleDescription(/Quick Tip/);
  },
};

export const DisabledNeverOpens: Story = {
  args: { disabled: true, openDelay: 20 },
  play: async ({ canvasElement }) => {
    await userEvent.hover(getTrigger(canvasElement));
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(body().queryByRole('tooltip')).not.toBeInTheDocument();
  },
};

export const DefaultOpenIsVisible: Story = {
  args: { defaultOpen: true },
  play: async () => {
    await expect(await body().findByRole('tooltip')).toBeVisible();
  },
};

export const InteractiveStaysOpenOverTheTooltip: Story = {
  render: Interactive.render,
  play: async ({ canvasElement }) => {
    await userEvent.hover(getTrigger(canvasElement, 'Interactive'));
    const tooltip = await body().findByRole('tooltip', {}, { timeout: 1500 });
    await userEvent.hover(tooltip);
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(body().getByRole('tooltip')).toBeInTheDocument();
    await userEvent.unhover(tooltip);
    await tooltipGone();
  },
};

export const ReportsOpenChangeAndExitComplete: Story = {
  args: { openDelay: 50, closeDelay: 50 },
  play: async ({ args, canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await userEvent.hover(trigger);
    await body().findByRole('tooltip');
    await expect(args.onOpenChange).toHaveBeenCalledWith(true, 'hover');
    await userEvent.unhover(trigger);
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'hover'));
    await waitFor(() => expect(args.onExitComplete).toHaveBeenCalledTimes(1));
  },
};

export const ManagerOpensNextTooltipInstantly: Story = {
  args: { managerOpenDelay: 300, managerCloseDelay: 50, managerTimeout: 1000 },
  argTypes: managerArgTypes,
  render: (args) => <ManagerDemo {...args} />,
  play: async ({ canvasElement }) => {
    await userEvent.hover(getTrigger(canvasElement, 'Hover me'));
    await body().findByText('Quick Tip', {}, { timeout: 1500 });
    // well under the 300 ms openDelay: the group is warm
    await userEvent.hover(getTrigger(canvasElement, 'Hover me 2'));
    await body().findByText('Quick Tip 2', {}, { timeout: 200 });
    await waitFor(() => expect(body().getAllByRole('tooltip')).toHaveLength(1));
  },
};

export const FlipsWhenThereIsNoRoom: Story = {
  render: FlipAndShift.render,
  play: async () => {
    await waitFor(() => {
      const positioner = document.querySelector('.prx-tooltip-positioner');
      expect(positioner).toHaveAttribute('data-side', 'bottom');
    });
  },
};

export const UnstyledMarksPopupAndArrow: Story = {
  args: { open: true, unstyled: true },
  play: async () => {
    const tooltip = await body().findByRole('tooltip');
    await expect(tooltip).toHaveAttribute('data-unstyled');
    await expect(tooltip.querySelector('.prx-tooltip-arrow')).toHaveAttribute('data-unstyled');
  },
};

export const UnstyledCascadesFromManager: Story = {
  render: UnstyledViaManager.render,
  play: async () => {
    await expect(await body().findByRole('tooltip')).toHaveAttribute('data-unstyled');
  },
};

export const RendersTriggerAsTheGivenElement: Story = {
  render: AsPolymorphic.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Default button' }).tagName).toBe('BUTTON');
    await expect(canvas.getByText('as="span"').tagName).toBe('SPAN');
    await expect(canvas.getByRole('link', { name: 'as="a"' })).toHaveAttribute('href', '#docs');
    await expect(canvas.getByRole('button', { name: 'as={Button}' })).toHaveClass('story-btn--primary');
  },
};
