import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip as flipMiddleware,
  hide as hideMiddleware,
  offset as offsetMiddleware,
  shift as shiftMiddleware,
  type Boundary,
  type Middleware,
  type Placement,
  type VirtualElement,
} from '@floating-ui/dom';
import { IconCheck, IconPointFilled } from '@tabler/icons-react';
import {
  createContext,
  createElement,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnimationEvent as ReactAnimationEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type FocusEvent as ReactFocusEvent,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import './prx-menu.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxMenuSide = 'top' | 'right' | 'bottom' | 'left';
export type PrxMenuAlign = 'start' | 'center' | 'end';
export type PrxMenuStrategy = 'absolute' | 'fixed';
export type PrxMenuAppendTo = 'self' | 'body';

/**
 * Why the menu asked to open or close:
 * - `trigger`: the trigger was pressed
 * - `hover`: the pointer entered or left (`openOnHover`)
 * - `keyboard`: Tab (closes) or an arrow key on the trigger
 * - `select`: an item was selected and `closeOnSelect` applied
 * - `escape`: Escape was pressed
 * - `outside`: the pointer was pressed outside the menu
 * - `blur`: focus moved somewhere outside the menu
 * - `programmatic`: `usePrxMenu().close()` or `setOpen()` was called
 */
export type PrxMenuOpenChangeReason =
  | 'trigger'
  | 'hover'
  | 'keyboard'
  | 'select'
  | 'escape'
  | 'outside'
  | 'blur'
  | 'programmatic';

export interface PrxMenuPlacement {
  side: PrxMenuSide;
  align: PrxMenuAlign;
}

type ElementRef = { readonly current: Element | null };
type HTMLElementRef = { readonly current: HTMLElement | null };

/** An element, a ref to one, or a virtual element (anything with `getBoundingClientRect`, e.g. a click position). */
export type PrxMenuAnchor = Element | VirtualElement | ElementRef | null;
/** An element, several elements, a ref, or `'clippingAncestors'` (the default). */
export type PrxMenuBoundary = Element | Element[] | ElementRef | 'clippingAncestors';

/** Passed to `onSelect`, on `Root` and on each item. */
export interface PrxMenuSelectEvent {
  /** The `value` of the item, if it has one. */
  value: string | undefined;
  /** The item element. */
  element: HTMLElement;
  /** The click that selected the item. Keyboard selection (Enter, Space) is reported as a click too. */
  originalEvent: ReactMouseEvent<HTMLElement>;
  /** True once `preventDefault()` was called. */
  readonly defaultPrevented: boolean;
  /** Keep the menu open, whatever `closeOnSelect` says. */
  preventDefault: () => void;
}

export interface PrxMenuRootProps {
  /** Controls visibility. Leave it unset to let the menu manage its own state. */
  open?: boolean;
  /** Initial visibility when `open` is not provided. @default false */
  defaultOpen?: boolean;
  /** Called with the requested state and the reason whenever the menu asks to open or close. */
  onOpenChange?: (open: boolean, reason: PrxMenuOpenChangeReason) => void;
  /**
   * `true` (default): a menu in the WAI-ARIA sense. `role="menu"`, arrow keys, Home/End and typeahead move
   * between items, and the whole menu is one tab stop.
   * `false`: a disclosure. No menu roles, no arrow-key handling; items are ordinary tab stops and Tab moves
   * through them. Use it for a list of links or buttons.
   * @default true
   */
  composite?: boolean;
  /** `body` renders in a portal on `document.body`. `self` renders in place. @default 'body' */
  appendTo?: PrxMenuAppendTo;
  /** Default `baseZIndex` for the positioner. @default 1050 */
  baseZIndex?: number;
  /** Default `autoZIndex` for the positioner. @default true */
  autoZIndex?: boolean;
  /** `tabIndex` of the menu list (the focus target when the menu opens by pointer). `-1` keeps it out of the tab order. @default -1 */
  tabIndex?: number;
  /** Milliseconds the pointer must rest on the trigger before `openOnHover` opens the menu. @default 100 */
  openDelay?: number;
  /** Milliseconds before a menu opened by hover closes after the pointer leaves. @default 0 */
  closeDelay?: number;
  /** Also open when the trigger is hovered. A menu opened this way closes again when the pointer leaves, unless the trigger was clicked. @default false */
  openOnHover?: boolean;
  /**
   * Selecting an item closes the menu. Checkbox and radio items stay open unless they set their own
   * `closeOnSelect`. @default true
   */
  closeOnSelect?: boolean;
  /** Removes the default styling of every part. Positioning still works. @default false */
  unstyled?: boolean;
  /** Called when any item is selected, after the item's own `onSelect`. */
  onSelect?: (event: PrxMenuSelectEvent) => void;
  children?: ReactNode;
}

export interface PrxMenuPortalProps {
  /** Where to mount when `appendTo` is `body`. @default document.body */
  container?: HTMLElement | null;
  children?: ReactNode;
}

export interface PrxMenuPositionerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Preferred side of the anchor. May change if there is no room and `flip` is on. @default 'bottom' */
  side?: PrxMenuSide;
  /** Alignment along that side. @default 'start' */
  align?: PrxMenuAlign;
  /** Distance (px) between the anchor and the menu. @default 0 */
  sideOffset?: number;
  /** Shift (px) along the alignment axis. @default 0 */
  alignOffset?: number;
  /** Move to the opposite side when there is no room. @default true */
  flip?: boolean;
  /** Slide along the side to stay inside the boundary. @default true */
  shift?: boolean;
  /** Hide the menu when the anchor scrolls out of view. @default false */
  hideWhenDetached?: boolean;
  /** CSS positioning strategy. Use `fixed` when the anchor is in a fixed container. @default 'absolute' */
  strategy?: PrxMenuStrategy;
  /** Area the menu must stay inside. @default 'clippingAncestors' */
  boundary?: PrxMenuBoundary;
  /** Anchor override. Defaults to the trigger. */
  anchor?: PrxMenuAnchor;
  /** Advanced: the arrow element, when it is not a `PrxMenu.Arrow`. */
  arrow?: HTMLElement | HTMLElementRef | null;
  /** Stack above other menus, starting from `baseZIndex`. Defaults to `Root`'s `autoZIndex`. */
  autoZIndex?: boolean;
  /** Base z-index. Defaults to `Root`'s `baseZIndex`. */
  baseZIndex?: number;
  /** Removes the default motion of the menu. Positioning still works. */
  unstyled?: boolean;
  /** Called when the final placement changes, e.g. after a flip. */
  onPlacementChange?: (placement: PrxMenuPlacement) => void;
  children?: ReactNode;
}

