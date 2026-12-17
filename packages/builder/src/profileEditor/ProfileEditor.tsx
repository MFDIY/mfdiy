import type { CanvasView } from '../canvas/Canvas.js';
import type { Catalogue } from '../palette/choices.js';
import type { Copied, Page, TokenValues, WidgetInstance } from '@mfdiy/schema';

import { pageToken, shownTheme, useThemeOptions } from '@mfdiy/instruments';
import {
  addPage,
  duplicatePage,
  pagesWithSubgridOverlap,
  removePage,
  shapeRatio,
  unreachablePages,
  withPageTheme
} from '@mfdiy/schema';
import { Box, MenuItem, MenuSeparator, useToast } from '@mfdiy/ui/components';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';

import { PageEditor, type PageEditorClipboard } from '../PageEditor.js';
import { EditorHeader } from '../header/EditorHeader.js';
import { modifierShortcut, undoShortcut } from '../keys.js';
import { subgridWidgetId } from '../subgrids/subgrids.js';

import {
  changedPageId,
  changeProfile,
  changeProfileThemes,
  redoProfile,
  undoProfile,
  type ProfileHistory
} from './history.js';

/** Shown after deleting a page, with Undo; the id lets it be closed once anything else changes. */
const PAGE_DELETED_TOAST = 'page-deleted';

export type ProfileEditorProps<H extends ProfileHistory> = {
  catalogue: Catalogue;
  /** There are changes to save: Save turns to the accent and can be pressed. */
  dirty?: boolean | undefined;
  /** Names the exit after where it goes, e.g. "Back to Fighter". */
  exitLabel?: string | undefined;
  /** The profile being edited, and its undo history. */
  history: H;
  /** The host's own profile actions, as `MenuItem`s, at the end of ☰, e.g. Save as new. */
  menu?: ReactNode;
  /** Leaves the editor, from the page shown. */
  onExit: (pageId: string) => void;
  /**
   * Changes the history, as `setState` does: the update is given the latest history, so an Undo
   * pressed in a toast later still applies to what's there then.
   */
  onHistoryChange: (update: (history: H) => H) => void;
  onPageChange: (pageId: string) => void;
  /** Saves the profile; without it there's no Save, e.g. where nothing is kept, such as mfdiy.app/try. */
  onSave?: (() => void) | undefined;
  /** The page shown; the first, if the profile has no page by that id. */
  pageId: string;
  /** What a widget shows, on a page of the profile: live telemetry, or a scripted flight. */
  renderWidget: (widget: WidgetInstance, page: Page) => ReactNode;
  saving?: boolean | undefined;
};

/**
 * The profile editor, written once for every host (ADR-0027): its header over the page being edited,
 * with everything between them. It adds, duplicates and deletes pages, enters shared subgrids, copies
 * and pastes, keeps the player's theme choices and undoes and redoes. A host brings the rest: the
 * profile and where it's saved, what widgets show, where the exit leads, and the undo history and the
 * page shown, which it keeps so it can tell what's unsaved. Undo reaches everything, past a save too,
 * and shows the page it changed, so nothing destructive asks first: deleting a page happens at once,
 * with Undo in a toast. There's no preview mode: the profile itself shows the MFD live, as it
 * renders. It fills what it's placed in; it needs a `ToastProvider` around it.
 */
