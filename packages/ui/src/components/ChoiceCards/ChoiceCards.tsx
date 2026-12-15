import type { ReactNode } from 'react';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useId } from 'react';

import { designSystem } from '../../styles/design-system.js';
import { Box } from '../Box/Box.js';
import { Field } from '../Field/Field.js';
import { Icon } from '../Icon/Icon.js';
import { Text } from '../Text/Text.js';

import * as styles from './ChoiceCards.css.js';

const groupClass = [designSystem({ display: 'grid', gap: '3x', width: 'full' }), styles.cards].join(' ');

/** Chosen, a card's frame turns the accent; implied, it's dashed in the accent; otherwise it brightens on hover. */
const cardClass = ({ checked, implied }: { checked: boolean; implied: boolean }) =>
  designSystem({
    appearance: 'none',
    backgroundColor: 'transparent',
    borderColor: checked || implied ? 'accent' : { default: 'line', hover: 'line.strong', active: 'line.strong' },
    borderStyle: implied && !checked ? 'dashed' : 'solid',
    borderWidth: 'hairline',
    color: checked ? 'text' : { default: 'text.dim', hover: 'text', active: 'text' },
    cursor: 'default',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 'none',
    outlineColor: 'focus',
    outlineOffset: 'focus',
    outlineStyle: { default: 'none', focusVisible: 'solid' },
    outlineWidth: 'focus',
    padding: 'none',
    textAlign: 'left'
  });

export type ChoiceCardsItem = {
  label: string;
  /** What the choice looks like, filling the card's width, such as a theme's preview. */
  preview: ReactNode;
  value: string;
};

export type ChoiceCardsProps = {
  /** Explains the field: a hint in a toggletip by the label (design/controls.md). */
  description?: string | undefined;
  /** The choice in effect while none is made, such as one inherited from elsewhere: its card is dashed. */
  impliedValue?: string | undefined;
  items: readonly ChoiceCardsItem[];
  label: string;
  /** A line between the label and the cards, always in view, such as where the choice comes from. */
  note?: ReactNode;
  /** Fires with the chosen item's value. */
  onChange: (value: string) => void;
  /** The chosen item's value, or `null` for none. */
  value: string | null;
};

/**
 * A labelled choice of one from options that are best seen, such as themes: a card each, showing
 * its preview over its name, as many to a row as fit. Built on Base UI's RadioGroup (ADR-0033), so
 * arrow keys move the choice. Controlled: the page owns the value.
 */
export function ChoiceCards({ description, impliedValue, items, label, note, onChange, value }: ChoiceCardsProps) {
  const id = useId();

  return (
    <Field description={description} label={label}>
      {note ? (
        <Text color='text.dim' variant='body'>
          {note}
        </Text>
      ) : null}
      <RadioGroup
        className={groupClass}
        onValueChange={next => {
          if (typeof next === 'string') {
            onChange(next);
          }
        }}
        value={value}
      >
        {items.map((item, index) => {
          const implied = value === null && item.value === impliedValue;

          return (
            <Radio.Root
              aria-labelledby={`${id}-${index}`}
              className={state => cardClass({ checked: state.checked, implied })}
              key={item.value}
              value={item.value}
            >
              {item.preview}
              <Box alignItems='center' display='flex' gap='1x' height='control' minWidth='none' paddingInline='2x'>
                <Box flexGrow='1' minWidth='none'>
                  <Text id={`${id}-${index}`} truncate variant='body'>
                    {item.label}
                  </Text>
                </Box>
                {item.value === value ? <Icon name='check' size='small' /> : null}
              </Box>
            </Radio.Root>
          );
        })}
      </RadioGroup>
    </Field>
  );
}
