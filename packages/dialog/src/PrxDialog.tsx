import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnimationEvent as ReactAnimationEvent,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { IconX } from '@tabler/icons-react';
import './prx-dialog.style.scss';

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type PrxDialogPosition =
  | 'center'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'topleft'
  | 'topright'
  | 'bottomleft'
  | 'bottomright';

export type PrxDialogScrollBehavior = 'inside' | 'outside';
export type PrxDialogAppendTo = 'self' | 'body';

/**
 * Why `onDismiss` fired:
 * - `outside`: the backdrop (mask) was clicked, only when `modal` and `dismissable`
 * - `escape`: Escape was pressed, only when `closeOnEscape`
 * - `close`: a `PrxDialog.Close` was clicked, the trigger toggled it shut, or `close()` was called
 */
export type PrxDialogDismissReason = 'outside' | 'escape' | 'close';

export interface PrxDialogRootProps {
  /** Controls visibility. Leave it unset to let the dialog manage its own state (see `defaultOpen`). @default false */
  open?: boolean;
  /** Initial visibility when `open` is not provided. @default false */
  defaultOpen?: boolean;
  /** Called whenever the dialog asks to open or close, with the requested state. */
  onOpenChange?: (open: boolean) => void;
  /**
   * When true, the dialog traps focus, locks background scroll, blocks and hides the
   * background from assistive tech, and the backdrop catches clicks. When false, the
   * page behind stays interactive. @default true
   */
  modal?: boolean;
  /** Clicking the backdrop (mask) of a modal dialog dismisses it. @default true */
  dismissable?: boolean;
  /** Pressing Escape dismisses the dialog. Turn off when strict acknowledgment is required. @default true */
  closeOnEscape?: boolean;
  /** The header can be dragged (pointer or arrow keys) to move the dialog. Ignored when `fullScreen`. @default false */
  draggable?: boolean;
  /** Where the dialog sits in the viewport. @default 'center' */
  position?: PrxDialogPosition;
  /** Cover the whole viewport. @default false */
  fullScreen?: boolean;
  /** `inside`: the dialog caps its height and its content scrolls. `outside`: the page-sized layer scrolls. @default 'inside' */
  scrollBehavior?: PrxDialogScrollBehavior;
  /** `body` renders in a portal on `document.body`. `self` renders in place. @default 'body' */
  appendTo?: PrxDialogAppendTo;
  /** Base z-index. Dialogs opened later stack above earlier ones. @default 1000 */
  baseZIndex?: number;
  /** Called when the dialog opens. */
  onOpen?: () => void;
  /** Called when the dialog is dismissed, with the reason. Runs after `onOpenChange(false)`. */
  onDismiss?: (reason: PrxDialogDismissReason) => void;
  children?: ReactNode;
}

type DivProps = HTMLAttributes<HTMLDivElement>;

export type PrxDialogPortalProps = DivProps;
export type PrxDialogBackdropProps = DivProps;
export type PrxDialogContentProps = DivProps;
export type PrxDialogHeaderProps = DivProps;
export type PrxDialogBodyProps = DivProps;
export type PrxDialogFooterProps = DivProps;
export type PrxDialogTitleProps = HTMLAttributes<HTMLHeadingElement>;
export type PrxDialogDescriptionProps = HTMLAttributes<HTMLParagraphElement>;
export type PrxDialogTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;
export type PrxDialogCloseProps = ButtonHTMLAttributes<HTMLButtonElement>;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Safety net in case `animationend` never fires. */
const EXIT_FALLBACK_MS = 600;
const Z_INDEX_STEP = 10;
const KEYBOARD_STEP = 16;
const KEYBOARD_STEP_LARGE = 64;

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

const INTERACTIVE_SELECTOR = 'button, a[href], input, select, textarea, [role="button"]';
const HIDE_SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT']);

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/* ---- z-index stack: later dialogs sit above earlier ones --------------- */

