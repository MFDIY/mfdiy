import type { Stop } from './props/Stop.js';

import { Drawer } from '@base-ui/react/drawer';
import {
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type PropsWithChildren,
  type RefObject
} from 'react';

import { portalClass } from '../../contexts/PopupLayer/popupLayer.js';
import { designSystem } from '../../styles/design-system.js';
import { onRaisedSurface } from '../../styles/surface.css.js';
import { Box } from '../Box/Box.js';
import { ScrollContainer } from '../ScrollContainer/ScrollContainer.js';
import { Text } from '../Text/Text.js';

import * as styles from './Sheet.css.js';

export { stops } from './props/Stop.js';

/** Covers the screen, but lets everything outside the sheet be pressed, unless the sheet is modal. */
const viewportClass = designSystem({
  alignItems: 'flex-end',
  display: 'flex',
  inset: 'none',
  pointerEvents: 'none',
  position: 'fixed'
});

/**
 * Flat, like everything else (design/controls.md): darkened, never blurred. One per stack of sheets,
 * under all of them.
 */
const backdropClass = [
  designSystem({ backgroundColor: 'backdrop', inset: 'none', position: 'fixed' }),
  styles.backdrop
].join(' ');

/** What a sheet stacked inside another learns from it. */
type SheetStack = {
  /** Moves the sheets under a stacked one to where it came to rest, so they stay there when it closes. */
  onStop: (stop: Stop) => void;
  /** This sheet and the ones it's stacked on, which follow the top sheet. */
  popups: readonly RefObject<HTMLDivElement | null>[];
  stop: Stop;
};

/** The custom property name in a `var()` from vanilla-extract, to set it on an element. */
const frontOffsetName = styles.frontOffset.slice('var('.length, -1);

const SheetStackContext = createContext<SheetStack | null>(null);

/** A step lighter than the page: in a flat design, tone is what says it's on top (design/brand.md). */
const popupClass = [
  designSystem({
    backgroundColor: 'surface.raised',
    borderTopColor: 'line.strong',
    borderTopStyle: 'solid',
    borderTopWidth: 'hairline',
    color: 'text',
    display: 'flex',
    flexDirection: 'column',
    outlineStyle: 'none',
    pointerEvents: 'auto',
    touchAction: 'none',
    width: 'full'
  }),
  styles.popup
].join(' ');

/**
 * Pads and scrolls its content, with the padding inside, so the scrollbar is at the sheet's edge;
 * the page never scrolls (ADR-0022). Content doesn't scroll itself: a part that stays in view, like a
 * search field, sticks, on the sheet's own background.
 */
const contentClass = designSystem({
  display: 'flex',
  flexDirection: 'column',
  flexBasis: 'auto',
  flexGrow: '1',
  flexShrink: '1',
  minHeight: 'none',
  overscrollBehavior: 'none',
  touchAction: 'auto'
});

/** Until the peeking shape is measured: about its height with a mouse. */
const FALLBACK_PEEK_HEIGHT = 64;

/** Fractions of the screen's height, as Base UI's Drawer takes them. */
export const snapPoints = { half: 0.5, full: 1 } as const satisfies Record<Stop, number>;

export type SheetProps = PropsWithChildren<{
  /**
   * Where the sheet first rests; the user can drag it to the other stop. A sheet stacked inside
   * another opens where that one rests, unless this says otherwise.
   */
  defaultStop?: Stop | undefined;
  /**
   * Keeps the user in the sheet until it's closed: what's behind it can't be pressed. Alone, it
   * darkens the page, and pressing outside closes it. Stacked inside another sheet, e.g. for a side
   * task, it closes only by its own controls (or by choosing something in it). The sheets under it
   * rise just above it and follow it as it moves, rising half as much again at each level; dragged
   * closed, it leaves them half open. The bottom sheet's backdrop darkens the page under the stack.
   */
  modal?: boolean | undefined;
  /** Fires when the user closes the sheet: Escape, or swiping it down. Content can close it too. */
  onClose: () => void;
  /** Fires when the user drags a peeking sheet up, or presses its handle. */
  onOpen?: (() => void) | undefined;
  /** Shows the sheet. It slides in and out as this changes; with `peek`, it slides down to peek. */
  open: boolean;
  /**
   * Closed, the sheet doesn't leave: it rests at the bottom with only its handle and title in
   * view, to be dragged up again or opened by pressing them, like a map's sheet.
   * Reserve its room with `SheetPeekSpace`.
   */
  peek?: boolean | undefined;
  /** Names the sheet, in small text under its handle, peeking or open. */
  title: string;
}>;

/**
 * Takes up as much room as a peeking sheet covers: a control's height, a touch target on phones,
 * and what the phone keeps clear at the bottom. Put it under the main content, so that stops above
 * the sheet rather than running underneath. The sheet measures the same shape, so the two match.
 */
export function SheetPeekSpace() {
  return (
    <Box aria-hidden className={styles.safeBottom} flexShrink='0'>
      <Box height='control' />
    </Box>
  );
}

/**
 * A sheet that slides up from the bottom of the screen, built on Base UI's Drawer (ADR-0033). It
 * isn't modal: what's above it stays in view and can still be pressed, like a map above a place's
 * details. It rests at half or full height, and only its content scrolls. Half open, it never grows
 * from its content, unlike a sheet in Maps or iOS: pushing up only scrolls, so what's above stays in
 * view, and opening fully is a deliberate drag on its header. It has no buttons of its own, so every
 * row goes to the content, only a handle with its title under it, the same peeking or open, so
 * nothing shifts when it's let go: it's dragged or flicked between its stops, Escape closes it, and
 * its content closes it where that makes sense. It may scroll, unlike an MFD page, as it's the
 * builder's interface (ADR-0022). Opening it focuses the sheet itself, never a field, so no on-screen
 * keyboard covers it until a field is tapped. A sheet that's already showing when it mounts, such as
 * a peeking one on a page just switched to, appears where it rests; it slides only once it moves or
 * is touched.
 */
