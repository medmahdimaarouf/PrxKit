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
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import './prx-tooltip.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxTooltipSide = 'top' | 'right' | 'bottom' | 'left';
export type PrxTooltipAlign = 'start' | 'center' | 'end';
export type PrxTooltipStrategy = 'absolute' | 'fixed';

/**
 * Why the tooltip asked to open or close:
 * - `hover`: pointer entered or left the trigger (or the tooltip, when `interactive`)
 * - `focus`: the trigger received or lost keyboard focus
 * - `press`: the trigger was pressed
 * - `escape`: Escape was pressed
 * - `manager`: another tooltip in the same `Manager` took over
 */
export type PrxTooltipOpenChangeReason = 'hover' | 'focus' | 'press' | 'escape' | 'manager';

export interface PrxTooltipPlacement {
  side: PrxTooltipSide;
  align: PrxTooltipAlign;
}

type ElementRef = { readonly current: Element | null };
type HTMLElementRef = { readonly current: HTMLElement | null };

/** An element, a ref to one, or a virtual element (anything with `getBoundingClientRect`, e.g. the cursor). */
export type PrxTooltipAnchor = Element | VirtualElement | ElementRef | null;
/** An element, several elements, a ref, or `'clippingAncestors'` (the default). */
export type PrxTooltipBoundary = Element | Element[] | ElementRef | 'clippingAncestors';

export interface PrxTooltipManagerProps {
  /** Default `unstyled` for every tooltip inside. A tooltip's own `unstyled` wins. */
  unstyled?: boolean;
  /** Default `openDelay` (ms) for every tooltip inside. A tooltip's own `openDelay` wins. */
  openDelay?: number;
  /** Default `closeDelay` (ms) for every tooltip inside. A tooltip's own `closeDelay` wins. */
  closeDelay?: number;
  /**
   * After a tooltip closes, another tooltip in the group opens with no delay for this many ms,
   * so moving between triggers feels instant. @default 400
   */
  timeout?: number;
  children?: ReactNode;
}

export interface PrxTooltipRootProps {
  /** Controls visibility. Leave it unset to let the tooltip manage its own state. */
  open?: boolean;
  /** Initial visibility when `open` is not provided. @default false */
  defaultOpen?: boolean;
  /** A disabled tooltip never opens, and closes if it is open. @default false */
  disabled?: boolean;
  /** Milliseconds the pointer must rest on the trigger before it opens. Keyboard focus opens it immediately. @default 600 */
  openDelay?: number;
  /** Milliseconds before it closes after the pointer leaves. @default 100 */
  closeDelay?: number;
  /** The pointer can move onto the tooltip (to select text, click a link) without closing it. @default false */
  interactive?: boolean;
  /** Removes the default styling of the popup and arrow. Positioning still works. @default false */
  unstyled?: boolean;
  /** Anchor the tooltip to this element instead of the trigger. */
  anchor?: PrxTooltipAnchor;
  /** Called with the requested state whenever the tooltip asks to open or close. */
  onOpenChange?: (open: boolean, reason: PrxTooltipOpenChangeReason) => void;
  /** Called after the closing animation has finished and the tooltip has been removed. */
  onExitComplete?: () => void;
  children?: ReactNode;
}

export interface PrxTooltipPortalProps {
  /** Where to mount. @default document.body */
  container?: HTMLElement | null;
  children?: ReactNode;
}

export interface PrxTooltipPositionerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Preferred side of the anchor. May change if there is no room and `flip` is on. @default 'top' */
  side?: PrxTooltipSide;
  /** Alignment along that side. @default 'center' */
  align?: PrxTooltipAlign;
  /** Distance (px) between the anchor and the tooltip. @default 0 */
  sideOffset?: number;
  /** Shift (px) along the alignment axis. @default 0 */
  alignOffset?: number;
  /** Move to the opposite side when there is no room. @default true */
  flip?: boolean;
  /** Slide along the side to stay inside the boundary. @default true */
  shift?: boolean;
  /** Hide the tooltip when the anchor scrolls out of view. @default false */
  hideWhenDetached?: boolean;
  /** CSS positioning strategy. Use `fixed` when the anchor is in a fixed container. @default 'absolute' */
  strategy?: PrxTooltipStrategy;
  /** Area the tooltip must stay inside. @default 'clippingAncestors' */
  boundary?: PrxTooltipBoundary;
  /** Anchor override. Takes priority over `Root`'s `anchor` and the trigger. */
  anchor?: PrxTooltipAnchor;
  /** Advanced: the element that is positioned, when it is not the positioner itself. */
  content?: HTMLElement | HTMLElementRef | null;
  /** Advanced: the arrow element, when it is not a `PrxTooltip.Arrow`. */
  arrow?: HTMLElement | HTMLElementRef | null;
  /** Stack above other tooltips, starting from `baseZIndex`. @default true */
  autoZIndex?: boolean;
  /** Base z-index. @default 1100 */
  baseZIndex?: number;
  /** Removes the default motion of the tooltip. Positioning still works. */
  unstyled?: boolean;
  /** Called when the final placement changes, e.g. after a flip. */
  onPlacementChange?: (placement: PrxTooltipPlacement) => void;
  children?: ReactNode;
}

