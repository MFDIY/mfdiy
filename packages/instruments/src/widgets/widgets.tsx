import type { ReactElement } from 'react';

import { Bar } from '../primitives/Bar.js';
import { CornerBox } from '../primitives/CornerBox.js';
import { Label } from '../primitives/Label.js';
import { Light, type LightState, type LightTint } from '../primitives/Light.js';
import { Pressable } from '../primitives/Pressable.js';
import { Readout } from '../primitives/Readout.js';

import { HistoryRange } from './HistoryRange.js';
import { HistoryTrace } from './HistoryTrace.js';
import { formatNumberText, formatValue, longestValue } from './format.js';
import { readOption, type OptionSpec, type ResolvedInput, type WidgetManifest, type WidgetProps } from './manifest.js';
import { useShownNumber } from './useShownNumber.js';

/*
 * Widgets connect pure primitives to data: they turn resolved inputs and options into primitive
 * props. Primitives never know about signals, bindings or the editor.
 */

const labelOption = { label: 'Label', type: 'string', default: '' } as const;

const decimalsOption = { label: 'Decimals', type: 'number', default: 0, min: 0, max: 3 } as const;

const digitsOption = { label: 'Pad to digits', type: 'number', default: 0, min: 0, max: 9 } as const;

const barOptions = {
  label: labelOption,
  orientation: {
    label: 'Orientation',
    type: 'choice',
    default: 'horizontal',
    choices: [
      { label: 'Horizontal', value: 'horizontal' },
      { label: 'Vertical', value: 'vertical' }
    ]
  },
  reversed: {
    label: 'Reversed',
    type: 'boolean',
    default: false,
    description: 'Fills from the top, or from the right, such as a value counting down.'
  },
  decimals: decimalsOption,
  digits: digitsOption,
  ends: {
    label: 'Ends',
    type: 'boolean',
    default: true,
    description: "Shows the bar's range at its ends. Off, the bar grows into their room."
  },
  lowEnd: {
    label: 'Low end',
    type: 'string',
    default: '',
    description: 'Words for the low end, such as Empty. Leave it blank to show the number.'
  },
  highEnd: {
    label: 'High end',
    type: 'string',
    default: '',
    description: 'Words for the high end, such as Full. Leave it blank to show the number.'
  }
} as const satisfies Record<string, OptionSpec>;

const readoutOptions = {
  label: labelOption,
  decimals: decimalsOption,
  digits: digitsOption,
  boxed: { label: 'Boxed', type: 'boolean', default: true }
} as const satisfies Record<string, OptionSpec>;

const labelOptions = {
  label: labelOption,
  align: {
    label: 'Alignment',
    type: 'choice',
    default: 'center',
    choices: [
      { label: 'Left', value: 'start' },
      { label: 'Centre', value: 'center' },
      { label: 'Right', value: 'end' }
    ],
    withoutAction: true
  }
} as const satisfies Record<string, OptionSpec>;

function inputLabel(props: WidgetProps, input: string, fallback: string): string {
  return readOption(props, 'label', labelOption) || props.inputs[input]?.signal.label || fallback;
}

/**
 * Any widget with an action can be pressed; every widget keeps the room for its corners. Pressable,
 * it's named by the label it shows, which a Light's legend can't do by itself.
 */
function pressable(props: WidgetProps, label: string, content: ReactElement): ReactElement {
  const { action } = props;

  return action ? (
    <Pressable
      current={action.current}
      disabled={!action.available}
      label={label}
      onPress={action.trigger}
      status={action.status}
    >
      {content}
    </Pressable>
  ) : (
    <CornerBox>{content}</CornerBox>
  );
}

/** On an on/off signal, lit while it's on; on a number, off while normal and amber or red as it crosses its thresholds. */
function lightState(input: ResolvedInput | undefined): LightState {
  if (input?.signal.kind === 'number') {
    return input.state === 'normal' ? 'off' : input.state;
  }

  return input?.value === true ? 'on' : 'off';
}

