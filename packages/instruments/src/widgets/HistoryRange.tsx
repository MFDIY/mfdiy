import type { SignalHistory } from './history.js';
import type { BarOrientation } from '../primitives/Bar.js';
import type { Thresholds } from '@mfdiy/schema';

import { memo } from 'react';

import { RecentRange } from '../primitives/RecentRange.js';

import { useTrace } from './useTrace.js';

export type HistoryRangeProps = {
  max: number;
  min: number;
  orientation?: BarOrientation | undefined;
  recorded: SignalHistory;
  seconds: number;
  thresholds?: Thresholds | undefined;
};

/**
 * A number's live recent range for a Bar (0018): its lowest and highest over the window, moving on
 * with the clock every history shares, apart from the bar around it, which redraws only when its
 * value changes.
 */
export const HistoryRange = memo(function HistoryRange({
  max,
  min,
  orientation,
  recorded,
  seconds,
  thresholds
}: HistoryRangeProps) {
  const known = useTrace(recorded, seconds)?.value.filter(value => !Number.isNaN(value)) ?? [];

  return known.length > 0 ? (
    <RecentRange
      high={Math.max(...known)}
      low={Math.min(...known)}
      max={max}
      min={min}
      orientation={orientation}
      thresholds={thresholds}
    />
  ) : null;
});
