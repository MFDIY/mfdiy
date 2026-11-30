import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useRef, useState, type TransitionEvent } from 'react';

import { Frame } from './Frame.js';
import { Name } from './Name.js';
import * as styles from './Readout.css.js';
import { drumLines, drumReach, type BlurLevel } from './Readout.css.js';

export const readoutStates = ['normal', 'warning', 'critical'] as const;

export type ReadoutState = (typeof readoutStates)[number];

/** A number split for display: its sign, the leading zeros drawn dim, then the digits that count (0022). */
export type ReadoutNumber = {
  digits: string;
  sign: string;
  value: number;
  zeros: string;
};

/** Temporary: none, or a strip of digits blurred only vertically, faded in, in two strengths (0018). */
export const readoutMotionBlurs = ['none', 'medium', 'strong'] as const;

export type ReadoutMotionBlur = (typeof readoutMotionBlurs)[number];

export type ReadoutProps = {
  /** In a hairline box; without one, only the value and its label show (0018). */
  boxed?: boolean | undefined;
  /**
   * How many characters the value is sized for, e.g. the most its signal can show, so it fills the
   * width without shrinking or growing as the value changes. A longer value still fits; it shrinks.
   */
  characters?: number | undefined;
  label: string;
  /** Temporary: how digits rolling fast blur, while the ways are compared (0018). */
  motionBlur?: ReadoutMotionBlur | undefined;
  state?: ReadoutState | undefined;
  unit?: string | undefined;
  /**
   * Text, left-aligned; a number, right-aligned so its last digit stays put (0022); or `null` for a
   * number with no value yet, shown as a dash in each place.
   */
  value: ReadoutNumber | string | null;
};

const DRUM_TEXT = Array.from({ length: drumLines }, (_, index) => index % 10).join(' ');
/** How long a roll takes, the theme's `duration`, in seconds; a guess until themes change it. */
const ROLL_SECONDS = 0.25;
/**
 * A ratchet, like steady numbers' (0018): a drum that keeps rolling the way it went blurs by its
 * speed, but one that turns back blurs only past this many digits, as a digit jittering between two
 * values turns back and barely moves, however often it changes.
 */
const REVERSAL_DEADBAND = 2;
/** Digits a second at which a drum starts to blur, then blurs more, then most. */
const BLUR_SPEEDS = [10, 20, 40] as const;

/**
 * How fast a drum rolls, in digits a second: a new number before the last roll ended keeps it
 * moving at that pace, so one digit 20 times a second is as fast as four digits 5 times.
 */
function blurLevel(steps: number, seconds: number): 0 | BlurLevel {
  const speed = steps / Math.max(0.001, Math.min(seconds, ROLL_SECONDS));

  return BLUR_SPEEDS.filter(threshold => speed >= threshold).length as 0 | BlurLevel;
}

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
 * One digit on a drum, like an odometer's: it rolls through the digits between, from wherever it is,
 * so a fast number still passes every digit on its way (0018). The strip repeats 0–9 and moves in
 * whole turns, so it covers the drum however far it lags behind. With motion blur, a copy of 0–9
 * blurred only vertically shows over the digits by how fast the drum rolls, and fades as it stops.
 */
function Drum({ count, dim, motionBlur }: { count: number; dim: boolean; motionBlur: ReadoutMotionBlur }) {
  const [drum, setDrum] = useState({ blur: 0 as 0 | BlurLevel, count, position: count % 10, steps: 0 });
  const lastRoll = useRef({ at: 0, direction: 0 });

  if (drum.count !== count) {
    const position = nextPosition(drum.position, drum.count, count);

    setDrum({ ...drum, count, position, steps: position - drum.position });
  }

  function setBlur(blur: 0 | BlurLevel) {
    setDrum(current => (current.blur === blur ? current : { ...current, blur }));
  }

  function onRollStart(event: TransitionEvent<HTMLElement>) {
    if (event.target === event.currentTarget) {
      const direction = Math.sign(drum.steps);
      const steps = Math.abs(drum.steps);
      const previous = lastRoll.current;
      const jitter = direction !== previous.direction && steps <= REVERSAL_DEADBAND;

      lastRoll.current = { at: event.timeStamp, direction };
      setBlur(jitter ? 0 : blurLevel(steps, (event.timeStamp - previous.at) / 1000));
    }
  }

  function onRollEnd(event: TransitionEvent<HTMLElement>) {
    if (event.target === event.currentTarget) {
      setBlur(0);
    }
  }

  const start = Math.floor((drum.position - drumReach) / 10) * 10;
  const blur = motionBlur === 'none' ? 0 : drum.blur;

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
        cssVariables={assignInlineVars({
          [styles.offset]: String(start),
          [styles.position]: String(drum.position)
        })}
        inset='none'
        onTransitionEnd={onRollEnd}
        onTransitionRun={onRollStart}
        position='absolute'
        tagName='span'
      >
        <Box
          className={styles.drumDigits}
          left='none'
          position='absolute'
          right='none'
          tagName='span'
          whiteSpace='wrap'
        >
          {DRUM_TEXT}
        </Box>
        {motionBlur === 'none' ? null : (
          <Box
            className={[styles.drumDigits, styles.blurredDigits[motionBlur], styles.blurredOpacity[blur]]}
            left='none'
            position='absolute'
            right='none'
            tagName='span'
          />
        )}
      </Box>
    </Box>
  );
}

function NumberValue({ motionBlur, number }: { motionBlur: ReadoutMotionBlur; number: ReadoutNumber }) {
  const characters = [...(number.zeros + number.digits)];
  const digits = characters.filter(character => /\d/.test(character)).join('');
  let digitsSeen = 0;

  return (
    <>
      {number.sign}
      {characters.map((character, index) => {
        const dim = index < number.zeros.length;
        const place = characters.length - index;

        if (!/\d/.test(character)) {
          return (
            <Box className={dim ? styles.zeros : undefined} key={`mark-${place}`} tagName='span'>
              {character}
            </Box>
          );
        }

        digitsSeen += 1;

        return (
          <Drum count={Number(digits.slice(0, digitsSeen))} dim={dim} key={`digit-${place}`} motionBlur={motionBlur} />
        );
      })}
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
 * gets the whole width, and the value sits at the bottom, so a row of readouts lines up; in a wide,
 * low cell the label moves to its left. Digits roll into place on drums (0018).
 */
export function Readout({
  boxed = false,
  characters,
  label,
  motionBlur = 'none',
  state = 'normal',
  unit,
  value
}: ReadoutProps) {
  const size = Math.max(characters ?? 0, lengthOf(value), 1);
  const kind = value === null || typeof value === 'object' ? 'number' : 'text';

  return (
    <Frame
      className={styles.readout}
      data-boxed={boxed}
      data-state={state}
      display='flex'
      justifyContent='space-between'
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
          <NumberValue motionBlur={motionBlur} number={value} />
        )}
      </Box>
    </Frame>
  );
}
