import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useState } from 'react';

import { Frame } from './Frame.js';
import { Name } from './Name.js';
import * as styles from './Readout.css.js';

export const readoutStates = ['normal', 'warning', 'critical'] as const;

export type ReadoutState = (typeof readoutStates)[number];

/** Temporary: boxed in a hairline, or bare, while the two are compared (0018). */
export const readoutAppearances = ['bare', 'boxed'] as const;

export type ReadoutAppearance = (typeof readoutAppearances)[number];

/** Temporary: how digits that change move into place, while the ways are compared (0018). */
export const readoutRollings = ['off', 'slide', 'drum'] as const;

export type ReadoutRolling = (typeof readoutRollings)[number];

/** A number split for display: its sign, the leading zeros drawn dim, then the digits that count (0022). */
export type ReadoutNumber = {
  digits: string;
  sign: string;
  value: number;
  zeros: string;
};

export type ReadoutProps = {
  appearance?: ReadoutAppearance | undefined;
  /**
   * How many characters the value is sized for, e.g. the most its signal can show, so it fills the
   * width without shrinking or growing as the value changes. A longer value still fits; it shrinks.
   */
  characters?: number | undefined;
  label: string;
  rolling?: ReadoutRolling | undefined;
  state?: ReadoutState | undefined;
  unit?: string | undefined;
  /**
   * Text, left-aligned; a number, right-aligned so its last digit stays put (0022); or `null` for a
   * number with no value yet, shown as a dash in each place.
   */
  value: ReadoutNumber | string | null;
};

type Direction = 'down' | 'up';

function SlidingCharacter({ character, direction, dim }: { character: string; dim: boolean; direction: Direction }) {
  const [roll, setRoll] = useState({ character, direction, previous: undefined as string | undefined, turn: 0 });

  if (roll.character !== character) {
    setRoll({ character, direction, previous: roll.character, turn: roll.turn + 1 });
  }

  return (
    <Box
      className={[styles.cell, dim ? styles.zeros : undefined]}
      data-direction={roll.direction}
      display='inline-block'
      overflow='hidden'
      position='relative'
      tagName='span'
    >
      {roll.previous === undefined ? null : (
        <Box
          aria-hidden
          className={styles.rollOut}
          inset='none'
          key={`out-${roll.turn}`}
          position='absolute'
          tagName='span'
        >
          {roll.previous}
        </Box>
      )}
      <Box
        className={roll.turn > 0 ? styles.rollIn : undefined}
        display='inline-block'
        key={`in-${roll.turn}`}
        tagName='span'
      >
        {roll.character}
      </Box>
    </Box>
  );
}

const DRUM_REACH = 80;
const DRUM_TEXT = Array.from({ length: DRUM_REACH * 2 + 20 }, (_, index) => index % 10).join(' ');

/**
 * Rolls the shortest way that keeps going the way the number went, at most one turn and a bit, so
 * a fast number spins its last digit instead of scrolling through every digit it passed.
 */
function nextPosition(position: number, from: number, to: number): number {
  const delta = to - from;
  const capped = Math.abs(delta) > 10 ? Math.sign(delta) * (10 + (Math.abs(delta) % 10)) : delta;

  return position + capped;
}

/**
 * One digit on a drum, like an odometer's: it rolls through the digits between, from wherever it is.
 * The strip repeats 0–9 and moves in whole turns, so it covers the drum however far it lags behind.
 */
function Drum({ count, dim }: { count: number; dim: boolean }) {
  const [drum, setDrum] = useState({ count, position: count % 10 });

  if (drum.count !== count) {
    setDrum({ count, position: nextPosition(drum.position, drum.count, count) });
  }

  const start = Math.floor((drum.position - DRUM_REACH) / 10) * 10;

  return (
    <Box
      className={[styles.cell, dim ? styles.zeros : undefined]}
      display='inline-block'
      overflow='hidden'
      position='relative'
      tagName='span'
    >
      <Box tagName='span' visibility='hidden'>
        {count % 10}
      </Box>
      <Box
        aria-hidden
        className={styles.strip}
        cssVariables={assignInlineVars({ [styles.position]: String(drum.position) })}
        inset='none'
        position='absolute'
        tagName='span'
      >
        <Box
          className={styles.drumDigits}
          cssVariables={assignInlineVars({ [styles.offset]: String(start) })}
          left='none'
          position='absolute'
          right='none'
          tagName='span'
          whiteSpace='wrap'
        >
          {DRUM_TEXT}
        </Box>
      </Box>
    </Box>
  );
}