interface StackEntry {
  id: string;
  zIndex: number;
}

const dialogStack: StackEntry[] = [];

function pushDialog(id: string, baseZIndex: number): number {
  const top = dialogStack[dialogStack.length - 1];
  const zIndex = top ? Math.max(baseZIndex, top.zIndex + Z_INDEX_STEP) : baseZIndex;
  dialogStack.push({ id, zIndex });
  return zIndex;
}

function removeDialog(id: string) {
  const index = dialogStack.findIndex((entry) => entry.id === id);
  if (index > -1) dialogStack.splice(index, 1);
}

function isTopDialog(id: string): boolean {
  return dialogStack[dialogStack.length - 1]?.id === id;
}

/* ---- body scroll lock (reference counted) ------------------------------ */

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
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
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

/* ---- hide the background from assistive tech and interaction ----------- */

const hiddenCounts = new WeakMap<Element, number>();
const previousAttributes = new WeakMap<Element, { ariaHidden: string | null; inert: boolean }>();

function hideElement(element: Element) {
  const count = hiddenCounts.get(element) ?? 0;
  if (count === 0) {
    previousAttributes.set(element, {
      ariaHidden: element.getAttribute('aria-hidden'),
      inert: element.hasAttribute('inert'),
    });
    element.setAttribute('aria-hidden', 'true');
    element.setAttribute('inert', '');
  }
  hiddenCounts.set(element, count + 1);
}

function showElement(element: Element) {
  const count = (hiddenCounts.get(element) ?? 1) - 1;
  if (count > 0) {
    hiddenCounts.set(element, count);
    return;
  }
  hiddenCounts.delete(element);
  const previous = previousAttributes.get(element);
  previousAttributes.delete(element);
  if (previous?.ariaHidden == null) element.removeAttribute('aria-hidden');
  else element.setAttribute('aria-hidden', previous.ariaHidden);
  if (!previous?.inert) element.removeAttribute('inert');
}

/**
 * Hides everything except the branch of the DOM that contains `target`: at each level
 * from `target` up to `<body>`, all siblings are marked `aria-hidden` and `inert`.
 * Counted, so nested modal dialogs restore correctly.
 */
function hideOthers(target: HTMLElement): () => void {
  const hidden: Element[] = [];
  let node: HTMLElement | null = target;

  while (node && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sibling of Array.from(parent.children)) {
      if (sibling === node || HIDE_SKIP_TAGS.has(sibling.tagName) || sibling.hasAttribute('aria-live')) continue;
      hideElement(sibling);
      hidden.push(sibling);
    }
    node = parent;
  }

  return () => hidden.forEach(showElement);
}

/* ---- focus helpers ------------------------------------------------------ */

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (node) =>
      node.getClientRects().length > 0 && node.getAttribute('aria-hidden') !== 'true' && !node.closest('[inert]'),
  );
}

function focusInitial(content: HTMLElement) {
  const preferred = content.querySelector<HTMLElement>('[data-prx-autofocus], [autofocus]');
  const first = getFocusable(content).find((node) => !node.hasAttribute('data-prx-dialog-drag-handle'));
  (preferred ?? first ?? content).focus({ preventScroll: true });
}

