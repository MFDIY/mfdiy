import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useRef, useState, type AnimationEvent, type PointerEvent, type ReactNode } from 'react';

import { Frame } from './Frame.js';
import * as styles from './Pressable.css.js';
import { pressHandlers } from './pressHandlers.js';

export const pressStatuses = ['idle', 'pending', 'ok', 'failed'] as const;

/** Where the last press stands: waiting for the game, accepted, or refused. */
export type PressStatus = (typeof pressStatuses)[number];

export type PressableProps = {
  children: ReactNode;
  /** Announces a widget whose page is shown; it looks no different, as that's a signal of its own (ADR-0017). */
  current?: boolean | undefined;
  /** The action can't be used: its corners hide, and pressing it shows it refused, without sending it. */
  disabled?: boolean | undefined;
  /**
   * Holds what it shows still, the game's answer and the waiting lights paused at their start, so a
   * specimen shows each state as it first appears (the theme editor, themes/theme-editor.md).
   */
  frozen?: boolean | undefined;
  /** Names it for assistive technology, where its content doesn't, such as a Light's legend (its `role="status"` hides it). */
  label?: string | undefined;
  onPress: () => void;
  /**
   * A tap's ripple held still, partway spread, from this point: shares of the widget's width and
   * height from its top left corner. For a specimen (the theme editor, themes/theme-editor.md); shown
   * with reduced motion too, as it doesn't move.
   */
  ripple?: { x: number; y: number } | undefined;
  status?: PressStatus | undefined;
};

const rims = { failed: 'refused', idle: undefined, ok: 'accepted', pending: 'pending' } as const;

/**
 * Makes any widget pressable: it fires on touch (ADR-0039) and shows, with corners in the corner box
 * around the widget, that it can be pressed. A tap ripples from the touch point, inside the widget; a
 * rim in the corner box then shows the game's answer. It has no hover or pressed look, since the MFD
 * is used by touch. Widgets without an action keep the same room in a `CornerBox`, so the two line
 * up.
 *
 * The corners are never in the accent, which an accepted press uses.
 *
 * While its action is unavailable, only the corners go: what the widget shows is still true.
 */
export function Pressable({
  children,
  current = false,
  disabled = false,
  frozen = false,
  label,
  onPress,
  ripple: heldRipple,
  status = 'idle'
}: PressableProps) {
  const layer = useRef<HTMLDivElement>(null);
  const [tap, setTap] = useState<{ key: number; x: number; y: number } | null>(null);
  const [refusal, setRefusal] = useState({ active: false, replay: 0 });
  const handlers = pressHandlers(
    disabled ? () => setRefusal(current => ({ active: true, replay: current.replay + 1 })) : onPress
  );
  const rim = rims[status] ?? (refusal.active ? 'refused' : undefined);

  function ripple(event: PointerEvent) {
    const bounds = layer.current?.getBoundingClientRect();

    if (event.button === 0 && bounds) {
      setTap(previous => ({
        key: (previous?.key ?? 0) + 1,
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      }));
    }
  }

  function settle(event: AnimationEvent) {
    if (event.animationName === styles.pulse || event.animationName === styles.hold) {
      setRefusal(current => ({ ...current, active: false }));
    }
  }

  return (
    <Frame
      {...handlers}
      aria-current={current ? 'page' : undefined}
      aria-disabled={disabled ? true : undefined}
      aria-label={label}
      className={[styles.cornerBox, styles.pressable]}
      data-frozen={frozen ? '' : undefined}
      data-rim={rim}
      onPointerDown={event => {
        ripple(event);
        handlers.onPointerDown(event);
      }}
      overflow='visible'
      tagName='button'
      touchAction='none'
      type='button'
      userSelect='none'
    >
      {children}
      <Box aria-hidden className={styles.tapLayer} pointerEvents='none' position='absolute' ref={layer}>
        {heldRipple ? (
          <Box
            className={[styles.tap, styles.heldTap]}
            cssVariables={assignInlineVars({
              [styles.tapX]: `${heldRipple.x * 100}%`,
              [styles.tapY]: `${heldRipple.y * 100}%`
            })}
            position='absolute'
          />
        ) : tap ? (
          <Box
            className={styles.tap}
            cssVariables={assignInlineVars({ [styles.tapX]: `${tap.x}px`, [styles.tapY]: `${tap.y}px` })}
            key={tap.key}
            onAnimationEnd={() => setTap(null)}
            position='absolute'
          />
        ) : null}
      </Box>
      <Box aria-hidden className={styles.cue} inset='none' pointerEvents='none' position='absolute' />
      <Box aria-hidden className={styles.waiting} inset='none' pointerEvents='none' position='absolute' />
      <Box aria-hidden className={styles.accepted} inset='none' pointerEvents='none' position='absolute' />
      <Box
        aria-hidden
        className={styles.refused}
        inset='none'
        key={refusal.replay}
        onAnimationEnd={settle}
        pointerEvents='none'
        position='absolute'
      />
    </Frame>
  );
}
