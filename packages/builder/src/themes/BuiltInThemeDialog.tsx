import { Button, Dialog, Text } from '@mfdiy/ui/components';

export type BuiltInThemeDialogProps = {
  /** The built-in theme's name. */
  name: string;
  onClose: () => void;
  /** Starts a theme of the player's own as a copy of this one. */
  onDuplicate: () => void;
  /** Starts a new theme from a seed instead (0028). */
  onNew: () => void;
};

/**
 * What choosing a built-in theme leads to (0028): built-in themes can't be changed, so there's
 * always one to fall back to; it can be duplicated as a starting point instead, or a new theme
 * started.
 */
export function BuiltInThemeDialog({ name, onClose, onDuplicate, onNew }: BuiltInThemeDialogProps) {
  return (
    <Dialog
      actions={
        <>
          <Button onClick={onDuplicate} variant='primary'>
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
      <Text variant='body'>
        {name} is built in, so it can&rsquo;t be changed, and there&rsquo;s always a theme to fall back to. Duplicate it
        to start from it, or start a new theme.
      </Text>
    </Dialog>
  );
}
