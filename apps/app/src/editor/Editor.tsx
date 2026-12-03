import type { WatchedDocument } from '../documents/DocumentStore.js';
import type { Edit, Snapshot } from '../documents/edit.js';
import type { ProfileState } from '../routes/profile.js';
import type { Copied, Page, TokenValues } from '@mfdiy/schema';

import {
  EditorHeader,
  modifierShortcut,
  PageEditor,
  subgridWidgetId,
  type CanvasView,
  type PageEditorClipboard
} from '@mfdiy/builder';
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
import { Box, Button, Dialog, MenuItem, MenuSeparator, Text, useToast } from '@mfdiy/ui/components';
import { useRef, useState } from 'react';
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router';

import { DocumentPlaceholder } from '../documents/DocumentPlaceholder.js';
import { useDocumentRequest, useWatchedDocument } from '../documents/DocumentsProvider.js';
import { NameDialog } from '../documents/NameDialog.js';
import { copyName, failureText } from '../documents/documentText.js';
import { change, changedPageId, changeThemes, isDirty, redo, saved, startEdit, undo } from '../documents/edit.js';
import { MfdWidget } from '../mfd/MfdWidget.js';
import { PageNavigationProvider } from '../mfd/PageNavigation.js';
import { profilePath } from '../paths.js';
import { useConnection } from '../telemetry/TelemetryProvider.js';

/** Says why saving failed, until it's dismissed or saving works. */
const SAVE_FAILED_TOAST = 'save-failed';

/** Shown after deleting a page, with Undo; the id lets it be closed once anything else changes. */
const PAGE_DELETED_TOAST = 'page-deleted';

export type EditorProps = {
  id: string;
  /** The page shown when the editor opened (0009). */
  initialPageId: string;
  /** Leaves the editor for the profile, on the page being edited (0009). */
  onLeave: (pageId: string) => void;
};

/**
 * Edits one profile, under its header (0008). Changes stay in the builder until saved; without any,
 * it follows what other devices save. Back leaves it for the profile, asking first if anything is
 * unsaved (0009).
 */
