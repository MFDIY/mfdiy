import type { BarOrientation } from './Bar.js';
import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { createContext, memo, useContext } from 'react';

import * as styles from './Bar.css.js';
import { barScale, barSpan, barZones } from './barScale.js';

/** The scale of the Bar a recent range sits in, which the Bar hands it, so the two can't disagree. */
export type BarScale = {
  max: number;
  min: number;
  orientation: BarOrientation;
  reversed: boolean;
  thresholds: Thresholds | undefined;
};

/** Provided by a Bar around its `recent`; outside one, a Bar's defaults. */
export const BarScaleContext = createContext<BarScale>({
  max: 100,
  min: 0,
  orientation: 'horizontal',
  reversed: false,
  thresholds: undefined
});

export type RecentRangeProps = {
  /** The highest value lately. */
  high: number;
  /** The lowest value lately. */
  low: number;
};

/**
 * A value's recent history as a Bar shows it: the span from its lowest to its highest over the
 * binding's window, on a rail beside the bar, like an audio meter's peaks. Goes in a Bar's `recent`,
 * which gives it its scale, orientation and thresholds; the parts past a threshold take its colour.
 *
 * Unlike a meter's, its ends never fall back before their values leave the window.
 */
export const RecentRange = memo(function RecentRange({ high, low }: RecentRangeProps) {
  const { max, min, orientation, reversed, thresholds } = useContext(BarScaleContext);
  const at = barScale(min, max, reversed);
  const from = Math.min(at(low), at(high));
  const to = Math.max(at(low), at(high));

  return (
    <Box className={styles.range[orientation]} cssVariables={barSpan(from, to)} inset='none' position='absolute'>
      {barZones(thresholds, at, min, max).map(zone => {
        const start = Math.max(from, Math.min(zone.from, zone.to));
        const end = Math.min(to, Math.max(zone.from, zone.to));

        return end > start ? (
          <Box
            className={[styles.threshold[orientation], styles.mark[zone.state]]}
            cssVariables={barSpan(start, end)}
            inset='none'
            key={`${zone.state}-${zone.from}`}
            position='absolute'
          />
        ) : null;
      })}
    </Box>
  );
});
