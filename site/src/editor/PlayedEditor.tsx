import type { Page, ProfileThemes, TokenValues } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { Canvas, PageEditor } from '@mfdiy/builder';
import { pageToken, shownTheme, Still, themeOptions } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { Box, ButtonLink, panelFormFor, ToastProvider } from '@mfdiy/ui/components';
import { PopupLayerProvider } from '@mfdiy/ui/contexts';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useEffect, useRef, useState, type RefObject } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { DemoWidget } from '../hero/LiveMfd.js';
import { demoProfile } from '../hero/demoProfile.js';
import { useInView } from '../inView.js';

import * as styles from './PlayedEditor.css.js';
import { PretendPointer, type Point } from './pretend.js';
import { playScript, TEMPO } from './script.js';

const catalogue = { actions: starCitizen.actions, signals: starCitizen.signals };

const flight = demoProfile.pages[0]!;
const landscape = flight.layouts.find(layout => layout.orientation === 'landscape')!;

/** A new page, empty, in the hero's landscape grid. */
const emptyPage: Page = { id: 'flight', name: 'Flight', widgets: [], layouts: [{ ...landscape, areas: {} }] };

/**
 * Where the script ends, the hero's Flight page in three widgets: shown as it is with reduced
 * motion, and where the editor would open sheets.
 */
const finishedPage: Page = {
  ...emptyPage,
  widgets: [
    {
      id: 'speed',
      type: 'readout',
      options: { digits: 4 },
      bindings: { value: { signal: 'flight.speed', history: { seconds: 10, fill: true } } }
    },
    {
      id: 'boost',
      type: 'bar',
      options: { digits: 3 },
      bindings: { value: { signal: 'flight.boost', thresholds: { low: { critical: { on: true, value: 20 } } } } }
    },
    {
      id: 'g-force',
      type: 'bar',
      options: { decimals: 1, orientation: 'vertical', reversed: true },
      bindings: {
        value: {
          signal: 'flight.g-force',
          history: { seconds: 10 },
          thresholds: {
            high: { critical: { on: false, value: 9 }, warning: { on: true, value: 7 } },
            low: { critical: { on: false, value: -5 }, warning: { on: true, value: -3 } }
          }
        }
      }
    }
  ],
  layouts: [
    {
      ...landscape,
      areas: {
        speed: { column: 1, row: 1, columnSpan: 5, rowSpan: 3 },
        boost: { column: 1, row: 4, columnSpan: 5, rowSpan: 2 },
        'g-force': { column: 6, row: 1, columnSpan: 1, rowSpan: 5 }
      }
    }
  ]
};

const startProfile = { fit: demoProfile.fit, name: 'My profile', shape: demoProfile.shape };

/**
 * The editor starts in the flagship theme, whichever the hero shows, and the script ends by choosing
 * Phosphor CRT for the profile (the maintainer, 2026-12-05).
 */
const startThemes: ProfileThemes | undefined = undefined;
const finishedThemes: ProfileThemes = { profile: 'phosphor-crt' };

/** The tokens of the theme a page wears for these choices (themes/choosing-a-theme.md). */
function tokensOf(themes: ProfileThemes | undefined, pageId: string): TokenValues {
  return shownTheme(themes, pageId, themeOptions).theme.tokens;
}

/** How much of the stage must be in view before the script starts, so the visitor sees it from the start. */
const IN_VIEW = 0.6;

/**
 * The profile editor on the landing page. Where the editor would dock its panels as sidebars, it
 * plays its script; where it would open sheets (phones, tablets without a mouse, narrow windows),
 * the finished page is shown on its canvas alone. Either way, Try it yourself opens the editor at
 * `/try/`. Out of view, it rests: its flight stops, its widgets are held still and its script waits.
 */
export default function EditorShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const hasFinePointer = useMatchesMediaQuery('(any-pointer: fine)');
  const [store] = useState(() => new FlightStore());
  const inView = useInView(stageRef);

  useEffect(() => {
    if (!inView) {
      return undefined;
    }

    store.play();

    return () => store.stop();
  }, [inView, store]);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return undefined;
    }

    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? null));

    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  const form = width === null ? null : panelFormFor(width, hasFinePointer);

  return (
    <Box className={styles.stage} isolation='isolate' overflow='hidden' position='relative' ref={stageRef} width='full'>
      <Still held={!inView}>
        {form === 'sidebars' ? <PlayedEditor stageRef={stageRef} store={store} /> : null}
        {form === 'sheets' ? <FinishedCanvas store={store} /> : null}
      </Still>
    </Box>
  );
}

type PlayedEditorProps = {
  stageRef: RefObject<HTMLDivElement | null>;
  store: FlightStore;
};

