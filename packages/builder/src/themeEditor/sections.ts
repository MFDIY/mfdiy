import type { SpecimenName } from './specimens.js';

import { scaleNames, scaleSteps, type TokenName } from '@mfdiy/schema';

/**
 * One section of the theme editor's panel (0028): the tokens it edits, and the specimen that
 * heads it, as on the reference screen.
 */
export type ThemeSection = {
  /** Four specimens shown two by two, around where they meet, in place of `specimen`. */
  grid?: readonly [SpecimenName, SpecimenName, SpecimenName, SpecimenName] | undefined;
  id: string;
  /** Several specimens on one page, `columns` to a row, in place of `specimen`. */
  page?: { columns: number; specimens: readonly SpecimenName[] } | undefined;
  /**
   * The specimen's size, in cells: as large as fits the narrowest phone's column at the reference
   * screen's cell, so the widget is shown as it is, never magnified.
   */
  size: { columns: number; rows: number };
  specimen: SpecimenName;
  title: string;
  tokens: readonly TokenName[];
  /** One kind of widget's own tokens: shown last, under the Widgets heading. */
  widget?: boolean | undefined;
};

export const scaleSection = {
  id: 'colours',
  title: 'Palette',
  tokens: scaleNames.flatMap(scale => scaleSteps.map(step => `${scale}.${step}` as const))
} as const;

/** The sections, in the order they're shown, after the colours. Every token is in exactly one. */
export const themeSections: readonly ThemeSection[] = [
  {
    id: 'surfaces',
    title: 'Colours',
    page: { columns: 1, specimens: ['pressableReadout', 'bar', 'lightOn'] },
    specimen: 'pressableReadout',
    size: { columns: 7, rows: 4 },
    tokens: [
      'background',
      'surface',
      'line',
      'text',
      'text.dim',
      'text.faint',
      'history',
      'press.cue',
      'track',
      'accent',
      'status.on',
      'glow'
    ]
  },
  {
    id: 'alerts',
    title: 'Warning and critical',
    page: { columns: 1, specimens: ['shieldWarning', 'readoutCritical'] },
    specimen: 'readoutCritical',
    size: { columns: 7, rows: 4 },
    tokens: ['status.warning', 'status.critical', 'status.critical.text', 'critical.glow']
  },
  {
    id: 'text',
    title: 'Typography',
    specimen: 'typography',
    size: { columns: 7, rows: 4 },
    tokens: ['font.text', 'font.numeric', 'label.case', 'label.tracking']
  },
  {
    id: 'box',
    title: 'Shape',
    specimen: 'boxModel',
    size: { columns: 7, rows: 4 },
    tokens: ['radius', 'corner.width', 'corner.gap', 'border.width', 'padding']
  },
  {
    grid: ['readout', 'bar', 'lightOn', 'key'],
    id: 'spacing',
    title: 'Spacing',
    specimen: 'readout',
    size: { columns: 7, rows: 4 },
    tokens: ['gap']
  },
  {
    id: 'pressing',
    title: 'Interaction',
    page: {
      columns: 2,
      specimens: ['pressIdle', 'pressPressed', 'pressWaiting', 'pressAccepted', 'pressRefused', 'pressUnavailable']
    },
    specimen: 'keyPending',
    size: { columns: 3, rows: 2 },
    tokens: ['press.pending', 'press.accepted', 'press.failed', 'press.glow', 'press.ripple', 'duration']
  },
  {
    id: 'readout',
    title: 'Readout',
    page: { columns: 1, specimens: ['readout', 'readoutCritical'] },
    specimen: 'readout',
    size: { columns: 7, rows: 4 },
    tokens: ['readout.label', 'readout.value', 'readout.unit', 'readout.history', 'readout.glow', 'digits.zeros'],
    widget: true
  },
  {
    id: 'bar',
    title: 'Bar',
    page: { columns: 1, specimens: ['bar', 'barCritical'] },
    specimen: 'bar',
    size: { columns: 7, rows: 4 },
    tokens: [
      'bar.track',
      'bar.history',
      'bar.fill',
      'bar.fill.warning',
      'bar.fill.glow',
      'bar.critical.glow',
      'bar.label',
      'bar.unit',
      'bar.value',
      'bar.track.radius',
      'bar.fill.radius',
      'bar.range.radius',
      'bar.threshold.radius'
    ],
    widget: true
  },
  {
    id: 'light',
    title: 'Light',
    page: { columns: 1, specimens: ['lightOn', 'lightCritical'] },
    specimen: 'lightOn',
    size: { columns: 4, rows: 3 },
    tokens: [
      'light.on',
      'light.on.text',
      'light.off',
      'light.off.tint',
      'light.rim.width',
      'light.warning',
      'light.warning.text',
      'light.critical',
      'light.critical.text',
      'light.glow',
      'light.critical.glow'
    ],
    widget: true
  },
  {
    id: 'label',
    title: 'Label',
    specimen: 'key',
    size: { columns: 4, rows: 3 },
    tokens: ['label.key'],
    widget: true
  }
];

/** The section a token is edited in. */
export function sectionOf(token: TokenName): string | undefined {
  if ((scaleSection.tokens as readonly TokenName[]).includes(token)) {
    return scaleSection.id;
  }

  return themeSections.find(section => section.tokens.includes(token))?.id;
}
