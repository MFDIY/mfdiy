import type { Meta, StoryObj } from '@storybook/react-vite';

import { ThemePreview } from './ThemePreview.js';
import { builtInThemes } from './themes.js';

const meta = {
  title: 'Theme / ThemePreview',
  component: ThemePreview,
  parameters: { mfdFrame: false },
  argTypes: {
    theme: {
      control: 'select',
      options: builtInThemes.map(theme => theme.name),
      mapping: Object.fromEntries(builtInThemes.map(theme => [theme.name, theme]))
    }
  },
  args: { theme: undefined },
  decorators: [Story => <div style={{ width: '240px' }}>{Story()}</div>]
} satisfies Meta<typeof ThemePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cherenkov, the theme an MFD wears unless another is chosen. */
export const Default = {} satisfies Story;

/** Every built-in theme, at the size of a card in the theme picker. */
export const BuiltInThemes: Story = {
  tags: ['!autodocs'],
  decorators: [
    () => (
      <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(3, 160px)' }}>
        {builtInThemes.map(theme => (
          <ThemePreview key={theme.name} theme={theme} />
        ))}
      </div>
    )
  ]
};