interface UnstyledProp {
  /** Overrides the `unstyled` inherited from `Root`. */
  unstyled?: boolean;
}

export type PrxMenuPopupProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;
export type PrxMenuArrowProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;
export type PrxMenuListProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;
export type PrxMenuGroupProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;
export type PrxMenuLabelProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;
export type PrxMenuSeparatorProps = HTMLAttributes<HTMLDivElement> & UnstyledProp;

interface ItemBehaviorProps {
  /** Not selectable and skipped by keyboard navigation. */
  disabled?: boolean;
  /** Identifies the item in `onSelect`. Required on a `RadioItem`. */
  value?: string;
  /** Text used by typeahead, when it differs from the item's text. */
  label?: string;
  /** Overrides `Root`'s `closeOnSelect` for this item. */
  closeOnSelect?: boolean;
  /** Called when the item is selected (click, Enter or Space). */
  onSelect?: (event: PrxMenuSelectEvent) => void;
}

type ItemOwnProps<T extends ElementType> = ItemBehaviorProps & UnstyledProp & { as?: T; children?: ReactNode };

/** Props of `PrxMenu.Item`: its own, plus those of the element or component passed as `as` (default `div`). */
export type PrxMenuItemProps<T extends ElementType = 'div'> = ItemOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof ItemOwnProps<T>>;

type ToggleItemBase = Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> &
  ItemBehaviorProps &
  UnstyledProp & {
    /** Replaces the default check or dot. `false` removes the indicator. */
    indicator?: ReactNode | false;
    children?: ReactNode;
  };

export interface PrxMenuCheckboxItemProps extends ToggleItemBase {
  /** Controlled state. Use with `onCheckedChange`. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new checked state. */
  onCheckedChange?: (checked: boolean) => void;
}

export interface PrxMenuRadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>, UnstyledProp {
  /** Controlled value. Use with `onValueChange`. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the `value` of the item that was selected. */
  onValueChange?: (value: string) => void;
}

export interface PrxMenuRadioItemProps extends ToggleItemBase {
  /** The value this item represents in its `RadioGroup`. */
  value: string;
}

type TriggerOwnProps<T extends ElementType> = { as?: T; children?: ReactNode };

/** Props of `PrxMenu.Trigger`: its own, plus those of the element or component passed as `as`. */
export type PrxMenuTriggerProps<T extends ElementType = 'button'> = TriggerOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TriggerOwnProps<T>>;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DEFAULT_OPEN_DELAY = 100;
const DEFAULT_CLOSE_DELAY = 0;
const DEFAULT_BASE_Z_INDEX = 1050;
const EXIT_FALLBACK_MS = 500;
const TYPEAHEAD_RESET_MS = 500;
const COLLISION_PADDING = 4;
const ARROW_EDGE_PADDING = 8;
const ITEM_SELECTOR = '[data-prx-menu-item]:not([data-disabled])';

const STATIC_SIDE: Record<PrxMenuSide, PrxMenuSide> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

function isRef(value: unknown): value is { readonly current: Element | null } {
  return typeof value === 'object' && value !== null && 'current' in value;
}

function resolveAnchor(anchor: PrxMenuAnchor | undefined): Element | VirtualElement | null {
  if (!anchor) return null;
  return isRef(anchor) ? anchor.current : anchor;
}

function resolveElement(value: HTMLElement | HTMLElementRef | null | undefined): HTMLElement | null {
  if (!value) return null;
  return isRef(value) ? (value.current as HTMLElement | null) : value;
}

function resolveBoundary(boundary: PrxMenuBoundary | undefined): Boundary | undefined {
  if (!boundary) return undefined;
  if (typeof boundary === 'string' || Array.isArray(boundary)) return boundary;
  if (isRef(boundary)) return boundary.current ?? undefined;
  return boundary;
}

function toPlacement(side: PrxMenuSide, align: PrxMenuAlign): Placement {
  return align === 'center' ? side : (`${side}-${align}` as Placement);
}

function fromPlacement(placement: Placement): PrxMenuPlacement {
  const [side, align] = placement.split('-') as [PrxMenuSide, PrxMenuAlign | undefined];
  return { side, align: align ?? 'center' };
}

function getItems(list: HTMLElement | null): HTMLElement[] {
  return list ? Array.from(list.querySelectorAll<HTMLElement>(ITEM_SELECTOR)) : [];
}

function createSelectEvent(
  value: string | undefined,
  element: HTMLElement,
  originalEvent: ReactMouseEvent<HTMLElement>,
): PrxMenuSelectEvent {
  let prevented = false;
  return {
    value,
    element,
    originalEvent,
    get defaultPrevented() {
      return prevented;
    },
    preventDefault() {
      prevented = true;
    },
  };
}

/* ---- z-index stack: later menus sit above earlier ones ------------------- */

interface StackEntry {
  id: string;
  zIndex: number;
}

const menuStack: StackEntry[] = [];

function pushMenu(id: string, baseZIndex: number, auto: boolean): number {
  const top = menuStack[menuStack.length - 1];
  const zIndex = auto && top ? Math.max(baseZIndex, top.zIndex + 1) : baseZIndex;
  menuStack.push({ id, zIndex });
  return zIndex;
}

function removeMenu(id: string) {
  const index = menuStack.findIndex((entry) => entry.id === id);
  if (index > -1) menuStack.splice(index, 1);
}