export function Editor({ id, initialPageId, onLeave }: EditorProps) {
  const watched = useWatchedDocument(id);
  const request = useDocumentRequest();
  const navigate = useNavigate();
  const toast = useToast();

  const { hello } = useConnection();
  const options = useThemeOptions();

  const [lastEdit, setEdit] = useState<Edit | null>(null);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<'conflict' | 'save-as-new' | null>(null);
  const [pageId, setPageId] = useState<string | null>(initialPageId);
  const [askingToLeave, setAskingToLeave] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subgridId, setSubgridId] = useState<string | null>(null);
  /** A page just duplicated, whose name is focused when it's shown (0023). */
  const [focusNameOf, setFocusNameOf] = useState<string | null>(null);
  /** The widget or shared subgrid last copied, to paste on any page or shared subgrid of the profile (0006). */
  const [copied, setCopied] = useState<Copied | null>(null);

  // Without unsaved changes there's nothing to keep once another device saves.
  const outdated =
    lastEdit !== null &&
    !isDirty(lastEdit) &&
    watched.status === 'ready' &&
    watched.stored.revision !== lastEdit.base.revision;
  const edit = outdated ? null : lastEdit;
  const dirty = edit !== null && isDirty(edit);

  // Set when leaving on purpose, as the changes are still there until the next render.
  const leavingRef = useRef(false);
  const viewRef = useRef<CanvasView>(null);
  const clipboardRef = useRef<PageEditorClipboard>(null);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leavingRef.current && currentLocation.pathname !== nextLocation.pathname
  );

  useBeforeUnload(event => {
    if (dirty) {
      event.preventDefault();
    }
  });

  // With unsaved changes, editing continues even if the saved version disappears.
  const stored = watched.status === 'ready' ? watched.stored : dirty ? edit.base : undefined;

  if (!stored) {
    return <DocumentPlaceholder status={watched.status === 'missing' ? 'missing' : 'loading'} />;
  }

  const current = edit ?? startEdit(stored);
  const { document, themes } = current;
  const page = document.pages.find(candidate => candidate.id === pageId) ?? document.pages[0];
  // Version 1 has exactly one layout per page (0006).
  const layout = page?.layouts[0];
  const conflict = saving || !dirty ? null : findConflict(edit, watched);
  const subgrids = document.subgrids ?? [];
  const entered = subgrids.find(subgrid => subgrid.id === subgridId);
  const selectable = entered
    ? entered.widgets.map(widget => widget.id)
    : [...(page?.widgets.map(widget => widget.id) ?? []), ...subgrids.map(subgrid => subgridWidgetId(subgrid.id))];
  const selected = selectedId !== null && selectable.includes(selectedId) ? selectedId : null;
  // Shared subgrids don't nest (0026).
  const pastable = copied !== null && (copied.kind === 'widget' || !entered);
  /** The page in the theme it wears (0027), under the document's own overrides. */
  const documentTokens: TokenValues = {
    ...(page && shownTheme(themes, page.id, options).theme.tokens),
    ...document.tokens
  };
  const overlapping = pagesWithSubgridOverlap(document);
  const unreachable = unreachablePages(document);

  /** Every change but the delete it undoes makes the Undo of a page's delete out of date. */
  function setEditAndDismiss(next: Edit) {
    toast.dismiss(PAGE_DELETED_TOAST);
    setEdit(next);
  }

  function handleChange(next: Page, merge?: string) {
    const pages = document.pages.map(candidate => (candidate.id === next.id ? next : candidate));

    setEditAndDismiss(change(current, { ...document, pages }, merge));
  }

  /** Undoes or redoes, showing the page it changed. */
  function handleTimeTravel(travel: (edit: Edit) => Edit) {
    const next = travel(current);

    setEditAndDismiss(next);
    setPageId(changedPageId(current, next) ?? pageId);
  }

  function handlePageChange(next: string) {
    setPageId(next);
    setSelectedId(null);
    setFocusNameOf(null);
  }

  function handleAddPage() {
    const added = addPage(document);

    setEditAndDismiss(change(current, added.document));
    handlePageChange(added.id);
  }

  /** A copy of a page wears the same theme as the page (0027). */
  function handleDuplicatePage(id: string) {
    const duplicated = duplicatePage(document, id);
    const copied = change(current, duplicated.document);
    const ownTheme = themes?.pages?.[id];

    setEditAndDismiss(ownTheme ? { ...copied, themes: withPageTheme(themes, duplicated.id, ownTheme) } : copied);
    handlePageChange(duplicated.id);
    setFocusNameOf(duplicated.id);
  }

  /** Deletes at once, with Undo in a toast rather than a question first (0023). */
  function handleDeletePage(deleted: Page) {
    const removed = removePage(document, deleted.id);
    const after = removed.document;

    setEditAndDismiss(change(current, after));
    handlePageChange(removed.id);
    toast.show(`“${deleted.name}” deleted`, {
      action: {
        label: 'Undo',
        onClick: () => {
          setEdit(latest => (latest?.document === after ? undo(latest) : latest));
          setPageId(deleted.id);
        }
      },
      id: PAGE_DELETED_TOAST
    });
  }

  /** Whether everything is saved. */
  async function save(): Promise<boolean> {
    if (!dirty) {
      return true;
    }

    const sent: Snapshot = { document: edit.document, themes: edit.themes };

    setSaving(true);

    const outcome = await request({
      type: 'document-save',
      id,
      revision: edit.base.revision,
      document: sent.document,
      ...(sent.themes ? { themes: sent.themes } : {})
    });

    setSaving(false);

    if (outcome.status === 'ok') {
      toast.dismiss(SAVE_FAILED_TOAST);
      setEdit(latest => latest && saved(latest, sent, outcome.revision));
    } else if (outcome.status === 'stale' || outcome.status === 'not-found') {
      setDialog('conflict');
    } else {
      toast.show(`Not saved. ${failureText[outcome.status]}`, {
        autoDismiss: false,
        dismissible: true,
        id: SAVE_FAILED_TOAST
      });
    }

    return outcome.status === 'ok';
  }

  function leave() {
    if (dirty) {
      setAskingToLeave(true);
    } else if (page) {
      onLeave(page.id);
    }
  }

  function proceed() {
    if (askingToLeave) {
      setAskingToLeave(false);

      if (page) {
        onLeave(page.id);
      }
    } else {
      blocker.proceed?.();
    }
  }

  function stay() {
    setAskingToLeave(false);
    blocker.reset?.();
  }

  async function saveAndLeave() {
    if (await save()) {
      proceed();
    } else {
      stay();
    }
  }

  return (
    <Box
      display='flex'
      flexDirection='column'
      height='viewport'
      overflow='hidden'
      overscrollBehavior='none'
      tagName='main'
    >
      {page ? (
        <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
          <EditorHeader
            accent={pageToken('accent', documentTokens, page.tokens)}
            canRedo={current.future.length > 0}
            canUndo={current.past.length > 0}
            dirty={dirty}
            exitLabel={`Back to ${document.name}`}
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
                <MenuSeparator />
                <MenuItem inset onClick={() => setDialog('save-as-new')}>
                  Save as new…
                </MenuItem>
              </>
            }
            onAddPage={handleAddPage}
            onExit={leave}
            onPageChange={handlePageChange}
            onRedo={() => handleTimeTravel(redo)}
            onSave={() => (conflict ? setDialog('conflict') : void save())}
            onUndo={() => handleTimeTravel(undo)}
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
            catalogue={hello ?? emptyCatalogue}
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
            onProfileChange={(profile, merge) => setEditAndDismiss(change(current, { ...document, ...profile }, merge))}
            onSelect={setSelectedId}
            onSubgridsChange={(next, merge) =>
              setEditAndDismiss(change(current, { ...document, subgrids: next }, merge))
            }
            onThemesChange={next => setEditAndDismiss(changeThemes(current, next))}
            page={page}
            pages={document.pages}
            profile={{ fit: document.fit, name: document.name, shape: document.shape }}
            renderWidget={widget => (
              <PageNavigationProvider value={{ pageId: page.id, pages: document.pages, showPage: () => undefined }}>
                <MfdWidget widget={widget} />
              </PageNavigationProvider>
            )}
            selectedId={selected}
            subgrids={subgrids}
            themes={themes}
            unreachable={unreachable.has(page.id)}
            viewRef={viewRef}
          />
        ) : null}
      </Box>

      {blocker.state === 'blocked' || askingToLeave ? (
        <Dialog
          actions={
            <>
              <Button disabled={saving} onClick={() => void saveAndLeave()} variant='primary'>
                Save
              </Button>
              <Button onClick={proceed} variant='danger'>
                Discard
              </Button>
              <Button onClick={stay}>Keep editing</Button>
            </>
          }
          onClose={stay}
          title={`Save changes to “${document.name}”?`}
        />
      ) : null}

      {dialog === 'conflict' ? (
        <Dialog
          actions={
            <>
              <Button onClick={() => setDialog('save-as-new')} variant='primary'>
                Save as new
              </Button>
              {watched.status === 'ready' ? (
                <Button
                  onClick={() => {
                    setEdit(null);
                    setDialog(null);
                  }}
                  variant='danger'
                >
                  Discard mine
                </Button>
              ) : null}
              <Button onClick={() => setDialog(null)}>Keep editing</Button>
            </>
          }
          onClose={() => setDialog(null)}
          title={
            watched.status === 'missing'
              ? `“${document.name}” has been deleted`
              : `“${document.name}” was changed on another device`
          }
        >
          <Text variant='body'>Your changes aren’t saved, but they’re still here.</Text>
        </Dialog>
      ) : null}

      {dialog === 'save-as-new' ? (
        <NameDialog
          initialName={copyName(document.name)}
          onClose={() => setDialog(null)}
          onDone={newId => {
            leavingRef.current = true;
            void navigate(profilePath(newId, page?.id ?? ''), {
              state: { edit: true } satisfies ProfileState
            });
          }}
          onSubmit={name =>
            request({ type: 'document-create', document: { ...document, name }, ...(themes ? { themes } : {}) })
          }
          submitLabel='Save'
          title='Save as new profile'
        />
      ) : null}
    </Box>
  );
}

/** Until the bridge has announced its own. */
const emptyCatalogue = { signals: [], actions: [] };

type Conflict = 'changed' | 'deleted';

/** What happened to the saved version since these changes were started, if anything. */
function findConflict({ base }: Edit, watched: WatchedDocument): Conflict | null {
  if (watched.status === 'loading') {
    return null;
  }

  if (watched.status === 'missing') {
    return 'deleted';
  }

  return watched.stored.revision > base.revision ? 'changed' : null;
}