export interface PrxTooltipPopupProps extends HTMLAttributes<HTMLDivElement> {
  /** Overrides the `unstyled` inherited from `Root` or `Manager`. */
  unstyled?: boolean;
}

export interface PrxTooltipArrowProps extends HTMLAttributes<HTMLDivElement> {
  /** Overrides the `unstyled` inherited from `Root` or `Manager`. */
  unstyled?: boolean;
}

type TriggerOwnProps<T extends ElementType> = { as?: T; children?: ReactNode };

/** Props of `PrxTooltip.Trigger`: its own, plus those of the element or component passed as `as`. */
export type PrxTooltipTriggerProps<T extends ElementType = 'button'> = TriggerOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TriggerOwnProps<T>>;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DEFAULT_OPEN_DELAY = 600;
const DEFAULT_CLOSE_DELAY = 100;
const DEFAULT_GROUP_TIMEOUT = 400;
const DEFAULT_BASE_Z_INDEX = 1100;
/** Safety net in case `animationend` never fires. */
const EXIT_FALLBACK_MS = 500;
/** Minimum distance kept between the tooltip and the boundary edge. */
const COLLISION_PADDING = 4;
const ARROW_EDGE_PADDING = 6;

const STATIC_SIDE: Record<PrxTooltipSide, PrxTooltipSide> = {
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

function resolveAnchor(anchor: PrxTooltipAnchor | undefined): Element | VirtualElement | null {
  if (!anchor) return null;
  return isRef(anchor) ? anchor.current : anchor;
}

function resolveElement(value: HTMLElement | HTMLElementRef | null | undefined): HTMLElement | null {
  if (!value) return null;
  return isRef(value) ? (value.current as HTMLElement | null) : value;
}

function resolveBoundary(boundary: PrxTooltipBoundary | undefined): Boundary | undefined {
  if (!boundary) return undefined;
  if (typeof boundary === 'string' || Array.isArray(boundary)) return boundary;
  if (isRef(boundary)) return boundary.current ?? undefined;
  return boundary;
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true; // very old engines: treat every focus as keyboard focus
  }
}

function toPlacement(side: PrxTooltipSide, align: PrxTooltipAlign): Placement {
  return align === 'center' ? side : (`${side}-${align}` as Placement);
}

function fromPlacement(placement: Placement): PrxTooltipPlacement {
  const [side, align] = placement.split('-') as [PrxTooltipSide, PrxTooltipAlign | undefined];
  return { side, align: align ?? 'center' };
}

/* ---- z-index stack: later tooltips sit above earlier ones --------------- */

interface StackEntry {
  id: string;
  zIndex: number;
}

const tooltipStack: StackEntry[] = [];

function pushTooltip(id: string, baseZIndex: number, auto: boolean): number {
  const top = tooltipStack[tooltipStack.length - 1];
  const zIndex = auto && top ? Math.max(baseZIndex, top.zIndex + 1) : baseZIndex;
  tooltipStack.push({ id, zIndex });
  return zIndex;
}

function removeTooltip(id: string) {
  const index = tooltipStack.findIndex((entry) => entry.id === id);
  if (index > -1) tooltipStack.splice(index, 1);
}

/* -------------------------------------------------------------------------- */
/*  Contexts                                                                   */
/* -------------------------------------------------------------------------- */

interface PrxTooltipManagerContextValue {
  unstyled?: boolean;
  openDelay?: number;
  closeDelay?: number;
  /** True while another tooltip is open or one closed less than `timeout` ms ago. */
  isWarm: () => boolean;
  /** Called by a tooltip that opened: closes the previous one right away. */
  claim: (id: string, close: () => void) => void;
  release: (id: string) => void;
}

const PrxTooltipManagerContext = createContext<PrxTooltipManagerContextValue | null>(null);

