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
  thresholds
}: RecentRangeProps) {
  const at = barScale(min, max);
  const from = at(low);
  const to = at(high);

  return (
    <>
      <Box
        className={[styles.span[orientation], styles.recent]}
        cssVariables={barSpan(from, to)}
        inset='none'
        position='absolute'
      />
      {barZones(thresholds, at).map(zone => {
        const start = Math.max(from, zone.from);
        const end = Math.min(to, zone.to);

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
