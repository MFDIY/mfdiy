import { style } from '@vanilla-extract/css';

/**
 * A frame laid out as tall as its cell is wide, and as wide as it is tall, then turned a quarter
 * anticlockwise about the cell's middle, so it covers the cell again.
 */
export const turned = style({
  height: '100cqw',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%) rotate(-90deg)',
  width: '100cqh'
});
