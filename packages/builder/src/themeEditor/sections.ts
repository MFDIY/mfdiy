import type { SpecimenName } from './specimens.js';

import { scaleNames, scaleSteps, type TokenName } from '@mfdiy/schema';

/**
 * One section of the theme editor's panel (0028): the tokens it edits, and the specimen that
 * heads it, as on the reference screen.
 */
export type ThemeSection = {
  id: string;
  /** The specimen's size, in cells. */
  size: { columns: number; rows: number };
  specimen: SpecimenName;
  title: string;
  tokens: readonly TokenName[];
};

export const scaleSection = {
  id: 'colours',
  title: 'Colours',
  tokens: scaleNames.flatMap(scale => scaleSteps.map(step => `${scale}.${step}` as const))
} as const;

/** The sections, in the order they're shown, after the colours. Every token is in exactly one. */
export const themeSections: readonly ThemeSection[] = [
  {
    id: 'box',
    title: 'Box',
    specimen: 'pressableReadout',
    size: { columns: 5, rows: 3 },
    tokens: ['radius', 'corner.width', 'corner.gap', 'border.width', 'padding']
  },
  {
    id: 'surfaces',
    title: 'Background and box colours',
    specimen: 'pressableReadout',
    size: { columns: 5, rows: 3 },
    tokens: ['background', 'surface', 'line']
  },
  {
    id: 'text',
    title: 'Text',
    specimen: 'readout',
    size: { columns: 5, rows: 3 },
    tokens: ['text', 'text.dim', 'text.faint', 'font.text', 'font.numeric', 'label.case', 'label.tracking']
  },
  {
    id: 'readout',
    title: 'Readout',
    specimen: 'readout',
    size: { columns: 5, rows: 3 },
    tokens: ['readout.label', 'readout.value', 'readout.unit', 'digits.zeros', 'history']
  },
  {
    id: 'bar',
    title: 'Bar',
    specimen: 'bar',
    size: { columns: 5, rows: 3 },
    tokens: [
      'track',
      'bar.track',
      'bar.fill',
      'bar.fill.warning',
      'bar.label',
      'bar.unit',
      'bar.value',
      'bar.track.radius',
      'bar.fill.radius',
      'bar.range.radius',
      'bar.threshold.radius'
    ]
  },
  {
    id: 'light',
    title: 'Light',
    specimen: 'lightOn',
    size: { columns: 3, rows: 2 },
    tokens: [
      'status.on',
      'light.on',
      'light.on.text',
      'light.off',
      'light.off.tint',
      'light.rim.width',
      'light.warning',
      'light.warning.text',
      'glow'
    ]
  },
  {
    id: 'alerts',
    title: 'Warning and critical',
    specimen: 'readoutCritical',
    size: { columns: 5, rows: 3 },
    tokens: ['status.warning', 'status.critical', 'status.critical.text', 'light.critical', 'light.critical.text']
  },
  {
    id: 'pressing',
    title: 'Pressing',
    specimen: 'keyPending',
    size: { columns: 3, rows: 2 },
    tokens: [
      'label.key',
      'accent',
      'accent.text',
      'press.cue',
      'press.pending',
      'press.accepted',
      'press.failed',
      'press.ripple',
      'duration'
    ]
  },
  {
    /** Waiting for a view of several widgets side by side, where the gap between them shows. */
    id: 'spacing',
    title: 'Spacing',
    specimen: 'readout',
    size: { columns: 5, rows: 3 },
    tokens: ['gap']
  }
];

/** The section a token is edited in. */
export function sectionOf(token: TokenName): string | undefined {
  if ((scaleSection.tokens as readonly TokenName[]).includes(token)) {
    return scaleSection.id;
  }

  return themeSections.find(section => section.tokens.includes(token))?.id;
}
