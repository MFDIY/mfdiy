import type { Meta, StoryObj } from '@storybook/react-vite';

import { paper, cherenkov } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';

import { Drawing } from './Drawing.js';
import { drawings } from './drawings.js';

const meta = {
  title: 'Builder / ThemeEditor / Drawing',
  component: Drawing,
  tags: ['!autodocs'],
  decorators: [
    Story => (
      <Box maxWidth='column' padding='4x'>
        <Story />
      </Box>
    )
  ]
} satisfies Meta<typeof Drawing>;

export default meta;
type Story = StoryObj;

/** The box model, in Cherenkov, as wide as the theme editor's column. */
export const BoxModel: Story = { render: () => <>{drawings['box']?.(cherenkov)}</> };

/** Paper, which differs in its lengths too. */
export const BoxModelInPaper: Story = { render: () => <>{drawings['box']?.(paper.tokens)}</> };

/** Lengths far from Cherenkov's: the drawing keeps its proportions. */
export const BoxModelStretched: Story = {
  render: () => (
    <>
      {drawings['box']?.({
        ...cherenkov,
        'border.width': '0.4cqmin',
        'corner.gap': '0.2cqmin',
        'corner.width': '0.6cqmin',

        radius: '2cqmin'
      })}
    </>
  )
};
