import { Field as BaseField } from '@base-ui/react/field';
import { useState } from 'react';

import { ColorSwatch } from '../ColorSwatch/ColorSwatch.js';
import { Field } from '../Field/Field.js';
import { TextInput } from '../TextInput/TextInput.js';

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export type ColorFieldProps = {
  /** Shows a button that empties the field while it has a colour, e.g. to follow another again. */
  clearable?: boolean | undefined;
  /** Explains the field: a hint in a toggletip by the label (design/controls.md). */
  description?: string | undefined;
  disabled?: boolean | undefined;
  label: string;
  /** Fires with a valid hex colour as it's typed or picked, or `''` when emptied. */
  onChange: (value: string) => void;
  /**
   * While the field is empty: the colour its swatch shows, and the words in its text box, such as
   * what it follows. A colour the field would have without one of its own.
   */
  placeholder?: { color: string; text: string } | undefined;
  /** A hex colour, or `''` for none. */
  value: string;
};

/**
 * A labelled colour: a swatch that opens the browser's picker, and the colour in hex to type, as a
 * palette's steps take in the theme editor. What's typed is passed on only once it's a valid hex
 * colour; until then the field shows what's wrong, and leaving it goes back to the last valid colour.
 */
export function ColorField({
  clearable = false,
  description,
  disabled = false,
  label,
  onChange,
  placeholder,
  value
}: ColorFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const invalid = draft !== null && draft !== '' && !HEX.test(draft);

  function handleText(next: string) {
    setDraft(next);

    if (next === '' || HEX.test(next)) {
      onChange(next);
    }
  }

  function handlePick(next: string) {
    setDraft(null);
    onChange(next);
  }

  return (
    <Field
      description={description}
      disabled={disabled}
      error={invalid ? 'A colour in hex, such as #59ff9c.' : undefined}
      label={label}
    >
      <BaseField.Control
        onBlur={() => setDraft(null)}
        onValueChange={handleText}
        placeholder={placeholder?.text}
        render={
          <TextInput
            disabled={disabled}
            error={invalid}
            onClear={clearable ? () => handlePick('') : undefined}
            start={
              <ColorSwatch
                attached
                disabled={disabled}
                label={`Pick ${label}`}
                onChange={handlePick}
                value={value === '' ? (placeholder?.color ?? '') : value}
              />
            }
          />
        }
        value={text}
      />
    </Field>
  );
}
