import { Box } from '@mfdiy/ui/components';
import { assignInlineVars, setElementVars } from '@vanilla-extract/dynamic';
import { useLayoutEffect, useRef } from 'react';

import { Frame } from './Frame.js';
import * as styles from './Light.css.js';

export const lightStates = ['off', 'on', 'warning', 'critical'] as const;

export type LightState = (typeof lightStates)[number];

export const lightTints = ['on', 'warning', 'critical'] as const;

export type LightTint = (typeof lightTints)[number];

export type LightProps = {
  label: string;
  state: LightState;
  /** The colour it lights in first, which it shows faintly while off: amber for a light that warns (0018). */
  tint?: LightTint | undefined;
};

const LINES = 2;
const SMALLEST_SCALE = 0.3;
const STEP = 0.92;

/**
 * Shrinks a legend until its widest word fits the width, and the whole legend fits on two lines.
 * Measured again when the room or the font changes (a theme's font or tracking).
 */
function useFittedLegend(label: string) {
  const area = useRef<HTMLDivElement>(null);
  const legend = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const areaElement = area.current;
    const legendElement = legend.current;
    const wordsElement = words.current;

    if (!areaElement || !legendElement || !wordsElement) {
      return;
    }

    let cancelled = false;

    function fit() {
      if (cancelled || !areaElement || !legendElement || !wordsElement) {
        return;
      }

      const room = areaElement.clientWidth;
      const widest = wordsElement.offsetWidth;
      let scale = widest > room && widest > 0 ? room / widest : 1;

      setElementVars(legendElement, { [styles.scale]: String(scale) });

      while (scale > SMALLEST_SCALE) {
        const lineHeight = parseFloat(getComputedStyle(legendElement).fontSize) * 1.15;

        if (legendElement.offsetHeight <= lineHeight * LINES + 1) {
          break;
        }

        scale *= STEP;
        setElementVars(legendElement, { [styles.scale]: String(scale) });
      }
    }

    fit();

    if (document.fonts.status !== 'loaded') {
      void document.fonts.ready.then(fit);
    }

    const observer = new ResizeObserver(fit);

    observer.observe(areaElement);
    observer.observe(wordsElement);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [label]);

  return { area, legend, words };
}

/**
 * An annunciator light (0018). Off, a dark lens with its legend faintly in the colour it lights in first; lit, the legend and its rim glow
 * in the light's colour, amber at warning; critical fills it red, as on a Readout and a Bar. A long
 * legend goes on two lines, then shrinks until it fits. Given an action, it's a lit push-button,
 * like in a cockpit, or a page button lit while its page is shown.
 */
export function Light({ label, state, tint = 'on' }: LightProps) {
  const { area, legend, words } = useFittedLegend(label);

  return (
    <Frame
      alignItems='center'
      className={styles.light}
      data-state={state}
      data-tint={tint}
      display='flex'
      justifyContent='center'
      role='status'
    >
      <Box
        alignItems='center'
        display='flex'
        height='full'
        justifyContent='center'
        minWidth='none'
        position='relative'
        ref={area}
        width='full'
      >
        <Box
          aria-hidden
          className={styles.legend}
          cssVariables={assignInlineVars({ [styles.scale]: '1' })}
          display='flex'
          flexDirection='column'
          position='absolute'
          ref={words}
          visibility='hidden'
          whiteSpace='nowrap'
          width='max-content'
        >
          {label.split(/\s+/).map((word, index) => (
            <Box key={index} tagName='span'>
              {word}
            </Box>
          ))}
        </Box>
        <Box className={styles.legend} maxWidth='full' minWidth='none' ref={legend}>
          {label}
        </Box>
      </Box>
    </Frame>
  );
}
