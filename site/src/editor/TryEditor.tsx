import type { Copied, MfdDocument, Page, SharedSubgrid, TokenValues } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import {
  EditorHeader,
  modifierShortcut,
  PageEditor,
  subgridWidgetId,
  type CanvasView,
  type PageEditorClipboard
} from '@mfdiy/builder';
import { findThemeOption, pageToken, themeOptions } from '@mfdiy/instruments';
import {
  addPage,
  duplicatePage,
  pagesWithSubgridOverlap,
  removePage,
  shapeRatio,
  unreachablePages
} from '@mfdiy/schema';
import { Box, MenuItem, MenuSeparator, ToastProvider } from '@mfdiy/ui/components';
import { useEffect, useRef, useState } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { DemoWidget } from '../hero/LiveMfd.js';
import { demoProfile } from '../hero/demoProfile.js';

import { changed, changedPageId, redone, startHistory, undone, type TrialHistory } from './trialHistory.js';

const catalogue = { actions: starCitizen.actions, signals: starCitizen.signals };

/** The hero's profile, in its landscape layouts only: the editor edits one layout per page (0006). */
const startDocument: MfdDocument = {
  ...demoProfile,
  name: 'My profile',
  pages: demoProfile.pages.map(page => ({
    ...page,
    layouts: page.layouts.filter(layout => layout.orientation === 'landscape')
  }))
};

/** The trial wears the flagship theme, as the landing page's editor does. */
const themeTokens = (findThemeOption('cherenkov', themeOptions) ?? themeOptions[0]!).theme.tokens;

/** Back to the landing page where it was left, when that's where the visitor came from. */
function leave() {
  if (document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
    window.history.back();
  } else {
    window.location.assign('/');
  }
}

/**
 * mfdiy.app/try: the real profile editor, the whole screen, on the hero's profile (its Flight and
 * Combat pages, and the shared subgrid of keys that shows them, 0026) and its scripted flight. As
 * the app's editor, with undo, but nothing is saved; the exit goes back to the landing page.
 */
