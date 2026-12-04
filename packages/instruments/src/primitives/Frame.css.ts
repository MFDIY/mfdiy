import { styleVariants } from '@vanilla-extract/css';

/**
 * A frame laid out as tall as its cell is wide, and as wide as it is tall, then turned a quarter
 * about the cell's middle, so it covers the cell again.
 */
export const turned = styleVariants({ left: '-90deg', right: '90deg' }, angle => ({
  height: '100cqw',
  left: '50%',
  top: '50%',
  transform: `translate(-50%, -50%) rotate(${angle})`,
  width: '100cqh'
}));
