import { defaultNeutral, seedDefaults, type ThemeSeed } from '@mfdiy/instruments';
import { Box, Button, ColorField, Dialog, SegmentedControl, Stack, Text } from '@mfdiy/ui/components';
import { useId, useState, type FormEvent } from 'react';

/** A new theme's two kinds, dark by default: which way its scales run. */
export const themeBrightnesses = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' }
] as const;

export type NewThemeDialogProps = {
  /** The theme is being made: Create can't be pressed again. */
  busy?: boolean | undefined;
  /** Why the theme couldn't be made, shown until the next try. */
  error?: string | undefined;
  onClose: () => void;
  /** Fires with the seed the player chose, to seed the new theme from. */
  onCreate: (seed: ThemeSeed) => void;
};

/**
 * Starts a new theme from its seed, never asking for a name (it's "New theme" until renamed): whether
 * it's dark or light, then its accent, which it needs, and its neutral, warning and critical, which
 * it doesn't: left empty, each shows the colour it will take, and the warning and critical follow the
 * choice of dark or light.
 */
export function NewThemeDialog({ busy = false, error, onClose, onCreate }: NewThemeDialogProps) {
  const [brightness, setBrightness] = useState<string>('dark');
  const [accent, setAccent] = useState('');
  const [neutral, setNeutral] = useState('');
  const [warning, setWarning] = useState('');
  const [critical, setCritical] = useState('');
  const formId = useId();

  const light = brightness === 'light';
  const defaults = seedDefaults[light ? 'light' : 'dark'];

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (accent === '' || busy) {
      return;
    }

    onCreate({
      accent,
      critical: critical || undefined,
      light,
      neutral: neutral || undefined,
      warning: warning || undefined
    });
  }

  return (
    <Dialog
      actions={
        <>
          {/* Outside the form, so it names the form it submits. */}
          <Button disabled={accent === '' || busy} form={formId} type='submit' variant='primary'>
            Create
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </>
      }
      dismissible
      onClose={onClose}
      title='New theme'
    >
      <Box id={formId} onSubmit={handleSubmit} tagName='form'>
        <Stack spacing='5x'>
          <Text variant='body'>
            Pick the colours it starts from. Everything else follows them, and you can change it all in the theme
            editor.
          </Text>
          <SegmentedControl
            description='A light theme has a light background, and its colours run dark from it.'
            items={themeBrightnesses}
            label='Display mode'
            onChange={setBrightness}
            value={brightness}
          />
          <ColorField description='What’s lit, selected or on.' label='Accent' onChange={setAccent} value={accent} />
          <ColorField
            clearable
            description='Tints the greys of backgrounds, lines and text. Only its hue and strength count.'
            label='Neutral'
            onChange={setNeutral}
            placeholder={{ color: defaultNeutral(accent || undefined, light), text: 'From the accent' }}
            value={neutral}
          />
          <ColorField
            clearable
            description='Numbers that need attention.'
            label='Warning'
            onChange={setWarning}
            placeholder={{ color: defaults.warning, text: 'Amber' }}
            value={warning}
          />
          <ColorField
            clearable
            description='Numbers that need attention now.'
            label='Critical'
            onChange={setCritical}
            placeholder={{ color: defaults.critical, text: 'Red' }}
            value={critical}
          />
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
