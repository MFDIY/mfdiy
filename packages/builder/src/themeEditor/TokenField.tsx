import { cherenkov } from '@mfdiy/instruments';
import {
  BLINK_STEPS,
  isScaleTokenName,
  isValidTokenValue,
  lengthToUnits,
  resolveToken,
  scaleNames,
  scaleSteps,
  tokens as contract,
  unitsToLength,
  type TokenName,
  type TokenValues
} from '@mfdiy/schema';
import {
  ColorField,
  NumberField,
  PaletteField,
  SegmentedControl,
  Select,
  TextField,
  type PaletteGroup
} from '@mfdiy/ui/components';
import { useState } from 'react';

import { fadeIsIdle, fadeRoom, withBeatKept } from './beat.js';

type Spec = { description: string; fallback?: string; type: string; values?: readonly string[] };

/** A token's value in the theme: its own, or the first set along its fallback chain, Cherenkov's last. */
export function resolvedValue(name: TokenName, values: TokenValues): string {
  return resolveToken(name, { ...cherenkov, ...values }) ?? '';
}

/** The theme's palette as it stands, a group per scale, for a colour to be picked from (ADR-0013). */
export function paletteGroups(values: TokenValues): PaletteGroup[] {
  return scaleNames.map(scale => ({
    colors: scaleSteps.map(step => {
      const name = `${scale}.${step}` as const;

      return { color: resolvedValue(name, values), label: name, value: name };
    }),
    label: scale
  }));
}

export type TokenFieldProps = {
  name: TokenName;
  /** Fires with the token's new value, or `undefined` to follow its fallback again. */
  onChange: (name: TokenName, value: string | undefined) => void;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * One token of the theme being edited, in the field its type takes: a colour picked from the palette,
 * by the step's name so it follows the step (ADR-0013), which the palette's own steps set in hex; a
 * choice of fonts or keywords; a length in units (ADR-0009), letter spacing in `em`, a share of the
 * cell as a percentage, the blink's steps out of twelve (a fade at most what its steps on leave, and
 * lowered to fit when they change; idle at 0 on), or a percentage typed out. A token that falls back
 * to another shows what it follows while it has no value of its own; clearing it follows again.
 * Labelled by the token's name for now; the words players read are to be chosen (design/glossary.md).
 */
export function TokenField({ name, onChange, values }: TokenFieldProps) {
  const spec: Spec = contract[name];
  const own = values[name] ?? '';
  const follows = spec.fallback === undefined ? undefined : spec.fallback;
  const set = (value: string) => onChange(name, value === '' ? undefined : value);

  /**
   * A number's value, or, for a token that follows another and has none of its own, an empty field
   * showing what it follows, stepping from its value.
   */
  const following = (toNumber: (value: string) => number) =>
    follows === undefined
      ? { value: toNumber(own || resolvedValue(name, values)) }
      : {
          clearable: true,
          placeholder: { text: follows, value: toNumber(resolvedValue(name, values)) },
          value: own === '' ? null : toNumber(own)
        };

  switch (spec.type) {
    case 'color':
      return isScaleTokenName(name) ? (
        <ColorField
          clearable={follows !== undefined}
          description={spec.description}
          label={name}
          onChange={set}
          placeholder={follows === undefined ? undefined : { color: resolvedValue(name, values), text: follows }}
          value={own}
        />
      ) : (
        <PaletteField
          clearable={follows !== undefined}
          description={spec.description}
          groups={paletteGroups(values)}
          label={name}
          onChange={value => set(value ?? '')}
          placeholder={follows === undefined ? undefined : { color: resolvedValue(name, values), text: follows }}
          value={own || null}
        />
      );
    case 'font':
      return (
        <Select
          description={spec.description}
          items={(spec.values ?? []).map(value => ({ label: value, value }))}
          label={name}
          onChange={value => set(value ?? '')}
          value={own || resolvedValue(name, values)}
        />
      );
    case 'keyword':
      return (
        <SegmentedControl
          description={spec.description}
          items={(spec.values ?? []).map(value => ({ label: value, value }))}
          label={name}
          onChange={set}
          value={own || resolvedValue(name, values)}
        />
      );
    case 'length':
      return (
        <NumberField
          {...following(value => lengthToUnits(value) ?? 0)}
          description={spec.description}
          label={name}
          min={0}
          onChange={units => set(units === null ? '' : unitsToLength(units))}
          step={0.1}
          unit='units'
        />
      );
    case 'tracking':
      return (
        <NumberField
          {...following(value => Number.parseFloat(value) || 0)}
          description={spec.description}
          label={name}
          onChange={em => set(em === null ? '' : `${Math.round(em * 1000) / 1000}em`)}
          step={0.01}
          unit='em'
        />
      );
    case 'cells':
      return (
        <NumberField
          {...following(value => Math.round(Number(value) * 1000) / 10)}
          description={`${spec.description} Given here in percent: 12 % is about an eighth of a cell.`}
          label={name}
          max={100}
          min={0}
          onChange={percent => set(percent === null ? '' : String(Math.round(percent * 10) / 1000))}
          unit='%'
        />
      );
    case 'steps':
      return (
        <NumberField
          {...following(value => Number(value) || 0)}
          description={spec.description}
          disabled={fadeIsIdle(name, values)}
          label={name}
          max={fadeRoom(name, values)}
          min={0}
          onChange={steps =>
            withBeatKept(name, steps === null ? undefined : String(steps), values).forEach(([token, value]) =>
              onChange(token, value)
            )
          }
          unit={`/${BLINK_STEPS}`}
        />
      );
    default:
      return (
        <TypedField
          description={spec.description}
          follows={follows === undefined ? undefined : `${follows}: ${resolvedValue(name, values)}`}
          name={name}
          onChange={set}
          value={own}
        />
      );
  }
}

type TypedFieldProps = {
  description: string;
  follows: string | undefined;
  name: TokenName;
  onChange: (value: string) => void;
  value: string;
};

/** A length or percentage as typed: passed on only once it's valid, as a colour is. */
function TypedField({ description, follows, name, onChange, value }: TypedFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const invalid = draft !== null && draft !== '' && !isValidTokenValue(name, draft);

  return (
    <TextField
      clearable={follows !== undefined}
      description={description}
      error={invalid ? `Not a ${contract[name].type} this token takes.` : undefined}
      label={name}
      onChange={next => {
        setDraft(next);

        if (next === '' ? follows !== undefined : isValidTokenValue(name, next)) {
          onChange(next);
        }
      }}
      placeholder={follows}
      value={text}
    />
  );
}
