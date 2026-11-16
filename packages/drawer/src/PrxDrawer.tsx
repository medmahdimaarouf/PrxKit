import {
  createContext,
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
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import './prx-drawer.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxDrawerPosition = 'left' | 'right' | 'top' | 'bottom' | 'full';

/**
 * Why `onDismiss` fired:
 * - `overlay`: the overlay was clicked (only when `dismissable`)
 * - `escape`: the Escape key was pressed (only when `dismissable`)
 * - `programmatic`: `usePrxDrawer().dismiss()` was called, e.g. from a footer button
 */
export type PrxDrawerDismissReason = 'overlay' | 'escape' | 'programmatic';

export interface PrxDrawerRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Controls the visibility of the drawer. The component is controlled: update it from `onDismiss`. @default false */
  open?: boolean;
  /** Edge the drawer is attached to, or `full` to cover the viewport. @default 'right' */
  position?: PrxDrawerPosition;
  /** If true, clicking the overlay (or pressing Escape) requests a dismiss. @default true */
  dismissable?: boolean;
  /** Base z-index of the drawer. @default 1000 */
  baseZIndex?: number;
  /** If true, drawers opened later stack above earlier ones, starting from `baseZIndex`. @default true */
  autoZIndex?: boolean;
  /** If true, the drawer blocks scrolling of the body while it is open. @default true */
  scrollable?: boolean;
  /** Called when the drawer opens. */
  onOpen?: () => void;
  /** Called when the drawer asks to be dismissed. Set `open` to false in response. */
  onDismiss?: (reason: PrxDrawerDismissReason) => void;
  children?: ReactNode;
}

export type PrxDrawerPopupProps = HTMLAttributes<HTMLDivElement>;
export type PrxDrawerHeaderProps = HTMLAttributes<HTMLDivElement>;
export type PrxDrawerContentProps = HTMLAttributes<HTMLDivElement>;
export type PrxDrawerFooterProps = HTMLAttributes<HTMLDivElement>;
export type PrxDrawerOverlayProps = HTMLAttributes<HTMLDivElement>;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Safety net in case `animationend` never fires (e.g. animations disabled by the user agent). */
const EXIT_FALLBACK_MS = 600;
const Z_INDEX_STEP = 10;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/* ---- z-index stack: later drawers sit above earlier ones --------------- */

interface StackEntry {
  id: string;
  zIndex: number;
}

const drawerStack: StackEntry[] = [];

function pushDrawer(id: string, baseZIndex: number, auto: boolean): number {
  const top = drawerStack[drawerStack.length - 1];
  const zIndex = auto && top ? Math.max(baseZIndex, top.zIndex + Z_INDEX_STEP) : baseZIndex;
  drawerStack.push({ id, zIndex });
  return zIndex;
}

function removeDrawer(id: string) {
  const index = drawerStack.findIndex((entry) => entry.id === id);
  if (index > -1) drawerStack.splice(index, 1);
}

function isTopDrawer(id: string): boolean {
  return drawerStack[drawerStack.length - 1]?.id === id;
}

/* ---- body scroll lock (reference counted, shared by all drawers) ------- */

let scrollLockCount = 0;
let savedBodyStyle: { overflow: string; paddingRight: string } | null = null;