function trapFocus(event: ReactKeyboardEvent<HTMLElement>, container: HTMLElement) {
  const focusable = getFocusable(container);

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
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ---- drag bounds -------------------------------------------------------- */

interface Offset {
  x: number;
  y: number;
}

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** How far the dialog may move from its current offset while staying fully inside the viewport. */
function getDragBounds(content: HTMLElement, offset: Offset): Bounds {
  const rect = content.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;

  let minX = offset.x - rect.left;
  let maxX = offset.x + (viewportWidth - rect.right);
  let minY = offset.y - rect.top;
  let maxY = offset.y + (viewportHeight - rect.bottom);

  // taller or wider than the viewport: don't move on that axis
  if (maxX < minX) minX = maxX = offset.x;
  if (maxY < minY) minY = maxY = offset.y;

  return { minX, maxX, minY, maxY };
}

/* -------------------------------------------------------------------------- */
/*  Context                                                                    */
/* -------------------------------------------------------------------------- */

type DialogPart = 'header' | 'title' | 'description';

interface PrxDialogContextValue {
  open: boolean;
  mounted: boolean;
  modal: boolean;
  dismissable: boolean;
  closeOnEscape: boolean;
  draggable: boolean;
  position: PrxDialogPosition;
  fullScreen: boolean;
  scrollBehavior: PrxDialogScrollBehavior;
  appendTo: PrxDialogAppendTo;
  baseZIndex: number;

  contentId: string;
  headerId: string;
  titleId: string;
  descriptionId: string;
  parts: Record<DialogPart, boolean>;
  registerPart: (part: DialogPart, present: boolean) => void;

  contentRef: { current: HTMLDivElement | null };
  offset: Offset;
  setOffset: (offset: Offset) => void;

  setOpen: (open: boolean, reason?: PrxDialogDismissReason) => void;
  requestClose: (reason: PrxDialogDismissReason) => void;
  handleExited: () => void;
}

const PrxDialogContext = createContext<PrxDialogContextValue | null>(null);

function useDialogContext(consumer: string): PrxDialogContextValue {
  const context = useContext(PrxDialogContext);
  if (!context) throw new Error(`${consumer} must be rendered inside <PrxDialog.Root>.`);
  return context;
}

/**
 * Access the dialog from anywhere inside `<PrxDialog.Root>`:
 *
 * ```tsx
 * const { close } = usePrxDialog();
 * <button onClick={close}>Done</button>
 * ```
 *
 * `close()` dismisses with reason `'close'`.
 */
export function usePrxDialog() {
  const { open, setOpen, requestClose } = useDialogContext('usePrxDialog');
  return useMemo(
    () => ({ open, setOpen: (next: boolean) => setOpen(next, 'close'), close: () => requestClose('close') }),
    [open, setOpen, requestClose],
  );
}

/* -------------------------------------------------------------------------- */
/*  Root                                                                       */
/* -------------------------------------------------------------------------- */

function PrxDialogRoot({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  dismissable = true,
  closeOnEscape = true,
  draggable = false,
  position = 'center',
  fullScreen = false,
  scrollBehavior = 'inside',
  appendTo = 'body',
  baseZIndex = 1000,
  onOpen,
  onDismiss,
  children,
}: PrxDialogRootProps) {
  const id = useId();
  const contentRef = useRef<HTMLDivElement | null>(null);

  const isControlled = openProp !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = isControlled ? openProp : innerOpen;

  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [parts, setParts] = useState<Record<DialogPart, boolean>>({ header: false, title: false, description: false });

  // Derived during render so the dialog never unmounts for a frame before its exit
  // animation plays, and so a re-opened dialog starts from its original position.
  if (open !== prevOpen) {
    setPrevOpen(open);
    setExiting(!open);
    if (open) setOffset({ x: 0, y: 0 });
  }
  const mounted = open || exiting;

  const openRef = useRef(open);
  const isControlledRef = useRef(isControlled);
  const onOpenRef = useRef(onOpen);
  const onOpenChangeRef = useRef(onOpenChange);
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    openRef.current = open;
    isControlledRef.current = isControlled;
    onOpenRef.current = onOpen;
    onOpenChangeRef.current = onOpenChange;
    onDismissRef.current = onDismiss;
  });

  const setOpen = useCallback((next: boolean, reason: PrxDialogDismissReason = 'close') => {
    if (next === openRef.current) return;
    if (!isControlledRef.current) setInnerOpen(next);
    onOpenChangeRef.current?.(next);
    if (!next) onDismissRef.current?.(reason);
  }, []);

  const requestClose = useCallback((reason: PrxDialogDismissReason) => setOpen(false, reason), [setOpen]);
  const handleExited = useCallback(() => setExiting(false), []);
  const registerPart = useCallback((part: DialogPart, present: boolean) => {
    setParts((current) => (current[part] === present ? current : { ...current, [part]: present }));
  }, []);

  useEffect(() => {
    if (open) onOpenRef.current?.();
  }, [open]);

  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setExiting(false), EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  const context = useMemo<PrxDialogContextValue>(
    () => ({
      open,
      mounted,
      modal,
      dismissable,
      closeOnEscape,
      draggable: draggable && !fullScreen,
      position,
      fullScreen,
      scrollBehavior,
      appendTo,
      baseZIndex,
      contentId: `${id}-content`,
      headerId: `${id}-header`,
      titleId: `${id}-title`,
      descriptionId: `${id}-description`,
      parts,
      registerPart,
      contentRef,
      offset,
      setOffset,
      setOpen,
      requestClose,
      handleExited,
    }),
    [
      open,
      mounted,
      modal,
      dismissable,
      closeOnEscape,
      draggable,
      position,
      fullScreen,
      scrollBehavior,
      appendTo,
      baseZIndex,
      id,
      parts,
      registerPart,
      offset,
      setOpen,
      requestClose,
      handleExited,
    ],
  );

  return <PrxDialogContext.Provider value={context}>{children}</PrxDialogContext.Provider>;
}
PrxDialogRoot.displayName = 'PrxDialog.Root';