/* -------------------------------------------------------------------------- */
/*  Contexts                                                                   */
/* -------------------------------------------------------------------------- */

type OpenVia = 'pointer' | 'keyboard-first' | 'keyboard-last' | 'hover';

interface PrxMenuContextValue {
  open: boolean;
  mounted: boolean;
  composite: boolean;
  appendTo: PrxMenuAppendTo;
  baseZIndex: number;
  autoZIndex: boolean;
  tabIndex: number;
  closeOnSelect: boolean;
  openOnHover: boolean;
  unstyled: boolean;

  triggerId: string;
  listId: string;
  triggerRef: { current: Element | null };
  positionerRef: { current: HTMLElement | null };
  listRef: { current: HTMLElement | null };
  arrowRef: { current: HTMLElement | null };
  openViaRef: { current: OpenVia };
  typeaheadRef: { current: { text: string; timer: number | undefined } };

  close: (reason: PrxMenuOpenChangeReason) => void;
  setOpen: (open: boolean, reason?: PrxMenuOpenChangeReason) => void;
  toggleFromTrigger: (fromKeyboard: boolean) => void;
  openFromKeyboard: (which: 'first' | 'last') => void;
  hoverOpen: () => void;
  hoverClose: () => void;
  cancelHoverClose: () => void;
  emitSelect: (event: PrxMenuSelectEvent) => void;
  handleExited: () => void;
}

const PrxMenuContext = createContext<PrxMenuContextValue | null>(null);

function useMenuContext(consumer: string): PrxMenuContextValue {
  const context = useContext(PrxMenuContext);
  if (!context) throw new Error(`${consumer} must be rendered inside <PrxMenu.Root>.`);
  return context;
}

/**
 * Access the menu from anywhere inside `<PrxMenu.Root>`, e.g. custom content that should close it.
 *
 * ```tsx
 * const { close } = usePrxMenu();
 * ```
 */
export function usePrxMenu() {
  const { open, setOpen, close } = useMenuContext('usePrxMenu');
  return useMemo(
    () => ({ open, setOpen: (next: boolean) => setOpen(next, 'programmatic'), close: () => close('programmatic') }),
    [open, setOpen, close],
  );
}

const PrxMenuPlacementContext = createContext<PrxMenuPlacement>({ side: 'bottom', align: 'start' });

interface GroupContextValue {
  labelId: string;
  registerLabel: (present: boolean) => void;
}
const PrxMenuGroupContext = createContext<GroupContextValue | null>(null);

interface RadioGroupContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
}
const PrxMenuRadioGroupContext = createContext<RadioGroupContextValue | null>(null);

/* -------------------------------------------------------------------------- */
/*  Root                                                                       */
/* -------------------------------------------------------------------------- */

type TimerKey = 'open' | 'close';

