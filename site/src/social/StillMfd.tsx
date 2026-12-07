import type { Still } from './showcase.js';
import type { MfdDocument, TokenValues, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import {
  applyTokens,
  HISTORY_SECONDS,
  LayoutArea,
  LayoutGrid,
  MarqueeProvider,
  mfdRoot,
  resolveInput,
  SignalHistory,
  Still as HeldStill,
  stillRoot,
  widgetManifests,
  type ResolvedInput,
  type WidgetAction
} from '@mfdiy/instruments';
import { gameActionOf, selectLayout } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useMemo, useState } from 'react';

import * as liveStyles from '../hero/LiveMfd.css.js';

import * as styles from './SocialCard.css.js';

export type StillMfdProps = {
  /** The profile drawn: its first page, in its landscape layout. */
  document: MfdDocument;
  /** Each widget stopped, by widget id. */
  stills: Record<string, Still>;
  /** The theme the MFD wears. */
  tokens: TokenValues;
};

/**
 * A profile's first page, stopped, filling what it's given: each widget at a value of its own, with
 * the history it shows, as the app draws them, held `Still` (instruments). A new theme repaints it without
 * drawing the widgets again.
 */
export function StillMfd({ document, stills, tokens }: StillMfdProps) {
  const page = document.pages[0]!;
  const widgets = useMemo(() => {
    const layout = selectLayout(page, 'landscape');

    return (
      <LayoutGrid className={liveStyles.page} grid={layout.grid} measuresCell minHeight='none'>
        {page.widgets.map(widget => {
          const area = layout.areas[widget.id];
          const still = stills[widget.id];

          return area && still ? (
            <LayoutArea area={area} key={widget.id} minHeight='none' minWidth='none'>
              <StillWidget still={still} widget={widget} />
            </LayoutArea>
          ) : null;
        })}
      </LayoutGrid>
    );
  }, [page, stills]);

  return (
    <HeldStill>
      <MarqueeProvider>
        <Box className={[mfdRoot, styles.screen, stillRoot]} cssVariables={applyTokens(tokens)} display='grid'>
          {widgets}
        </Box>
      </MarqueeProvider>
    </HeldStill>
  );
}

/** Records a still's history, four values a second, up to now. */
function record(still: Still): SignalHistory | undefined {
  if (!still.history) {
    return undefined;
  }

  const history = new SignalHistory();
  const now = performance.now();

  for (let seconds = HISTORY_SECONDS; seconds > 0; seconds -= 0.25) {
    history.push(now - seconds * 1000, still.history(seconds));
  }

  history.push(now, typeof still.value === 'number' ? still.value : null);

  return history;
}

function StillWidget({ still, widget }: { still: Still; widget: WidgetInstance }) {
  const [recorded] = useState(() => record(still));
  const manifest = widgetManifests[widget.type];

  if (!manifest) {
    return null;
  }

  const inputs: Partial<Record<string, ResolvedInput>> = {};

  for (const [input, binding] of Object.entries(widget.bindings ?? {})) {
    const signal = starCitizen.signals.find(candidate => candidate.id === binding.signal);

    if (signal) {
      inputs[input] = resolveInput(signal, still.value, binding, recorded);
    }
  }

  const options = Object.fromEntries(
    Object.entries(manifest.options).map(([key, spec]) => [key, widget.options?.[key] ?? spec.default])
  );
  const actionId = gameActionOf(widget);
  const action: WidgetAction | undefined = actionId
    ? {
        available: true,
        label: starCitizen.actions.find(candidate => candidate.id === actionId)?.label ?? actionId,
        status: 'idle',
        trigger: () => undefined
      }
    : undefined;

  return <manifest.Component action={manifest.actionable ? action : undefined} inputs={inputs} options={options} />;
}
