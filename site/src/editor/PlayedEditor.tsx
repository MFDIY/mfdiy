import type { Page, TokenValues } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { PageEditor } from '@mfdiy/builder';
import { Box, ToastProvider } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { useEffect, useRef, useState } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { DemoWidget } from '../hero/LiveMfd.js';
import { demoProfile } from '../hero/demoProfile.js';

import * as styles from './PlayedEditor.css.js';
import { PretendPointer, wait, type Point } from './pretend.js';
import { playScript } from './script.js';

const catalogue = { actions: starCitizen.actions, signals: starCitizen.signals };

const flight = demoProfile.pages[0]!;
const landscape = flight.layouts.find(layout => layout.orientation === 'landscape')!;

/** A new page, empty, in the hero's landscape grid. */
const emptyPage: Page = { id: 'flight', name: 'Flight', widgets: [], layouts: [{ ...landscape, areas: {} }] };

/** Where the script ends, shown still with reduced motion. */
const finishedPage: Page = {
  ...emptyPage,
  widgets: [
    { id: 'speed', type: 'readout', bindings: { value: { signal: 'flight.speed', history: { seconds: 10 } } } }
  ],
  layouts: [{ ...landscape, areas: { speed: { column: 1, row: 1, columnSpan: 5, rowSpan: 3 } } }]
};

const profile = { fit: demoProfile.fit, name: 'My profile', shape: demoProfile.shape };

export type PlayedEditorProps = {
  /** The theme the hero wears, so the page on the canvas wears it too. */
  tokens: TokenValues;
};

/**
 * The real profile editor, playing a script on the landing page: it never takes the visitor's
 * input (`inert`, `still`), so the page scrolls past it on any device. A pretend pointer sends the
 * editor the events a mouse would, and the widgets show the hero's scripted flight.
 */
export default function PlayedEditor({ tokens }: PlayedEditorProps) {
  const reducedMotion = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');
  const [store] = useState(() => new FlightStore());
  const [page, setPage] = useState<Page>(reducedMotion ? finishedPage : emptyPage);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<SVGSVGElement>(null);
  const layout = page.layouts[0]!;

  useEffect(() => {
    store.play();

    return () => store.stop();
  }, [store]);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage || reducedMotion) {
      return undefined;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const pointer = new PretendPointer(stage, (at: Point, pressed: boolean) => {
      const element = pointerRef.current;

      if (element) {
        element.style.translate = `${at.x}px ${at.y}px`;
        element.toggleAttribute('data-pressed', pressed);
      }
    });

    function reset() {
      setPage(emptyPage);
      setSelectedId(null);
    }

    async function loop() {
      while (!signal.aborted) {
        try {
          await playScript({ pointer, reset, signal, stage: stage! });
        } catch (error) {
          if (signal.aborted) {
            return;
          }

          console.warn(error);
          await wait(1000, signal).catch(() => undefined);
        }
      }
    }

    void loop();

    return () => controller.abort();
  }, [reducedMotion]);

  return (
    <Box className={styles.stage} overflow='hidden' position='relative' ref={stageRef} width='full'>
      <Box height='full' inert width='full'>
        <ToastProvider>
          <PageEditor
            aspectRatio={16 / 10}
            catalogue={catalogue}
            documentTokens={tokens}
            layout={layout}
            onChange={setPage}
            onSelect={setSelectedId}
            page={page}
            profile={profile}
            renderWidget={widget => (
              <DemoWidget onShowPage={() => undefined} pageId={page.id} store={store} widget={widget} />
            )}
            selectedId={selectedId}
            still
          />
        </ToastProvider>
      </Box>
      {reducedMotion ? null : (
        <Box
          aria-hidden
          className={styles.pointer}
          pointerEvents='none'
          position='absolute'
          ref={pointerRef}
          tagName='svg'
          viewBox='0 0 24 24'
          zIndex='3'
        >
          <path
            d='M4 2 L4 19 L8.5 14.8 L11.4 21.4 L14.2 20.2 L11.3 13.7 L17.5 13.7 Z'
            fill='currentColor'
            stroke='black'
            strokeWidth='1.2'
          />
        </Box>
      )}
    </Box>
  );
}
