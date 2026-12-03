import type { ReactNode } from 'react';

import { Bar, CornerBox, RecentRange, type BarProps } from '@mfdiy/instruments';

import { specimens } from './specimens.js';

/** A specimen on the preview, and its size in cells on the reference screen. */
export type PreviewItem = { size: { columns: number; rows: number }; specimen: ReactNode };

/** A group of the preview: one widget's specimens, and the section of the panel that edits them. */
export type PreviewGroup = { items: readonly PreviewItem[]; section: string };

const item = (specimen: ReactNode, columns: number, rows: number): PreviewItem => ({
  size: { columns, rows },
  specimen
});

const shieldFront: BarProps = {
  ends: ['0', '100'],
  label: 'Shield front',
  max: 100,
  min: 0,
  number: { digits: '67', sign: '', value: 67, zeros: '0' },
  orientation: 'horizontal',
  recent: <RecentRange high={78} low={54} max={100} min={0} orientation='horizontal' />,
  thresholds: { low: { critical: 10, warning: 25 } },
  unit: '%',
  value: 67
};

const bar = (props: Partial<BarProps> = {}) => (
  <CornerBox>
    <Bar {...shieldFront} {...props} />
  </CornerBox>
);

const vertical = bar({
  recent: <RecentRange high={78} low={54} max={100} min={0} orientation='vertical' />,
  orientation: 'vertical'
});

/**
 * The preview's groups (0028), a widget each, in the order the panel edits them: each widget at the
 * sizes and in the states that change how it's laid out, so a theme is seen on all of them.
 */
export const previewGroups: readonly PreviewGroup[] = [
  {
    section: 'readout',
    items: [
      item(specimens.readout, 5, 3),
      item(specimens.readoutWarning, 5, 3),
      item(specimens.readoutCritical, 5, 3),
      item(specimens.readout, 3, 2),
      item(specimens.readout, 8, 2)
    ]
  },
  {
    section: 'bar',
    items: [
      item(bar(), 5, 3),
      item(bar(), 5, 2.5),
      item(bar(), 5, 2),
      item(bar(), 5, 1.8),
      item(bar(), 5, 1.4),
      item(bar(), 5, 1),
      item(vertical, 2, 5),
      item(vertical, 1, 5),
      item(
        bar({
          ends: ['-5', '10'],
          label: 'G-force',
          max: 10,
          min: -5,
          number: { digits: '2.4', sign: '-', value: -2.4, zeros: '' },
          recent: undefined,
          state: 'warning',
          thresholds: { high: { critical: 8, warning: 6 }, low: { critical: -3, warning: -2 } },
          unit: 'g',
          value: -2.4
        }),
        5,
        3
      ),
      item(
        bar({
          ends: ['0', '8'],
          label: 'Missiles',
          max: 8,
          number: { digits: '5', sign: '', value: 5, zeros: '' },
          recent: undefined,
          segments: 8,
          thresholds: undefined,
          unit: undefined,
          value: 5
        }),
        5,
        2
      ),
      item(specimens.barWarning, 5, 3),
      item(specimens.barCritical, 5, 3)
    ]
  },
  {
    section: 'light',
    items: [
      item(specimens.lightOff, 4, 2),
      item(specimens.lightOn, 4, 2),
      item(specimens.lightWarning, 4, 2),
      item(specimens.lightCritical, 4, 2),
      item(specimens.lightOn, 2, 1)
    ]
  },
  {
    section: 'label',
    items: [item(specimens.label, 4, 2), item(specimens.key, 4, 2)]
  },
  {
    section: 'pressing',
    items: [
      item(specimens.pressIdle, 3, 2),
      item(specimens.pressPressed, 3, 2),
      item(specimens.pressWaiting, 3, 2),
      item(specimens.pressAccepted, 3, 2),
      item(specimens.pressRefused, 3, 2),
      item(specimens.pressUnavailable, 3, 2)
    ]
  }
];
