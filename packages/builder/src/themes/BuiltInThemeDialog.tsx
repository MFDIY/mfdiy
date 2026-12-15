import { Button, Dialog, Stack, Text } from '@mfdiy/ui/components';

export type BuiltInThemeDialogProps = {
  /** The copy is being made: Duplicate can't be pressed again. */
  busy?: boolean | undefined;
  /** Why the copy couldn't be made, shown until the next try. */
  error?: string | undefined;
  /** The standard theme's name. */
  name: string;
  onClose: () => void;
  /** Starts a theme of the player's own as a copy of this one. */
  onDuplicate: () => void;
  /** Starts a new theme from a seed instead (themes/theme-library.md). */
  onNew: () => void;
};

/**
 * What choosing a standard theme leads to (themes/theme-library.md): standard themes can't be
 * changed, so there's always one to fall back to; it can be duplicated as a starting point instead,
 * or a new theme started.
 */
export function BuiltInThemeDialog({
  busy = false,
  error,
  name,
  onClose,
  onDuplicate,
  onNew
}: BuiltInThemeDialogProps) {
  return (
    <Dialog
      actions={
        <>
          <Button disabled={busy} onClick={onDuplicate} variant='primary'>
            Duplicate
          </Button>
          <Button onClick={onNew}>New theme</Button>
          <Button onClick={onClose} variant='quiet'>
            Cancel
          </Button>
        </>
      }
      dismissible
      onClose={onClose}
      title={name}
    >
      <Stack spacing='5x'>
        <Text variant='body'>
          {name} is a standard theme, so it can&rsquo;t be changed, and there&rsquo;s always a theme to fall back to.
          Duplicate it to start from it, or start a new theme.
        </Text>
        {error ? (
          <Text color='status.critical' role='alert' variant='body'>
            {error}
          </Text>
        ) : null}
      </Stack>
    </Dialog>
  );
}
