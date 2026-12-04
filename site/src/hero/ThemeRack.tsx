import type { ThemeOption } from '@mfdiy/instruments';

import { Tabs } from '@mfdiy/ui/components';

export type ThemeRackProps = {
  /** Shows a theme. */
  onShow: (id: string) => void;
  /** The themes to choose from. */
  options: readonly ThemeOption[];
  /** The id of the theme shown. */
  shown: string;
};

/** Tabs over the hero's MFD, one per theme it shows, the shown one underlined. */
export function ThemeRack({ onShow, options, shown }: ThemeRackProps) {
  return (
    <Tabs
      items={options.map(option => ({ label: option.theme.name, value: option.id }))}
      label='Theme'
      onValueChange={onShow}
      value={shown}
    />
  );
}