interface PrxTooltipContextValue {
  popupId: string;
  open: boolean;
  mounted: boolean;
  interactive: boolean;
  unstyled: boolean;
  anchor: PrxTooltipAnchor | undefined;
  triggerRef: { current: Element | null };
  positionerRef: { current: HTMLElement | null };
  arrowRef: { current: HTMLElement | null };
  show: (reason: PrxTooltipOpenChangeReason) => void;
  hide: (reason: PrxTooltipOpenChangeReason, immediate?: boolean) => void;
  cancelClose: () => void;
  handleExited: () => void;
}

const PrxTooltipContext = createContext<PrxTooltipContextValue | null>(null);

function useTooltipContext(consumer: string): PrxTooltipContextValue {
  const context = useContext(PrxTooltipContext);
  if (!context) throw new Error(`${consumer} must be rendered inside <PrxTooltip.Root>.`);
  return context;
}

const PrxTooltipPlacementContext = createContext<PrxTooltipPlacement>({ side: 'top', align: 'center' });

/* -------------------------------------------------------------------------- */
/*  Manager                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Coordinates the tooltips inside it: only one is open at a time, and once one has been shown,
 * moving to the next trigger opens its tooltip with no delay. Also provides default delays and
 * `unstyled`. Renders no element.
 */
function PrxTooltipManager({
  unstyled,
  openDelay,
  closeDelay,
  timeout = DEFAULT_GROUP_TIMEOUT,
  children,
}: PrxTooltipManagerProps) {
  const active = useRef<{ id: string; close: () => void } | null>(null);
  const lastClosedAt = useRef(Number.NEGATIVE_INFINITY);

  const value = useMemo<PrxTooltipManagerContextValue>(
    () => ({
      unstyled,
      openDelay,
      closeDelay,
      isWarm: () => active.current !== null || Date.now() - lastClosedAt.current < timeout,
      claim: (id, close) => {
        if (active.current && active.current.id !== id) active.current.close();
        active.current = { id, close };
      },
      release: (id) => {
        if (active.current?.id !== id) return;
        active.current = null;
        lastClosedAt.current = Date.now();
      },
    }),
    [unstyled, openDelay, closeDelay, timeout],
  );

  return <PrxTooltipManagerContext.Provider value={value}>{children}</PrxTooltipManagerContext.Provider>;
}
PrxTooltipManager.displayName = 'PrxTooltip.Manager';

/* -------------------------------------------------------------------------- */
/*  Root                                                                       */
/* -------------------------------------------------------------------------- */

type TimerKey = 'open' | 'close';

