import { Box } from '@mfdiy/ui/components';
import { assignInlineVars, setElementVars } from '@vanilla-extract/dynamic';
import { useLayoutEffect, useRef } from 'react';

import * as styles from './Legend.css.js';

export const legendAligns = ['start', 'center', 'end'] as const;

export type LegendAlign = (typeof legendAligns)[number];

export type LegendProps = {
  align?: LegendAlign | undefined;
  text: string;
};

const LINES = 2;
const SMALLEST_SCALE = 0.3;
const STEP = 0.92;

/**
 * Shrinks a legend until its widest word fits the width, and the whole legend fits on two lines.
 * Measured again when the room or the font changes (a theme's font or tracking).
 */
function useFittedLegend(text: string) {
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
  }, [text]);

  return { area, legend, words };
}

/**
 * A widget's legend, such as a Light's: as large as its frame allows, on two lines, then smaller
 * until its widest word fits. Fills a frame padded by `legendFramePadding`, and takes its colour from
 * it.
 *
 * Not a marquee, as it's its widget's whole face; not two lines that clip a long word; and not one
 * line shrunk to fit, unreadable on a long legend.
 */
export function Legend({ align = 'center', text }: LegendProps) {
  const { area, legend, words } = useFittedLegend(text);

  return (
    <Box
      alignItems='center'
      display='flex'
      height='full'
      justifyContent={align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start'}
      minWidth='none'
      position='relative'
      ref={area}
      width='full'
    >
      <Box
        aria-hidden
        className={styles.legend}
        cssVariables={assignInlineVars({ [styles.scale]: '1' })}
        data-align={align}
        display='flex'
        flexDirection='column'
        position='absolute'
        ref={words}
        visibility='hidden'
        whiteSpace='nowrap'
        width='max-content'
      >
        {text.split(/\s+/).map((word, index) => (
          <Box key={index} tagName='span'>
            {word}
          </Box>
        ))}
      </Box>
      <Box className={styles.legend} data-align={align} maxWidth='full' minWidth='none' ref={legend}>
        {text}
      </Box>
    </Box>
  );
}
