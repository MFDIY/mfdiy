import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { memo, useRef, useState, type TransitionEvent } from 'react';

import * as styles from './Digits.css.js';
import { drumLines, drumReach, type BlurLevel } from './Digits.css.js';
import { FRACTION_SCALE } from './sizes.js';
import { TRANSITION_MS } from './styleHelpers.js';

/**
 * A number split for display: its sign, the leading zeros drawn dim, then the whole digits that count
 * (design/numbers.md), and its decimals, without the separator, as `Digits` sets them apart.
 */
export type ReadoutNumber = {
  digits: string;
  fraction: string;
  sign: string;
  value: number;
  zeros: string;
};

/**
 * How many characters wide a number is drawn, its decimals counting `FRACTION_SCALE` each, so a
 * widget sizes its digits to fill the width it has.
 */
export function numberWidth(number: ReadoutNumber): number {
  return (number.sign + number.zeros + number.digits).length + number.fraction.length * FRACTION_SCALE;
}

const DRUM_TEXT = Array.from({ length: drumLines }, (_, index) => (10 - (index % 10)) % 10).join(' ');
/** How long a roll takes, in seconds: the same on every MFD (`TRANSITION_MS`, ADR-0010). */
const ROLL_SECONDS = TRANSITION_MS / 1000;
/**
 * A ratchet, like steady numbers': a drum that keeps rolling the way it went blurs by its speed, but
 * one that turns back blurs only past this many digits, as a digit jittering between two values turns
 * back and barely moves, however often it changes.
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
 * One digit on a drum: it rolls through the digits between, from wherever it is, so a fast number
 * still passes every digit on its way. Unlike an odometer's, a rising number rolls down, so it looks
 * like it rises. The strip counts down from 0 to 1, over and over, and moves in whole turns, so it
 * covers the drum however far it lags behind. With motion blur, a copy of 0–9 blurred only vertically
 * shows over the digits by how fast the drum rolls, and fades as it stops. With reduced motion,
 * nothing rolls or blurs.
 *
 * Don't slide changed digits in and out, which teleports them at speed, nor blur with a CSS filter,
 * which blurs every way, or with text shadows, which halve the frame rate.
 */
const Drum = memo(function Drum({ count, dim }: { count: number; dim: boolean }) {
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

  const end = Math.ceil((drum.position + drumReach) / 10) * 10;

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
          [styles.offset]: String(end),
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
        <Box
          className={[styles.drumDigits, styles.blurredDigits, styles.blurredOpacity[drum.blur]]}
          left='none'
          position='absolute'
          right='none'
          tagName='span'
        />
      </Box>
    </Box>
  );
});

/**
 * A number's digits on drums, its leading zeros dim (design/numbers.md), as the Readout and the Bar
 * show them. Its decimals follow its whole digits without a separator, smaller (`fraction`), so they
 * read as the least of the number. Inherits its size and colour; it's as wide as `numberWidth`
 * characters.
 */
export function Digits({ number }: { number: ReadoutNumber }) {
  const whole = [...(number.zeros + number.digits)];
  const digits = [...whole, ...number.fraction].filter(character => /\d/.test(character)).join('');
  const places = whole.length + number.fraction.length;
  let digitsSeen = 0;

  function drum(character: string, index: number, dim: boolean) {
    const place = places - index;

    if (!/\d/.test(character)) {
      return (
        <Box className={dim ? styles.zeros : undefined} key={`mark-${place}`} tagName='span'>
          {character}
        </Box>
      );
    }

    digitsSeen += 1;

    return <Drum count={Number(digits.slice(0, digitsSeen))} dim={dim} key={`digit-${place}`} />;
  }

  return (
    <>
      {number.sign}
      {whole.map((character, index) => drum(character, index, index < number.zeros.length))}
      {number.fraction ? (
        <Box className={styles.fraction} display='inline-flex' tagName='span'>
          {[...number.fraction].map((character, index) => drum(character, whole.length + index, false))}
        </Box>
      ) : null}
    </>
  );
}

/**
 * A number with no value yet: a dim dash in each place, smaller in its decimals' places as `Digits`
 * draws them, so nothing jumps when a value arrives. `width` is the number's, in characters
 * (`numberWidth`).
 */
export function Dashes({ decimals = 0, width }: { decimals?: number | undefined; width: number }) {
  const whole = Math.max(decimals > 0 ? 0 : 1, Math.round(width - decimals * FRACTION_SCALE));

  return (
    <>
      {whole > 0 ? (
        <Box className={styles.zeros} tagName='span'>
          {'-'.repeat(whole)}
        </Box>
      ) : null}
      {decimals > 0 ? (
        <Box className={[styles.zeros, styles.fraction]} tagName='span'>
          {'-'.repeat(decimals)}
        </Box>
      ) : null}
    </>
  );
}
