import type { ReactElement } from 'react';

import { Bar } from '../primitives/Bar.js';
import { CornerBox } from '../primitives/CornerBox.js';
import { Label } from '../primitives/Label.js';
import { Light, type LightState } from '../primitives/Light.js';
import { Pressable } from '../primitives/Pressable.js';
import { Readout } from '../primitives/Readout.js';

import { HistoryTrace } from './HistoryTrace.js';
import { formatNumber, formatValue, longestValue, normalise } from './format.js';
import { readOption, type ResolvedInput, type WidgetManifest, type WidgetProps } from './manifest.js';
import { useSteadyNumber } from './useSteadyNumber.js';

/*
 * Widgets connect pure primitives to data: they turn resolved inputs and options into primitive
 * props. Primitives never know about signals, bindings or the editor.
 */

function inputLabel(props: WidgetProps, input: string, fallback: string): string {
  return readOption(props, 'label', '') || props.inputs[input]?.signal.label || fallback;
}

/** Any widget with an action can be pressed; every widget keeps the room for its corners (0018). */
function pressable(props: WidgetProps, content: ReactElement): ReactElement {
  const { action } = props;

  return action ? (
    <Pressable current={action.current} disabled={!action.available} onPress={action.trigger} status={action.status}>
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

function LightWidget(props: WidgetProps) {
  return pressable(
    props,
    <Light
      label={inputLabel(props, 'value', props.action?.label ?? 'Light')}
      state={lightState(props.inputs['value'])}
    />
  );
}

function BarWidget(props: WidgetProps) {
  const input = props.inputs['value'];
  const level = normalise(input);

  return pressable(
    props,
    <Bar
      displayValue={level === null ? '—' : `${Math.round(level * 100)}%`}
      label={inputLabel(props, 'value', 'Bar')}
      state={input?.state ?? 'normal'}
      value={level}
    />
  );
}

/** The input's history as a widget's surface, when its binding shows one and it's recorded (0018). */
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
  const format = { decimals: readOption(props, 'decimals', 0), digits: readOption(props, 'digits', 0) };
  const shown = useSteadyNumber(typeof input?.value === 'number' ? input.value : null, {
    limit: input?.steadyUpTo,
    perSecond: input?.updatesPerSecond,
    step: 10 ** -format.decimals
  });
  const characters = input ? longestValue(input.signal, format) : undefined;

  return pressable(
    props,
    <Readout
      boxed={readOption(props, 'boxed', true)}
      characters={characters}
      label={inputLabel(props, 'value', 'Readout')}
      state={input?.state ?? 'normal'}
      surface={historyOf(input)}
      unit={unit}
      value={
        shown !== null
          ? formatNumber(shown, format)
          : input?.signal.kind === 'number'
            ? null
            : formatValue(input, format.decimals)
      }
    />
  );
}

function LabelWidget(props: WidgetProps) {
  return pressable(props, <Label text={readOption(props, 'label', '') || props.action?.label || 'Label'} />);
}

const labelOption = { label: 'Label', type: 'string', default: '' } as const;

const pressTokens = ['press.cue', 'press.accepted', 'press.pending', 'press.failed', 'press.ripple'] as const;

export const lightManifest: WidgetManifest = {
  type: 'light',
  label: 'Light',
  description: 'An annunciator light: lit by an on/off signal, or amber and red as a number crosses its thresholds.',
  inputs: { value: { label: 'Lit by', accepts: ['boolean', 'number'], pageShown: true, required: true } },
  options: { label: labelOption },
  actionable: true,
  defaultSize: { width: 1 / 6, height: 1 / 4 },
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'light.on',
    'light.on.text',
    'light.off',
    'light.off.text',
    'light.warning',
    'light.warning.text',
    'light.critical',
    'light.critical.text',
    ...pressTokens
  ],
  Component: LightWidget
};

export const barManifest: WidgetManifest = {
  type: 'bar',
  label: 'Bar',
  description: 'A linear gauge for a number signal, with warning and critical thresholds.',
  inputs: { value: { label: 'Value', accepts: ['number'], bounded: true, required: true } },
  options: { label: labelOption },
  actionable: true,
  defaultSize: { width: 1 / 6, height: 1 / 4 },
  minSize: { columns: 1, rows: 1 },
  tokens: ['bar.fill', 'bar.fill.warning', 'bar.fill.critical', 'bar.track', 'bar.value', ...pressTokens],
  Component: BarWidget
};

export const readoutManifest: WidgetManifest = {
  type: 'readout',
  label: 'Readout',
  description: 'Shows the value of any signal as text.',
  inputs: {
    value: { label: 'Value', accepts: ['number', 'boolean', 'enum', 'string'], history: true, required: true }
  },
  options: {
    label: labelOption,
    decimals: { label: 'Decimals', type: 'number', default: 0, min: 0, max: 3 },
    digits: { label: 'Pad to digits', type: 'number', default: 0, min: 0, max: 9 },
    boxed: { label: 'Boxed', type: 'boolean', default: true }
  },
  actionable: true,
  defaultSize: { width: 1 / 6, height: 1 / 4 },
  minSize: { columns: 1, rows: 1 },
  tokens: [
    'readout.label',
    'readout.value',
    'readout.unit',
    'readout.zeros',
    'history',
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
  description: 'Static text. Given an action, it makes a button, such as one that shows another page.',
  inputs: {},
  options: { label: labelOption },
  actionable: true,
  defaultSize: { width: 1 / 6, height: 1 / 4 },
  minSize: { columns: 1, rows: 1 },
  tokens: ['text', ...pressTokens],
  Component: LabelWidget
};

export const widgetManifests: Record<string, WidgetManifest> = Object.fromEntries(
  [lightManifest, barManifest, readoutManifest, labelManifest].map(manifest => [manifest.type, manifest])
);
