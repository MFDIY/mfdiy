import type { Page } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { PageEditor } from '@mfdiy/builder';
import { pageToken } from '@mfdiy/instruments';
import { Box, Divider, Logomark, Text, TextLink, ToastProvider } from '@mfdiy/ui/components';
import { useEffect, useState, type MouseEvent } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { showcase } from '../hero/Hero.js';
import { DemoWidget } from '../hero/LiveMfd.js';
import { demoProfile } from '../hero/demoProfile.js';

const catalogue = { actions: starCitizen.actions, signals: starCitizen.signals };

const flight = demoProfile.pages[0]!;
const landscape = flight.layouts.find(layout => layout.orientation === 'landscape')!;
const startPage: Page = { ...flight, layouts: [landscape] };
const profile = { fit: demoProfile.fit, name: 'My profile', shape: demoProfile.shape };
const theme = showcase[0]!.theme;

/** Back to the landing page where it was left, when that's where the visitor came from. */
function goBack(event: MouseEvent) {
  if (document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
    event.preventDefault();
    window.history.back();
  }
}

/**
 * mfdiy.app/try: the real profile editor, the whole screen, on the hero's Flight page and its
 * scripted flight. Nothing is saved; leaving goes back to the landing page.
 */
export function TryEditor() {
  const [store] = useState(() => new FlightStore());
  const [page, setPage] = useState<Page>(startPage);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    store.play();

    return () => store.stop();
  }, [store]);

  return (
    <Box display='flex' flexDirection='column' height='viewport'>
      <Box alignItems='center' display='flex' gap='3x' height='control' paddingRight='3x' tagName='header'>
        <Logomark color={pageToken('accent', theme.tokens, undefined)} />
        <Text tagName='h1' variant='label'>
          Try the profile editor
        </Text>
        <Box flexGrow='1' />
        <TextLink onClick={goBack} reloadDocument to='/'>
          Back
        </TextLink>
      </Box>
      <Divider />
      <Box flexBasis='fluid' flexGrow='1' minHeight='none'>
        <ToastProvider>
          <PageEditor
            aspectRatio={16 / 10}
            catalogue={catalogue}
            documentTokens={theme.tokens}
            layout={page.layouts[0]!}
            onChange={setPage}
            onSelect={setSelectedId}
            page={page}
            profile={profile}
            renderWidget={widget => (
              <DemoWidget onShowPage={() => undefined} pageId={page.id} store={store} widget={widget} />
            )}
            selectedId={selectedId}
          />
        </ToastProvider>
      </Box>
    </Box>
  );
}