/** A number lights amber first, or red when it has only critical thresholds; anything else, in its own colour. */
function lightTint(input: ResolvedInput | undefined): LightTint {
  if (input?.signal.kind !== 'number') {
    return 'on';
  }

  const { high, low } = input.thresholds ?? {};
  const warns = high?.warning !== undefined || low?.warning !== undefined;
  const onlyCritical = !warns && (high?.critical !== undefined || low?.critical !== undefined);

  return onlyCritical ? 'critical' : 'warning';
}

function LightWidget(props: WidgetProps) {
  const label = inputLabel(props, 'value', props.action?.label ?? 'Light');

  return pressable(
    props,
    label,
    <Light label={label} state={lightState(props.inputs['value'])} tint={lightTint(props.inputs['value'])} />
  );
}

function readFormat(props: WidgetProps) {
  return {
    decimals: readOption(props, 'decimals', decimalsOption),
    digits: readOption(props, 'digits', digitsOption)
  };
}

/** An end of a bar's scale as a number: whole when it is, otherwise with the value's decimals. */
function endOf(bound: number, decimals: number): string {
  return formatNumberText(bound, { decimals: Number.isInteger(bound) ? 0 : decimals });
}

function BarWidget(props: WidgetProps) {
  const input = props.inputs['value'];
  const signal = input?.signal.kind === 'number' ? input.signal : undefined;
  const format = readFormat(props);
  const number = useShownNumber(input, format);
  const orientation = readOption(props, 'orientation', barOptions.orientation);
  const min = signal?.min ?? 0;
  const max = signal?.max ?? 100;
  const reversed = readOption(props, 'reversed', barOptions.reversed);
  const counted = signal?.counts && Number.isInteger(min) && Number.isInteger(max) ? max - min : undefined;
  const ends = readOption(props, 'ends', barOptions.ends)
    ? ([
        readOption(props, 'lowEnd', barOptions.lowEnd) || endOf(min, format.decimals),
        readOption(props, 'highEnd', barOptions.highEnd) || endOf(max, format.decimals)
      ] as const)
    : undefined;
  const label = inputLabel(props, 'value', 'Bar');

  return pressable(
    props,
    label,
    <Bar
      characters={signal ? longestValue(signal, format) : undefined}
      decimals={format.decimals}
      ends={ends}
      label={label}
      max={max}
      min={min}
      number={number}
      orientation={orientation}
      recent={
        input?.history && input.recorded ? (
          <HistoryRange recorded={input.recorded} seconds={input.history.seconds} />
        ) : undefined
      }
      reversed={reversed}
      segments={counted}
      state={input?.state ?? 'normal'}
      thresholds={input?.thresholds}
      unit={signal?.unit}
      value={typeof input?.value === 'number' ? input.value : null}
    />
  );
}

/** The input's history as a widget's surface, when its binding shows one and it's recorded. */
function historyOf(input: ResolvedInput | undefined): ReactElement | undefined {
  return input?.history && input.recorded ? (
    <HistoryTrace
      fill={input.history.fill}
      max={input.history.max}
      min={input.history.min}
      recorded={input.recorded}
      seconds={input.history.seconds}
      thresholds={input.thresholds}
    />
  ) : undefined;
}

function ReadoutWidget(props: WidgetProps) {
  const input = props.inputs['value'];
  const unit = input?.signal.kind === 'number' ? input.signal.unit : undefined;
  const format = readFormat(props);
  const shown = useShownNumber(input, format);
  const characters = input ? longestValue(input.signal, format) : undefined;
  const label = inputLabel(props, 'value', 'Readout');

  return pressable(
    props,
    label,
    <Readout
      boxed={readOption(props, 'boxed', readoutOptions.boxed)}
      characters={characters}
      decimals={format.decimals}
      label={label}
      state={input?.state ?? 'normal'}
      surface={historyOf(input)}
      unit={unit}
      value={shown !== null ? shown : input?.signal.kind === 'number' ? null : formatValue(input, format.decimals)}
    />
  );
}

