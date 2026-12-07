import type { MfdDocument, SignalValue, TokenValues, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import {
  applyTokens,
  LayoutArea,
  LayoutGrid,
  MarqueeProvider,
  mfdRoot,
  resolveInput,
  widgetManifests,
  type ResolvedInput
} from '@mfdiy/instruments';
import { selectLayout } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';

import * as liveStyles from '../hero/LiveMfd.css.js';

import * as styles from './SocialCard.css.js';

export type StillMfdProps = {
  /** The profile drawn. */
  document: MfdDocument;
  /** The id of its page shown. */
  page: string;
  /** The theme the MFD wears. */
  tokens: TokenValues;
  /** The value each widget is stopped at, by widget id. */
  values: Record<string, SignalValue>;
};

/** A page of a profile, stopped, filling the card: each widget at a value of its own, as the app draws them. */
export function StillMfd({ document, page: pageId, tokens, values }: StillMfdProps) {
  const page = document.pages.find(candidate => candidate.id === pageId) ?? document.pages[0]!;
  const layout = selectLayout(page, 'landscape');

  return (
    <MarqueeProvider>
      <Box className={[mfdRoot, styles.screen]} cssVariables={applyTokens(tokens)} display='grid'>
        <LayoutGrid className={liveStyles.page} grid={layout.grid} measuresCell minHeight='none'>
          {page.widgets.map(widget => {
            const area = layout.areas[widget.id];

            return area ? (
              <LayoutArea area={area} key={widget.id} minHeight='none' minWidth='none'>
                <StillWidget value={values[widget.id] ?? null} widget={widget} />
              </LayoutArea>
            ) : null;
          })}
        </LayoutGrid>
      </Box>
    </MarqueeProvider>
  );
}

function StillWidget({ value, widget }: { value: SignalValue; widget: WidgetInstance }) {
  const manifest = widgetManifests[widget.type];

  if (!manifest) {
    return null;
  }

  const inputs: Partial<Record<string, ResolvedInput>> = {};

  for (const [input, binding] of Object.entries(widget.bindings ?? {})) {
    const signal = starCitizen.signals.find(candidate => candidate.id === binding.signal);

    if (signal) {
      inputs[input] = resolveInput(signal, value, binding);
    }
  }

  const options = Object.fromEntries(
    Object.entries(manifest.options).map(([key, spec]) => [key, widget.options?.[key] ?? spec.default])
  );

  return <manifest.Component action={undefined} inputs={inputs} options={options} />;
}
