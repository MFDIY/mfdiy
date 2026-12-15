import type { Theme as ThemeData, TokenName } from '@mfdiy/schema';

import { ThemeEditor, ThemeEditorHeader, undoShortcut } from '@mfdiy/builder';
import { findThemeOption, pageToken, themeOptions } from '@mfdiy/instruments';
import { Box, Button, Dialog, MenuItem, Stack, Text, TextLink, useToast } from '@mfdiy/ui/components';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useBeforeUnload, useBlocker, useNavigate, useParams } from 'react-router';

import { useDocumentRequest, useThemes } from '../documents/DocumentsProvider.js';
import { NameDialog } from '../documents/NameDialog.js';
import { copyName } from '../documents/documentText.js';
import { themePath } from '../paths.js';
import {
  changeTheme,
  isThemeDirty,
  redoTheme,
  startThemeEdit,
  themeSaved,
  undoTheme,
  type ThemeEdit
} from '../themes/themeEdit.js';
import { downloadTheme, pickThemeFile, unreadableThemeText } from '../themes/themeFiles.js';
import { themeFailureText } from '../themes/themeText.js';

const SAVE_FAILED_TOAST = 'theme-save-failed';

export default function Theme() {
  const { id = '' } = useParams();

  return findThemeOption(id, themeOptions) ? <Navigate replace to='/themes' /> : <ThemeView id={id} key={id} />;
}

/**
 * One address per theme of the player's own, `/theme/<id>`, open in the theme editor
 * (themes/theme-library.md). Built in themes can't be changed, so their addresses lead to Themes.
 * Changes are saved explicitly, as a profile's are (app/saving-profiles.md): with undo and redo,
 * refused if the theme changed on another device since, and asked about when leaving unsaved. Without
 * unsaved changes, it follows saves made elsewhere.
 */
