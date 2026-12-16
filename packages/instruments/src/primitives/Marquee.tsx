import type { ReactNode } from 'react';

import { Box, type BoxProps } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';

import * as styles from './Marquee.css.js';
import { useStill } from './Still.js';

/** In ems a second, so a text moves the same number of letters a second at any size. */
const SPEED = 4;
const PAUSE_BEFORE = 2;
const PAUSE_AFTER = 1.5;
const BACK_SPEED = 3;
const LEAST_BACK = 0.3;
const OPEN_CLIP = 'inset(-1em -100vw -1em 0)';
const SHUT_CLIP = 'inset(-1em 0 -1em 0)';

/** Goes up each time the MFD comes back into view, so cut texts scroll again. */
const MarqueeEpoch = createContext(0);

/**
 * Scrolls an MFD's cut texts again when it comes back into view, e.g. after the player switches back
 * to its browser tab. Without one, a marquee scrolls only when it appears.
 */
export function MarqueeProvider({ children }: { children: ReactNode }) {
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    function onChange() {
      if (document.visibilityState === 'visible') {
        setEpoch(count => count + 1);
      }
    }

    document.addEventListener('visibilitychange', onChange);

    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return <MarqueeEpoch value={epoch}>{children}</MarqueeEpoch>;
}

export type MarqueeProps = Omit<BoxProps<'div'>, 'children' | 'ref'> & {
  children: string;
  labelClassName?: BoxProps<'div'>['className'];
  unit?: string | undefined;
  unitClassName?: BoxProps<'div'>['className'];
};

/**
 * A line of text, and its unit at the end, cut short with an ellipsis when the text doesn't fit. Cut,
 * it appears whole up to the line's end, the unit pushed out of view; after a pause it scrolls until
 * its end and the unit are in view; after another, the unit stays in its place while the text scrolls
 * back behind it, and rests cut. Once each time it appears, never continuously, as motion on an MFD
 * should mean something changed; never with reduced motion or in a `Still` MFD, where it stays cut.
 * Clipped by `clip-path` while it runs, never by switching `overflow`, which shifts the widget below
 * by a fraction of a pixel. Takes the line's layout as props.
 *
 * The builder doesn't flag a cut text: whether it's cut depends on the screen that shows it, and this
 * shows it whole.
 */
export function Marquee({ children, className, labelClassName, unit, unitClassName, ...lineProps }: MarqueeProps) {
  const line = useRef<HTMLDivElement>(null);
  const labelBox = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const unitBox = useRef<HTMLSpanElement>(null);
  const epoch = useContext(MarqueeEpoch);
  const still = useStill() !== undefined;
  const reduced = useMatchesMediaQuery('(prefers-reduced-motion: reduce)') || still;

  useLayoutEffect(() => {
    const lineElement = line.current;
    const labelElement = labelBox.current;
    const trackElement = track.current;
    const unitElement = unitBox.current;

    if (reduced || !lineElement || !labelElement || !trackElement) {
      return;
    }

    let animations: Animation[] = [];
    let cancelled = false;

    function prepare() {
      if (cancelled || !lineElement || !labelElement || !trackElement) {
        return;
      }

      const distance = trackElement.offsetWidth - labelElement.clientWidth;

      if (distance <= 0.5) {
        return;
      }

      const speed = SPEED * parseFloat(getComputedStyle(labelElement).fontSize);
      const out = distance / speed;
      const seconds = out + PAUSE_AFTER + Math.max(distance / (BACK_SPEED * speed), LEAST_BACK);
      const arrived = out / seconds;
      const locked = (out + PAUSE_AFTER / 2) / seconds;
      const returning = (out + PAUSE_AFTER) / seconds;
      const timing: KeyframeAnimationOptions = { duration: seconds * 1000, fill: 'backwards' };
      const at = (x: number) => `translateX(${x}px)`;
      const inRow = !getComputedStyle(lineElement).flexDirection.startsWith('column');

      lineElement.dataset['running'] = '';
      animations = [
        trackElement.animate(
          [
            { offset: 0, transform: at(0) },
            { offset: arrived, transform: at(-distance) },
            { easing: 'ease-in-out', offset: returning, transform: at(-distance) },
            { offset: 1, transform: at(0) }
          ],
          timing
        ),
        labelElement.animate(
          [
            { clipPath: OPEN_CLIP, offset: 0 },
            { clipPath: OPEN_CLIP, offset: locked },
            { clipPath: SHUT_CLIP, offset: locked },
            { clipPath: SHUT_CLIP, offset: 1 }
          ],
          timing
        ),
        ...(unitElement && inRow
          ? [
              unitElement.animate(
                [
                  { offset: 0, transform: at(distance) },
                  { offset: arrived, transform: at(0) },
                  { offset: 1, transform: at(0) }
                ],
                timing
              )
            ]
          : [])
      ];

      const now = document.timeline.currentTime;
      const start = (typeof now === 'number' ? now : performance.now()) + PAUSE_BEFORE * 1000;

      for (const animation of animations) {
        animation.startTime = start;
      }

      animations[0]?.finished.then(
        () => delete lineElement.dataset['running'],
        () => {}
      );
    }

    if (document.fonts.status === 'loaded') {
      prepare();
    } else {
      void document.fonts.ready.then(prepare);
    }

    return () => {
      cancelled = true;

      for (const animation of animations) {
        animation.cancel();
      }

      delete lineElement.dataset['running'];
    };
  }, [children, epoch, reduced, unit]);

  return (
    <Box
      className={[styles.line, className]}
      display='flex'
      justifyContent='space-between'
      minWidth='none'
      {...lineProps}
      ref={line}
    >
      <Box className={[styles.label, labelClassName]} minWidth='none' ref={labelBox} whiteSpace='nowrap'>
        <Box className={styles.track} ref={track} tagName='span'>
          {children}
        </Box>
      </Box>
      {unit ? (
        <Box className={[styles.unit, unitClassName]} flexShrink='0' ref={unitBox} tagName='span' whiteSpace='nowrap'>
          {unit}
        </Box>
      ) : null}
    </Box>
  );
}
