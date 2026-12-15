import type { ReactNode } from 'react';

import { Bar, CornerBox, Label, Light, Pressable, Readout, RecentRange, Trace } from '@mfdiy/instruments';

/*
 * The widgets the theme editor shows a theme on (themes/theme-editor.md): fixed values in fixed
 * states, so every part a token reaches is in view and holds still while it's edited.
 */

const noop = () => undefined;

const wave = {
  value: Array.from({ length: 48 }, (_, index) => 400 + 40 * Math.sin(index / 5) + 12 * Math.sin(index / 1.7)),
  x: Array.from({ length: 48 }, (_, index) => index / 47)
};

const speed = { digits: '420', fraction: '', sign: '', value: 420, zeros: '0' };

/** Digits with a leading zero, for the fonts to be judged by. */
const sampleDigits = { digits: '6789', fraction: '', sign: '', value: 6789, zeros: '0' };

export const specimens = {
  barCritical: (
    <CornerBox>
      <Bar
        ends={['0', '100']}
        label='Hull'
        max={100}
        min={0}
        number={{ digits: '8', fraction: '', sign: '', value: 8, zeros: '0' }}
        orientation='horizontal'
        state='critical'
        thresholds={{ low: { critical: 10, warning: 25 } }}
        unit='%'
        value={8}
      />
    </CornerBox>
  ),
  bar: (
    <CornerBox>
      <Bar
        ends={['0', '100']}
        label='Shield front'
        max={100}
        min={0}
        number={{ digits: '67', fraction: '', sign: '', value: 67, zeros: '0' }}
        orientation='horizontal'
        recent={<RecentRange high={78} low={54} />}
        thresholds={{ low: { critical: 10, warning: 25 } }}
        unit='%'
        value={67}
      />
    </CornerBox>
  ),
  barWarning: (
    <CornerBox>
      <Bar
        ends={['0', '100']}
        label='Quantum fuel'
        max={100}
        min={0}
        number={{ digits: '18', fraction: '', sign: '', value: 18, zeros: '0' }}
        orientation='horizontal'
        state='warning'
        thresholds={{ low: { critical: 10, warning: 25 } }}
        unit='%'
        value={18}
      />
    </CornerBox>
  ),
  boxModel: (
    <Pressable label='Velocity' onPress={noop}>
      <Readout boxed label='Velocity' surface={<Trace max={480} min={320} points={wave} />} unit='m/s' value={speed} />
    </Pressable>
  ),
  key: (
    <Pressable onPress={noop}>
      <Label text='Lights' />
    </Pressable>
  ),
  keyFailed: (
    <Pressable onPress={noop} status='failed'>
      <Label text='Doors' />
    </Pressable>
  ),
  keyPending: (
    <Pressable onPress={noop} status='pending'>
      <Label text='Gear' />
    </Pressable>
  ),
  label: (
    <CornerBox>
      <Label text='Flight' />
    </CornerBox>
  ),
  lightCritical: (
    <CornerBox>
      <Light label='Radar lock' state='critical' />
    </CornerBox>
  ),
  lightOff: (
    <CornerBox>
      <Light label='Decouple' state='off' />
    </CornerBox>
  ),
  /** The lit Light's legend, unlit, so the two can be compared. */
  lightOffGearDown: (
    <CornerBox>
      <Light label='Gear down' state='off' />
    </CornerBox>
  ),
  lightOn: (
    <CornerBox>
      <Light label='Gear down' state='on' />
    </CornerBox>
  ),
  lightWarning: (
    <CornerBox>
      <Light label='Prox' state='warning' />
    </CornerBox>
  ),
  pressableReadout: (
    <Pressable label='Velocity' onPress={noop}>
      <Readout
        boxed
        label='Velocity'
        surface={<Trace fill max={480} min={320} points={wave} />}
        unit='m/s'
        value={speed}
      />
    </Pressable>
  ),
  pressAccepted: (
    <Pressable frozen onPress={noop} status='ok'>
      <Label text='Accepted' />
    </Pressable>
  ),
  pressIdle: (
    <Pressable frozen onPress={noop}>
      <Label text='Idle' />
    </Pressable>
  ),
  pressPressed: (
    <Pressable frozen onPress={noop} ripple={{ x: 0.35, y: 0.6 }}>
      <Label text='Pressed' />
    </Pressable>
  ),
  pressRefused: (
    <Pressable frozen onPress={noop} status='failed'>
      <Label text='Refused' />
    </Pressable>
  ),
  pressUnavailable: (
    <Pressable disabled frozen onPress={noop}>
      <Label text='Unavailable' />
    </Pressable>
  ),
  pressWaiting: (
    <Pressable frozen onPress={noop} status='pending'>
      <Label text='Waiting' />
    </Pressable>
  ),
  /** A word with ascenders and descenders, seen once labels aren't in capitals, over sample digits. */
  typography: (
    <CornerBox>
      <Readout
        boxed
        label='Hydrogen supply'
        surface={<Trace max={480} min={320} points={wave} />}
        unit='kg'
        value={sampleDigits}
      />
    </CornerBox>
  ),
  readout: (
    <CornerBox>
      <Readout boxed label='Velocity' surface={<Trace max={480} min={320} points={wave} />} unit='m/s' value={speed} />
    </CornerBox>
  ),
  readoutCritical: (
    <CornerBox>
      <Readout
        boxed
        label='Shield'
        state='critical'
        unit='%'
        value={{ digits: '5', fraction: '', sign: '', value: 5, zeros: '00' }}
      />
    </CornerBox>
  ),
  readoutWarning: (
    <CornerBox>
      <Readout
        boxed
        label='Hull temp'
        state='warning'
        unit='°C'
        value={{ digits: '812', fraction: '', sign: '', value: 812, zeros: '0' }}
      />
    </CornerBox>
  ),
  shieldWarning: (
    <CornerBox>
      <Readout
        boxed
        label='Shield'
        state='warning'
        unit='%'
        value={{ digits: '13', fraction: '', sign: '', value: 13, zeros: '0' }}
      />
    </CornerBox>
  )
} satisfies Record<string, ReactNode>;

export type SpecimenName = keyof typeof specimens;