/* -------------------------------------------------------------------------- */
/*  Trigger and Close                                                          */
/* -------------------------------------------------------------------------- */

type ClickableElementProps = Record<string, unknown> & {
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
};

/**
 * Opens (or toggles) the dialog. Pass a single element, such as your Button, and it receives
 * the click handler and ARIA attributes, so no extra `<button>` is rendered. The element must
 * forward its props to a DOM node. Any other children are wrapped in a plain `<button>`.
 */
const PrxDialogTrigger = forwardRef<HTMLButtonElement, PrxDialogTriggerProps>(function PrxDialogTrigger(
  { children, onClick, className, ...rest },
  ref,
) {
  const { open, contentId, setOpen } = useDialogContext('<PrxDialog.Trigger>');

  const attributes = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
    'aria-controls': open ? contentId : undefined,
    'data-state': open ? 'open' : 'closed',
    'data-prx-dialog-trigger': '',
  };

  if (isValidElement(children)) {
    const child = children as ReactElement<ClickableElementProps>;
    return cloneElement(child, {
      ...attributes,
      onClick: (event: ReactMouseEvent<HTMLElement>) => {
        child.props.onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open, 'close');
      },
    });
  }

  return (
    <button
      type="button"
      {...rest}
      {...attributes}
      ref={ref}
      className={cx('prx-dialog-trigger', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open, 'close');
      }}
    >
      {children}
    </button>
  );
});
PrxDialogTrigger.displayName = 'PrxDialog.Trigger';

/**
 * Closes the dialog. Pass a single element (e.g. your Cancel button) to attach the handler to it,
 * or text to get a button, or nothing to get an icon "X" button.
 */
const PrxDialogClose = forwardRef<HTMLButtonElement, PrxDialogCloseProps>(function PrxDialogClose(
  { children, onClick, className, 'aria-label': ariaLabel, ...rest },
  ref,
) {
  const { requestClose } = useDialogContext('<PrxDialog.Close>');

  if (isValidElement(children)) {
    const child = children as ReactElement<ClickableElementProps>;
    return cloneElement(child, {
      onClick: (event: ReactMouseEvent<HTMLElement>) => {
        child.props.onClick?.(event);
        if (!event.defaultPrevented) requestClose('close');
      },
    });
  }

  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      className={cx('prx-dialog-close', className)}
      aria-label={children == null ? (ariaLabel ?? 'Close') : ariaLabel}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) requestClose('close');
      }}
    >
      {children ?? <IconX size={18} stroke={1.75} aria-hidden="true" />}
    </button>
  );
});
PrxDialogClose.displayName = 'PrxDialog.Close';