/** Holds the state, timing and keyboard coordination of one menu. Renders no element. */
function PrxMenuRoot({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  composite = true,
  appendTo = 'body',
  baseZIndex = DEFAULT_BASE_Z_INDEX,
  autoZIndex = true,
  tabIndex = -1,
  openDelay = DEFAULT_OPEN_DELAY,
  closeDelay = DEFAULT_CLOSE_DELAY,
  openOnHover = false,
  closeOnSelect = true,
  unstyled = false,
  onSelect,
  children,
}: PrxMenuRootProps) {
  const id = useId();
  const triggerRef = useRef<Element | null>(null);
  const positionerRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const arrowRef = useRef<HTMLElement | null>(null);
  const openViaRef = useRef<OpenVia>('pointer');
  const openedByHoverRef = useRef(false);
  const lastCloseReason = useRef<PrxMenuOpenChangeReason>('trigger');
  const typeaheadRef = useRef<{ text: string; timer: number | undefined }>({ text: '', timer: undefined });

  const isControlled = openProp !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = isControlled ? openProp : innerOpen;

  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  // Derived during render so the menu never unmounts for a frame before its exit animation plays.
  if (open !== prevOpen) {
    setPrevOpen(open);
    setExiting(!open);
  }
  const mounted = open || exiting;

  const latest = useRef({ open, isControlled, openDelay, closeDelay, openOnHover, onOpenChange, onSelect, closeOnSelect });
  useEffect(() => {
    latest.current = { open, isControlled, openDelay, closeDelay, openOnHover, onOpenChange, onSelect, closeOnSelect };
  });

  const timers = useRef<Partial<Record<TimerKey, number>>>({});
  const clearTimer = useCallback((key: TimerKey) => {
    window.clearTimeout(timers.current[key]);
    timers.current[key] = undefined;
  }, []);

  const commit = useCallback((next: boolean, reason: PrxMenuOpenChangeReason) => {
    const current = latest.current;
    if (next === current.open) return;
    if (!next) lastCloseReason.current = reason;
    if (!current.isControlled) {
      current.open = next; // avoids a duplicate request in the same tick
      setInnerOpen(next);
    }
    current.onOpenChange?.(next, reason);
  }, []);

  const setOpen = useCallback(
    (next: boolean, reason: PrxMenuOpenChangeReason = 'programmatic') => {
      clearTimer('open');
      clearTimer('close');
      if (next) openViaRef.current = 'pointer';
      commit(next, reason);
    },
    [clearTimer, commit],
  );

  const close = useCallback(
    (reason: PrxMenuOpenChangeReason) => {
      clearTimer('open');
      clearTimer('close');
      openedByHoverRef.current = false;
      commit(false, reason);
    },
    [clearTimer, commit],
  );

  const toggleFromTrigger = useCallback(
    (fromKeyboard: boolean) => {
      clearTimer('open');
      clearTimer('close');
      if (latest.current.open) {
        if (openedByHoverRef.current) {
          openedByHoverRef.current = false; // pressing a hover-opened menu keeps it open
          return;
        }
        commit(false, 'trigger');
        return;
      }
      openViaRef.current = fromKeyboard ? 'keyboard-first' : 'pointer';
      commit(true, 'trigger');
    },
    [clearTimer, commit],
  );

  const openFromKeyboard = useCallback(
    (which: 'first' | 'last') => {
      if (latest.current.open) {
        const items = getItems(listRef.current);
        (which === 'last' ? items[items.length - 1] : items[0])?.focus({ preventScroll: false });
        return;
      }
      clearTimer('open');
      clearTimer('close');
      openViaRef.current = which === 'last' ? 'keyboard-last' : 'keyboard-first';
      commit(true, 'keyboard');
    },
    [clearTimer, commit],
  );

  // Hover timers always use setTimeout (even with a 0 delay) so a pointer crossing from the
  // trigger to the menu can cancel the close before it happens.
  const hoverOpen = useCallback(() => {
    const current = latest.current;
    if (!current.openOnHover) return;
    clearTimer('close');
    if (current.open) return;
    clearTimer('open');
    timers.current.open = window.setTimeout(() => {
      openViaRef.current = 'hover';
      openedByHoverRef.current = true;
      commit(true, 'hover');
    }, current.openDelay);
  }, [clearTimer, commit]);

  const hoverClose = useCallback(() => {
    const current = latest.current;
    if (!current.openOnHover) return;
    clearTimer('open');
    if (!current.open || !openedByHoverRef.current) return;
    clearTimer('close');
    timers.current.close = window.setTimeout(() => {
      openedByHoverRef.current = false;
      commit(false, 'hover');
    }, current.closeDelay);
  }, [clearTimer, commit]);

  const cancelHoverClose = useCallback(() => clearTimer('close'), [clearTimer]);

  const emitSelect = useCallback((event: PrxMenuSelectEvent) => latest.current.onSelect?.(event), []);
  const handleExited = useCallback(() => setExiting(false), []);

  useEffect(
    () => () => {
      window.clearTimeout(timers.current.open);
      window.clearTimeout(timers.current.close);
      window.clearTimeout(typeaheadRef.current.timer);
    },
    [],
  );

  // Escape closes the menu. Capturing and preventing default keeps a surrounding dialog or drawer open.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      close('escape');
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open, close]);

  // A press anywhere outside the menu and its trigger closes it (and still reaches what was pressed).
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (positionerRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close('outside');
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open, close]);

  // Focus returns to the trigger when the menu closes, unless the person pressed elsewhere.
  useEffect(() => {
    if (!open) return undefined;
    return () => {
      if (lastCloseReason.current === 'outside') return;
      const active = document.activeElement;
      const focusWasInside = !active || active === document.body || !!positionerRef.current?.contains(active);
      const trigger = triggerRef.current;
      if (focusWasInside && trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setExiting(false), EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  const context = useMemo<PrxMenuContextValue>(
    () => ({
      open,
      mounted,
      composite,
      appendTo,
      baseZIndex,
      autoZIndex,
      tabIndex,
      closeOnSelect,
      openOnHover,
      unstyled,
      triggerId: `${id}-trigger`,
      listId: `${id}-list`,
      triggerRef,
      positionerRef,
      listRef,
      arrowRef,
      openViaRef,
      typeaheadRef,
      close,
      setOpen,
      toggleFromTrigger,
      openFromKeyboard,
      hoverOpen,
      hoverClose,
      cancelHoverClose,
      emitSelect,
      handleExited,
    }),
    [
      open,
      mounted,
      composite,
      appendTo,
      baseZIndex,
      autoZIndex,
      tabIndex,
      closeOnSelect,
      openOnHover,
      unstyled,
      id,
      close,
      setOpen,
      toggleFromTrigger,
      openFromKeyboard,
      hoverOpen,
      hoverClose,
      cancelHoverClose,
      emitSelect,
      handleExited,
    ],
  );

  return <PrxMenuContext.Provider value={context}>{children}</PrxMenuContext.Provider>;
}
PrxMenuRoot.displayName = 'PrxMenu.Root';

/* -------------------------------------------------------------------------- */
/*  Trigger                                                                    */
/* -------------------------------------------------------------------------- */

interface TriggerInternalProps {
  as?: ElementType;
  children?: ReactNode;
  id?: string;
  onClick?: (event: ReactMouseEvent<Element>) => void;
  onKeyDown?: (event: ReactKeyboardEvent<Element>) => void;
  onPointerEnter?: (event: ReactPointerEvent<Element>) => void;
  onPointerLeave?: (event: ReactPointerEvent<Element>) => void;
  [key: string]: unknown;
}

function TriggerImpl(
  { as: Component = 'button', children, id, onClick, onKeyDown, onPointerEnter, onPointerLeave, ...rest }: TriggerInternalProps,
  forwardedRef: ForwardedRef<Element>,
) {
  const context = useMenuContext('<PrxMenu.Trigger>');
  const { open, composite, listId, triggerId, triggerRef } = context;

  const setRefs = useCallback(
    (node: Element | null) => {
      triggerRef.current = node;
      assignRef(forwardedRef, node);
    },
    [triggerRef, forwardedRef],
  );

  return createElement(
    Component,
    {
      ...rest,
      ref: setRefs,
      id: id ?? triggerId,
      'aria-haspopup': composite ? 'menu' : undefined,
      'aria-expanded': open,
      'aria-controls': open ? listId : undefined,
      'data-state': open ? 'open' : 'closed',
      'data-prx-menu-trigger': '',
      onClick: (event: ReactMouseEvent<Element>) => {
        onClick?.(event);
        // detail 0 means the click came from the keyboard (Enter or Space on a button)
        if (!event.defaultPrevented) context.toggleFromTrigger(event.detail === 0);
      },
      onKeyDown: (event: ReactKeyboardEvent<Element>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !composite) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          context.openFromKeyboard(event.key === 'ArrowUp' ? 'last' : 'first');
        }
      },
      onPointerEnter: (event: ReactPointerEvent<Element>) => {
        onPointerEnter?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') context.hoverOpen();
      },
      onPointerLeave: (event: ReactPointerEvent<Element>) => {
        onPointerLeave?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') context.hoverClose();
      },
    },
    children,
  );
}

/**
 * Opens and closes the menu. Renders a `<button>`, or whatever you pass as `as`: an element name or a
 * component (`as={Button}`), which then receives the extra props. The component must forward its `ref` and
 * spread unknown props onto a DOM element.
 */
const PrxMenuTrigger = forwardRef(TriggerImpl) as unknown as (<T extends ElementType = 'button'>(
  props: PrxMenuTriggerProps<T> & { ref?: Ref<Element> },
) => ReactElement | null) & { displayName?: string };
PrxMenuTrigger.displayName = 'PrxMenu.Trigger';

/* -------------------------------------------------------------------------- */
/*  Portal                                                                     */
/* -------------------------------------------------------------------------- */

/** Mounts its children while the menu is open and during its exit animation, in a portal or in place (`appendTo`). */
function PrxMenuPortal({ container, children }: PrxMenuPortalProps) {
  const { mounted, appendTo } = useMenuContext('<PrxMenu.Portal>');
  const [isClient, setIsClient] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !mounted) return null;
  return appendTo === 'self' ? <>{children}</> : createPortal(children, container ?? document.body);
}
PrxMenuPortal.displayName = 'PrxMenu.Portal';

