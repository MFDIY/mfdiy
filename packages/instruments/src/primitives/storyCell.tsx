import type { Decorator } from '@storybook/react-vite';

import { assignInlineVars } from '@vanilla-extract/dynamic';

import { STORY_CELL } from './Comparison.js';
import { cell, pageCell } from './shared.css.js';

/**
 * Stories only: gives every story the page's cell a page would (`STORY_CELL`), so widgets drawn
 * outside a page size their insides as they do on one, rather than as if 4 cells square
 * (widgets/sizing.md).
 */
export const storyCell: Decorator = Story => (
  <div style={assignInlineVars({ [cell]: `${STORY_CELL}px`, [pageCell]: `${STORY_CELL}px` })}>
    <Story />
  </div>
);
