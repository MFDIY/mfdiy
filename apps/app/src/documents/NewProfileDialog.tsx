import type { DocumentOutcome } from './DocumentStore.js';
import type { Shape } from '@mfdiy/schema';

import { ShapeField, ThemeField } from '@mfdiy/builder';
import { defaultThemeOption } from '@mfdiy/instruments';
import { DEFAULT_SHAPE } from '@mfdiy/schema';
import { Box, Button, Dialog, Stack, Text } from '@mfdiy/ui/components';
import { useId, useState, type FormEvent } from 'react';

import { failureText } from './documentText.js';

type NewProfileDialogProps = {
  onClose: () => void;
  /** Fires once the bridge has created the profile, with its id. */
  onDone: (id: string) => void;
  /** Creates the profile in this shape, wearing this theme, or the default without one (themes/choosing-a-theme.md). */
  onSubmit: (shape: Shape, theme: string | undefined) => Promise<DocumentOutcome>;
};

/**
 * Starts a new profile in two steps: its shape (ADR-0023), then its theme
 * (themes/choosing-a-theme.md), which can be skipped, so players find themes from the start.
 * Everything else, its name too, is set on the canvas afterwards. Stays open with an explanation if
 * the bridge refuses.
 */
export function NewProfileDialog({ onClose, onDone, onSubmit }: NewProfileDialogProps) {
  const [step, setStep] = useState<'shape' | 'theme'>('shape');
  const [shape, setShape] = useState<Shape>(DEFAULT_SHAPE);
  const [theme, setTheme] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formId = useId();

  async function create(chosen: string | undefined) {
    if (busy) {
      return;
    }

    setBusy(true);
    setError(null);

    const outcome = await onSubmit(shape, chosen);

    setBusy(false);

    if (outcome.status === 'ok') {
      onDone(outcome.id);
    } else {
      setError(failureText[outcome.status]);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (step === 'shape') {
      setStep('theme');
    } else {
      void create(theme ?? undefined);
    }
  }

  return (
    <Dialog
      actions={
        step === 'shape' ? (
          <>
            {/* Outside the form, so it names the form it submits. */}
            <Button form={formId} type='submit' variant='primary'>
              Next
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </>
        ) : (
          <>
            <Button disabled={busy} form={formId} type='submit' variant='primary'>
              Create
            </Button>
            <Button disabled={busy} onClick={() => void create(undefined)}>
              Skip
            </Button>
            <Button disabled={busy} onClick={() => setStep('shape')} variant='quiet'>
              Back
            </Button>
          </>
        )
      }
      dismissible
      onClose={onClose}
      title='New profile'
    >
      <Box id={formId} onSubmit={handleSubmit} tagName='form'>
        <Stack spacing='5x'>
          {step === 'shape' ? (
            <>
              <Text variant='body'>What shape is the screen it&rsquo;s for?</Text>
              <ShapeField focus onChange={setShape} value={shape} />
            </>
          ) : (
            <>
              <Text variant='body'>
                How should it look? You can change its theme later, and give a page a theme of its own.
              </Text>
              <ThemeField impliedId={defaultThemeOption.id} onChange={setTheme} value={theme} />
            </>
          )}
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