/** Holds the state and the open/close timing for one tooltip. Renders no element. */
function PrxTooltipRoot({
  open: openProp,
  defaultOpen = false,
  disabled = false,
  openDelay,
  closeDelay,
  interactive = false,
  unstyled,
  anchor,
  onOpenChange,
  onExitComplete,
  children,
}: PrxTooltipRootProps) {
  const id = useId();
  const manager = useContext(PrxTooltipManagerContext);
  const triggerRef = useRef<Element | null>(null);
  const positionerRef = useRef<HTMLElement | null>(null);
  const arrowRef = useRef<HTMLElement | null>(null);

  const isControlled = openProp !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = (isControlled ? openProp : innerOpen) && !disabled;

  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);

  // Derived during render so the tooltip never unmounts for a frame before its exit animation plays.
  if (open !== prevOpen) {
    setPrevOpen(open);
    setExiting(!open);
  }
  const mounted = open || exiting;

  // Latest values for the timer callbacks, which outlive a render.
  const latest = useRef({
    open,
    isControlled,
    disabled,
    openDelay: openDelay ?? manager?.openDelay ?? DEFAULT_OPEN_DELAY,
    closeDelay: closeDelay ?? manager?.closeDelay ?? DEFAULT_CLOSE_DELAY,
    manager,
    onOpenChange,
    onExitComplete,
  });
  useEffect(() => {
    latest.current = {
      open,
      isControlled,
      disabled,
      openDelay: openDelay ?? manager?.openDelay ?? DEFAULT_OPEN_DELAY,
      closeDelay: closeDelay ?? manager?.closeDelay ?? DEFAULT_CLOSE_DELAY,
      manager,
      onOpenChange,
      onExitComplete,
    };
  });

  const timers = useRef<Partial<Record<TimerKey, number>>>({});
  const clearTimer = useCallback((key: TimerKey) => {
    window.clearTimeout(timers.current[key]);
    timers.current[key] = undefined;
  }, []);

  const commit = useCallback((next: boolean, reason: PrxTooltipOpenChangeReason) => {
    const current = latest.current;
    if (next === current.open || (next && current.disabled)) return;
    current.open = next; // avoids a duplicate request in the same tick
    if (!current.isControlled) setInnerOpen(next);
    current.onOpenChange?.(next, reason);
  }, []);

  const show = useCallback(
    (reason: PrxTooltipOpenChangeReason) => {
      const current = latest.current;
      if (current.disabled) return;
      clearTimer('close');
      if (current.open) return;
      clearTimer('open');
      // keyboard focus is shown right away; so is the next tooltip of a group that is already "warm"
      const delay = reason === 'focus' ? 0 : current.manager?.isWarm() ? 0 : current.openDelay;
      if (delay <= 0) commit(true, reason);
      else timers.current.open = window.setTimeout(() => commit(true, reason), delay);
    },
    [clearTimer, commit],
  );

  const hide = useCallback(
    (reason: PrxTooltipOpenChangeReason, immediate = false) => {
      const current = latest.current;
      clearTimer('open');
      if (!current.open) return;
      clearTimer('close');
      const delay = immediate ? 0 : current.closeDelay;
      if (delay <= 0) commit(false, reason);
      else timers.current.close = window.setTimeout(() => commit(false, reason), delay);
    },
    [clearTimer, commit],
  );

  const cancelClose = useCallback(() => clearTimer('close'), [clearTimer]);
  const handleExited = useCallback(() => setExiting(false), []);

  // never leave timers running after unmount or when disabled
  useEffect(() => {
    if (!disabled) return undefined;
    clearTimer('open');
    clearTimer('close');
    return undefined;
  }, [disabled, clearTimer]);
  useEffect(
    () => () => {
      window.clearTimeout(timers.current.open);
      window.clearTimeout(timers.current.close);
    },
    [],
  );

  // group coordination: the newly opened tooltip closes the previous one immediately
  useEffect(() => {
    if (!open || !manager) return undefined;
    manager.claim(id, () => commit(false, 'manager'));
    return () => manager.release(id);
  }, [open, manager, id, commit]);

  // Escape closes the tooltip. Capturing and preventing default keeps a surrounding dialog or drawer open.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      clearTimer('open');
      clearTimer('close');
      commit(false, 'escape');
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open, commit, clearTimer]);

  // exit: fallback timer, then onExitComplete
  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setExiting(false), EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  const wasExiting = useRef(false);
  useEffect(() => {
    if (wasExiting.current && !exiting && !latest.current.open) latest.current.onExitComplete?.();
    wasExiting.current = exiting;
  }, [exiting]);

  const context = useMemo<PrxTooltipContextValue>(
    () => ({
      popupId: `${id}-popup`,
      open,
      mounted,
      interactive,
      unstyled: unstyled ?? manager?.unstyled ?? false,
      anchor,
      triggerRef,
      positionerRef,
      arrowRef,
      show,
      hide,
      cancelClose,
      handleExited,
    }),
    [id, open, mounted, interactive, unstyled, manager?.unstyled, anchor, show, hide, cancelClose, handleExited],
  );

  return <PrxTooltipContext.Provider value={context}>{children}</PrxTooltipContext.Provider>;
}
PrxTooltipRoot.displayName = 'PrxTooltip.Root';

/* -------------------------------------------------------------------------- */
/*  Trigger                                                                    */
/* -------------------------------------------------------------------------- */

interface TriggerInternalProps {
  as?: ElementType;
  children?: ReactNode;
  'aria-describedby'?: string;
  onPointerEnter?: (event: ReactPointerEvent<Element>) => void;
  onPointerLeave?: (event: ReactPointerEvent<Element>) => void;
  onPointerDown?: (event: ReactPointerEvent<Element>) => void;
  onFocus?: (event: ReactFocusEvent<Element>) => void;
  onBlur?: (event: ReactFocusEvent<Element>) => void;
  [key: string]: unknown;
}

