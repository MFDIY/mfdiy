import type { DocumentOutcome } from './DocumentStore.js';

import { MAX_DOCUMENT_NAME_LENGTH } from '@mfdiy/schema';
import { Box, Button, Dialog, Stack, Text, TextField } from '@mfdiy/ui/components';
import { useId, useState, type FormEvent } from 'react';

import { failureText, type FailedOutcome } from './documentText.js';

type NameDialogProps = {
  /** What to say when the bridge refuses; a profile's words by default. */
  failures?: Record<FailedOutcome['status'], string> | undefined;
  initialName?: string;
  onClose: () => void;
  /** Fires once the bridge has accepted the name, with the document's id. */
  onDone: (id: string) => void;
  /** Sends the name to the bridge. */
  onSubmit: (name: string) => Promise<DocumentOutcome>;
  submitLabel: string;
  title: string;
};

/** Asks for a profile's or a theme's name, and stays open with an explanation if the bridge refuses. */
export function NameDialog({
  failures = failureText,
  initialName = '',
  onClose,
  onDone,
  onSubmit,
  submitLabel,
  title
}: NameDialogProps) {
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy || trimmed === '') {
      return;
    }

    setBusy(true);
    setError(null);

    const outcome = await onSubmit(trimmed);

    setBusy(false);

    if (outcome.status === 'ok') {
      onDone(outcome.id);
    } else {
      setError(failures[outcome.status]);
    }
  }

  const formId = useId();

  return (
    <Dialog
      actions={
        <>
          {/* Outside the form, so it names the form it submits. */}
          <Button disabled={busy || trimmed === ''} form={formId} type='submit' variant='primary'>
            {submitLabel}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </>
      }
      dismissible
      onClose={onClose}
      title={title}
    >
      <Box id={formId} onSubmit={event => void handleSubmit(event)} tagName='form'>
        <Stack spacing='5x'>
          <TextField label='Name' maxLength={MAX_DOCUMENT_NAME_LENGTH} onChange={setName} value={name} />
          {error ? (
            <Text color='status.critical' role='alert' variant='body'>
              {error}
            </Text>
          ) : null}
        </Stack>
      </Box>
    </Dialog>
  );
}