/* -------------------------------------------------------------------------- */
/*  Positioner                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The element that is placed next to the anchor. Coordinates are applied directly to the DOM, so
 * scrolling and resizing never re-render React.
 */
const PrxMenuPositioner = forwardRef<HTMLDivElement, PrxMenuPositionerProps>(function PrxMenuPositioner(
  {
    side = 'bottom',
    align = 'start',
    sideOffset = 0,
    alignOffset = 0,
    flip = true,
    shift = true,
    hideWhenDetached = false,
    strategy = 'absolute',
    boundary,
    anchor,
    arrow,
    autoZIndex,
    baseZIndex,
    unstyled,
    onPlacementChange,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onBlur,
    children,
    ...rest
  },
  forwardedRef,
) {
  const context = useMenuContext('<PrxMenu.Positioner>');
  const { open, openOnHover, triggerRef, positionerRef, arrowRef, cancelHoverClose, hoverClose, close } = context;

  const resolvedAutoZIndex = autoZIndex ?? context.autoZIndex;
  const resolvedBaseZIndex = baseZIndex ?? context.baseZIndex;

  const id = useId();
  const [placement, setPlacement] = useState<PrxMenuPlacement>({ side, align });
  const placementRef = useRef(placement);
  const [zIndex, setZIndex] = useState(resolvedBaseZIndex);

  const onPlacementChangeRef = useRef(onPlacementChange);
  useEffect(() => {
    onPlacementChangeRef.current = onPlacementChange;
  });

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      positionerRef.current = node;
      assignRef(forwardedRef, node);
    },
    [positionerRef, forwardedRef],
  );

  useIsomorphicLayoutEffect(() => {
    setZIndex(pushMenu(id, resolvedBaseZIndex, resolvedAutoZIndex));
    return () => removeMenu(id);
  }, [id, resolvedBaseZIndex, resolvedAutoZIndex]);

  useIsomorphicLayoutEffect(() => {
    const floating = positionerRef.current;
    const reference = resolveAnchor(anchor) ?? triggerRef.current;
    if (!floating || !reference) return undefined;

    const arrowElement = resolveElement(arrow) ?? arrowRef.current;
    const resolvedBoundary = resolveBoundary(boundary);
    let cancelled = false;

    const update = () => {
      const middleware: Middleware[] = [offsetMiddleware({ mainAxis: sideOffset, crossAxis: alignOffset })];
      if (flip) middleware.push(flipMiddleware({ boundary: resolvedBoundary, padding: COLLISION_PADDING }));
      if (shift) middleware.push(shiftMiddleware({ boundary: resolvedBoundary, padding: COLLISION_PADDING }));
      if (arrowElement) middleware.push(arrowMiddleware({ element: arrowElement, padding: ARROW_EDGE_PADDING }));
      if (hideWhenDetached) {
        middleware.push(hideMiddleware({ boundary: resolvedBoundary, strategy: 'referenceHidden' }));
      }

      computePosition(reference, floating, { placement: toPlacement(side, align), strategy, middleware }).then((data) => {
        if (cancelled) return;
        const final = fromPlacement(data.placement);

        Object.assign(floating.style, {
          position: data.strategy,
          left: '0px',
          top: '0px',
          transform: `translate(${Math.round(data.x)}px, ${Math.round(data.y)}px)`,
          opacity: '',
          visibility: hideWhenDetached && data.middlewareData.hide?.referenceHidden ? 'hidden' : 'visible',
        });

        if (arrowElement && data.middlewareData.arrow) {
          const { x, y } = data.middlewareData.arrow;
          Object.assign(arrowElement.style, {
            left: x != null ? `${x}px` : '',
            top: y != null ? `${y}px` : '',
            right: '',
            bottom: '',
            [STATIC_SIDE[final.side]]: 'calc(var(--prx-menu-arrow-size, 0.5rem) / -2)',
          });
        }

        const previous = placementRef.current;
        if (previous.side !== final.side || previous.align !== final.align) {
          placementRef.current = final;
          setPlacement(final);
          onPlacementChangeRef.current?.(final);
        }
      });
    };

    // re-positions on scroll, resize, anchor/menu size changes and layout shifts
    const stop = autoUpdate(reference, floating, update);
    return () => {
      cancelled = true;
      stop();
    };
  }, [
    anchor,
    arrow,
    boundary,
    side,
    align,
    sideOffset,
    alignOffset,
    flip,
    shift,
    hideWhenDetached,
    strategy,
    positionerRef,
    triggerRef,
    arrowRef,
  ]);

  const isUnstyled = unstyled ?? context.unstyled;

  return (
    <PrxMenuPlacementContext.Provider value={placement}>
      <div
        {...rest}
        ref={setRefs}
        className={cx('prx-menu-positioner', className)}
        style={
          {
            // transparent (but focusable) until the first position has been computed
            position: strategy,
            top: 0,
            left: 0,
            opacity: 0,
            zIndex,
            '--prx-menu-side-offset': `${sideOffset}px`,
            ...style,
          } as CSSProperties
        }
        data-state={open ? 'open' : 'closed'}
        data-side={placement.side}
        data-align={placement.align}
        data-hover={openOnHover ? '' : undefined}
        data-unstyled={isUnstyled ? '' : undefined}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType !== 'touch') cancelHoverClose();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (event.pointerType !== 'touch') hoverClose();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget as Node | null;
          if (!next || event.currentTarget.contains(next) || triggerRef.current?.contains(next)) return;
          close('blur');
        }}
      >
        {children}
      </div>
    </PrxMenuPlacementContext.Provider>
  );
});
PrxMenuPositioner.displayName = 'PrxMenu.Positioner';

