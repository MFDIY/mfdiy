import type { Preview } from '@storybook/react-vite';

import '@mfdiy/ui';

import { storyCell } from '../src/primitives/storyCell.js';
import { storybookThemes } from '../src/theme/exploration/storybookThemes.js';

/** Theme playground: switch between built-in themes, and the manufacturers' exploration themes, from the toolbar. */
export default {
  tags: ['autodocs', 'visual'],
  decorators: [storyCell],
  globalTypes: {
    theme: {
      description: 'MFD theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: storybookThemes.map(theme => ({ value: theme.name, title: theme.name })),
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    theme: storybookThemes[0]?.name
  },
  parameters: {
    layout: 'fullscreen'
  }
} satisfies Preview;
