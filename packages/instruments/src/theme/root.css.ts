import { style } from '@vanilla-extract/css';

import { textBloom } from '../primitives/shared.css.js';

import { vars } from './contract.css.js';
import { cherenkov } from './themes.js';
import { fontFamily, token } from './token.js';

/** Applied to the element that hosts an MFD. Sets base defaults; everything else cascades from here. */
export const root = style({
  vars: {
    ...Object.fromEntries(
      Object.entries(cherenkov).map(([name, value]) => [vars[name as keyof typeof cherenkov], value])
    ),
    [textBloom]: 'none'
  },
  backgroundColor: token('background'),
  color: token('text'),
  fontFamily: fontFamily('font.text'),
  // The Readout sizes numbers by their width at 87.5 %, so the host page's width mustn't reach the MFD.
  fontStretch: '87.5%',
  // Isolate the MFD from the host page's typography (the builder UI uses `line-height: 1cap`).
  lineHeight: 1.2
});
