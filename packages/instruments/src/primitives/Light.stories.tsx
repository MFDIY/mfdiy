import type { Meta, StoryObj } from '@storybook/react-vite';

import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Light, lightStates, lightTints, type LightState, type LightTint } from './Light.js';
import { Pressable } from './Pressable.js';
import { mfdFrame } from './mfdFrame.js';

const meta = {
  title: 'Primitives / Light',
  component: Light,
  decorators: [mfdFrame],
  argTypes: {
    label: { control: { type: 'text' } },
    state: { control: 'select', options: lightStates },
    tint: { control: 'select', options: lightTints }
  },
  args: {
    label: 'Light',
    state: 'off',
    tint: undefined
  }
} satisfies Meta<typeof Light>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An annunciator light, off. */
export const Default = {} satisfies Story;

export const On = { args: { label: 'Gear', state: 'on' } } satisfies Story;

export const Warning = { args: { label: 'QT fuel', state: 'warning' } } satisfies Story;

export const Critical = { args: { label: 'Hull', state: 'critical' } } satisfies Story;

const states: { label: string; name: string; state: LightState }[] = [
  { label: 'Gear', name: 'Off', state: 'off' },
  { label: 'Gear', name: 'On', state: 'on' },
  { label: 'QT fuel', name: 'Warning', state: 'warning' },
  { label: 'Hull', name: 'Critical', state: 'critical' }
];

/** Every state, without and with an action; with one, as a page button, lit while its page is shown. */
export const States: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 72, width: 120 }}
      columns={states.map(entry => entry.name)}
      rows={[false, true].map(pressable => ({
        name: pressable ? 'With an action' : 'Without',
        cells: states.map(entry => {
          const light = <Light label={entry.label} state={entry.state} />;

          return pressable ? (
            <Pressable current={entry.state === 'on'} key={entry.name} onPress={() => undefined}>
              {light}
            </Pressable>
          ) : (
            <CornerBox key={entry.name}>{light}</CornerBox>
          );
        })
      }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

const legends = [
  'Gear',
  'Decoupled',
  'Quantum drive',
  'Landing gear down',
  'Countermeasures',
  'Quantum drive spool up'
];

const cells = [
  { cell: { height: 56, width: 80 }, name: 'Small' },
  { cell: { height: 72, width: 120 }, name: 'Medium' },
  { cell: { height: 96, width: 200 }, name: 'Wide' }
];

/** Long legends go on two lines, then shrink until their widest word fits and they fit on two lines. */
/** Every state in Paper, the light theme: nothing glows, so a lit Light has a heavy ink rim (`light.rim.width`). */
export const StatesOnPaper: Story = { ...States, globals: { theme: 'Paper' } };

export const LongLegends: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <>
      {cells.map(({ cell, name }) => (
        <Comparison
          cell={cell}
          columns={legends}
          key={name}
          rows={(['off', 'on'] as const).map(state => ({
            name: `${name}, ${state}`,
            cells: legends.map(label => (
              <CornerBox key={label}>
                <Light label={label} state={state} />
              </CornerBox>
            ))
          }))}
          themeName={String(context.globals['theme'] ?? '')}
        />
      ))}
    </>
  )
};

const tints: { label: string; lit: LightState; name: string; tint: LightTint }[] = [
  { label: 'Gear', lit: 'on', name: 'On/off', tint: 'on' },
  { label: 'QT fuel', lit: 'warning', name: 'Warns', tint: 'warning' },
  { label: 'Hull', lit: 'critical', name: 'Only critical', tint: 'critical' }
];

/**
 * Off, a legend shows faintly in the colour its light lights in first: amber for a number that
 * warns, red for one with only critical thresholds (0018). Each next to it lit.
 */
export const Tints: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 72, width: 120 }}
      columns={['Off', 'Lit']}
      rows={tints.map(entry => ({
        name: entry.name,
        cells: (['off', entry.lit] as const).map(state => (
          <CornerBox key={state}>
            <Light label={entry.label} state={state} tint={entry.tint} />
          </CornerBox>
        ))
      }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
