import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Label } from './Label.js';
import { legendAligns } from './Legend.js';
import { Light } from './Light.js';
import { Pressable } from './Pressable.js';
import { mfdFrame } from './mfdFrame.js';

const meta = {
  title: 'Primitives / Label',
  component: Label,
  decorators: [mfdFrame],
  argTypes: {
    align: { control: 'select', options: legendAligns },
    text: { control: { type: 'text' } }
  },
  args: {
    align: undefined,
    text: 'Label'
  }
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Static text: a caption. */
export const Default = {} satisfies Story;

/** A long text goes on two lines, then shrinks until it fits. */
export const LongText = { args: { text: 'Power distribution' } } satisfies Story;

const press = (content: ReactNode, key: string) => (
  <Pressable key={key} onPress={() => undefined}>
    {content}
  </Pressable>
);

/**
 * With an action, a button with no state to show, in a Light's box with a plain legend, among
 * Lights that can be pressed too: off, on, and a page button.
 */
export const AsAButton: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 80, width: 120 }}
      columns={['Light, off', 'Light, on', 'Label', 'Long label', 'Page button']}
      rows={[
        {
          name: 'Pressable',
          cells: [
            press(<Light label='Decpl' state='off' />, 'off'),
            press(<Light label='ESP' state='on' />, 'on'),
            press(<Label text='Lights' />, 'label'),
            press(<Label text='Request landing' />, 'long'),
            <Pressable current key='page' onPress={() => undefined}>
              <Light label='Flight' state='on' />
            </Pressable>
          ]
        }
      ]}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** Without an action, a caption, aligned as its author chooses. */
export const Captions: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 80, width: 120 }}
      columns={['Caption', 'Long caption', 'Light']}
      rows={legendAligns.map(align => ({
        name: align,
        cells: [
          <CornerBox key='caption'>
            <Label align={align} text='Quantum' />
          </CornerBox>,
          <CornerBox key='long'>
            <Label align={align} text='Power distribution' />
          </CornerBox>,
          <CornerBox key='light'>
            <Light label='Spool' state='on' />
          </CornerBox>
        ]
      }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
