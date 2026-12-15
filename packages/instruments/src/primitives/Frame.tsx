import { Box, type BoxProps } from '@mfdiy/ui/components';

import * as styles from './Frame.css.js';

type FrameProps<T extends 'button' | 'div'> = BoxProps<T> & {
  tagName?: T | undefined;
  /**
   * Lays the frame out a quarter turn round, as tall as its cell is wide, and turns it back
   * anticlockwise to cover the cell, so what reads left to right reads up: a narrow vertical Bar
   * drawn as a horizontal one (widgets/sizing.md).
   */
  turned?: boolean | undefined;
};

/**
 * The visible element of every primitive, inside a cell that fills its grid area. The cell is a size
 * container, so primitives scale with it rather than with the viewport (ADR-0018). Container query
 * units on an element resolve against its *ancestor* container, so anything sized in `cqmin`
 * (padding, borders) must live on the frame, never on the cell. A frame clips its content at its
 * border, so nothing sticks out of a widget.
 */
export function Frame<T extends 'button' | 'div' = 'div'>({ turned = false, ...props }: FrameProps<T>) {
  return (
    <Box
      containerType='size'
      height='full'
      minHeight='none'
      minWidth='none'
      position={turned ? 'relative' : undefined}
      width='full'
    >
      {turned ? (
        <Box
          overflow='hidden'
          {...(props as BoxProps<T>)}
          className={[props.className, styles.turned]}
          position='absolute'
        />
      ) : (
        <Box overflow='hidden' {...(props as BoxProps<T>)} height='full' position='relative' width='full' />
      )}
    </Box>
  );
}
