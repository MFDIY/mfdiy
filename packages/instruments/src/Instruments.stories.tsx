import type { Meta, StoryObj } from '@storybook/react-vite';

import { Box } from '@mfdiy/ui/components';

import { Bar } from './primitives/Bar.js';
import { Label } from './primitives/Label.js';
import { Light } from './primitives/Light.js';
import { Pressable } from './primitives/Pressable.js';
import { Readout } from './primitives/Readout.js';
import { applyTokens } from './theme/applyTokens.js';
import { findStorybookTheme } from './theme/exploration/storybookThemes.js';
import { root } from './theme/root.css.js';

function Showcase({ themeName }: { themeName: string }) {
  const theme = findStorybookTheme(themeName);

  return (
    <Box
      className={root}
      display='grid'
      style={{
        ...applyTokens(theme?.tokens),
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
          number={{ digits: '92', sign: '', value: 92, zeros: '' }}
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
          number={{ digits: '18', sign: '', value: 18, zeros: '' }}
          orientation='horizontal'
          state='warning'
          thresholds={{ low: { critical: 10, warning: 25 } }}
          unit='%'
          value={18}
        />
      </Box>
      <Box style={{ gridColumn: 'span 2' }}>
        <Readout label='SCM speed' unit='m/s' value={{ digits: '212', sign: '', value: 212, zeros: '0' }} />
      </Box>
      <Pressable onPress={() => {}}>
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