/* -------------------------------------------------------------------------- */
/*  Portal: the viewport-sized layer. Owns z-index, scroll lock, focus, Escape  */
/* -------------------------------------------------------------------------- */

const PrxDialogPortal = forwardRef<HTMLDivElement, PrxDialogPortalProps>(function PrxDialogPortal(
  { className, style, children, onPointerDown, onClick, ...rest },
  forwardedRef,
) {
  const context = useDialogContext('<PrxDialog.Portal>');
  const { open, mounted, modal, dismissable, closeOnEscape, appendTo, baseZIndex, contentRef, requestClose } = context;

  const id = useId();
  const layerRef = useRef<HTMLDivElement | null>(null);
  const pressStartedOnMask = useRef(false);

  const [isClient, setIsClient] = useState(false);
  const [zIndex, setZIndex] = useState(baseZIndex);

  useIsomorphicLayoutEffect(() => {
    setIsClient(true);
  }, []);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      layerRef.current = node;
      assignRef(forwardedRef, node);
    },
    [forwardedRef],
  );

  // z-index: later dialogs sit above earlier ones
  useIsomorphicLayoutEffect(() => {
    if (!open) return undefined;
    setZIndex(pushDialog(id, baseZIndex));
    return () => removeDialog(id);
  }, [open, id, baseZIndex]);

  // scroll lock (kept through the exit animation to avoid a layout jump)
  useEffect(() => {
    if (!mounted || !modal) return undefined;
    return lockBodyScroll();
  }, [mounted, modal]);

  // Background hiding and focus. Cleanup un-hides first so focus can return to an element
  // that was inert while the dialog was open.
  const active = open && isClient;
  useEffect(() => {
    if (!active) return undefined;
    const layer = layerRef.current;
    const content = contentRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const restoreBackground = modal && layer ? hideOthers(layer) : () => undefined;
    if (content) focusInitial(content);

    return () => {
      restoreBackground();
      const current = document.activeElement;
      const focusWasLeftBehind = !current || current === document.body || !!content?.contains(current);
      if (focusWasLeftBehind && previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [active, modal, contentRef]);

  // Escape: only the top-most dialog reacts. Non-modal dialogs only react while focus is inside.
  useEffect(() => {
    if (!open || !closeOnEscape) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !isTopDialog(id)) return;
      const focusInside = !!contentRef.current?.contains(document.activeElement);
      if (modal || focusInside) requestClose('escape');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, closeOnEscape, modal, id, contentRef, requestClose]);

  // A click only dismisses when it both started and ended on this dialog's own mask. This
  // ignores text selections that end outside, and events bubbling from nested dialogs.
  const isOwnMask = (event: ReactPointerEvent<HTMLDivElement> | ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    return (
      target.closest('.prx-dialog') === event.currentTarget &&
      (target === event.currentTarget || target.classList.contains('prx-dialog-backdrop'))
    );
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    pressStartedOnMask.current = modal && isOwnMask(event);
  };

  const handleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    const startedOnMask = pressStartedOnMask.current;
    pressStartedOnMask.current = false;
    if (event.defaultPrevented || !modal || !dismissable || !startedOnMask || !isOwnMask(event)) return;
    requestClose('outside');
  };

  if (!isClient || !mounted) return null;

  const layer = (
    <div
      {...rest}
      ref={setRefs}
      className={cx('prx-dialog', className)}
      style={{ ...style, '--prx-dialog-z': zIndex } as CSSProperties}
      data-state={open ? 'open' : 'closed'}
      data-modal={modal ? 'true' : 'false'}
      data-position={context.fullScreen ? 'full' : context.position}
      data-scroll={context.scrollBehavior}
      data-fullscreen={context.fullScreen ? '' : undefined}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {children}
    </div>
  );

  return appendTo === 'body' ? createPortal(layer, document.body) : layer;
});
PrxDialogPortal.displayName = 'PrxDialog.Portal';