/**
 * The real profile editor playing its script once, from when it's mostly in view: it never takes
 * the visitor's input (`inert`, `still`), so the page scrolls past it. A pretend pointer sends the
 * editor the events a mouse would, and the widgets show the hero's scripted flight. When it's done,
 * it invites the visitor to try it.
 */
function PlayedEditor({ stageRef, store }: PlayedEditorProps) {
  const reducedMotion = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');
  const [page, setPage] = useState<Page>(reducedMotion ? finishedPage : emptyPage);
  const [themes, setThemes] = useState<ProfileThemes | undefined>(reducedMotion ? finishedThemes : startThemes);
  const [profile, setProfile] = useState(startProfile);
  const tokens = tokensOf(themes, page.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pointerShown, setPointerShown] = useState(false);
  const [finished, setFinished] = useState(reducedMotion);
  const pointerRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage || reducedMotion) {
      return undefined;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const pointer = new PretendPointer(
      stage,
      (at: Point, pressed: boolean) => {
        const element = pointerRef.current;

        if (element) {
          element.style.translate = `${at.x}px ${at.y}px`;
          element.toggleAttribute('data-pressed', pressed);
        }
      },
      TEMPO
    );
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.intersectionRatio >= IN_VIEW)) {
          observer.disconnect();
          setPointerShown(true);
          playScript({ pointer, signal, stage })
            .catch((error: unknown) => {
              if (!signal.aborted) {
                console.warn(error);
              }
            })
            .finally(() => {
              if (!signal.aborted) {
                setPointerShown(false);
                setFinished(true);
              }
            });
        }
      },
      { threshold: IN_VIEW }
    );

    observer.observe(stage);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [reducedMotion, stageRef]);

  return (
    <>
      <PopupLayerProvider>
        <Box height='full' inert isolation='isolate' width='full'>
          <ToastProvider>
            <PageEditor
              aspectRatio={16 / 10}
              catalogue={catalogue}
              documentTokens={tokens}
              layout={page.layouts[0]!}
              onChange={setPage}
              onProfileChange={setProfile}
              onSelect={setSelectedId}
              onThemesChange={setThemes}
              page={page}
              profile={profile}
              renderWidget={widget => (
                <DemoWidget onShowPage={() => undefined} pageId={page.id} store={store} widget={widget} />
              )}
              selectedId={selectedId}
              still
              themes={themes}
            />
          </ToastProvider>
        </Box>
      </PopupLayerProvider>
      {pointerShown ? (
        <Box
          aria-hidden
          className={styles.pointer}
          pointerEvents='none'
          position='absolute'
          ref={pointerRef}
          tagName='svg'
          viewBox='0 0 24 24'
          zIndex='2'
        >
          <path
            d='M4 2 L4 19 L8.5 14.8 L11.4 21.4 L14.2 20.2 L11.3 13.7 L17.5 13.7 Z'
            fill='currentColor'
            stroke='black'
            strokeWidth='1.2'
          />
        </Box>
      ) : null}
      {finished ? <TryItYourself tokens={tokens} /> : null}
    </>
  );
}

/** The finished page on the editor's canvas, without its panels, under Try it yourself. */
function FinishedCanvas({ store }: { store: FlightStore }) {
  const tokens = tokensOf(finishedThemes, finishedPage.id);

  return (
    <>
      <Box height='full' inert width='full'>
        <Canvas
          aspectRatio={16 / 10}
          documentTokens={tokens}
          layout={finishedPage.layouts[0]!}
          onChange={() => undefined}
          onSelect={() => undefined}
          page={finishedPage}
          renderWidget={widget => (
            <DemoWidget onShowPage={() => undefined} pageId={finishedPage.id} store={store} widget={widget} />
          )}
          selectedId={null}
          still
        />
      </Box>
      <TryItYourself tokens={tokens} />
    </>
  );
}

/**
 * Blurs the editor behind a button to `/try/`, the editor full screen: the one thing to press. The
 * button takes the accent of the theme the page wears, as the landing page's own call to action does.
 */
function TryItYourself({ tokens }: { tokens: TokenValues }) {
  const themedAction = assignInlineVars({
    [uiVars['accent']]: pageToken('accent', tokens, undefined),
    [uiVars['accent.hover']]: pageToken('accent.9', tokens, undefined),
    [uiVars['accent.pressed']]: pageToken('accent.7', tokens, undefined)
  });

  return (
    <Box
      alignItems='center'
      className={styles.backdrop}
      display='flex'
      inset='none'
      justifyContent='center'
      position='absolute'
      zIndex='3'
    >
      <ButtonLink cssVariables={themedAction} reloadDocument to='/try/' variant='primary'>
        Try it yourself
      </ButtonLink>
    </Box>
  );
}
