import type { ReactNode } from 'react';

import { Box, type BoxProps } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import * as styles from './Marquee.css.js';

export const marqueeOrders = ['together', 'in turn'] as const;
export const marqueeReturns = ['loop', 'back', 'fade'] as const;
export const marqueeUnits = ['joins', 'stays'] as const;

/**
 * Temporary, while the marquee's motion is compared with the maintainer (0018): the choices still
 * open. Once chosen, the winners become constants and this goes.
 */
export type MarqueeSketch = {
  /** Whether a page's cut texts scroll at once or one after another, in reading order. */
  order: (typeof marqueeOrders)[number];
  /** Seconds the end of the text holds before it returns; not with `loop`, which runs on. */
  pauseAfter: number;
  /** Seconds a text rests, cut, before it scrolls. */
  pauseBefore: number;
  /** How the start comes back: running on into it, scrolling back, or fading. */
  return: (typeof marqueeReturns)[number];
  /** In ems a second, so a text moves the same number of letters a second at any size. */
  speed: number;
  /** Whether a unit with too little room left beside it joins the scrolling text. */
  unit: (typeof marqueeUnits)[number];
};

export const defaultMarqueeSketch: MarqueeSketch = {
  order: 'together',
  pauseAfter: 1.5,
  pauseBefore: 1,
  return: 'loop',
  speed: 4,
  unit: 'joins'
};

type Run = {
  element: HTMLElement;
  seconds: number;
  start: (delay: number) => void;
};

type MarqueeContextValue = {
  /** Goes up each time the MFD comes back into view, so cut texts scroll again. */
  epoch: number;
  schedule: (run: Run) => () => void;
  sketch: MarqueeSketch;
};

const MarqueeContext = createContext<MarqueeContextValue>({
  epoch: 0,
  schedule: run => {
    run.start(defaultMarqueeSketch.pauseBefore);

    return () => {};
  },
  sketch: defaultMarqueeSketch
});

/** The marquee's settings in effect, e.g. whether a unit joins its label. */
export function useMarqueeSketch(): MarqueeSketch {
  return useContext(MarqueeContext).sketch;
}

const ROW = 8;
const TURN_GAP = 0.25;

function inReadingOrder(runs: readonly Run[]): Run[] {
  const placed = runs.map(run => ({ rect: run.element.getBoundingClientRect(), run }));

  placed.sort((a, b) => Math.round(a.rect.top / ROW) - Math.round(b.rect.top / ROW) || a.rect.left - b.rect.left);

  return placed.map(({ run }) => run);
}

type MarqueeProviderProps = {
  children: ReactNode;
  /** Temporary: the choices being compared. */
  sketch?: MarqueeSketch | undefined;
};

/**
 * Times an MFD's marquees (0018): the cut texts that start together, as a page opens, scroll at once
 * or one after another, and all scroll again when the MFD comes back into view, e.g. after the
 * player switches back to its browser tab. Without one, each marquee scrolls on its own.
 */
