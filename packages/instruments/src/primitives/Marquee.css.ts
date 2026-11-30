import { style } from '@vanilla-extract/css';

/** The space between the end of the text and its start coming round again, as a share of its size. */
export const LOOP_GAP_EM = 3;

export const marquee = style({
  textOverflow: 'ellipsis',

  selectors: {
    '&[data-running="true"]': { textOverflow: 'clip' }
  }
});

export const track = style({
  selectors: {
    [`${marquee}[data-running="true"] > &`]: { display: 'inline-block', willChange: 'transform, opacity' }
  }
});

export const copy = style({
  paddingLeft: `${LOOP_GAP_EM}em`
});

/** A unit that joins the text keeps its own case and spacing, in its own colour. */
export const suffix = style({
  letterSpacing: 'normal',
  marginLeft: '0.6em',
  textTransform: 'none'
});
