import type { FlightStore } from './FlightStore.js';
import type { Page, TokenValues, WidgetInstance } from '@mfdiy/schema';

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
import { gameActionOf, pageActionOf, pageOfSignal, pageSignals, selectLayout, subgridArea } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useState, useSyncExternalStore } from 'react';

import * as styles from './LiveMfd.css.js';
import { demoProfile } from './demoProfile.js';

/** As long as the app shows a press's answer before the key settles. */
const STATUS_RESET_MS = 1200;

/** How long the pretend game takes to accept a press. */
const ANSWER_MS = 250;

export type LiveMfdProps = {
  /** The id of the page shown first; the profile's first page unless given. */
  firstPage?: string | undefined;
  /** Shows the page's portrait layout, on a screen held upright. */
  portrait: boolean;
  /** The scripted flight the widgets show. */
  store: FlightStore;
  /** The theme the MFD wears. */
  tokens: TokenValues;
};

/**
 * The hero's MFD: the demo profile, drawn by the same widgets as the app, on a 16:10 screen, or
 * upright in its portrait layout, that fills the width it's given, its shared subgrids above the
 * page's widgets, as the app draws them (0026). It starts on its first page unless told otherwise; its page keys show the
 * others, and a pretend game accepts its other keys.
 */
export function LiveMfd({ firstPage, portrait, store, tokens }: LiveMfdProps) {
  const [pageId, setPageId] = useState(firstPage ?? demoProfile.pages[0]!.id);
  const page = demoProfile.pages.find(candidate => candidate.id === pageId) ?? demoProfile.pages[0]!;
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
                <DemoWidget onShowPage={setPageId} pageId={page.id} store={store} widget={widget} />
              </LayoutArea>
            ) : null;
          })}
          {(demoProfile.subgrids ?? []).map(subgrid => (
            <LayoutArea
              area={subgridArea(subgrid.place, layout.grid)}
              key={subgrid.id}
              minHeight='none'
              minWidth='none'
            >
              <LayoutGrid className={styles.subgrid} grid={subgrid.grid} height='full'>
                {subgrid.widgets.map(widget => {
                  const area = subgrid.areas[widget.id];

                  return area ? (
                    <LayoutArea area={area} key={widget.id} minHeight='none' minWidth='none'>
                      <DemoWidget onShowPage={setPageId} pageId={page.id} store={store} widget={widget} />
                    </LayoutArea>
                  ) : null;
                })}
              </LayoutGrid>
            </LayoutArea>
          ))}
        </LayoutGrid>
      </Box>
    </MarqueeProvider>
  );
}

type DemoWidgetProps = {
  onShowPage: (pageId: string) => void;
  pageId: string;
  /** The profile's pages, which page keys show and are lit by; the hero's unless given. */
  pages?: readonly Page[] | undefined;
  store: FlightStore;
  widget: WidgetInstance;
};

/** A widget on the scripted flight, as `MfdWidget` connects one to the game in the app. */
export function DemoWidget({ onShowPage, pageId, pages = demoProfile.pages, store, widget }: DemoWidgetProps) {
  useSyncExternalStore(store.subscribe, store.version);

  const gameAction = useDemoAction(gameActionOf(widget));
  const target = pageActionOf(widget);
  const targetPage: Page | undefined = pages.find(candidate => candidate.id === target);
  const action: WidgetAction | undefined =
    target === undefined
      ? gameAction
      : {
          available: targetPage !== undefined,
          current: target === pageId,
          label: targetPage?.name ?? 'Page',
          status: 'idle',
          trigger: () => onShowPage(target)
        };
  const manifest = widgetManifests[widget.type];
  const bindings = Object.entries(widget.bindings ?? {});
  const resolved: Partial<Record<string, ResolvedInput>> = {};

  for (const [input, binding] of bindings) {
    const page = pageOfSignal(binding.signal);
    const signal = (page === undefined ? starCitizen.signals : pageSignals(pages)).find(
      candidate => candidate.id === binding.signal
    );

    if (signal) {
      resolved[input] = resolveInput(
        signal,
        page === undefined ? store.value(binding.signal) : page === pageId,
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