export function Sheet({
  children,
  defaultStop,
  modal = false,
  onClose,
  onOpen,
  open,
  peek = false,
  title
}: SheetProps) {
  const parent = use(SheetStackContext);
  const startingStop = defaultStop ?? parent?.stop ?? 'half';
  const [stop, setStop] = useState<Stop>(startingStop);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);

    if (open && parent) {
      setStop(startingStop);
    }
  }

  const peeking = peek && !open;
  const place = peeking ? 'peek' : open ? stop : 'closed';
  const [lastPlace, setLastPlace] = useState(place);
  const [moved, setMoved] = useState(false);

  if (place !== lastPlace) {
    setLastPlace(place);
    setMoved(true);
  }

  const nested = parent !== null;
  const ancestors = parent?.popups;
  const [popupElement, setPopupElement] = useState<HTMLDivElement | null>(null);
  const popupCallbackRef = useCallback((element: HTMLDivElement | null) => {
    popupRef.current = element;
    setPopupElement(element);
  }, []);

  function moveTo(next: Stop) {
    setStop(next);
    parent?.onStop(next);
  }

  useLayoutEffect(() => {
    if (!ancestors || !open || !popupElement) {
      return;
    }

    const front = popupElement;

    function follow() {
      if (front.hasAttribute('data-nested-drawer-open')) {
        return;
      }

      const snap = front.style.getPropertyValue('--drawer-snap-point-offset') || '0px';
      const swipe = front.style.getPropertyValue('--drawer-swipe-movement-y') || '0px';

      for (const ancestor of ancestors ?? []) {
        ancestor.current?.style.setProperty(frontOffsetName, `calc(${snap} + ${swipe})`);
      }
    }

    follow();

    const observer = new MutationObserver(follow);

    observer.observe(front, { attributeFilter: ['data-nested-drawer-open', 'style'] });

    return () => observer.disconnect();
  }, [ancestors, open, popupElement]);
  const [peekHeight, setPeekHeight] = useState(FALLBACK_PEEK_HEIGHT);
  const popupRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const shape = peekRef.current;

    if (!peek || !shape) {
      return;
    }

    const observer = new ResizeObserver(() => setPeekHeight(shape.offsetHeight));

    setPeekHeight(shape.offsetHeight);
    observer.observe(shape);

    return () => observer.disconnect();
  }, [peek, popupElement]);

  const peekPoint = `${peekHeight}px`;

  return (
    <Drawer.Root
      disablePointerDismissal={!modal || nested}
      modal={modal}
      onOpenChange={(next, details) => {
        if (!next && open) {
          if (details.reason === 'swipe') {
            parent?.onStop('half');
          }

          onClose();
        }
      }}
      onSnapPointChange={point => {
        if (point === null) {
          return;
        }

        if (point === peekPoint) {
          onClose();

          return;
        }

        moveTo(point === snapPoints.full ? 'full' : 'half');

        if (!open) {
          onOpen?.();
        }
      }}
      open={open || peek}
      snapPoint={peeking ? peekPoint : snapPoints[stop]}
      snapPoints={peek ? [peekPoint, snapPoints.half, snapPoints.full] : [snapPoints.half, snapPoints.full]}
      // A flick moves one stop at a time (full to half, half to closed), like a map's sheet.
      snapToSequentialPoints
    >
      <Drawer.Portal className={portalClass}>
        {nested ? null : <Drawer.Backdrop className={backdropClass} data-modal={modal ? '' : undefined} />}
        <Drawer.Viewport className={viewportClass}>
          <Drawer.Popup
            aria-label={title}
            className={popupClass}
            data-moved={moved ? '' : undefined}
            initialFocus={popupRef}
            onKeyDownCapture={() => setMoved(true)}
            onPointerDownCapture={() => setMoved(true)}
            ref={popupCallbackRef}
          >
            <Box
              aria-label={peeking ? `Open ${title}` : undefined}
              cursor={peeking ? 'pointer' : 'grab'}
              flexShrink='0'
              onClick={peeking ? onOpen : undefined}
              onKeyDown={
                peeking
                  ? event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onOpen?.();
                      }
                    }
                  : undefined
              }
              role={peeking ? 'button' : undefined}
              tabIndex={peeking ? 0 : undefined}
              touchAction='none'
              userSelect='none'
            >
              <Box
                alignItems='center'
                display='flex'
                flexDirection='column'
                gap='2x'
                height='control'
                justifyContent='center'
                paddingInline='5x'
              >
                <Box backgroundColor='line.strong' flexShrink='0' height='1x' width='6x' />
                <Box maxWidth='full' minWidth='none'>
                  <Text color='text.dim' truncate variant='label'>
                    {title}
                  </Text>
                </Box>
              </Box>
            </Box>
            <Box pointerEvents='none' position='absolute' ref={peekRef} top='none' width='full'>
              <SheetPeekSpace />
            </Box>
            <Drawer.Content className={contentClass}>
              <ScrollContainer>
                <Box
                  backgroundColor='surface.raised'
                  className={onRaisedSurface}
                  paddingBottom='5x'
                  paddingInline='5x'
                  paddingTop='3x'
                >
                  <SheetStackContext value={{ onStop: moveTo, popups: [...(ancestors ?? []), popupRef], stop }}>
                    {children}
                  </SheetStackContext>
                </Box>
                <Box className={styles.safeBottom} />
              </ScrollContainer>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