/* -------------------------------------------------------------------------- */
/*  Backdrop                                                                   */
/* -------------------------------------------------------------------------- */

const PrxDialogBackdrop = forwardRef<HTMLDivElement, PrxDialogBackdropProps>(function PrxDialogBackdrop(
  { className, ...rest },
  ref,
) {
  const { open, modal, dismissable } = useDialogContext('<PrxDialog.Backdrop>');

  // Click handling lives on the portal layer. On a non-modal dialog the backdrop is
  // purely visual and lets clicks through to the page.
  return (
    <div
      aria-hidden="true"
      {...rest}
      ref={ref}
      className={cx('prx-dialog-backdrop', className)}
      data-state={open ? 'open' : 'closed'}
      data-modal={modal ? 'true' : 'false'}
      data-dismissable={modal && dismissable ? 'true' : 'false'}
    />
  );
});
PrxDialogBackdrop.displayName = 'PrxDialog.Backdrop';

/* -------------------------------------------------------------------------- */
/*  Content                                                                    */
/* -------------------------------------------------------------------------- */

const PrxDialogContent = forwardRef<HTMLDivElement, PrxDialogContentProps>(function PrxDialogContent(
  { className, style, onKeyDown, onAnimationEnd, children, ...rest },
  forwardedRef,
) {
  const context = useDialogContext('<PrxDialog.Content>');
  const { contentRef, open, modal, parts, titleId, headerId, descriptionId, contentId, offset, handleExited } = context;

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      assignRef(forwardedRef, node);
    },
    [contentRef, forwardedRef],
  );

  const labelledBy = parts.title ? titleId : parts.header ? headerId : undefined;

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab' || !modal) return;
    // keys from a nested dialog bubble through the React tree, but not the DOM
    if (!event.currentTarget.contains(event.target as Node)) return;
    trapFocus(event, event.currentTarget);
  };

  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLDivElement>) => {
    onAnimationEnd?.(event);
    if (event.target === event.currentTarget && !open) handleExited();
  };

  const contentStyle = {
    ...style,
    '--prx-dialog-drag-x': `${offset.x}px`,
    '--prx-dialog-drag-y': `${offset.y}px`,
  } as CSSProperties;

  return (
    <div
      role="dialog"
      aria-modal={modal ? true : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={parts.description ? descriptionId : undefined}
      tabIndex={-1}
      {...rest}
      ref={setRefs}
      id={contentId}
      className={cx('prx-dialog-content', className)}
      style={contentStyle}
      data-state={open ? 'open' : 'closed'}
      data-position={context.fullScreen ? 'full' : context.position}
      data-fullscreen={context.fullScreen ? '' : undefined}
      onKeyDown={handleKeyDown}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
});
PrxDialogContent.displayName = 'PrxDialog.Content';

/* -------------------------------------------------------------------------- */
/*  Header (drag handle), Title, Description, Body, Footer                     */
/* -------------------------------------------------------------------------- */

interface DragSession {
  pointerId: number;
  startX: number;
  startY: number;
  origin: Offset;
  bounds: Bounds;
}