/* -------------------------------------------------------------------------- */
/*  Popup, Arrow                                                               */
/* -------------------------------------------------------------------------- */

/** The visible surface of the menu. */
const PrxMenuPopup = forwardRef<HTMLDivElement, PrxMenuPopupProps>(function PrxMenuPopup(
  { className, unstyled, onAnimationEnd, children, ...rest },
  ref,
) {
  const context = useMenuContext('<PrxMenu.Popup>');
  const placement = useContext(PrxMenuPlacementContext);

  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLDivElement>) => {
    onAnimationEnd?.(event);
    if (event.target === event.currentTarget && !context.open) context.handleExited();
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('prx-menu-popup', className)}
      data-state={context.open ? 'open' : 'closed'}
      data-side={placement.side}
      data-align={placement.align}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
});
PrxMenuPopup.displayName = 'PrxMenu.Popup';

/** A pointer towards the anchor. Place it inside the `Popup`. It is positioned for you. */
const PrxMenuArrow = forwardRef<HTMLDivElement, PrxMenuArrowProps>(function PrxMenuArrow(
  { className, style, unstyled, ...rest },
  forwardedRef,
) {
  const context = useMenuContext('<PrxMenu.Arrow>');
  const placement = useContext(PrxMenuPlacementContext);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      context.arrowRef.current = node;
      assignRef(forwardedRef, node);
    },
    [context.arrowRef, forwardedRef],
  );

  return (
    <div
      aria-hidden="true"
      {...rest}
      ref={setRefs}
      className={cx('prx-menu-arrow', className)}
      style={{ position: 'absolute', ...style }}
      data-side={placement.side}
      data-align={placement.align}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
    />
  );
});
PrxMenuArrow.displayName = 'PrxMenu.Arrow';

/* -------------------------------------------------------------------------- */
/*  List: keyboard navigation                                                  */
/* -------------------------------------------------------------------------- */

function moveFocus(list: HTMLElement, delta: 1 | -1) {
  const items = getItems(list);
  if (items.length === 0) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  const next = current === -1 ? (delta > 0 ? 0 : items.length - 1) : (current + delta + items.length) % items.length;
  items[next].focus();
}

function itemText(item: HTMLElement): string {
  return (item.getAttribute('data-prx-menu-label') ?? item.textContent ?? '').trim().toLowerCase();
}

/** Returns true when the key was used for typeahead. */
function handleTypeahead(
  event: ReactKeyboardEvent<HTMLElement>,
  list: HTMLElement,
  state: { text: string; timer: number | undefined },
): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return false;
  if (event.key === ' ' && state.text === '') return false; // Space selects when no search is in progress

  event.preventDefault();
  window.clearTimeout(state.timer);
  state.text += event.key.toLowerCase();
  state.timer = window.setTimeout(() => {
    state.text = '';
  }, TYPEAHEAD_RESET_MS);

  const items = getItems(list);
  const current = items.indexOf(document.activeElement as HTMLElement);
  const ordered = current === -1 ? items : [...items.slice(current + 1), ...items.slice(0, current + 1)];
  // pressing the same letter repeatedly cycles through the items that start with it
  const repeated = [...state.text].every((char) => char === state.text[0]);
  const query = repeated ? state.text[0] : state.text;
  ordered.find((item) => itemText(item).startsWith(query))?.focus();
  return true;
}

/**
 * The list of items. With `composite` it is `role="menu"`: arrow keys, Home, End and typeahead move
 * between items, Tab closes the menu, and focus lands here (or on an item) when the menu opens.
 */
const PrxMenuList = forwardRef<HTMLDivElement, PrxMenuListProps>(function PrxMenuList(
  { className, unstyled, onKeyDown, children, ...rest },
  forwardedRef,
) {
  const context = useMenuContext('<PrxMenu.List>');
  const { open, composite, listId, listRef, tabIndex, triggerRef, typeaheadRef, openViaRef } = context;

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      assignRef(forwardedRef, node);
    },
    [listRef, forwardedRef],
  );

  // On open: keyboard opens focus an item, pointer opens focus the list. Hover opens move no focus.
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const via = openViaRef.current;
    if (!list || via === 'hover') return;
    if (via === 'keyboard-first' || via === 'keyboard-last') {
      const items = getItems(list);
      const target = via === 'keyboard-last' ? items[items.length - 1] : items[0];
      (target ?? list).focus({ preventScroll: true });
    } else {
      list.focus({ preventScroll: true });
    }
  }, [open, listRef, openViaRef]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !composite || !event.currentTarget.contains(event.target as Node)) return;
    const list = event.currentTarget;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(list, 1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(list, -1);
        return;
      case 'Home':
      case 'End': {
        event.preventDefault();
        const items = getItems(list);
        items[event.key === 'Home' ? 0 : items.length - 1]?.focus();
        return;
      }
      case 'Tab':
        // a portal sits at the end of the document, so Tab cannot continue from here: close and go back
        event.preventDefault();
        context.close('keyboard');
        return;
      default:
        handleTypeahead(event, list, typeaheadRef.current);
    }
  };

  const trigger = triggerRef.current;

  return (
    <div
      {...(composite ? { role: 'menu', 'aria-orientation': 'vertical' as const } : {})}
      aria-labelledby={trigger?.id || undefined}
      tabIndex={tabIndex}
      {...rest}
      ref={setRefs}
      id={listId}
      className={cx('prx-menu-list', className)}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
});
PrxMenuList.displayName = 'PrxMenu.List';

