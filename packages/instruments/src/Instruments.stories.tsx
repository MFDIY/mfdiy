import type { TokenValues } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Box } from '@mfdiy/ui/components';

import { measuresLengths } from './layout/Layout.css.js';
import { Bar } from './primitives/Bar.js';
import { Label } from './primitives/Label.js';
import { Light } from './primitives/Light.js';
import { Pressable } from './primitives/Pressable.js';
import { Readout } from './primitives/Readout.js';
import { applyTokens } from './theme/applyTokens.js';
import { root } from './theme/root.css.js';
import { findStorybookTheme } from './theme/storybookThemes.js';

function Showcase({ themeName, tokens }: { themeName: string; tokens?: TokenValues | undefined }) {
  const theme = findStorybookTheme(themeName);

  return (
    <Box
      className={tokens ? [root, measuresLengths] : root}
      display='grid'
      style={{
        ...applyTokens({ ...theme?.tokens, ...tokens }),
        gap: '12px',
        gridAutoRows: '96px',
        gridTemplateColumns: 'repeat(4, 1fr)',
        minHeight: '100vh',
        padding: '16px'
      }}
    >
      <Light label='Gear' state='on' />
      <Light label='Decpl' state='off' />
      <Light label='QT Low' state='warning' />
      <Light label='Hull' state='critical' />
      <Box style={{ gridColumn: 'span 2' }}>
        <Bar
          ends={['0', '100']}
          label='Shield front'
          max={100}
          min={0}
          number={{ digits: '92', fraction: '', sign: '', value: 92, zeros: '' }}
          orientation='horizontal'
          unit='%'
          value={92}
        />
      </Box>
      <Box style={{ gridColumn: 'span 2' }}>
        <Bar
          ends={['0', '100']}
          label='Quantum fuel'
          max={100}
          min={0}
          number={{ digits: '18', fraction: '', sign: '', value: 18, zeros: '' }}
          orientation='horizontal'
          state='warning'
          thresholds={{ low: { critical: 10, warning: 25 } }}
          unit='%'
          value={18}
        />
      </Box>
      <Box style={{ gridColumn: 'span 2' }}>
        <Readout
          boxed={tokens !== undefined}
          label='SCM speed'
          unit='m/s'
          value={{ digits: '212', fraction: '', sign: '', value: 212, zeros: '0' }}
        />
      </Box>
      <Pressable onPress={() => {}} ripple={tokens ? { x: 0.1, y: 0.5 } : undefined}>
        <Label text='Lights' />
      </Pressable>
      <Pressable onPress={() => {}} status='failed'>
        <Label text='Doors' />
      </Pressable>
    </Box>
  );
}

export default {
  title: 'Instruments/Showcase',
  // A page of examples, not a component, so no docs page.
  tags: ['!autodocs'],
  render: (_args, context) => <Showcase themeName={String(context.globals['theme'] ?? '')} />
} satisfies Meta;

export const AllPrimitives: StoryObj = {};

/** Every primitive in Paper, the light theme (0020). */
export const OnPaper: StoryObj = { globals: { theme: 'Paper' } };

/** Each widget's outline in a width and colour of its own (0018), measured against the screen as on a page, a ripple held inside the Label's. */
export const Outlines: StoryObj = {
  tags: ['!dev'],
  render: (_args, context) => (
    <Showcase
      themeName={String(context.globals['theme'] ?? '')}
      tokens={{
        'bar.line': 'accent.8',
        'bar.line.width': '0.4cqmin',
        'label.key.line': 'critical.8',
        'label.key.line.width': '1.2cqmin',
        'light.line': 'neutral.9',
        'light.line.width': '0.8cqmin',
        'readout.line': 'warning.8',
        'readout.line.width': '0.6cqmin'
      }}
    />
  )
};
