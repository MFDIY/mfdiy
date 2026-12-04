import type { FlightStore } from './FlightStore.js';
import type { TokenValues, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import {
  applyTokens,
  LayoutArea,
  LayoutGrid,
  MarqueeProvider,
  mfdRoot,
  resolveInput,
  useHeldStates,
  widgetManifests,
  type PressStatus,
  type ResolvedInput,
  type WidgetAction
} from '@mfdiy/instruments';
import { gameActionOf, selectLayout } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useState, useSyncExternalStore } from 'react';

import * as styles from './LiveMfd.css.js';
import { demoProfile } from './demoProfile.js';

/** As long as the app shows a press's answer before the key settles. */
const STATUS_RESET_MS = 1200;

/** How long the pretend game takes to accept a press. */
const ANSWER_MS = 250;

export type LiveMfdProps = {
  /** Shows the page's portrait layout, on a screen held upright. */
  portrait: boolean;
  /** The scripted flight the widgets show. */
  store: FlightStore;
  /** The theme the MFD wears. */
  tokens: TokenValues;
};

/**
 * The hero's MFD: the demo profile's page, drawn by the same widgets as the app, on a 16:10 screen,
 * or upright in its portrait layout, that fills the width it's given. Its keys can be pressed, and a pretend game accepts them.
 */
export function LiveMfd({ portrait, store, tokens }: LiveMfdProps) {
  const page = demoProfile.pages[0]!;
  const layout = selectLayout(page, portrait ? 'portrait' : 'landscape');

  return (
    <MarqueeProvider>
      <Box
        className={[mfdRoot, styles.screen[portrait ? 'portrait' : 'landscape']]}
        cssVariables={applyTokens(tokens)}
        display='grid'
      >
        <LayoutGrid className={styles.page} grid={layout.grid} measuresCell minHeight='none'>
          {page.widgets.map(widget => {
            const area = layout.areas[widget.id];

            return area ? (
              <LayoutArea area={area} key={widget.id} minHeight='none' minWidth='none'>
                <DemoWidget store={store} widget={widget} />
              </LayoutArea>
            ) : null;
          })}
        </LayoutGrid>
      </Box>
    </MarqueeProvider>
  );
}

/** A widget on the scripted flight, as `MfdWidget` connects one to the game in the app. */
function DemoWidget({ store, widget }: { store: FlightStore; widget: WidgetInstance }) {
  useSyncExternalStore(store.subscribe, store.version);

  const action = useDemoAction(gameActionOf(widget));
  const manifest = widgetManifests[widget.type];
  const bindings = Object.entries(widget.bindings ?? {});
  const resolved: Partial<Record<string, ResolvedInput>> = {};

  for (const [input, binding] of bindings) {
    const signal = starCitizen.signals.find(candidate => candidate.id === binding.signal);

    if (signal) {
      resolved[input] = resolveInput(
        signal,
        store.value(binding.signal),
        binding,
        binding.history ? store.history(binding.signal) : undefined
      );
    }
  }

  const states = useHeldStates(
    Object.fromEntries(
      Object.entries(resolved).map(([input, resolvedInput]) => [input, resolvedInput?.state ?? 'normal'])
    ),
    Object.fromEntries(bindings.map(([input, binding]) => [input, binding.holdSeconds]))
  );

  if (!manifest) {
    return null;
  }

  const inputs = Object.fromEntries(
    Object.entries(resolved).map(([input, resolvedInput]) => [
      input,
      resolvedInput && { ...resolvedInput, state: states[input] ?? resolvedInput.state }
    ])
  );
  const options = Object.fromEntries(
    Object.entries(manifest.options).map(([key, spec]) => [key, widget.options?.[key] ?? spec.default])
  );

  return <manifest.Component action={manifest.actionable ? action : undefined} inputs={inputs} options={options} />;
}

/** A game action the pretend game accepts a moment after it's pressed. */
function useDemoAction(actionId: string | undefined): WidgetAction | undefined {
  const [status, setStatus] = useState<PressStatus>('idle');
  const definition = starCitizen.actions.find(action => action.id === actionId);

  if (!actionId) {
    return undefined;
  }

  return {
    available: true,
    label: definition?.label ?? actionId,
    status,
    trigger: () => {
      setStatus('pending');
      setTimeout(() => setStatus('ok'), ANSWER_MS);
      setTimeout(() => setStatus('idle'), ANSWER_MS + STATUS_RESET_MS);
    }
  };
}
