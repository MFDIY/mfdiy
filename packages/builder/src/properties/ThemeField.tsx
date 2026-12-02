import type { ReactNode } from 'react';

import { ThemePreview, themeOptions } from '@mfdiy/instruments';
import { ChoiceCards } from '@mfdiy/ui/components';

const items = themeOptions.map(({ id, theme }) => ({
  label: theme.name,
  preview: <ThemePreview theme={theme} />,
  value: id
}));

export type ThemeFieldProps = {
  /** A hint in a toggletip by the label (0022). */
  description?: string | undefined;
  /** The theme worn while none is chosen here, e.g. the profile's on a page: its card is dashed (0027). */
  impliedId?: string | undefined;
  /** A line under the label, such as where the theme comes from. */
  note?: ReactNode;
  onChange: (id: string) => void;
  /** The chosen theme's id, or `null` for none. */
  value: string | null;
};

/** A choice of theme, each shown by its preview (0027): for a profile, a page, or a new profile. */
export function ThemeField({ description, impliedId, note, onChange, value }: ThemeFieldProps) {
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
