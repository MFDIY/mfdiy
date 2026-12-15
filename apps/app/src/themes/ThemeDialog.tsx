import type { DocumentOutcome } from '../documents/DocumentStore.js';
import type { StoredTheme } from '@mfdiy/schema';

import { Button, Dialog, Stack, Text } from '@mfdiy/ui/components';
import { useState } from 'react';

import { useDocumentRequest } from '../documents/DocumentsProvider.js';
import { NameDialog } from '../documents/NameDialog.js';
import { copyName } from '../documents/documentText.js';

import { downloadTheme } from './themeFiles.js';
import { themeFailureText } from './themeText.js';

type ThemeDialogProps = {
  onClose: () => void;
  /** Opens a copy just made, by its id. */
  onDuplicated: (id: string) => void;
  stored: StoredTheme;
};

/**
 * What can be done with a theme of the player's own besides changing it (themes/theme-library.md), as
 * with a profile (app/saving-profiles.md): rename, duplicate, export and delete. Profiles and pages
 * that wear a deleted theme wear the next one in line instead (themes/choosing-a-theme.md).
 */
export function ThemeDialog({ onClose, onDuplicated, stored }: ThemeDialogProps) {
  const request = useDocumentRequest();
  const [step, setStep] = useState<'menu' | 'rename' | { deleteRevision: number }>('menu');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { id, revision, theme } = stored;

  async function run(promise: Promise<DocumentOutcome>, done: (id: string) => void) {
    setBusy(true);
    setError(null);

    const outcome = await promise;

    setBusy(false);

    if (outcome.status === 'ok') {
      done(outcome.id);
    } else {
      setError(themeFailureText[outcome.status]);
    }
  }

  if (step === 'rename') {
    return (
      <NameDialog
        failures={themeFailureText}
        initialName={theme.name}
        onClose={onClose}
        onDone={onClose}
        onSubmit={name => request({ type: 'theme-save', id, revision, theme: { ...theme, name } })}
        submitLabel='Rename'
        title={`Rename “${theme.name}”`}
      />
    );
  }

  const failure = error ? (
    <Text color='status.critical' role='alert' variant='body'>
      {error}
    </Text>
  ) : null;

  if (step !== 'menu') {
    return (
      <Dialog
        actions={
          <>
            <Button
              disabled={busy}
              onClick={() => void run(request({ type: 'theme-delete', id, revision: step.deleteRevision }), onClose)}
              variant='danger'
            >
              Delete
            </Button>
            <Button onClick={onClose}>Keep</Button>
          </>
        }
        dismissible
        onClose={onClose}
        title={`Delete “${theme.name}”?`}
      >
        <Stack spacing='5x'>
          <Text variant='body'>
            It’s removed for every device, and can’t be brought back. Profiles and pages that wear it wear their next
            theme instead.
          </Text>
          {failure}
        </Stack>
      </Dialog>
    );
  }

  return (
    <Dialog dismissible onClose={onClose} title={theme.name}>
      <Stack spacing='3x'>
        {failure}
        <Button onClick={() => setStep('rename')} width='full'>
          Rename
        </Button>
        <Button
          disabled={busy}
          onClick={() =>
            void run(request({ type: 'theme-create', theme: { ...theme, name: copyName(theme.name) } }), onDuplicated)
          }
          width='full'
        >
          Duplicate
        </Button>
        <Button
          onClick={() => {
            downloadTheme(theme);
            onClose();
          }}
          width='full'
        >
          Export
        </Button>
        <Button
          onClick={() => {
            setError(null);
            setStep({ deleteRevision: revision });
          }}
          variant='danger'
          width='full'
        >
          Delete
        </Button>
        <Button onClick={onClose} variant='quiet' width='full'>
          Cancel
        </Button>
      </Stack>
    </Dialog>
  );
}