function TriggerImpl(
  {
    as: Component = 'button',
    children,
    'aria-describedby': describedBy,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onFocus,
    onBlur,
    ...rest
  }: TriggerInternalProps,
  forwardedRef: ForwardedRef<Element>,
) {
  const { open, popupId, triggerRef, positionerRef, show, hide } = useTooltipContext('<PrxTooltip.Trigger>');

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
      'aria-describedby': open ? [describedBy, popupId].filter(Boolean).join(' ') : describedBy,
      'data-state': open ? 'open' : 'closed',
      'data-prx-tooltip-trigger': '',
      onPointerEnter: (event: ReactPointerEvent<Element>) => {
        onPointerEnter?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') show('hover');
      },
      onPointerLeave: (event: ReactPointerEvent<Element>) => {
        onPointerLeave?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') hide('hover');
      },
      onPointerDown: (event: ReactPointerEvent<Element>) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) hide('press', true);
      },
      onFocus: (event: ReactFocusEvent<Element>) => {
        onFocus?.(event);
        // only keyboard focus; a mouse click focuses buttons too and must not open the tooltip
        if (!event.defaultPrevented && isFocusVisible(event.currentTarget)) show('focus');
      },
      onBlur: (event: ReactFocusEvent<Element>) => {
        onBlur?.(event);
        const next = event.relatedTarget as Node | null;
        if (event.defaultPrevented || (next && positionerRef.current?.contains(next))) return;
        hide('focus');
      },
    },
    children,
  );
}

/**
 * Opens the tooltip on hover and keyboard focus. Renders a `<button>`, or whatever you pass as `as`:
 * an element name (`as="span"`) or a component (`as={Button}`), which then receives the extra props.
 * The component must forward its `ref` and spread unknown props onto a DOM element.
 */
const PrxTooltipTrigger = forwardRef(TriggerImpl) as unknown as (<T extends ElementType = 'button'>(
  props: PrxTooltipTriggerProps<T> & { ref?: Ref<Element> },
) => ReactElement | null) & { displayName?: string };
PrxTooltipTrigger.displayName = 'PrxTooltip.Trigger';

/* -------------------------------------------------------------------------- */
/*  Portal                                                                     */
/* -------------------------------------------------------------------------- */

/** Mounts its children in a portal while the tooltip is open, and during its exit animation. */
function PrxTooltipPortal({ container, children }: PrxTooltipPortalProps) {
  const { mounted } = useTooltipContext('<PrxTooltip.Portal>');
  const [isClient, setIsClient] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !mounted) return null;
  return createPortal(children, container ?? document.body);
}
PrxTooltipPortal.displayName = 'PrxTooltip.Portal';

/* -------------------------------------------------------------------------- */
/*  Positioner                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The element that is placed next to the anchor. Coordinates are applied directly to the DOM, so
 * scrolling and resizing never re-render React.
 */
