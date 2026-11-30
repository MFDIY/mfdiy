import type { BarOrientation } from './Bar.js';
import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { memo } from 'react';

import * as styles from './Bar.css.js';
import { barScale, barSpan, barZones } from './barScale.js';

export type RecentRangeProps = {
  /** The highest value lately. */
  high: number;
  /** The lowest value lately. */
  low: number;
  /** The bar's scale, high end. */
  max: number;
  /** The bar's scale, low end. */
  min: number;
  orientation?: BarOrientation | undefined;
  /** The bar is reversed, its scale running from the top or the right (0018). */
  reversed?: boolean | undefined;
  /** The parts of the range past a threshold take its colour (0023). */
  thresholds?: Thresholds | undefined;
};

/**
 * A value's recent history as a Bar shows it (0018): the span from its lowest to its highest over the
 * binding's window, on a rail beside the bar, like an audio meter's peaks. Goes in a Bar's `recent`.
 */
export const RecentRange = memo(function RecentRange({
  high,
  low,
  max,
  min,
  orientation = 'vertical',
  reversed = false,
  thresholds
}: RecentRangeProps) {
  const at = barScale(min, max, reversed);
  const from = Math.min(at(low), at(high));
  const to = Math.max(at(low), at(high));

  return (
    <>
      <Box
        className={[styles.span[orientation], styles.recent]}
        cssVariables={barSpan(from, to)}
        inset='none'
        position='absolute'
      />
      {barZones(thresholds, at, min, max).map(zone => {
        const start = Math.max(from, Math.min(zone.from, zone.to));
        const end = Math.min(to, Math.max(zone.from, zone.to));

        return end > start ? (
          <Box
            className={[styles.span[orientation], styles.mark[zone.state]]}
            cssVariables={barSpan(start, end)}
            inset='none'
            key={`${zone.state}-${zone.from}`}
            position='absolute'
          />
        ) : null;
      })}
    </>
  );
});