export function MarqueeProvider({ children, sketch = defaultMarqueeSketch }: MarqueeProviderProps) {
  const [epoch, setEpoch] = useState(0);
  const pending = useRef<Run[]>([]);

  useEffect(() => {
    function onChange() {
      if (document.visibilityState === 'visible') {
        setEpoch(count => count + 1);
      }
    }

    document.addEventListener('visibilitychange', onChange);

    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  const value = useMemo<MarqueeContextValue>(
    () => ({
      epoch,
      schedule: run => {
        pending.current.push(run);

        if (pending.current.length === 1) {
          setTimeout(() => {
            const runs = inReadingOrder(pending.current);
            let at = sketch.pauseBefore;

            pending.current = [];

            for (const next of runs) {
              next.start(at);

              if (sketch.order === 'in turn') {
                at += next.seconds + TURN_GAP;
              }
            }
          }, 0);
        }

        return () => {
          pending.current = pending.current.filter(candidate => candidate !== run);
        };
      },
      sketch
    }),
    [epoch, sketch]
  );

  return <MarqueeContext value={value}>{children}</MarqueeContext>;
}

type Plan = { keyframes: Keyframe[]; seconds: number };

const BACK_SPEED = 3;
const FADE = 0.3;

function planFor(box: HTMLElement, text: HTMLElement, sketch: MarqueeSketch): Plan | null {
  const width = text.offsetWidth;
  const room = box.clientWidth;

  if (width <= room + 0.5) {
    return null;
  }

  const size = parseFloat(getComputedStyle(box).fontSize);
  const speed = sketch.speed * size;
  const at = (x: number) => `translateX(${-x}px)`;

  if (sketch.return === 'loop') {
    const distance = width + styles.LOOP_GAP_EM * size;

    return { keyframes: [{ transform: at(0) }, { transform: at(distance) }], seconds: distance / speed };
  }

  const distance = width - room;
  const there = distance / speed;
  const hold = sketch.pauseAfter;

  if (sketch.return === 'back') {
    const seconds = there + hold + Math.max(distance / (BACK_SPEED * speed), FADE);

    return {
      keyframes: [
        { offset: 0, transform: at(0) },
        { offset: there / seconds, transform: at(distance) },
        { easing: 'ease-in-out', offset: (there + hold) / seconds, transform: at(distance) },
        { offset: 1, transform: at(0) }
      ],
      seconds
    };
  }

  const seconds = there + hold + 2 * FADE;
  const faded = (there + hold + FADE) / seconds;

  return {
    keyframes: [
      { offset: 0, opacity: 1, transform: at(0) },
      { offset: there / seconds, opacity: 1, transform: at(distance) },
      { offset: (there + hold) / seconds, opacity: 1, transform: at(distance) },
      { offset: faded, opacity: 0, transform: at(distance) },
      { offset: faded, opacity: 0, transform: at(0) },
      { offset: 1, opacity: 1, transform: at(0) }
    ],
    seconds
  };
}

type MarqueeProps = {
  children: string;
  className?: BoxProps<'div'>['className'];
  /** Text that scrolls with it, in a class of its own, e.g. a unit with no room left beside it. */
  suffix?: string | undefined;
  suffixClassName?: string | undefined;
};

/**
 * One line of text, cut short with an ellipsis when it doesn't fit, that scrolls once to show the
 * rest when it appears, then rests (0018). Never continuously, as motion on an MFD should mean
 * something changed; never with reduced motion, where it stays cut.
 */
export function Marquee({ children, className, suffix, suffixClassName }: MarqueeProps) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const { epoch, schedule, sketch } = useContext(MarqueeContext);
  const reduced = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced) {
      return;
    }

    let animation: Animation | undefined;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unschedule = () => {};

    void document.fonts.ready.then(() => {
      const element = box.current;
      const plan = element && text.current ? planFor(element, text.current, sketch) : null;

      if (cancelled || !element || !plan) {
        return;
      }

      unschedule = schedule({
        element,
        seconds: plan.seconds,
        start: delay => {
          if (cancelled) {
            return;
          }

          timer = setTimeout(() => {
            setRunning(true);
            animation = track.current?.animate(plan.keyframes, { duration: plan.seconds * 1000, easing: 'linear' });

            if (animation) {
              animation.onfinish = () => setRunning(false);
            }
          }, delay * 1000);
        }
      });
    });

    return () => {
      cancelled = true;
      unschedule();
      clearTimeout(timer);
      animation?.cancel();
      setRunning(false);
    };
  }, [children, epoch, reduced, schedule, sketch, suffix]);

  const line = (
    <>
      {children}
      {suffix ? <span className={[styles.suffix, suffixClassName].filter(Boolean).join(' ')}>{suffix}</span> : null}
    </>
  );

  return (
    <Box
      className={[styles.marquee, className]}
      data-running={running}
      minWidth='none'
      overflow='hidden'
      ref={box}
      whiteSpace='nowrap'
    >
      <Box className={styles.track} ref={track} tagName='span'>
        <Box ref={text} tagName='span'>
          {line}
        </Box>
        {running && sketch.return === 'loop' ? (
          <Box aria-hidden className={styles.copy} tagName='span'>
            {line}
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}
