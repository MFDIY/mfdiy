import type { SignalHistory } from './history.js';

import { memo } from 'react';

import { RecentRange } from '../primitives/RecentRange.js';

import { useRecentRange } from './useTrace.js';

export type HistoryRangeProps = {
  recorded: SignalHistory;
  seconds: number;
};

/**
 * A number's live recent range for a Bar (widgets/bar.md): its lowest and highest over the window,
 * moving on with the clock every history shares, apart from the bar around it, which redraws only
 * when its value changes. The range itself redraws only when a lowest or highest enters or leaves the
 * window. The Bar gives it its scale, orientation and thresholds.
 */
export const HistoryRange = memo(function HistoryRange({ recorded, seconds }: HistoryRangeProps) {
  const range = useRecentRange(recorded, seconds);

  return range ? <RecentRange high={range.high} low={range.low} /> : null;
});
