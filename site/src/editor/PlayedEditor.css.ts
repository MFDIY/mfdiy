import { uiVars } from '@mfdiy/ui';
import { keyframes, style } from '@vanilla-extract/css';

/** The editor's stage: as wide as the page, a desktop window's proportions, never taller than the view. */
export const stage = style({
  aspectRatio: '16 / 10',
  maxHeight: '80dvh'
});

/**
 * The pretend pointer, moved by the script; it shrinks a little while pressed. It stays above the
 * popups it opens, such as a select's list, which render at the end of the page at z-index 10
 * (`positioner` in ui's `popupLayer.css.ts`); the style props' z-indexes stop at 3.
 */
export const pointer = style({
  color: uiVars['text'],
  filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.6))',
  height: '22px',
  left: 0,
  top: 0,
  width: '22px',
  zIndex: 11,
  selectors: {
    '&[data-pressed]': { scale: '0.85' }
  }
});

const fadeIn = keyframes({ from: { opacity: 0 } });

/** Blurs the editor behind Try it yourself, fading in as the script ends; at once with reduced motion. */
export const backdrop = style({
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  '@media': {
    '(prefers-reduced-motion: no-preference)': { animation: `${fadeIn} 400ms ease-out` }
  }
});
