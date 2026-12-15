import type { Meta, StoryObj } from '@storybook/react-vite';

import { BLINK_STEPS } from '@mfdiy/schema';
import { Box, Button } from '@mfdiy/ui/components';
import { useState } from 'react';

import { formatNumber } from '../widgets/format.js';
import { useHeldStates } from '../widgets/useHeldStates.js';

import { Bar } from './Bar.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Light } from './Light.js';
import { Readout } from './Readout.js';
import { RecentRange } from './RecentRange.js';
import { Trace } from './Trace.js';

type BlinkArgs = {
  /** `blink.fade`: how many steps it takes to fade into the wink, after its steps on. */
  fade: number;
  /**
   * Hold alert for, in seconds (builder/connecting-data.md): a critical alert held this long after it
   * clears, ending on the beat.
   */
  hold: number;
  /** `blink.on`: how many of the beat's twelve steps critical is red; 0 never lights up, 12 never blinks. */
  on: number;
};

const meta = {
  title: 'Primitives / Blink',
  tags: ['!autodocs'],
  argTypes: {
    fade: { control: { type: 'range', min: 0, max: BLINK_STEPS, step: 1 } },
    hold: { control: { type: 'range', min: 0, max: 5, step: 0.5 } },
    on: { control: { type: 'range', min: 0, max: BLINK_STEPS, step: 1 } }
  },
  args: { fade: 0, hold: 0, on: 10 }
} satisfies Meta<BlinkArgs>;

export default meta;
type Story = StoryObj<BlinkArgs>;

const widgets = ['Readout', 'Bar', 'Light'] as const;

type Widget = (typeof widgets)[number];

const hull = formatNumber(9, { digits: 3, locale: 'en-GB' });
const thresholds = { low: { critical: 10, warning: 25 } };
const columns = Array.from({ length: 40 }, (_, index) => index / 39);
/** Hull falling through warning into critical, so the history shows every band. */
const falling = { value: columns.map(x => 40 - 31 * x + 2 * Math.sin(x * 19)), x: columns };

function draw(widget: Widget, critical: boolean) {
  const state = critical ? 'critical' : 'normal';

  switch (widget) {
    case 'Readout':
      return (
        <Readout
          boxed
          characters={3}
          label='Hull'
          state={state}
          surface={<Trace fill max={100} min={0} points={falling} thresholds={thresholds} />}
          unit='%'
          value={hull}
        />
      );
    case 'Bar':
      return (
        <Bar
          characters={3}
          label='Hull'
          max={100}
          min={0}
          number={hull}
          recent={<RecentRange high={22} low={7} />}
          state={state}
          thresholds={thresholds}
          unit='%'
          value={9}
        />
      );
    case 'Light':
      return <Light label='Hull' state={critical ? 'critical' : 'off'} tint='critical' />;
  }
}

function Blinking({ fade, hold, on, themeName }: BlinkArgs & { themeName: string }) {
  const [critical, setCritical] = useState<Record<Widget, boolean>>({ Bar: false, Light: false, Readout: false });
  const shown = useHeldStates(
    Object.fromEntries(widgets.map(widget => [widget, critical[widget] ? 'critical' : 'normal'])),
    Object.fromEntries(widgets.map(widget => [widget, hold]))
  );
  const toggle = (widget: Widget) => setCritical(current => ({ ...current, [widget]: !current[widget] }));
  const inTurn = () => {
    setCritical({ Bar: false, Light: false, Readout: false });
    widgets.forEach((widget, index) =>
      setTimeout(() => setCritical(current => ({ ...current, [widget]: true })), 150 + index * 370)
    );
  };

  return (
    <Box display='flex' flexDirection='column' gap='4x'>
      <Comparison
        columns={widgets}
        rows={[
          {
            cells: widgets.map(widget => (
              <CornerBox key={widget}>{draw(widget, shown[widget] === 'critical')}</CornerBox>
            )),
            name: `${on}/${BLINK_STEPS} on, ${fade}/${BLINK_STEPS} fading`
          }
        ]}
        themeName={themeName}
        tokens={{ 'blink.fade': String(fade), 'blink.on': String(on) }}
      />
      <Box display='flex' flexWrap='wrap' gap='2x'>
        {widgets.map(widget => (
          <Button key={widget} onClick={() => toggle(widget)}>
            {critical[widget] ? `${widget}: back to normal` : `${widget}: critical`}
          </Button>
        ))}
        <Button onClick={inTurn}>All three in turn</Button>
      </Box>
    </Box>
  );
}

/**
 * Critical blinks (widgets/alerts.md): red for `blink.on` of the beat's twelve steps, then fading
 * over `blink.fade` steps into a wink that looks as warning does, in red, and red again at once on
 * the beat, on one clock, so every widget turns red again together. Turning critical shows at once: a
 * wink that would start before a widget has been red as long as a wink lasts is skipped. 0 steps on
 * never lights up; 12 never blinks. Held (Hold alert for, builder/connecting-data.md), a critical
 * alert ends just before the beat after its hold, on its wink. With reduced motion, as in the story
 * tests, critical stays red.
 */
export const Default: Story = {
  render: (args, context) => <Blinking {...args} themeName={String(context.globals['theme'] ?? '')} />
};
