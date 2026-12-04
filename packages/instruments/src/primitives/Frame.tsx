import { Box, type BoxProps } from '@mfdiy/ui/components';

import * as styles from './Frame.css.js';

export const frameTurns = ['left', 'right'] as const;

export type FrameTurn = (typeof frameTurns)[number];

type FrameProps<T extends 'button' | 'div'> = BoxProps<T> & {
  tagName?: T | undefined;
  /**
   * Lays the frame out a quarter turn round, as tall as its cell is wide, and turns it back to cover
   * the cell, anticlockwise (`left`) or clockwise (`right`): a narrow vertical Bar drawn as a
   * horizontal one (0018).
   */
  turn?: FrameTurn | undefined;
};

/**
 * The visible element of every primitive, inside a cell that fills its grid area. The cell is a size
 * container, so primitives scale with it rather than with the viewport (0001). Container query units
 * on an element resolve against its *ancestor* container, so anything sized in `cqmin` (padding,
 * borders) must live on the frame, never on the cell. A frame clips its content at its border, so
 * nothing sticks out of a widget.
 */
export function Frame<T extends 'button' | 'div' = 'div'>({ turn, ...props }: FrameProps<T>) {
  return (
    <Box
      containerType='size'
      height='full'
      minHeight='none'
      minWidth='none'
      position={turn ? 'relative' : undefined}
      width='full'
    >
      {turn ? (
        <Box
          overflow='hidden'
          {...(props as BoxProps<T>)}
          className={[props.className, styles.turned[turn]]}
          position='absolute'
        />
      ) : (
        <Box overflow='hidden' {...(props as BoxProps<T>)} height='full' position='relative' width='full' />
      )}
    </Box>
  );
}
