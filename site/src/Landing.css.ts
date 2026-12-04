import { uiVars } from '@mfdiy/ui';
import { style } from '@vanilla-extract/css';

/**
 * A section's heading on the landing page, between the headline (`display`) and a card's heading:
 * marketing type, kept to this page rather than added to the brand's scale (the maintainer,
 * 2026-12-04).
 */
export const sectionHeading = style({
  fontSize: '24px',
  fontWeight: uiVars['font.weight.bold'],
  lineHeight: uiVars['line-height.heading']
});
