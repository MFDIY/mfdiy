import { Box, type BoxProps } from '@mfdiy/ui/components';
import { useEffect, useRef, useState } from 'react';

import { Marquee, useMarqueeSketch } from './Marquee.js';
import * as styles from './shared.css.js';

/** The least room, in ems, a label keeps beside its unit before the unit joins it. */
const LEAST_ROOM = 3;

type NameProps = Omit<BoxProps<'div'>, 'children' | 'ref'> & {
  label: string;
  labelClassName?: string | undefined;
  unit?: string | undefined;
  unitClassName?: string | undefined;
};

/**
 * A value's name and unit on one line: the name scrolls once when it's cut short (`Marquee`, 0018).
 * When the unit leaves the name too little room, it joins the name and scrolls with it, so it's
 * seen at least once. Takes the line's layout as props.
 */
export function Name({ label, labelClassName, unit, unitClassName, ...lineProps }: NameProps) {
  const line = useRef<HTMLDivElement>(null);
  const unitBox = useRef<HTMLSpanElement>(null);
  const sketch = useMarqueeSketch();
  const [crowded, setCrowded] = useState(false);
  const joins = Boolean(unit) && sketch.unit === 'joins';
  const joined = joins && crowded;

  useEffect(() => {
    const element = line.current;

    if (!joins || !element) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const unitElement = unitBox.current;

      if (!unitElement) {
        return;
      }

      const lineStyle = getComputedStyle(element);
      const room = element.clientWidth - unitElement.offsetWidth - (parseFloat(lineStyle.columnGap) || 0);
      const size = parseFloat(getComputedStyle(unitElement).fontSize);

      setCrowded(!lineStyle.flexDirection.startsWith('column') && room < LEAST_ROOM * size);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, [joins, unit]);

  return (
    <Box display='flex' justifyContent='space-between' minWidth='none' {...lineProps} ref={line}>
      <Marquee
        className={[styles.label, labelClassName]}
        suffix={joined ? unit : undefined}
        suffixClassName={unitClassName}
      >
        {label}
      </Marquee>
      {unit ? (
        <Box
          className={unitClassName}
          flexShrink='0'
          position={joined ? 'absolute' : undefined}
          ref={unitBox}
          tagName='span'
          visibility={joined ? 'hidden' : undefined}
          whiteSpace='nowrap'
        >
          {unit}
        </Box>
      ) : null}
    </Box>
  );
}
