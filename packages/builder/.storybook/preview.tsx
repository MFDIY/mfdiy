import type { Preview } from '@storybook/react-vite';

import '@mfdiy/ui';
import { storybookThemes } from '@mfdiy/instruments/exploration';
import { ToastProvider } from '@mfdiy/ui/components';

/** Editing controls must stay visible on any theme: switch between them from the toolbar. */
export default {
  tags: ['autodocs', 'visual'],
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
  decorators: [
    Story => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    )
  ],
  parameters: {
    layout: 'fullscreen'
  }
} satisfies Preview;