/* -------------------------------------------------------------------------- */
/*  Group, Label, Separator                                                    */
/* -------------------------------------------------------------------------- */

interface GroupImplProps extends HTMLAttributes<HTMLDivElement>, UnstyledProp {
  extraClassName?: string;
}

const GroupImpl = forwardRef<HTMLDivElement, GroupImplProps>(function GroupImpl(
  { className, extraClassName, unstyled, children, ...rest },
  ref,
) {
  const context = useMenuContext('<PrxMenu.Group>');
  const labelId = `${useId()}-label`;
  const [hasLabel, setHasLabel] = useState(false);
  const value = useMemo<GroupContextValue>(() => ({ labelId, registerLabel: setHasLabel }), [labelId]);

  return (
    <PrxMenuGroupContext.Provider value={value}>
      <div
        role="group"
        aria-labelledby={hasLabel ? labelId : undefined}
        {...rest}
        ref={ref}
        className={cx('prx-menu-group', extraClassName, className)}
        data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
      >
        {children}
      </div>
    </PrxMenuGroupContext.Provider>
  );
});

/** Groups related items. Named by the `Label` inside it. */
const PrxMenuGroup = forwardRef<HTMLDivElement, PrxMenuGroupProps>(function PrxMenuGroup(props, ref) {
  return <GroupImpl {...props} ref={ref} />;
});
PrxMenuGroup.displayName = 'PrxMenu.Group';

/** A heading for a `Group`. Not focusable. */
const PrxMenuLabel = forwardRef<HTMLDivElement, PrxMenuLabelProps>(function PrxMenuLabel(
  { className, unstyled, ...rest },
  ref,
) {
  const context = useMenuContext('<PrxMenu.Label>');
  const group = useContext(PrxMenuGroupContext);

  useEffect(() => {
    group?.registerLabel(true);
    return () => group?.registerLabel(false);
  }, [group]);

  return (
    <div
      {...rest}
      ref={ref}
      id={group?.labelId}
      className={cx('prx-menu-label', className)}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
    />
  );
});
PrxMenuLabel.displayName = 'PrxMenu.Label';

/** A line between groups. */
const PrxMenuSeparator = forwardRef<HTMLDivElement, PrxMenuSeparatorProps>(function PrxMenuSeparator(
  { className, unstyled, ...rest },
  ref,
) {
  const context = useMenuContext('<PrxMenu.Separator>');
  return (
    <div
      role="separator"
      {...rest}
      ref={ref}
      className={cx('prx-menu-separator', className)}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
    />
  );
});
PrxMenuSeparator.displayName = 'PrxMenu.Separator';

/* -------------------------------------------------------------------------- */
/*  Items                                                                      */
/* -------------------------------------------------------------------------- */

type ItemKind = 'item' | 'checkbox' | 'radio';

interface ItemBaseProps {
  as?: ElementType;
  kind: ItemKind;
  disabled?: boolean;
  value?: string;
  label?: string;
  closeOnSelect?: boolean;
  unstyled?: boolean;
  checked?: boolean;
  indicator?: ReactNode | false;
  className?: string;
  children?: ReactNode;
  onSelect?: (event: PrxMenuSelectEvent) => void;
  /** Runs when the item is selected, before `onSelect`: toggles checkbox and radio state. */
  onActivate?: () => void;
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: ReactKeyboardEvent<HTMLElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: ReactPointerEvent<HTMLElement>) => void;
  onFocus?: (event: ReactFocusEvent<HTMLElement>) => void;
  onBlur?: (event: ReactFocusEvent<HTMLElement>) => void;
  [key: string]: unknown;
}

const ROLES: Record<boolean, Record<ItemKind, string | undefined>> = {
  true: { item: 'menuitem', checkbox: 'menuitemcheckbox', radio: 'menuitemradio' },
  false: { item: undefined, checkbox: 'checkbox', radio: 'radio' },
};

const ItemBase = forwardRef<HTMLElement, ItemBaseProps>(function ItemBase(
  {
    as: Component = 'div',
    kind,
    disabled = false,
    value,
    label,
    closeOnSelect,
    unstyled,
    checked,
    indicator,
    className,
    children,
    onSelect,
    onActivate,
    onClick,
    onKeyDown,
    onPointerMove,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const context = useMenuContext('<PrxMenu.Item>');
  const { composite } = context;
  const [highlighted, setHighlighted] = useState(false);
  const isToggle = kind !== 'item';

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (disabled) {
      event.preventDefault(); // e.g. a disabled link must not navigate
      return;
    }
    if (event.defaultPrevented) return;

    onActivate?.();
    const selectEvent = createSelectEvent(value, event.currentTarget, event);
    onSelect?.(selectEvent);
    context.emitSelect(selectEvent);

    const shouldClose = closeOnSelect ?? (isToggle ? false : context.closeOnSelect);
    if (shouldClose && !selectEvent.defaultPrevented) context.close('select');
  };

  // Enter and Space select, like a click. Space is part of a typeahead search while one is in progress.
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || (event.key !== 'Enter' && event.key !== ' ')) return;
    if (event.key === ' ' && context.typeaheadRef.current.text !== '') return;
    event.preventDefault();
    event.currentTarget.click();
  };

  // Pointer movement highlights (focuses) the item; leaving returns focus to the list.
  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    if (event.defaultPrevented || disabled || !composite || event.pointerType === 'touch') return;
    if (document.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerLeave?.(event);
    if (composite && document.activeElement === event.currentTarget) {
      context.listRef.current?.focus({ preventScroll: true });
    }
  };

  const toggleIndicator =
    isToggle && indicator !== false ? (
      <span className="prx-menu-item-indicator" aria-hidden="true" data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}>
        {checked && (indicator ?? (kind === 'radio' ? <IconPointFilled size={14} /> : <IconCheck size={14} stroke={2.5} />))}
      </span>
    ) : null;

  return createElement(
    Component,
    {
      role: ROLES[composite][kind],
      ...rest,
      ref,
      tabIndex: composite ? -1 : 0,
      className: cx('prx-menu-item', className),
      'aria-disabled': disabled || undefined,
      'aria-checked': isToggle ? !!checked : undefined,
      'data-prx-menu-item': '',
      'data-kind': kind,
      'data-disabled': disabled ? '' : undefined,
      'data-checked': isToggle && checked ? '' : undefined,
      'data-highlighted': highlighted ? '' : undefined,
      'data-unstyled': (unstyled ?? context.unstyled) ? '' : undefined,
      'data-prx-menu-label': label,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
      onFocus: (event: ReactFocusEvent<HTMLElement>) => {
        onFocus?.(event);
        setHighlighted(true);
      },
      onBlur: (event: ReactFocusEvent<HTMLElement>) => {
        onBlur?.(event);
        setHighlighted(false);
      },
    },
    toggleIndicator,
    children,
  );
});