export function TryEditor() {
  const [store] = useState(() => new FlightStore());
  const [history, setHistory] = useState<TrialHistory>(() => startHistory(startDocument));
  const [pageId, setPageId] = useState(startDocument.pages[0]!.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subgridId, setSubgridId] = useState<string | null>(null);
  const [copied, setCopied] = useState<Copied | null>(null);
  const clipboardRef = useRef<PageEditorClipboard>(null);
  const viewRef = useRef<CanvasView>(null);

  useEffect(() => {
    store.play();

    return () => store.stop();
  }, [store]);

  const { document } = history;
  const page = document.pages.find(candidate => candidate.id === pageId) ?? document.pages[0]!;
  const layout = page.layouts[0]!;
  const subgrids = document.subgrids ?? [];
  const entered = subgrids.find(subgrid => subgrid.id === subgridId);
  const selectable = entered
    ? entered.widgets.map(widget => widget.id)
    : [...page.widgets.map(widget => widget.id), ...subgrids.map(subgrid => subgridWidgetId(subgrid.id))];
  const selected = selectedId !== null && selectable.includes(selectedId) ? selectedId : null;
  const pastable = copied !== null && (copied.kind === 'widget' || !entered);
  const documentTokens: TokenValues = { ...themeTokens, ...document.tokens };
  const overlapping = pagesWithSubgridOverlap(document);
  const unreachable = unreachablePages(document);

  function change(next: MfdDocument, merge?: string) {
    setHistory(current => changed(current, next, merge));
  }

  function showPage(next: string) {
    setPageId(next);
    setSelectedId(null);
  }

  function travel(through: (current: TrialHistory) => TrialHistory) {
    const next = through(history);

    setHistory(next);
    setPageId(changedPageId(history.document, next.document) ?? pageId);
  }

  function handleChange(next: Page, merge?: string) {
    change(
      { ...document, pages: document.pages.map(candidate => (candidate.id === next.id ? next : candidate)) },
      merge
    );
  }

  function handleSubgridsChange(next: SharedSubgrid[], merge?: string) {
    change({ ...document, subgrids: next }, merge);
  }

  function handleAddPage() {
    const added = addPage(document);

    change(added.document);
    showPage(added.id);
  }

  function handleDuplicatePage(id: string) {
    const duplicated = duplicatePage(document, id);

    change(duplicated.document);
    showPage(duplicated.id);
  }

  function handleDeletePage(id: string) {
    const removed = removePage(document, id);

    change(removed.document);
    showPage(removed.id);
  }

  return (
    <ToastProvider>
      <Box
        display='flex'
        flexDirection='column'
        height='viewport'
        overflow='hidden'
        overscrollBehavior='none'
        tagName='main'
      >
        <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
          <EditorHeader
            accent={pageToken('accent', documentTokens, page.tokens)}
            canRedo={history.future.length > 0}
            canUndo={history.past.length > 0}
            exitLabel='Back to mfdiy.app'
            menu={
              <>
                <MenuItem
                  disabled={selected === null}
                  icon='content_copy'
                  onClick={() => clipboardRef.current?.copy()}
                  shortcut={modifierShortcut('C')}
                >
                  Copy
                </MenuItem>
                <MenuItem
                  disabled={!pastable}
                  icon='content_paste'
                  onClick={() => clipboardRef.current?.paste()}
                  shortcut={modifierShortcut('V')}
                >
                  Paste
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon='zoom_in' onClick={() => viewRef.current?.zoomIn()} shortcut='+'>
                  Zoom in
                </MenuItem>
                <MenuItem icon='zoom_out' onClick={() => viewRef.current?.zoomOut()} shortcut='−'>
                  Zoom out
                </MenuItem>
                <MenuItem icon='fit_screen' onClick={() => viewRef.current?.fit()} shortcut='0'>
                  Zoom to fit
                </MenuItem>
              </>
            }
            onAddPage={handleAddPage}
            onExit={leave}
            onPageChange={showPage}
            onRedo={() => travel(redone)}
            onUndo={() => travel(undone)}
            pageId={page.id}
            pages={document.pages.map(candidate => ({
              label: candidate.name,
              mark:
                [
                  overlapping.has(candidate.id) ? 'Overlap' : null,
                  unreachable.has(candidate.id) ? 'No page button shows it' : null
                ]
                  .filter(Boolean)
                  .join(', ') || undefined,
              value: candidate.id
            }))}
          />
        </Box>
        <Box flexBasis='fluid' flexGrow='1' minHeight='none'>
          <PageEditor
            aspectRatio={shapeRatio(document.shape)}
            catalogue={catalogue}
            clipboardRef={clipboardRef}
            copied={copied}
            documentTokens={documentTokens}
            enteredSubgridId={entered?.id ?? null}
            key={page.id}
            layout={layout}
            onChange={handleChange}
            onCopy={setCopied}
            onDeletePage={document.pages.length > 1 ? () => handleDeletePage(page.id) : undefined}
            onDuplicatePage={() => handleDuplicatePage(page.id)}
            onEnterSubgrid={id => {
              setSubgridId(id);
              setSelectedId(null);
            }}
            onProfileChange={(profile, merge) => change({ ...document, ...profile }, merge)}
            onSelect={setSelectedId}
            onSubgridsChange={handleSubgridsChange}
            page={page}
            pages={document.pages}
            profile={{ fit: document.fit, name: document.name, shape: document.shape }}
            renderWidget={widget => (
              <DemoWidget
                onShowPage={() => undefined}
                pageId={page.id}
                pages={document.pages}
                store={store}
                widget={widget}
              />
            )}
            selectedId={selected}
            subgrids={subgrids}
            unreachable={unreachable.has(page.id)}
            viewRef={viewRef}
          />
        </Box>
      </Box>
    </ToastProvider>
  );
}
