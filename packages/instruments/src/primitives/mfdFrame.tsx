import type { Decorator } from '@storybook/react-vite';

import { Box } from '@mfdiy/ui/components';

import { applyTokens } from '../theme/applyTokens.js';
import { root } from '../theme/root.css.js';
import { builtInThemes } from '../theme/themes.js';

/**
 * Stories only: draws a primitive on an MFD in the theme picked in the toolbar, at roughly the size
 * of a widget on a tablet, since primitives scale with the cell they're in. A story that draws its
 * own MFD, like a comparison, turns it off with `parameters: { mfdFrame: false }`; one whose widget
 * suits another shape sets it, e.g. `parameters: { mfdFrameSize: { height: 240, width: 120 } }`.
 */
export const mfdFrame: Decorator = (Story, context) => {
  if (context.parameters['mfdFrame'] === false) {
    return <Story />;
  }

  const theme = builtInThemes.find(candidate => candidate.name === context.globals['theme']) ?? builtInThemes[0];
  const size = (context.parameters['mfdFrameSize'] as { height: number; width: number } | undefined) ?? {
    height: 120,
    width: 240
  };

  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
      <div style={{ height: `${size.height}px`, width: `${size.width}px` }}>
        <Story />
      </div>
    </Box>
  );
};