/**
 * A selectable item. Renders a `div`; pass `as` for a link or your own component (`as="a" href="…"`).
 * Selecting it (click, Enter or Space) calls `onSelect`, then closes the menu unless `closeOnSelect` says otherwise.
 */
const PrxMenuItem = forwardRef(function PrxMenuItem(props: ItemOwnProps<ElementType> & Record<string, unknown>, ref: ForwardedRef<HTMLElement>) {
  return <ItemBase {...(props as ItemBaseProps)} kind="item" ref={ref} />;
}) as unknown as (<T extends ElementType = 'div'>(props: PrxMenuItemProps<T> & { ref?: Ref<HTMLElement> }) => ReactElement | null) & {
  displayName?: string;
};
PrxMenuItem.displayName = 'PrxMenu.Item';

/** An item that is on or off. Stays open when selected, unless it sets `closeOnSelect`. */
const PrxMenuCheckboxItem = forwardRef<HTMLDivElement, PrxMenuCheckboxItemProps>(function PrxMenuCheckboxItem(
  { checked: checkedProp, defaultChecked = false, onCheckedChange, ...rest },
  ref,
) {
  const controlled = checkedProp !== undefined;
  const [inner, setInner] = useState(defaultChecked);
  const checked = controlled ? checkedProp : inner;

  return (
    <ItemBase
      {...(rest as ItemBaseProps)}
      kind="checkbox"
      checked={checked}
      onActivate={() => {
        const next = !checked;
        if (!controlled) setInner(next);
        onCheckedChange?.(next);
      }}
      ref={ref as ForwardedRef<HTMLElement>}
    />
  );
});
PrxMenuCheckboxItem.displayName = 'PrxMenu.CheckboxItem';

/** Groups `RadioItem`s so that exactly one is selected. */
const PrxMenuRadioGroup = forwardRef<HTMLDivElement, PrxMenuRadioGroupProps>(function PrxMenuRadioGroup(
  { value: valueProp, defaultValue, onValueChange, className, ...rest },
  ref,
) {
  const controlled = valueProp !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ? valueProp : inner;

  const context = useMemo<RadioGroupContextValue>(
    () => ({
      value,
      setValue: (next) => {
        if (!controlled) setInner(next);
        onValueChange?.(next);
      },
    }),
    [value, controlled, onValueChange],
  );

  return (
    <PrxMenuRadioGroupContext.Provider value={context}>
      <GroupImpl {...rest} ref={ref} className={className} extraClassName="prx-menu-radio-group" />
    </PrxMenuRadioGroupContext.Provider>
  );
});
PrxMenuRadioGroup.displayName = 'PrxMenu.RadioGroup';

/** One choice in a `RadioGroup`. Stays open when selected, unless it sets `closeOnSelect`. */
const PrxMenuRadioItem = forwardRef<HTMLDivElement, PrxMenuRadioItemProps>(function PrxMenuRadioItem(
  { value, ...rest },
  ref,
) {
  const group = useContext(PrxMenuRadioGroupContext);
  if (!group) throw new Error('<PrxMenu.RadioItem> must be rendered inside <PrxMenu.RadioGroup>.');

  return (
    <ItemBase
      {...(rest as ItemBaseProps)}
      kind="radio"
      value={value}
      checked={group.value === value}
      onActivate={() => group.setValue(value)}
      ref={ref as ForwardedRef<HTMLElement>}
    />
  );
});
PrxMenuRadioItem.displayName = 'PrxMenu.RadioItem';

/* -------------------------------------------------------------------------- */
/*  Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const PrxMenu = {
  Root: PrxMenuRoot,
  Trigger: PrxMenuTrigger,
  Portal: PrxMenuPortal,
  Positioner: PrxMenuPositioner,
  Popup: PrxMenuPopup,
  Arrow: PrxMenuArrow,
  List: PrxMenuList,
  Group: PrxMenuGroup,
  Label: PrxMenuLabel,
  Item: PrxMenuItem,
  CheckboxItem: PrxMenuCheckboxItem,
  RadioGroup: PrxMenuRadioGroup,
  RadioItem: PrxMenuRadioItem,
  Separator: PrxMenuSeparator,
} as const;

export {
  PrxMenuRoot,
  PrxMenuTrigger,
  PrxMenuPortal,
  PrxMenuPositioner,
  PrxMenuPopup,
  PrxMenuArrow,
  PrxMenuList,
  PrxMenuGroup,
  PrxMenuLabel,
  PrxMenuItem,
  PrxMenuCheckboxItem,
  PrxMenuRadioGroup,
  PrxMenuRadioItem,
  PrxMenuSeparator,
};
