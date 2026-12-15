import type { ResolvedInput } from './manifest.js';
import type { SignalDefinition } from '@mfdiy/schema';

import { numberWidth, type ReadoutNumber } from '../primitives/Digits.js';

export type NumberFormat = {
  decimals?: number | undefined;
  /** Pads the whole part with leading zeros to this many digits; 0 for none. */
  digits?: number | undefined;
  locale?: string | undefined;
};

function numberFormat({ decimals = 0, digits = 0, locale }: NumberFormat): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
    minimumIntegerDigits: Math.min(21, Math.max(1, digits)),
    // No minus sign on a value that rounds to zero, or it flickers between 0 and -0 around zero.
    signDisplay: 'negative',
    useGrouping: false
  });
}

/**
 * Formats a number in the viewer's locale for drums, without grouping its digits, padded with
 * leading zeros if asked (design/numbers.md): its decimals apart from its whole digits and without
 * the decimal separator, as `Digits` sets them apart instead (widgets/digits.md).
 */
export function formatNumber(value: number, format: NumberFormat = {}): ReadoutNumber {
  const parts = numberFormat(format).formatToParts(value);
  const lastInteger = parts.findLastIndex(part => part.type === 'integer');
  const result: ReadoutNumber = { digits: '', fraction: '', sign: '', value, zeros: '' };
  let leading = true;

  parts.forEach((part, index) => {
    if (part.type === 'minusSign' || part.type === 'plusSign') {
      result.sign += part.value;
    } else if (leading && part.type === 'integer') {
      const keep = index === lastInteger ? 1 : 0;
      const zeros = part.value.length - part.value.replace(/^0+/, '').length;
      const dim = Math.min(zeros, part.value.length - keep);

      result.zeros += part.value.slice(0, dim);

      if (dim < part.value.length) {
        leading = false;
        result.digits += part.value.slice(dim);
      }
    } else if (part.type === 'fraction') {
      result.fraction += part.value;
    } else if (part.type !== 'decimal') {
      leading = false;
      result.digits += part.value;
    }
  });

  return result;
}

/**
 * Formats a number as text in the viewer's locale, without grouping its digits, with its decimal
 * separator (design/numbers.md).
 */
export function formatNumberText(value: number, format: NumberFormat = {}): string {
  return numberFormat(format).format(value);
}

/**
 * How many characters a signal's values can take, so a widget can size for the longest rather than
 * the one it shows: a number's range as drawn on drums (`numberWidth`: no decimal separator, the
 * decimals smaller), the longest option, or nothing for free text.
 */
export function longestValue(signal: SignalDefinition, format: NumberFormat = {}): number | undefined {
  switch (signal.kind) {
    case 'number':
      return Math.max(...[signal.min, signal.max].map(bound => numberWidth(formatNumber(bound, format))));
    case 'boolean':
      return Math.max('ON'.length, 'OFF'.length);
    case 'enum':
      return Math.max(...signal.options.map(option => option.label.length));
    case 'string':
      return undefined;
  }
}

/** Formats any signal value for display. */
export function formatValue(input: ResolvedInput | undefined, decimals = 0): string {
  if (!input || input.value === null) {
    return '—';
  }

  const { signal, value } = input;

  if (typeof value === 'number') {
    return formatNumberText(value, { decimals });
  }

  if (typeof value === 'boolean') {
    return value ? 'ON' : 'OFF';
  }

  if (signal.kind === 'enum') {
    return signal.options.find(option => option.value === value)?.label ?? value;
  }

  return value;
}