function LabelWidget(props: WidgetProps) {
  const align = readOption(props, 'align', labelOptions.align);
  const text = readOption(props, 'label', labelOption) || props.action?.label || 'Label';

  return pressable(props, text, <Label align={props.action ? 'center' : align} text={text} />);
}

/**
 * The size every widget starts at, as a share of the page: 5 cells wide and 3 tall on a new 16:10
 * page of 24 × 16 cells. One size for every type, a shared subgrid's included, so the spot marked for
 * a new widget doesn't change with the type picked; each must work at it.
 */
export const defaultSize = { width: 5 / 24, height: 3 / 16 } as const;

const pressTokens = [
  'press.cue',
  'press.accepted',
  'press.pending',
  'press.failed',
  'press.ripple',
  'press.glow'
] as const;

export const lightManifest: WidgetManifest = {
  type: 'light',
  label: 'Light',
  description: 'An annunciator light: lit by an on/off signal, or amber and red as a number reaches its alert levels.',
  inputs: { value: { label: 'Lit by', accepts: ['boolean', 'number'], pageShown: true, required: true } },
  options: { label: labelOption },
  previewAlerting: true,
  actionable: true,
  defaultSize,
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'light.on',
    'light.on.text',
    'light.off.surface',
    'light.line',
    'light.line.width',
    'light.off.text',
    'light.off.tint',
    'light.fill',
    'light.fill.text',
    'light.warning',
    'light.warning.text',
    'light.critical',
    'light.critical.text',
    'light.critical.glow',
    'light.glow',
    'light.rim.width',
    ...pressTokens
  ],
  Component: LightWidget
};

export const barManifest: WidgetManifest = {
  type: 'bar',
  label: 'Bar',
  description:
    'A linear gauge for a number signal: how much of its range it uses, with its value, alerts and recent range. Counted things, such as missiles, show as segments.',
  inputs: {
    value: { label: 'Value', accepts: ['number'], bounded: true, history: 'range', historyDefault: 10, required: true }
  },
  options: barOptions,
  previewShrunk: true,
  actionable: true,
  defaultSize,
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'bar.line',
    'bar.line.width',
    'bar.fill',
    'bar.warning',
    'bar.fill.warning',
    'bar.critical',
    'bar.track.tint',
    'bar.critical.glow',
    'bar.fill.glow',
    'bar.history',
    'bar.label',
    'bar.track',
    'bar.unit',
    'bar.value',
    'bar.zeros',
    'status.warning',
    'status.critical',
    ...pressTokens
  ],
  Component: BarWidget
};

export const readoutManifest: WidgetManifest = {
  type: 'readout',
  label: 'Readout',
  description: 'Shows the value of any signal as text.',
  inputs: {
    value: { label: 'Value', accepts: ['number', 'boolean', 'enum', 'string'], history: 'trace', required: true }
  },
  options: readoutOptions,
  actionable: true,
  defaultSize,
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'readout.line',
    'readout.line.width',
    'readout.label',
    'readout.value',
    'readout.unit',
    'readout.warning',
    'readout.critical',
    'readout.history',
    'history.fill.tint',
    'readout.glow',
    'readout.zeros',
    'status.warning',
    'status.critical',
    'status.critical.text',
    ...pressTokens
  ],
  Component: ReadoutWidget
};

export const labelManifest: WidgetManifest = {
  type: 'label',
  label: 'Label',
  description:
    'Static text, such as a caption. Given an action, it makes a button, such as one that shows another page.',
  inputs: {},
  options: labelOptions,
  actionable: true,
  defaultSize,
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'label.text',
    'label.key.text',
    'label.key.surface',
    'label.key.line',
    'label.key.line.width',
    ...pressTokens
  ],
  Component: LabelWidget
};

export const widgetManifests: Record<string, WidgetManifest> = Object.fromEntries(
  [lightManifest, barManifest, readoutManifest, labelManifest].map(manifest => [manifest.type, manifest])
);
