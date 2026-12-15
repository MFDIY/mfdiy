import type { ReactNode } from 'react';

import { ThemePreview, useThemeOptions } from '@mfdiy/instruments';
import { ChoiceCards } from '@mfdiy/ui/components';
import { useMemo } from 'react';

export type ThemeFieldProps = {
  /** A hint in a toggletip by the label (design/controls.md). */
  description?: string | undefined;
  /**
   * The theme worn while none is chosen here, e.g. the profile's on a page: its card is dashed
   * (themes/choosing-a-theme.md).
   */
  impliedId?: string | undefined;
  /** A line under the label, such as where the theme comes from. */
  note?: ReactNode;
  onChange: (id: string) => void;
  /** The chosen theme's id, or `null` for none. */
  value: string | null;
};

/**
 * A choice of theme, each shown by its preview (themes/choosing-a-theme.md): for a profile, a page,
 * or a new profile. Offers every theme the player has, built-in ones first (`useThemeOptions`).
 */
export function ThemeField({ description, impliedId, note, onChange, value }: ThemeFieldProps) {
  const options = useThemeOptions();
  const items = useMemo(
    () => options.map(({ id, theme }) => ({ label: theme.name, preview: <ThemePreview theme={theme} />, value: id })),
    [options]
  );

  return (
    <ChoiceCards
      description={description}
      impliedValue={impliedId}
      items={items}
      label='Theme'
      note={note}
      onChange={onChange}
      value={value}
    />
  );
}