function ThemeView({ id }: { id: string }) {
  const themes = useThemes();
  const request = useDocumentRequest();
  const navigate = useNavigate();
  const toast = useToast();
  const [lastEdit, setEdit] = useState<ThemeEdit | null>(null);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<'conflict' | 'rename' | 'save-as-new' | null>(null);

  const stored = themes?.find(candidate => candidate.id === id);
  const outdated =
    lastEdit !== null && !isThemeDirty(lastEdit) && stored !== undefined && stored.revision !== lastEdit.base.revision;
  const edit = outdated ? null : lastEdit;
  const dirty = edit !== null && isThemeDirty(edit);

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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const shortcut = undoShortcut(event);

      if (!shortcut || isEditable(event.target)) {
        return;
      }

      event.preventDefault();
      setEdit(latest => latest && (shortcut === 'undo' ? undoTheme(latest) : redoTheme(latest)));
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // With unsaved changes, editing continues even if the saved version disappears.
  const base = stored ?? (dirty ? edit.base : undefined);

  if (!base) {
    return <ThemeMissing loading={themes === undefined} />;
  }

  const current = edit ?? startThemeEdit(base);
  const { theme } = current;

  function update(next: ThemeEdit) {
    toast.dismiss(SAVE_FAILED_TOAST);
    setEdit(next);
  }

  function changeToken(name: TokenName, value: string | undefined) {
    const { [name]: _, ...rest } = theme.tokens;

    update(changeTheme(current, { ...theme, tokens: value === undefined ? rest : { ...rest, [name]: value } }, name));
  }

  /** Whether everything is saved. */
  async function save(): Promise<boolean> {
    if (!dirty) {
      return true;
    }

    const sent = edit.theme;

    setSaving(true);

    const outcome = await request({ type: 'theme-save', id, revision: edit.base.revision, theme: sent });

    setSaving(false);

    if (outcome.status === 'ok') {
      setEdit(latest => latest && themeSaved(latest, sent, outcome.revision));
    } else if (outcome.status === 'stale' || outcome.status === 'not-found') {
      setDialog('conflict');
    } else {
      toast.show(`Not saved. ${themeFailureText[outcome.status]}`, {
        autoDismiss: false,
        dismissible: true,
        id: SAVE_FAILED_TOAST
      });
    }

    return outcome.status === 'ok';
  }

  async function saveAndLeave() {
    if (await save()) {
      blocker.proceed?.();
    } else {
      blocker.reset?.();
    }
  }

  async function importTheme() {
    const picked = await pickThemeFile();

    if (picked?.status === 'ok') {
      update(changeTheme(current, { ...theme, tokens: picked.theme.tokens }));
      toast.show(`Imported “${picked.theme.name}”. Save to keep it.`);
    } else if (picked) {
      toast.show(unreadableThemeText, { dismissible: true });
    }
  }

  function openCopy(newId: string) {
    leavingRef.current = true;
    void navigate(themePath(newId));
  }

  return (
    <Box display='flex' flexDirection='column' height='viewport' overflow='hidden' tagName='main' width='viewport'>
      <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
        <ThemeEditorHeader
          accent={pageToken('accent', theme.tokens, undefined)}
          canRedo={current.future.length > 0}
          canUndo={current.past.length > 0}
          dirty={dirty}
          menu={
            <>
              <MenuItem icon='quick_reference_all' onClick={() => void importTheme()}>
                Import
              </MenuItem>
              <MenuItem icon='file_export' onClick={() => downloadTheme(theme)}>
                Export
              </MenuItem>
            </>
          }
          name={theme.name}
          onExit={() => void navigate('/themes')}
          onRedo={() => update(redoTheme(current))}
          onRename={() => setDialog('rename')}
          onSave={() => void save()}
          onUndo={() => update(undoTheme(current))}
          saving={saving}
        />
      </Box>
      <Box display='flex' flexBasis='fluid' flexDirection='column' flexGrow='1' minHeight='none'>
        <ThemeEditor onChange={changeToken} values={theme.tokens} />
      </Box>

      {blocker.state === 'blocked' ? (
        <Dialog
          actions={
            <>
              <Button disabled={saving} onClick={() => void saveAndLeave()} variant='primary'>
                Save
              </Button>
              <Button onClick={() => blocker.proceed()} variant='danger'>
                Discard
              </Button>
              <Button onClick={() => blocker.reset()}>Keep editing</Button>
            </>
          }
          onClose={() => blocker.reset()}
          title={`Save changes to “${theme.name}”?`}
        />
      ) : null}

      {dialog === 'rename' ? (
        <NameDialog
          failures={themeFailureText}
          initialName={theme.name}
          onClose={() => setDialog(null)}
          onDone={() => setDialog(null)}
          onSubmit={name => {
            update(changeTheme(current, { ...theme, name }));

            return Promise.resolve({ status: 'ok', id, revision: current.base.revision });
          }}
          submitLabel='Rename'
          title={`Rename “${theme.name}”`}
        />
      ) : null}

      {dialog === 'conflict' ? (
        <Dialog
          actions={
            <>
              <Button onClick={() => setDialog('save-as-new')} variant='primary'>
                Save as new
              </Button>
              {stored ? (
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
          title={stored ? `“${theme.name}” was changed on another device` : `“${theme.name}” has been deleted`}
        >
          <Text variant='body'>Your changes aren’t saved, but they’re still here.</Text>
        </Dialog>
      ) : null}

      {dialog === 'save-as-new' ? (
        <NameDialog
          failures={themeFailureText}
          initialName={copyName(theme.name)}
          onClose={() => setDialog(null)}
          onDone={openCopy}
          onSubmit={name => request({ type: 'theme-create', theme: { ...theme, name } satisfies ThemeData })}
          submitLabel='Save'
          title='Save as new theme'
        />
      ) : null}
    </Box>
  );
}

/** Stands in for a theme that hasn't arrived, or doesn't exist. */
function ThemeMissing({ loading }: { loading: boolean }) {
  return (
    <Box padding='6x'>
      <Stack spacing='5x'>
        <Text role='status' variant='body'>
          {loading
            ? 'Waiting for the bridge…'
            : 'This theme doesn’t exist. It may have been deleted on another device.'}
        </Text>
        <Text variant='body'>
          <TextLink to='/themes'>All themes</TextLink>
        </Text>
      </Stack>
    </Box>
  );
}

/** Whether a key press goes to something that undoes its own typing, such as a text field. */
function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
  );
}
