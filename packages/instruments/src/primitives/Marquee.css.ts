import { style } from '@vanilla-extract/css';

/** The line; `data-running` is set on it while its text scrolls, and it clips the text and unit then. */
export const line = style({
  selectors: {
    '&[data-running]': { clipPath: 'inset(-1em 0 -1em 0)' }
  }
});

export const label = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',

  selectors: {
    [`${line}[data-running] > &`]: { overflow: 'visible', textOverflow: 'clip' }
  }
});

export const track = style({
  selectors: {
    [`${line}[data-running] &`]: { display: 'inline-block', willChange: 'transform' }
  }
});

export const unit = style({
  selectors: {
    [`${line}[data-running] > &`]: { willChange: 'transform' }
  }
});
