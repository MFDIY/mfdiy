import type { Meta, StoryObj } from '@storybook/react-vite';

import { BLINK_STEPS } from '@mfdiy/schema';
import { Box, Button } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useState } from 'react';

import { formatNumber } from '../widgets/format.js';

import { Bar } from './Bar.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Light } from './Light.js';
import { Readout } from './Readout.js';
import { fadeModels, type FadeModel } from './blink.js';
import { blinkModel } from './shared.css.js';

type BlinkArgs = {
  /** `blink.fade`: how many steps it takes to fade into the wink, after its steps on. */
  fade: number;
  /** `blink.on`: how many of the beat's twelve steps critical stays on. */
  on: number;
};

const meta = {
  title: 'Primitives / Blink',
  tags: ['!autodocs'],
  argTypes: {
    fade: { control: { type: 'range', min: 0, max: BLINK_STEPS - 1, step: 1 } },
    on: { control: { type: 'range', min: 1, max: BLINK_STEPS, step: 1 } }
  },
  args: { fade: 0, on: 10 }
} satisfies Meta<BlinkArgs>;

export default meta;
type Story = StoryObj<BlinkArgs>;

const widgets = ['Readout', 'Bar', 'Light'] as const;

type Widget = (typeof widgets)[number];

const hull = formatNumber(9, { digits: 3, locale: 'en-GB' });

function draw(widget: Widget, critical: boolean) {
  const state = critical ? 'critical' : 'normal';

  switch (widget) {
    case 'Readout':
      return <Readout boxed characters={3} label='Hull' state={state} unit='%' value={hull} />;
    case 'Bar':
      return (
        <Bar
          characters={3}
          label='Hull'
          max={100}
          min={0}
          number={hull}
          state={state}
          thresholds={{ low: { critical: 10, warning: 25 } }}
          unit='%'
          value={9}
        />
      );
    case 'Light':
      return <Light label='Hull' state={critical ? 'critical' : 'off'} tint='critical' />;
  }
}

function Blinking({ fade, on, themeName }: BlinkArgs & { themeName: string }) {
  const [critical, setCritical] = useState<Record<Widget, boolean>>({ Bar: false, Light: false, Readout: false });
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
            cells: widgets.map(widget => <CornerBox key={widget}>{draw(widget, critical[widget])}</CornerBox>),
            name: `${on} of ${BLINK_STEPS} on, ${fade} fading`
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
 * Critical blinks (0018): red for `blink.on` of the beat's twelve steps, then a wink that looks as
 * warning does, in red, on one clock, so every widget turns red again together. Turning critical
 * shows at once: a wink that would start before a widget has been red as long as a wink lasts is
 * skipped. With reduced motion, as in the story tests, critical stays red.
 */
export const Default: Story = {
  render: (args, context) => <Blinking {...args} themeName={String(context.globals['theme'] ?? '')} />
};

const fadeNames: Record<FadeModel, string> = {
  both: 'Both ways: back in from the beat, then out',
  decay: 'Decay: out after the red, red again at once'
};

function Fading({ fade, on, themeName }: BlinkArgs & { themeName: string }) {
  const [critical, setCritical] = useState(true);

  return (
    <Box display='flex' flexDirection='column' gap='4x'>
      <Comparison
        columns={widgets}
        rows={fadeModels.map(model => ({
          cells: widgets.map(widget => (
            <Box cssVariables={assignInlineVars({ [blinkModel]: model })} height='full' key={widget} width='full'>
              <CornerBox>{draw(widget, critical)}</CornerBox>
            </Box>
          )),
          name: fadeNames[model]
        }))}
        themeName={themeName}
        tokens={{ 'blink.fade': String(fade), 'blink.on': String(on) }}
      />
      <Box display='flex' flexWrap='wrap' gap='2x'>
        <Button onClick={() => setCritical(current => !current)}>{critical ? 'Back to normal' : 'Critical'}</Button>
      </Box>
    </Box>
  );
}

/**
 * Temporary, to choose how a wink fades (0018), at the same steps: fading into the wink after its
 * steps on and red again at once on the beat, or fading back in from the beat too. Fades are counted
 * in steps and never take steps from the red; one too long for what's left is cut short.
 */
export const Fades: Story = {
  args: { fade: 2, on: 8 },
  render: (args, context) => <Fading {...args} themeName={String(context.globals['theme'] ?? '')} />
};
