import type { SignalHistory } from './history.js';
import type { PressStatus } from '../primitives/Pressable.js';
import type { ComponentType } from 'react';

import {
  activeThresholds,
  thresholdState,
  type Binding,
  type HistoryWindow,
  type SignalDefinition,
  type SignalKind,
  type SignalState,
  type SignalValue,
  type Thresholds,
  type TokenName
} from '@mfdiy/schema';

/** A widget input that can be bound to a signal. */
export type InputSpec = {
  label: string;
  /** Signal kinds this input accepts; the builder only offers compatible signals. */
  accepts: readonly SignalKind[];
  /** Only numbers whose range means something, e.g. for a gauge (builder/connecting-data.md). */
  bounded?: boolean | undefined;
  /**
   * How the widget shows a number's recent history (widgets/history.md): a line under its value
   * (`trace`), with Fill, Top and Bottom, or its lowest and highest on a rail beside a bar (`range`).
   */
  history?: 'range' | 'trace' | undefined;
  /** The history window a new binding starts with (widgets/history.md); without one, history starts Off. */
  historyDefault?: HistoryWindow | undefined;
  /**
   * Bound to a page's "shown" signal when the widget is given a page action with no data yet, so a
   * page button lights while its page is shown (widgets/pressing.md).
   */
  pageShown?: boolean | undefined;
  required: boolean;
};

/** Whether an input can show a signal: its kind, and for a gauge, a range that means something. */
export function acceptsSignal(spec: InputSpec, signal: SignalDefinition): boolean {
  return spec.accepts.includes(signal.kind) && !(spec.bounded && signal.kind === 'number' && signal.unbounded);
}

/** One of a choice option's values, as the builder offers it. */
export type OptionChoice = { label: string; value: string };

/**
 * A static widget setting the user fills in, e.g. a label override, with an optional `description`
 * the builder shows in a toggletip by its label. A `choice` is a few values, all in view
 * (builder/properties-panel.md).
 */
export type OptionSpec = (
  | { label: string; type: 'string'; default: string; description?: string }
  | { label: string; type: 'number'; default: number; description?: string; min?: number; max?: number }
  | { label: string; type: 'boolean'; default: boolean; description?: string }
  | { label: string; type: 'choice'; default: string; choices: readonly OptionChoice[]; description?: string }
) & {
  /**
   * Offered only while the widget has no action, e.g. a Label's alignment, as a button is centred
   * (widgets/widget-types.md).
   */
  withoutAction?: boolean;
};

export type OptionValue = string | number | boolean;

/**
 * A bound input as the widget receives it: the signal's definition, its current value, and how much
 * attention that value needs by the binding's thresholds, judged on the value as it comes, never on
 * a steadied number. Widgets colour themselves by `state` and never work it out; `thresholds` is
 * there for those that mark them, like a gauge's red line (ADR-0029).
 */
export type ResolvedInput = {
  /** The number's history to show, with the signal's range where the binding leaves it out (widgets/history.md). */
  history?: { fill: boolean; max: number; min: number; seconds: number } | undefined;
  /** The number's recorded history, from the telemetry store. */
  recorded?: SignalHistory | undefined;
  signal: SignalDefinition;
  state: SignalState;
  /**
   * Steady numbers' limit, in the signal's unit, for widgets that show the value as a number
   * (widgets/steady-numbers.md).
   */
  steadyUpTo?: number | undefined;
  thresholds: Thresholds | undefined;
  /**
   * At most this many new numbers a second, for widgets that show the value as a number
   * (widgets/steady-numbers.md).
   */
  updatesPerSecond?: number | undefined;
  value: SignalValue;
};

/** What a widget receives for a binding, given the signal it names, its value and its recorded history. */
export function resolveInput(
  signal: SignalDefinition,
  value: SignalValue,
  binding: Binding | undefined,
  recorded?: SignalHistory
): ResolvedInput {
  const history = binding?.history;
  const thresholds = activeThresholds(binding?.thresholds);

  return {
    history:
      history && signal.kind === 'number'
        ? {
            fill: history.fill ?? false,
            max: history.max ?? signal.max,
            min: history.min ?? signal.min,
            seconds: history.seconds
          }
        : undefined,
    recorded,
    signal,
    state: thresholdState(value, thresholds),
    steadyUpTo: binding?.steadyUpTo,
    thresholds,
    updatesPerSecond: binding?.updatesPerSecond,
    value
  };
}

export type WidgetAction = {
  available: boolean;
  /** A page button's page is shown (ADR-0017). */
  current?: boolean | undefined;
  label: string;
  status: PressStatus;
  trigger: () => void;
};

export type WidgetProps = {
  inputs: Partial<Record<string, ResolvedInput>>;
  /** Only what the player set: `readOption` gives the rest their defaults. */
  options: Record<string, OptionValue>;
  action: WidgetAction | undefined;
};

/**
 * Describes a widget type to the builder and renderer. The builder generates property panels from
 * `inputs` and `options`; it never needs widget-specific code. See ADR-0028.
 */
export type WidgetManifest = {
  /** Stable identifier stored in documents, e.g. `light`. */
  type: string;
  label: string;
  description: string;
  inputs: Record<string, InputSpec>;
  options: Record<string, OptionSpec>;
  /**
   * The previews show a number at its first alert level rather than a normal value, for a widget
   * that shows nothing until then, like a Light, which lights only as a number reaches it.
   */
  previewAlerting?: boolean | undefined;
  /**
   * The widget library draws its preview twice as large, then shrinks it, for a widget that needs
   * more room than the small preview has, like a Bar, whose track would get none.
   */
  previewShrunk?: boolean | undefined;
  /** Whether the widget can trigger an action when pressed: a game action, or showing a page (ADR-0016). */
  actionable: boolean;
  /**
   * Size of a new widget as a share of the page, so it looks the same on any grid density
   * (builder/arranging-widgets.md).
   */
  defaultSize: { width: number; height: number };
  /** In cells. */
  minSize: { columns: number; rows: number };
  /** Tokens the widget reads, offered for per-widget overrides in the builder. */
  tokens: readonly TokenName[];
  Component: ComponentType<WidgetProps>;
};

type OptionValueOf<Spec extends OptionSpec> = Spec extends { choices: readonly { value: infer Value }[] }
  ? Value
  : Spec extends { type: 'boolean' }
    ? boolean
    : Spec extends { type: 'number' }
      ? number
      : string;

/** A widget's option, or its manifest's default when it's unset or not a value it can have (widgets/widget-types.md). */
export function readOption<const Spec extends OptionSpec>(
  props: WidgetProps,
  key: string,
  spec: Spec
): OptionValueOf<Spec> {
  const value = props.options[key];
  const valid =
    spec.type === 'choice' ? spec.choices.some(choice => choice.value === value) : typeof value === spec.type;

  return (valid ? value : spec.default) as OptionValueOf<Spec>;
}
