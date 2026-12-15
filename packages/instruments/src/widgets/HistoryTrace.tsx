import type { SignalHistory } from './history.js';
import type { Thresholds } from '@mfdiy/schema';

import { memo } from 'react';

import { Trace } from '../primitives/Trace.js';

import { useTrace } from './useTrace.js';

export type HistoryTraceProps = {
  fill?: boolean | undefined;
  max: number;
  min: number;
  recorded: SignalHistory;
  seconds: number;
  thresholds?: Thresholds | undefined;
};

/**
 * A number's live history for a widget's surface (widgets/history.md): it moves on with the shared
 * clock, apart from the widget around it, which redraws only when its value changes.
 */
export const HistoryTrace = memo(function HistoryTrace({
  fill,
  max,
  min,
  recorded,
  seconds,
  thresholds
}: HistoryTraceProps) {
  const points = useTrace(recorded, seconds);

  return points ? <Trace fill={fill} max={max} min={min} points={points} thresholds={thresholds} /> : null;
});
