import type { ThemeOption } from '@mfdiy/instruments';

import { Box, Button } from '@mfdiy/ui/components';

export type ThemeRackProps = {
  /** Shows a theme. */
  onShow: (id: string) => void;
  /** The themes to choose from. */
  options: readonly ThemeOption[];
  /** The id of the theme shown. */
  shown: string;
};

/**
 * A row of buttons over the hero's MFD, one per theme it shows: quiet, and the one shown outlined,
 * so the MFD stays the most colourful thing on the page (0022).
 */
export function ThemeRack({ onShow, options, shown }: ThemeRackProps) {
  return (
    <Box aria-label='Theme' display='flex' flexWrap='wrap' gap='2x' role='group'>
      {options.map(option => (
        <Button
          aria-pressed={option.id === shown}
          key={option.id}
          onClick={() => onShow(option.id)}
          variant={option.id === shown ? 'default' : 'quiet'}
        >
          {option.theme.name}
        </Button>
      ))}
    </Box>
  );
}