const PrxTooltipPositioner = forwardRef<HTMLDivElement, PrxTooltipPositionerProps>(function PrxTooltipPositioner(
  {
    side = 'top',
    align = 'center',
    sideOffset = 0,
    alignOffset = 0,
    flip = true,
    shift = true,
    hideWhenDetached = false,
    strategy = 'absolute',
    boundary,
    anchor,
    content,
    arrow,
    autoZIndex = true,
    baseZIndex = DEFAULT_BASE_Z_INDEX,
    unstyled,
    onPlacementChange,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    children,
    ...rest
  },
  forwardedRef,
) {
  const context = useTooltipContext('<PrxTooltip.Positioner>');
  const { open, interactive, anchor: rootAnchor, triggerRef, positionerRef, arrowRef, cancelClose, hide } = context;

  const id = useId();
  const [placement, setPlacement] = useState<PrxTooltipPlacement>({ side, align });
  const placementRef = useRef(placement);
  const [zIndex, setZIndex] = useState(baseZIndex);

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
    setZIndex(pushTooltip(id, baseZIndex, autoZIndex));
    return () => removeTooltip(id);
  }, [id, baseZIndex, autoZIndex]);

  useIsomorphicLayoutEffect(() => {
    const floating = resolveElement(content) ?? positionerRef.current;
    const reference = resolveAnchor(anchor) ?? resolveAnchor(rootAnchor) ?? triggerRef.current;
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

      computePosition(reference, floating, {
        placement: toPlacement(side, align),
        strategy,
        middleware,
      }).then((data) => {
        if (cancelled) return;
        const final = fromPlacement(data.placement);

        Object.assign(floating.style, {
          position: data.strategy,
          left: '0px',
          top: '0px',
          transform: `translate(${Math.round(data.x)}px, ${Math.round(data.y)}px)`,
          visibility: hideWhenDetached && data.middlewareData.hide?.referenceHidden ? 'hidden' : 'visible',
        });

        if (arrowElement && data.middlewareData.arrow) {
          const { x, y } = data.middlewareData.arrow;
          Object.assign(arrowElement.style, {
            left: x != null ? `${x}px` : '',
            top: y != null ? `${y}px` : '',
            right: '',
            bottom: '',
            [STATIC_SIDE[final.side]]: 'calc(var(--prx-tooltip-arrow-size, 0.5rem) / -2)',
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

    // re-positions on scroll, resize, anchor/tooltip size changes and layout shifts
    const stop = autoUpdate(reference, floating, update);
    return () => {
      cancelled = true;
      stop();
    };
  }, [
    content,
    anchor,
    rootAnchor,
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
    <PrxTooltipPlacementContext.Provider value={placement}>
      <div
        {...rest}
        ref={setRefs}
        className={cx('prx-tooltip-positioner', className)}
        style={
          {
            // hidden until the first position has been computed
            position: strategy,
            top: 0,
            left: 0,
            visibility: 'hidden',
            zIndex,
            // a tooltip that is not interactive never blocks clicks on what is under it
            pointerEvents: interactive ? undefined : 'none',
            '--prx-tooltip-side-offset': `${sideOffset}px`,
            ...style,
          } as CSSProperties
        }
        data-state={open ? 'open' : 'closed'}
        data-side={placement.side}
        data-align={placement.align}
        data-interactive={interactive ? '' : undefined}
        data-unstyled={isUnstyled ? '' : undefined}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (interactive && event.pointerType !== 'touch') cancelClose();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (interactive && event.pointerType !== 'touch') hide('hover');
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (interactive) cancelClose();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!interactive) return;
          const next = event.relatedTarget as Node | null;
          const inside = next && (event.currentTarget.contains(next) || triggerRef.current?.contains(next));
          if (!inside) hide('focus');
        }}
      >
        {children}
      </div>
    </PrxTooltipPlacementContext.Provider>
  );
});
PrxTooltipPositioner.displayName = 'PrxTooltip.Positioner';

/* -------------------------------------------------------------------------- */
/*  Popup                                                                      */
/* -------------------------------------------------------------------------- */

/** The tooltip itself (`role="tooltip"`). */
const PrxTooltipPopup = forwardRef<HTMLDivElement, PrxTooltipPopupProps>(function PrxTooltipPopup(
  { className, unstyled, onAnimationEnd, children, ...rest },
  ref,
) {
  const context = useTooltipContext('<PrxTooltip.Popup>');
  const placement = useContext(PrxTooltipPlacementContext);

  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLDivElement>) => {
    onAnimationEnd?.(event);
    if (event.target === event.currentTarget && !context.open) context.handleExited();
  };

  return (
    <div
      role="tooltip"
      {...rest}
      ref={ref}
      id={context.popupId}
      className={cx('prx-tooltip-popup', className)}
      data-state={context.open ? 'open' : 'closed'}
      data-side={placement.side}
      data-align={placement.align}
      data-interactive={context.interactive ? '' : undefined}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
});
PrxTooltipPopup.displayName = 'PrxTooltip.Popup';

/* -------------------------------------------------------------------------- */
/*  Arrow                                                                      */
/* -------------------------------------------------------------------------- */

/** A pointer towards the anchor. Place it inside the `Popup`. It is positioned for you. */
const PrxTooltipArrow = forwardRef<HTMLDivElement, PrxTooltipArrowProps>(function PrxTooltipArrow(
  { className, style, unstyled, ...rest },
  forwardedRef,
) {
  const context = useTooltipContext('<PrxTooltip.Arrow>');
  const placement = useContext(PrxTooltipPlacementContext);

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
      className={cx('prx-tooltip-arrow', className)}
      style={{ position: 'absolute', ...style }}
      data-side={placement.side}
      data-align={placement.align}
      data-unstyled={(unstyled ?? context.unstyled) ? '' : undefined}
    />
  );
});
PrxTooltipArrow.displayName = 'PrxTooltip.Arrow';

/* -------------------------------------------------------------------------- */
/*  Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const PrxTooltip = {
  Manager: PrxTooltipManager,
  Root: PrxTooltipRoot,
  Trigger: PrxTooltipTrigger,
  Portal: PrxTooltipPortal,
  Positioner: PrxTooltipPositioner,
  Popup: PrxTooltipPopup,
  Arrow: PrxTooltipArrow,
} as const;

export {
  PrxTooltipManager,
  PrxTooltipRoot,
  PrxTooltipTrigger,
  PrxTooltipPortal,
  PrxTooltipPositioner,
  PrxTooltipPopup,
  PrxTooltipArrow,
};
