import type { SpecimenName } from './specimens.js';

import { scaleNames, scaleSteps, type TokenName } from '@mfdiy/schema';

/**
 * One section of the theme editor's panel: the tokens of one thing it edits, and the
 * specimen that heads it, as on the reference screen.
 */
export type ThemeSection = {
  /** Four specimens shown two by two, around where they meet, in place of `specimen`. */
  grid?: readonly [SpecimenName, SpecimenName, SpecimenName, SpecimenName] | undefined;
  id: string;
  /** Several specimens on one page, `columns` to a row, in place of `specimen`. */
  page?: { columns: number; specimens: readonly SpecimenName[] } | undefined;
  /** Its specimens' size in cells, where it isn't `SPECIMEN_SIZE`, such as small keys shown side by side. */
  size?: { columns: number; rows: number } | undefined;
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

/**
 * A specimen's size, in cells, the same in every section unless it sets its own: as large as fits the
 * narrowest phone's column at the reference screen's cell, so a widget is shown as it is, never
 * magnified, which would show its labels larger than they can be. The same in every section, so they
 * compare.
 */
export const SPECIMEN_SIZE = { columns: 7, rows: 4 } as const;

/** The sections, in the order they're shown, after the colours. Every token is in exactly one. */
export const themeSections: readonly ThemeSection[] = [
  {
    id: 'surfaces',
    title: 'Colours',
    page: { columns: 1, specimens: ['pressableReadout', 'bar', 'lightOn'] },
    specimen: 'pressableReadout',
    tokens: [
      'background',
      'surface',
      'line',
      'text',
      'text.dim',
      'text.faint',
      'zeros',
      'history',
      'history.fill.tint',
      'press.cue',
      'track',
      'accent',
      'status.on',
      'glow',
      'text.glow'
    ]
  },
  {
    id: 'alerts',
    title: 'Warning and critical',
    page: { columns: 1, specimens: ['shieldWarning', 'readoutCritical'] },
    specimen: 'readoutCritical',
    tokens: [
      'status.warning',
      'warning.fill',
      'status.warning.text',
      'status.critical',
      'status.critical.text',
      'critical.glow',
      'blink.on',
      'blink.fade'
    ]
  },
  {
    id: 'text',
    title: 'Typography',
    specimen: 'typography',
    tokens: ['font.text', 'font.numeric', 'label.case', 'label.tracking']
  },
  {
    id: 'box',
    title: 'Shape',
    specimen: 'boxModel',
    tokens: ['radius', 'corner.width', 'corner.gap', 'border.width', 'padding']
  },
  {
    grid: ['readout', 'bar', 'lightOn', 'key'],
    id: 'spacing',
    title: 'Spacing',
    specimen: 'readout',
    tokens: ['gap']
  },
  {
    id: 'pressing',
    title: 'Interaction',
    page: {
      columns: 2,
      specimens: ['pressIdle', 'pressPressed', 'pressWaiting', 'pressAccepted', 'pressRefused', 'pressUnavailable']
    },
    size: { columns: 3, rows: 2 },
    specimen: 'keyPending',
    tokens: ['press.pending', 'press.accepted', 'press.failed', 'press.glow', 'press.ripple']
  },
  {
    id: 'readout',
    title: 'Readout',
    page: { columns: 1, specimens: ['readout', 'readoutWarning', 'readoutCritical'] },
    specimen: 'readout',
    tokens: [
      'readout.line',
      'readout.line.width',
      'readout.label',
      'readout.value',
      'readout.unit',
      'readout.history',
      'readout.zeros',
      'readout.warning',
      'readout.critical',
      'readout.glow',
      'readout.blink.on',
      'readout.blink.fade'
    ],
    widget: true
  },
  {
    id: 'bar',
    title: 'Bar',
    page: { columns: 1, specimens: ['bar', 'barWarning', 'barCritical'] },
    specimen: 'bar',
    tokens: [
      'bar.line',
      'bar.line.width',
      'bar.track',
      'bar.history',
      'bar.fill',
      'bar.fill.glow',
      'bar.critical.glow',
      'bar.blink.on',
      'bar.blink.fade',
      'bar.label',
      'bar.unit',
      'bar.value',
      'bar.zeros',
      'bar.warning',
      'bar.fill.warning',
      'bar.track.tint',
      'bar.critical',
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
    page: { columns: 1, specimens: ['lightOffGearDown', 'lightOn', 'lightWarning', 'lightCritical'] },
    specimen: 'lightOn',
    tokens: [
      'light.off.surface',
      'light.line',
      'light.line.width',
      'light.off.text',
      'light.off.tint',
      'light.on',
      'light.on.text',
      'light.fill',
      'light.fill.text',
      'light.rim.width',
      'light.warning',
      'light.warning.text',
      'light.critical',
      'light.critical.text',
      'light.glow',
      'light.critical.glow',
      'light.blink.on',
      'light.blink.fade'
    ],
    widget: true
  },
  {
    id: 'label',
    title: 'Label',
    page: { columns: 1, specimens: ['label', 'key'] },
    specimen: 'label',
    tokens: ['label.text', 'label.key.surface', 'label.key.line', 'label.key.line.width', 'label.key.text'],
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