function lockBodyScroll(): () => void {
  if (typeof document === 'undefined') return () => undefined;
  const { body, documentElement } = document;

  if (scrollLockCount === 0) {
    savedBodyStyle = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const currentPadding = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`; // avoid layout shift
    }
    body.style.overflow = 'hidden';
  }
  scrollLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount -= 1;
    if (scrollLockCount === 0 && savedBodyStyle) {
      body.style.overflow = savedBodyStyle.overflow;
      body.style.paddingRight = savedBodyStyle.paddingRight;
      savedBodyStyle = null;
    }
  };
}

/* ---- focus trap (modal drawers only) ----------------------------------- */

function trapFocus(event: ReactKeyboardEvent<HTMLElement>, container: HTMLElement) {
  const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (node) => node.getClientRects().length > 0 && node.getAttribute('aria-hidden') !== 'true',
  );

  if (focusable.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
}

/* -------------------------------------------------------------------------- */
/*  Context                                                                    */
/* -------------------------------------------------------------------------- */

interface PrxDrawerContextValue {
  open: boolean;
  position: PrxDrawerPosition;
  dismissable: boolean;
  hasOverlay: boolean;
  hasHeader: boolean;
  headerId: string;
  popupRef: { current: HTMLDivElement | null };
  dismiss: (reason?: PrxDrawerDismissReason) => void;
  registerOverlay: (present: boolean) => void;
  registerHeader: (present: boolean) => void;
  handleExited: () => void;
}

const PrxDrawerContext = createContext<PrxDrawerContextValue | null>(null);

function useDrawerContext(consumer: string): PrxDrawerContextValue {
  const context = useContext(PrxDrawerContext);
  if (!context) {
    throw new Error(`${consumer} must be rendered inside <PrxDrawer.Root>.`);
  }
  return context;
}

/**
 * Access the drawer from anywhere inside `<PrxDrawer.Root>`, e.g. a footer button:
 *
 * ```tsx
 * const { dismiss } = usePrxDrawer();
 * <button onClick={dismiss}>Cancel</button>
 * ```
 *
 * `dismiss()` calls `onDismiss('programmatic')`; the parent then sets `open` to false.
 */
export function usePrxDrawer() {
  const { open, position, dismissable, dismiss } = useDrawerContext('usePrxDrawer');
  return useMemo(
    () => ({ open, position, dismissable, dismiss: () => dismiss('programmatic') }),
    [open, position, dismissable, dismiss],
  );
}

/* -------------------------------------------------------------------------- */
/*  Root                                                                       */
/* -------------------------------------------------------------------------- */

const PrxDrawerRoot = forwardRef<HTMLDivElement, PrxDrawerRootProps>(function PrxDrawerRoot(
  {
    open = false,
    position = 'right',
    dismissable = true,
    baseZIndex = 1000,
    autoZIndex = true,
    scrollable = true,
    onOpen,
    onDismiss,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const id = useId();
  const popupRef = useRef<HTMLDivElement | null>(null);

  const [isClient, setIsClient] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [hasOverlay, setHasOverlay] = useState(false);
  const [hasHeader, setHasHeader] = useState(false);
  const [zIndex, setZIndex] = useState(baseZIndex);

  // Derive "exiting" during render so the drawer never unmounts for a frame
  // before its exit animation has a chance to play.
  if (open !== prevOpen) {
    setPrevOpen(open);
    setExiting(!open);
  }
  const mounted = open || exiting;

  const openRef = useRef(open);
  const onOpenRef = useRef(onOpen);
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    openRef.current = open;
    onOpenRef.current = onOpen;
    onDismissRef.current = onDismiss;
  });

  useIsomorphicLayoutEffect(() => {
    setIsClient(true);
  }, []);

  const dismiss = useCallback((reason: PrxDrawerDismissReason = 'programmatic') => {
    if (openRef.current) onDismissRef.current?.(reason);
  }, []);

  const registerOverlay = useCallback((present: boolean) => setHasOverlay(present), []);
  const registerHeader = useCallback((present: boolean) => setHasHeader(present), []);
  const handleExited = useCallback(() => setExiting(false), []);

  // onOpen
  useEffect(() => {
    if (open) onOpenRef.current?.();
  }, [open]);

  // z-index management
  useIsomorphicLayoutEffect(() => {
    if (!open) return undefined;
    setZIndex(pushDrawer(id, baseZIndex, autoZIndex));
    return () => removeDrawer(id);
  }, [open, id, baseZIndex, autoZIndex]);

  // body scroll lock (kept through the exit animation to avoid a layout jump)
  useEffect(() => {
    if (!mounted || !scrollable) return undefined;
    return lockBodyScroll();
  }, [mounted, scrollable]);

  // exit fallback timer
  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setExiting(false), EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  // focus: move into the popup on open, restore on close
  const active = open && isClient;
  useEffect(() => {
    if (!active) return undefined;
    const popup = popupRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    popup?.focus({ preventScroll: true });
    return () => {
      const current = document.activeElement;
      const focusWasLeftBehind = !current || current === document.body || !!popup?.contains(current);
      if (focusWasLeftBehind && previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [active]);

  // Escape: only the top-most drawer reacts. Non-modal drawers (no overlay)
  // only react when focus is inside them, so they don't hijack the page.
  useEffect(() => {
    if (!open || !dismissable) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !isTopDrawer(id)) return;
      const focusInside = !!popupRef.current?.contains(document.activeElement);
      if (hasOverlay || focusInside) dismiss('escape');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, dismissable, hasOverlay, id, dismiss]);

  const context = useMemo<PrxDrawerContextValue>(
    () => ({
      open,
      position,
      dismissable,
      hasOverlay,
      hasHeader,
      headerId: `${id}-header`,
      popupRef,
      dismiss,
      registerOverlay,
      registerHeader,
      handleExited,
    }),
    [open, position, dismissable, hasOverlay, hasHeader, id, dismiss, registerOverlay, registerHeader, handleExited],
  );

  if (!isClient || !mounted) return null;

  const rootStyle = { ...style, '--prx-drawer-z': zIndex } as CSSProperties;

  return createPortal(
    <PrxDrawerContext.Provider value={context}>
      <div
        {...rest}
        ref={ref}
        className={cx('prx-drawer', className)}
        style={rootStyle}
        data-state={open ? 'open' : 'closed'}
        data-position={position}
        data-modal={hasOverlay ? 'true' : 'false'}
      >
        {children}
      </div>
    </PrxDrawerContext.Provider>,
    document.body,
  );
});
PrxDrawerRoot.displayName = 'PrxDrawer.Root';

/* -------------------------------------------------------------------------- */
/*  Popup                                                                      */
/* -------------------------------------------------------------------------- */

const PrxDrawerPopup = forwardRef<HTMLDivElement, PrxDrawerPopupProps>(function PrxDrawerPopup(
  { className, onKeyDown, onAnimationEnd, children, ...rest },
  forwardedRef,
) {
  const context = useDrawerContext('<PrxDrawer.Popup>');
  const { popupRef, open, hasOverlay, hasHeader, headerId, handleExited } = context;

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      popupRef.current = node;
      assignRef(forwardedRef, node);
    },
    [popupRef, forwardedRef],
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab' || !hasOverlay) return;
    trapFocus(event, event.currentTarget);
  };

  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLDivElement>) => {
    onAnimationEnd?.(event);
    // ignore bubbled animations from children (spinners etc.)
    if (event.target === event.currentTarget && !open) handleExited();
  };

  return (
    <div
      role="dialog"
      aria-modal={hasOverlay ? true : undefined}
      aria-labelledby={hasHeader ? headerId : undefined}
      tabIndex={-1}
      {...rest}
      ref={setRefs}
      className={cx('prx-drawer-popup', className)}
      data-state={open ? 'open' : 'closed'}
      data-position={context.position}
      onKeyDown={handleKeyDown}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
});
PrxDrawerPopup.displayName = 'PrxDrawer.Popup';

/* -------------------------------------------------------------------------- */
/*  Overlay (optional)                                                         */
/* -------------------------------------------------------------------------- */

const PrxDrawerOverlay = forwardRef<HTMLDivElement, PrxDrawerOverlayProps>(function PrxDrawerOverlay(
  { className, onClick, ...rest },
  ref,
) {
  const { open, dismissable, dismiss, registerOverlay } = useDrawerContext('<PrxDrawer.Overlay>');

  useEffect(() => {
    registerOverlay(true);
    return () => registerOverlay(false);
  }, [registerOverlay]);

  const handleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !dismissable) return;
    dismiss('overlay');
  };

  return (
    <div
      aria-hidden="true"
      {...rest}
      ref={ref}
      className={cx('prx-drawer-overlay', className)}
      data-state={open ? 'open' : 'closed'}
      data-dismissable={dismissable ? 'true' : 'false'}
      onClick={handleClick}
    />
  );
});
PrxDrawerOverlay.displayName = 'PrxDrawer.Overlay';

/* -------------------------------------------------------------------------- */
/*  Header / Content / Footer                                                  */
/* -------------------------------------------------------------------------- */

const PrxDrawerHeader = forwardRef<HTMLDivElement, PrxDrawerHeaderProps>(function PrxDrawerHeader(
  { className, ...rest },
  ref,
) {
  const { headerId, registerHeader } = useDrawerContext('<PrxDrawer.Header>');

  useEffect(() => {
    registerHeader(true);
    return () => registerHeader(false);
  }, [registerHeader]);

  // the header labels the dialog (aria-labelledby on the popup)
  return <div {...rest} ref={ref} id={headerId} className={cx('prx-drawer-header', className)} />;
});
PrxDrawerHeader.displayName = 'PrxDrawer.Header';

const PrxDrawerContent = forwardRef<HTMLDivElement, PrxDrawerContentProps>(function PrxDrawerContent(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx('prx-drawer-content', className)} />;
});
PrxDrawerContent.displayName = 'PrxDrawer.Content';

const PrxDrawerFooter = forwardRef<HTMLDivElement, PrxDrawerFooterProps>(function PrxDrawerFooter(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx('prx-drawer-footer', className)} />;
});
PrxDrawerFooter.displayName = 'PrxDrawer.Footer';

/* -------------------------------------------------------------------------- */
/*  Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const PrxDrawer = {
  Root: PrxDrawerRoot,
  Popup: PrxDrawerPopup,
  Header: PrxDrawerHeader,
  Content: PrxDrawerContent,
  Footer: PrxDrawerFooter,
  Overlay: PrxDrawerOverlay,
} as const;

export {
  PrxDrawerRoot,
  PrxDrawerPopup,
  PrxDrawerHeader,
  PrxDrawerContent,
  PrxDrawerFooter,
  PrxDrawerOverlay,
};
