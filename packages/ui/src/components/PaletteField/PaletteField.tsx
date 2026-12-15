import { Select as BaseSelect } from '@base-ui/react/select';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useRef, useState } from 'react';

import { usePopupLayer } from '../../contexts/PopupLayer/popupLayer.js';
import { designSystem } from '../../styles/design-system.js';
import { visuallyHidden } from '../../styles/visuallyHidden.css.js';
import { Box } from '../Box/Box.js';
import { Field } from '../Field/Field.js';
import { fieldBoxClass, fieldButtonClass } from '../Field/fieldStyles.js';
import { Icon } from '../Icon/Icon.js';
import { Text } from '../Text/Text.js';

import * as styles from './PaletteField.css.js';

export type PaletteColor = {
  /** The colour shown, as CSS. */
  color: string;
  /** What it's called, e.g. `neutral.5`. */
  label: string;
  value: string;
};

export type PaletteGroup = {
  colors: readonly PaletteColor[];
  /** The group's name, e.g. a scale's: `neutral`. */
  label: string;
};

export type PaletteFieldProps = {
  /** Shows a button that empties the field while it has a colour, e.g. to follow another again. */
  clearable?: boolean | undefined;
  /** Explains the field: a hint in a toggletip by the label (design/controls.md). */
  description?: string | undefined;
  disabled?: boolean | undefined;
  /** The colours to pick from, in groups, such as a theme's scales. */
  groups: readonly PaletteGroup[];
  label: string;
  /** Fires with the picked colour's value, or `null` when emptied. */
  onChange: (value: string | null) => void;
  /**
   * While the field is empty: the colour its swatch shows, and the words beside it, such as what it
   * follows.
   */
  placeholder?: { color: string; text: string } | undefined;
  /**
   * The picked colour's value, or `null` for none. Anything else, such as a hex colour, shows as it
   * is, until a colour is picked.
   */
  value: string | null;
};

const triggerClass = designSystem({
  alignItems: 'center',
  appearance: 'none',
  backgroundColor: { default: 'transparent', hover: 'hover', active: 'pressed', disabled: 'transparent' },
  borderStyle: 'hidden',
  color: { default: 'text', disabled: 'text.faint' },
  cursor: { default: 'default', disabled: 'not-allowed' },
  display: 'flex',
  flexGrow: '1',
  fontFamily: 'inherit',
  gap: '3x',
  height: 'full',
  minWidth: 'none',
  outlineStyle: 'none',
  paddingLeft: '1x',
  paddingRight: '2x'
});

/** A floating layer, so on the raised surface (design/brand.md), with the palette inset from its edge. */
const popupClass = [
  designSystem({
    backgroundColor: 'surface.raised',
    borderColor: 'line.strong',
    borderStyle: 'solid',
    borderWidth: 'hairline',
    color: 'text',
    outlineStyle: 'none',
    padding: '3x'
  }),
  styles.popup
].join(' ');

/** The gap between the control and its palette, in pixels, as Base UI takes it. */
const OFFSET = 5;

/**
 * A labelled colour picked from a palette, built on Base UI's Select (ADR-0033, ADR-0013): no colour
 * of its own can be typed. Closed, it shows the colour and its name, or, while empty, what it would
 * have without one; open, the palette drops below it as a grid, the steps numbered across and a row
 * per group, the picked colour marked (the maintainer, 2026-12-03). Arrow keys move, typing a name
 * jumps to it. Clearable, a button beside it empties it. Controlled: the page owns the value.
 */
export function PaletteField({
  clearable = false,
  description,
  disabled = false,
  groups,
  label,
  onChange,
  placeholder,
  value
}: PaletteFieldProps) {
  const layer = usePopupLayer();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const colors = groups.flatMap(group => group.colors);
  const picked = colors.find(color => color.value === value);
  const shown = picked ?? (value === null ? undefined : { color: value, label: value, value });

  return (
    <Field description={description} disabled={disabled} label={label}>
      <BaseSelect.Root
        disabled={disabled}
        onOpenChange={setOpen}
        onValueChange={next => {
          if (typeof next === 'string') {
            onChange(next);
          }
        }}
        value={picked ? picked.value : null}
      >
        <Box className={fieldBoxClass({ disabled, invalid: false, open })} ref={boxRef}>
          <BaseSelect.Trigger className={triggerClass} ref={triggerRef}>
            <Box display='flex' height='full' paddingBottom='1x' paddingTop='1x'>
              <Swatch className={styles.swatch} color={shown?.color ?? placeholder?.color ?? 'transparent'} />
            </Box>
            <Box flexGrow='1' minWidth='none' textAlign='left'>
              <Text color={shown ? 'inherit' : 'text.faint'} truncate variant='body'>
                {shown?.label ?? placeholder?.text ?? ''}
              </Text>
            </Box>
            <BaseSelect.Icon render={<Box color='text.dim' display='flex' />}>
              <Icon name='unfold_more' />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
          {clearable && value !== null && !disabled ? (
            <Box
              aria-label='Clear'
              className={fieldButtonClass}
              onClick={() => {
                onChange(null);
                triggerRef.current?.focus();
              }}
              tagName='button'
              type='button'
            >
              <Icon name='close' />
            </Box>
          ) : null}
        </Box>
        <BaseSelect.Portal {...layer.portal}>
          <BaseSelect.Positioner {...layer.positioner} alignItemWithTrigger={false} anchor={boxRef} sideOffset={OFFSET}>
            <BaseSelect.Popup className={popupClass}>
              <PaletteGrid groups={groups} />
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </Field>
  );
}

/** The palette as a grid: the steps' numbers across the top, then a row of swatches per group, under its name. */
function PaletteGrid({ groups }: { groups: readonly PaletteGroup[] }) {
  const steps = Math.max(0, ...groups.map(group => group.colors.length));

  return (
    <BaseSelect.List
      className={styles.grid}
      render={
        <Box
          columnGap='1x'
          cssVariables={assignInlineVars({ [styles.steps]: String(steps) })}
          display='grid'
          rowGap='1x'
        />
      }
    >
      {Array.from({ length: steps }, (_, index) => (
        <Box aria-hidden key={index} textAlign='center'>
          <Text color='text.dim' variant='label'>
            {index + 1}
          </Text>
        </Box>
      ))}
      {groups.map(group => (
        <BaseSelect.Group className={styles.group} key={group.label}>
          <BaseSelect.GroupLabel className={styles.groupLabel} render={<Box paddingTop='2x' />}>
            <Text color='text.dim' variant='label'>
              {group.label}
            </Text>
          </BaseSelect.GroupLabel>
          {group.colors.map(color => (
            <BaseSelect.Item
              className={styles.tile}
              key={color.value}
              render={<Box cssVariables={assignInlineVars({ [styles.color]: color.color })} />}
              value={color.value}
            >
              <BaseSelect.ItemText className={visuallyHidden}>{color.label}</BaseSelect.ItemText>
            </BaseSelect.Item>
          ))}
        </BaseSelect.Group>
      ))}
    </BaseSelect.List>
  );
}

function Swatch({ className, color }: { className: string; color: string }) {
  return <Box className={className} cssVariables={assignInlineVars({ [styles.color]: color })} />;
}