export function ProfileEditor<H extends ProfileHistory>({
  catalogue,
  dirty = false,
  exitLabel,
  history,
  menu,
  onExit,
  onHistoryChange,
  onPageChange,
  onSave,
  pageId,
  renderWidget,
  saving = false
}: ProfileEditorProps<H>) {
  const toast = useToast();
  const options = useThemeOptions();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subgridId, setSubgridId] = useState<string | null>(null);
  /** A page just duplicated, whose name is focused when it's shown. */
  const [focusNameOf, setFocusNameOf] = useState<string | null>(null);
  /** The widget or shared subgrid last copied, to paste on any page or shared subgrid of the profile. */
  const [copied, setCopied] = useState<Copied | null>(null);

  const viewRef = useRef<CanvasView>(null);
  const clipboardRef = useRef<PageEditorClipboard>(null);

  const { document, themes } = history;
  const page = document.pages.find(candidate => candidate.id === pageId) ?? document.pages[0];
  // Version 1 has exactly one layout per page (ADR-0023).
  const layout = page?.layouts[0];
  const subgrids = document.subgrids ?? [];
  const entered = subgrids.find(subgrid => subgrid.id === subgridId);
  const selectable = entered
    ? entered.widgets.map(widget => widget.id)
    : [...(page?.widgets.map(widget => widget.id) ?? []), ...subgrids.map(subgrid => subgridWidgetId(subgrid.id))];
  const selected = selectedId !== null && selectable.includes(selectedId) ? selectedId : null;
  // Shared subgrids don't nest (ADR-0030).
  const pastable = copied !== null && (copied.kind === 'widget' || !entered);
  /** The page in the theme it wears (themes/choosing-a-theme.md), under the document's own overrides. */
  const documentTokens: TokenValues = {
    ...(page && shownTheme(themes, page.id, options).theme.tokens),
    ...document.tokens
  };
  const overlapping = pagesWithSubgridOverlap(document);
  const unreachable = unreachablePages(document);

  /** Every change but the delete it undoes makes the Undo of a page's delete out of date. */
  function update(next: (latest: H) => H) {
    toast.dismiss(PAGE_DELETED_TOAST);
    onHistoryChange(next);
  }

  function showPage(id: string) {
    onPageChange(id);
    setSelectedId(null);
    setFocusNameOf(null);
  }

  /** Undoes or redoes, showing the page it changed. */
  function travel(through: (latest: H) => H) {
    const next = through(history);

    update(through);
    onPageChange(changedPageId(history, next) ?? pageId);
  }

  /**
   * Ctrl/⌘+Z undoes and Shift+Ctrl/⌘+Z redoes, as in the theme editor (themes/theme-library.md),
   * except in text fields, which undo typing.
   */
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const shortcut = undoShortcut(event);
    const target = event.target instanceof Element ? event.target : null;

    if (!shortcut || event.defaultPrevented || target?.closest('input, textarea, select, [contenteditable]')) {
      return;
    }

    event.preventDefault();

    if (shortcut === 'undo' && history.past.length > 0) {
      travel(undoProfile);
    } else if (shortcut === 'redo' && history.future.length > 0) {
      travel(redoProfile);
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  function handleChange(next: Page, merge?: string) {
    const pages = document.pages.map(candidate => (candidate.id === next.id ? next : candidate));

    update(latest => changeProfile(latest, { ...document, pages }, merge));
  }

  function handleAddPage() {
    const added = addPage(document);

    update(latest => changeProfile(latest, added.document));
    showPage(added.id);
  }

  /**
   * A copy of a page wears the same theme as the page (themes/choosing-a-theme.md), and its name is
   * focused to rename it.
   */
  function handleDuplicatePage(id: string) {
    const duplicated = duplicatePage(document, id);
    const ownTheme = themes?.pages?.[id];

    update(latest => {
      const copy = changeProfile(latest, duplicated.document);

      return ownTheme ? { ...copy, themes: withPageTheme(themes, duplicated.id, ownTheme) } : copy;
    });
    showPage(duplicated.id);
    setFocusNameOf(duplicated.id);
  }

  /** Deletes at once, with Undo in a toast rather than a question first. */
  function handleDeletePage(deleted: Page) {
    const removed = removePage(document, deleted.id);
    const after = removed.document;

    update(latest => changeProfile(latest, after));
    showPage(removed.id);
    toast.show(`“${deleted.name}” deleted`, {
      action: {
        label: 'Undo',
        onClick: () => {
          onHistoryChange(latest => (latest.document === after ? undoProfile(latest) : latest));
          onPageChange(deleted.id);
        }
      },
      id: PAGE_DELETED_TOAST
    });
  }

  return (
    <Box display='flex' flexDirection='column' height='full' overflow='hidden'>
      {page ? (
        <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
          <EditorHeader
            accent={pageToken('accent', documentTokens, page.tokens)}
            canRedo={history.future.length > 0}
            canUndo={history.past.length > 0}
            dirty={dirty}
            exitLabel={exitLabel}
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
                {menu ? (
                  <>
                    <MenuSeparator />
                    {menu}
                  </>
                ) : null}
              </>
            }
            onAddPage={handleAddPage}
            onExit={() => onExit(page.id)}
            onPageChange={showPage}
            onRedo={() => travel(redoProfile)}
            onSave={onSave}
            onUndo={() => travel(undoProfile)}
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
            saving={saving}
          />
        </Box>
      ) : null}
      <Box flexBasis='fluid' flexGrow='1' minHeight='none'>
        {page && layout ? (
          <PageEditor
            aspectRatio={shapeRatio(document.shape)}
            catalogue={catalogue}
            clipboardRef={clipboardRef}
            copied={copied}
            documentTokens={documentTokens}
            enteredSubgridId={entered?.id ?? null}
            focusPageName={focusNameOf === page.id}
            key={page.id}
            layout={layout}
            onChange={handleChange}
            onCopy={setCopied}
            onDeletePage={document.pages.length > 1 ? () => handleDeletePage(page) : undefined}
            onDuplicatePage={() => handleDuplicatePage(page.id)}
            onEnterSubgrid={id => {
              setSubgridId(id);
              setSelectedId(null);
            }}
            onProfileChange={(profile, merge) =>
              update(latest => changeProfile(latest, { ...document, ...profile }, merge))
            }
            onSelect={setSelectedId}
            onSubgridsChange={(next, merge) =>
              update(latest => changeProfile(latest, { ...document, subgrids: next }, merge))
            }
            onThemesChange={next => update(latest => changeProfileThemes(latest, next))}
            page={page}
            pages={document.pages}
            profile={{ fit: document.fit, name: document.name, shape: document.shape }}
            renderWidget={widget => renderWidget(widget, page)}
            selectedId={selected}
            subgrids={subgrids}
            themes={themes}
            unreachable={unreachable.has(page.id)}
            viewRef={viewRef}
          />
        ) : null}
      </Box>
    </Box>
  );
}
