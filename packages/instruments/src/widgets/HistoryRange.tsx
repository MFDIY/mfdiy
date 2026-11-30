import type { SignalHistory } from './history.js';
import type { BarOrientation } from '../primitives/Bar.js';
import type { Thresholds } from '@mfdiy/schema';

import { memo } from 'react';

import { RecentRange } from '../primitives/RecentRange.js';

import { useRecentRange } from './useTrace.js';

export type HistoryRangeProps = {
  max: number;
  min: number;
  orientation?: BarOrientation | undefined;
  recorded: SignalHistory;
  reversed?: boolean | undefined;
  seconds: number;
  thresholds?: Thresholds | undefined;
};

/**
 * A number's live recent range for a Bar (0018): its lowest and highest over the window, moving on
 * with the clock every history shares, apart from the bar around it, which redraws only when its
 * value changes. The range itself redraws only when a lowest or highest enters or leaves the window.
 */
export const HistoryRange = memo(function HistoryRange({
  max,
  min,
  orientation,
  recorded,
  reversed,
  seconds,
  thresholds
}: HistoryRangeProps) {
  const range = useRecentRange(recorded, seconds);

  return range ? (
    <RecentRange
      high={range.high}
      low={range.low}
      max={max}
      min={min}
      orientation={orientation}
      reversed={reversed}
      thresholds={thresholds}
    />
  ) : null;
});