function RollingNumber({ number, rolling }: { number: ReadoutNumber; rolling: 'drum' | 'slide' }) {
  const [last, setLast] = useState({ direction: 'up' as Direction, value: number.value });
  const characters = [...(number.zeros + number.digits)];
  const places = characters.map(character => /\d/.test(character));
  const allDigits = characters.filter((_, index) => places[index]).join('');

  if (last.value !== number.value) {
    setLast({ direction: number.value > last.value ? 'up' : 'down', value: number.value });
  }

  let digitsSeen = 0;

  return (
    <>
      {number.sign}
      {characters.map((character, index) => {
        const dim = index < number.zeros.length;
        const key = characters.length - index;

        if (rolling === 'slide') {
          return <SlidingCharacter character={character} dim={dim} direction={last.direction} key={key} />;
        }

        if (!places[index]) {
          return (
            <Box className={dim ? styles.zeros : undefined} key={key} tagName='span'>
              {character}
            </Box>
          );
        }

        digitsSeen += 1;

        return <Drum count={Number(allDigits.slice(0, digitsSeen))} dim={dim} key={`digit-${key}`} />;
      })}
    </>
  );
}

function NumberValue({ number, rolling }: { number: ReadoutNumber; rolling: ReadoutRolling }) {
  if (rolling !== 'off') {
    return <RollingNumber number={number} rolling={rolling} />;
  }

  return (
    <>
      {number.sign}
      <Box className={styles.zeros} tagName='span'>
        {number.zeros}
      </Box>
      {number.digits}
    </>
  );
}

function lengthOf(value: ReadoutNumber | string | null): number {
  if (value === null) {
    return 1;
  }

  return typeof value === 'string' ? value.length : (value.sign + value.zeros + value.digits).length;
}

/**
 * A labelled value, e.g. speed or aUEC balance. The label and unit share the top line, so the value
 * gets the whole width; in a wide, low cell the label moves to its left (0018).
 */
export function Readout({
  appearance = 'bare',
  characters,
  label,
  rolling = 'off',
  state = 'normal',
  unit,
  value
}: ReadoutProps) {
  const size = Math.max(characters ?? 0, lengthOf(value), 1);
  const kind = value === null || typeof value === 'object' ? 'number' : 'text';

  return (
    <Frame
      className={styles.readout}
      data-appearance={appearance}
      data-state={state}
      display='flex'
      justifyContent='center'
    >
      <Box className={styles.header} display='flex' justifyContent='space-between' minWidth='none'>
        <Name className={styles.label}>{label}</Name>
        {unit ? (
          <Box className={styles.unit} flexShrink='0' tagName='span' whiteSpace='nowrap'>
            {unit}
          </Box>
        ) : null}
      </Box>
      <Box
        alignItems='flex-end'
        className={styles.value}
        cssVariables={assignInlineVars({ [styles.characters]: String(size) })}
        display='flex'
        justifyContent={kind === 'number' ? 'flex-end' : 'flex-start'}
        minHeight='none'
        minWidth='none'
        overflow='hidden'
        whiteSpace='nowrap'
      >
        {value === null ? (
          <Box className={styles.zeros} tagName='span'>
            {'-'.repeat(characters ?? 1)}
          </Box>
        ) : typeof value === 'string' ? (
          <Box minWidth='none' overflow='hidden' tagName='span' textOverflow='ellipsis'>
            {value}
          </Box>
        ) : (
          <NumberValue number={value} rolling={rolling} />
        )}
      </Box>
    </Frame>
  );
}
