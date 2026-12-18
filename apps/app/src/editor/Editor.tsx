import type { WatchedDocument } from '../documents/DocumentStore.js';
import type { Edit } from '../documents/edit.js';
import type { ProfileState } from '../routes/profile.js';
import type { ProfileSnapshot } from '@mfdiy/builder/profileHistory';

import { ProfileEditor } from '@mfdiy/builder';
import { Box, Button, Dialog, MenuItem, Text, useToast } from '@mfdiy/ui/components';
import { useRef, useState } from 'react';
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router';

import { DocumentPlaceholder } from '../documents/DocumentPlaceholder.js';
import { useDocumentRequest, useWatchedDocument } from '../documents/DocumentsProvider.js';
import { NameDialog } from '../documents/NameDialog.js';
import { copyName, failureText } from '../documents/documentText.js';
import { isDirty, saved, startEdit } from '../documents/edit.js';
import { MfdWidget } from '../mfd/MfdWidget.js';
import { PageNavigationProvider } from '../mfd/PageNavigation.js';
import { profilePath } from '../paths.js';
import { useConnection } from '../telemetry/TelemetryProvider.js';

/** Says why saving failed, until it's dismissed or saving works. */
const SAVE_FAILED_TOAST = 'save-failed';

export type EditorProps = {
  id: string;
  /** The page shown when the editor opened. */
  initialPageId: string;
  /** Leaves the editor for the profile, on the page being edited. */
  onLeave: (pageId: string) => void;
};

/**
 * Edits one profile in the profile editor (ADR-0027), saved on the bridge (ADR-0041). Changes stay in
 * the builder until saved, and aren't kept outside it; without any, it follows what other devices
 * save. Back leaves it for the profile, asking first if anything is unsaved: Save and leave, Discard
 * and leave, or Keep editing.
 */
export function Editor({ id, initialPageId, onLeave }: EditorProps) {
  const watched = useWatchedDocument(id);
  const request = useDocumentRequest();
  const navigate = useNavigate();
  const toast = useToast();

  const { hello } = useConnection();

  const [lastEdit, setEdit] = useState<Edit | null>(null);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<'conflict' | 'save-as-new' | null>(null);
  const [pageId, setPageId] = useState(initialPageId);
  const [askingToLeave, setAskingToLeave] = useState(false);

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
  const conflict = saving || !dirty ? null : findConflict(edit, watched);

  /** Applies a change to the edit shown, or to one that followed it, such as a save. */
  function handleHistoryChange(update: (latest: Edit) => Edit) {
    setEdit(latest => update(latest === lastEdit ? current : (latest ?? current)));
  }

  /** Whether everything is saved. */
  async function save(): Promise<boolean> {
    if (!dirty) {
      return true;
    }

    const sent: ProfileSnapshot = { document: edit.document, themes: edit.themes };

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
    <Box height='viewport' overflow='hidden' overscrollBehavior='none' tagName='main'>
      <ProfileEditor
        catalogue={hello ?? emptyCatalogue}
        dirty={dirty}
        exitLabel={`Back to ${document.name}`}
        history={current}
        menu={
          <MenuItem inset onClick={() => setDialog('save-as-new')}>
            Save as new…
          </MenuItem>
        }
        onExit={leave}
        onHistoryChange={handleHistoryChange}
        onPageChange={setPageId}
        onSave={() => (conflict ? setDialog('conflict') : void save())}
        pageId={pageId}
        renderWidget={(widget, shown) => (
          <PageNavigationProvider value={{ pageId: shown.id, pages: document.pages, showPage: () => undefined }}>
            <MfdWidget widget={widget} />
          </PageNavigationProvider>
        )}
        saving={saving}
      />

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