const KEY_DELTAS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const PrxDialogHeader = forwardRef<HTMLDivElement, PrxDialogHeaderProps>(function PrxDialogHeader(
  { className, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onKeyDown, children, ...rest },
  ref,
) {
  const { headerId, registerPart, draggable, offset, setOffset, contentRef } = useDialogContext('<PrxDialog.Header>');
  const session = useRef<DragSession | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    registerPart('header', true);
    return () => registerPart('header', false);
  }, [registerPart]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || !draggable || event.button !== 0) return;
    if ((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return; // e.g. the close button
    const content = contentRef.current;
    if (!content) return;

    session.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: offset,
      bounds: getDragBounds(content, offset),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    setOffset({
      x: clamp(current.origin.x + event.clientX - current.startX, current.bounds.minX, current.bounds.maxX),
      y: clamp(current.origin.y + event.clientY - current.startY, current.bounds.minY, current.bounds.maxY),
    });
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) return;
    session.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  // keyboard alternative to dragging: arrow keys move the dialog, Shift moves it further
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !draggable || event.target !== event.currentTarget) return;
    const direction = KEY_DELTAS[event.key];
    const content = contentRef.current;
    if (!direction || !content) return;

    event.preventDefault();
    const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
    const bounds = getDragBounds(content, offset);
    setOffset({
      x: clamp(offset.x + direction[0] * step, bounds.minX, bounds.maxX),
      y: clamp(offset.y + direction[1] * step, bounds.minY, bounds.maxY),
    });
  };

  return (
    <div
      {...(draggable ? { tabIndex: 0, 'aria-keyshortcuts': 'ArrowUp ArrowDown ArrowLeft ArrowRight' } : {})}
      {...rest}
      ref={ref}
      id={headerId}
      className={cx('prx-dialog-header', className)}
      data-draggable={draggable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      data-prx-dialog-drag-handle={draggable ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        endDrag(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        endDrag(event);
      }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
});
PrxDialogHeader.displayName = 'PrxDialog.Header';

/** Names the dialog (`aria-labelledby`). Renders an `h2`. */
const PrxDialogTitle = forwardRef<HTMLHeadingElement, PrxDialogTitleProps>(function PrxDialogTitle(
  { className, ...rest },
  ref,
) {
  const { titleId, registerPart } = useDialogContext('<PrxDialog.Title>');

  useEffect(() => {
    registerPart('title', true);
    return () => registerPart('title', false);
  }, [registerPart]);

  return <h2 {...rest} ref={ref} id={titleId} className={cx('prx-dialog-title', className)} />;
});
PrxDialogTitle.displayName = 'PrxDialog.Title';

/** Describes the dialog (`aria-describedby`). */
const PrxDialogDescription = forwardRef<HTMLParagraphElement, PrxDialogDescriptionProps>(
  function PrxDialogDescription({ className, ...rest }, ref) {
    const { descriptionId, registerPart } = useDialogContext('<PrxDialog.Description>');

    useEffect(() => {
      registerPart('description', true);
      return () => registerPart('description', false);
    }, [registerPart]);

    return <p {...rest} ref={ref} id={descriptionId} className={cx('prx-dialog-description', className)} />;
  },
);
PrxDialogDescription.displayName = 'PrxDialog.Description';

const PrxDialogBody = forwardRef<HTMLDivElement, PrxDialogBodyProps>(function PrxDialogBody(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx('prx-dialog-body', className)} />;
});
PrxDialogBody.displayName = 'PrxDialog.Body';

const PrxDialogFooter = forwardRef<HTMLDivElement, PrxDialogFooterProps>(function PrxDialogFooter(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx('prx-dialog-footer', className)} />;
});
PrxDialogFooter.displayName = 'PrxDialog.Footer';

/* -------------------------------------------------------------------------- */
/*  Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const PrxDialog = {
  Root: PrxDialogRoot,
  Trigger: PrxDialogTrigger,
  Portal: PrxDialogPortal,
  Backdrop: PrxDialogBackdrop,
  Content: PrxDialogContent,
  Header: PrxDialogHeader,
  Title: PrxDialogTitle,
  Description: PrxDialogDescription,
  Body: PrxDialogBody,
  Footer: PrxDialogFooter,
  Close: PrxDialogClose,
} as const;

export {
  PrxDialogRoot,
  PrxDialogTrigger,
  PrxDialogPortal,
  PrxDialogBackdrop,
  PrxDialogContent,
  PrxDialogHeader,
  PrxDialogTitle,
  PrxDialogDescription,
  PrxDialogBody,
  PrxDialogFooter,
  PrxDialogClose,
};
