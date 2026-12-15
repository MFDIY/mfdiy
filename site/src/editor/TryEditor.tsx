import type { MfdDocument } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { ProfileEditor } from '@mfdiy/builder';
import { startProfileHistory, type ProfileHistory } from '@mfdiy/builder/profileHistory';
import { Box, ToastProvider } from '@mfdiy/ui/components';
import { useEffect, useState } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { DemoWidget } from '../hero/LiveMfd.js';
import { demoProfile } from '../hero/demoProfile.js';

const catalogue = { actions: starCitizen.actions, signals: starCitizen.signals };

/**
 * The hero's profile, in its landscape layouts only: the editor edits one layout per page
 * (builder/shapes-and-grids.md).
 */
const startDocument: MfdDocument = {
  ...demoProfile,
  name: 'My profile',
  pages: demoProfile.pages.map(page => ({
    ...page,
    layouts: page.layouts.filter(layout => layout.orientation === 'landscape')
  }))
};

/** Back to the landing page where it was left, when that's where the visitor came from. */
function leave() {
  if (document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
    window.history.back();
  } else {
    window.location.assign('/');
  }
}

/**
 * mfdiy.app/try: the profile editor (builder/profile-editor.md), the whole screen, on the hero's
 * profile (its Flight and Combat pages, and the shared subgrid of keys that shows them,
 * builder/shared-subgrids.md) and its scripted flight. It wears Cherenkov, the default, until the
 * visitor picks another theme. Nothing is saved, so there's no Save; the exit goes back to the
 * landing page.
 */
export function TryEditor() {
  const [store] = useState(() => new FlightStore());
  const [history, setHistory] = useState<ProfileHistory>(() =>
    startProfileHistory({ document: startDocument, themes: undefined })
  );
  const [pageId, setPageId] = useState(startDocument.pages[0]!.id);

  useEffect(() => {
    store.play();

    return () => store.stop();
  }, [store]);

  return (
    <ToastProvider>
      <Box height='viewport' overflow='hidden' overscrollBehavior='none' tagName='main'>
        <ProfileEditor
          catalogue={catalogue}
          exitLabel='Back to mfdiy.app'
          history={history}
          onExit={leave}
          onHistoryChange={setHistory}
          onPageChange={setPageId}
          pageId={pageId}
          renderWidget={(widget, page) => (
            <DemoWidget
              onShowPage={() => undefined}
              pageId={page.id}
              pages={history.document.pages}
              store={store}
              widget={widget}
            />
          )}
        />
      </Box>
    </ToastProvider>
  );
}
