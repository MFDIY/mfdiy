import { createVar, keyframes, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { outline, radius } from './shared.css.js';
import { cells, glow, transition, TRANSITION } from './styleHelpers.js';

const thickness = token('corner.width');
const corner = `calc(${cells(0.64)} + ${thickness})`;
const room = `calc(${thickness} + ${token('corner.gap')})`;
const color = token('press.cue');
const pending = token('press.pending');
/**
 * The corner box's radius: around the widget at the same distance where the widget is round, but
 * never rounder than twice the widget, so a nearly square one keeps nearly square corners.
 */
const outer = `min(2 * ${radius}, ${radius} + ${room})`;
const arm = `calc(${corner} + ${radius})`;

/** How long the game's answer shows: fading out when accepted, pulsing three times when refused. */
const answer = '1200ms';

/** Where the tap landed, inside the tap layer. */
export const tapX = createVar();
export const tapY = createVar();

const angle = createVar({ syntax: '<angle>', inherits: false, initialValue: '0deg' });

const spin = keyframes({ to: { vars: { [angle]: '360deg' } } });
const spread = keyframes({
  from: { opacity: 0.35, transform: 'translate(-50%, -50%) scale(0)' },
  to: { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }
});

/** One pulse of the answer's rim; its end, or `hold`'s with reduced motion, ends a refusal shown without asking the game. */
export const pulse = keyframes({ '50%': { opacity: 0.25 } });
export const hold = keyframes({ to: { opacity: 1 } });

const fadeOut = keyframes({ from: { opacity: 1 }, to: { opacity: 0 } });

/**
 * Room around every widget, pressable or not, so they line up: the outermost box of a widget, where
 * a pressable one draws its corners, with air between them and the widget (widgets/pressing.md).
 */
export const cornerBox = style({
  vars: { [outline]: token('border.width'), [radius]: token('radius') },
  padding: room
});

export const pressable = style({
  appearance: 'none',
  backgroundColor: 'transparent',
  border: 'none',
  color: 'inherit',
  display: 'block',
  font: 'inherit',
  textAlign: 'inherit',
  WebkitTapHighlightColor: 'transparent',
  WebkitUserSelect: 'none',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${token('accent')}`,
      outlineOffset: '2px'
    }
  }
});

/**
 * The corners: hidden while a rim shows the game's answer, and while the action can't be used. They
 * follow the widget's roundness, as the rim does.
 */
export const cue = style({
  border: `${thickness} solid ${color}`,
  borderRadius: outer,
  mask: ['top left', 'top right', 'bottom left', 'bottom right']
    .map(place => `linear-gradient(#000 0 0) ${place} / ${arm} ${arm} no-repeat`)
    .join(', '),
  transition: transition('opacity'),

  selectors: {
    [`${pressable}[data-rim] &, ${pressable}[aria-disabled="true"] &`]: { opacity: 0 },
    [`${pressable}[data-rim="pending"] &`]: { transitionDelay: '150ms' }
  }
});

const rim = style({
  borderRadius: outer,
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
  opacity: 0,
  padding: thickness,
  transition: transition('opacity'),

  selectors: {
    [`${pressable}[data-frozen][data-rim] &`]: { animationPlayState: 'paused' }
  }
});

/**
 * Waiting for the game: two lights chasing around the rim, shown only after a moment, so the usual
 * quick answer doesn't flash.
 */
export const waiting = style([
  rim,
  {
    background: `conic-gradient(from ${angle}, transparent 0deg 30deg, ${pending} 100deg, transparent 180deg 210deg, ${pending} 280deg, transparent 360deg)`,

    selectors: {
      [`${pressable}[data-rim="pending"] &`]: {
        animation: `${spin} 2.6s linear infinite`,
        opacity: 1,
        transitionDelay: '150ms'
      }
    },

    '@media': {
      '(prefers-reduced-motion: reduce)': {
        background: pending,

        selectors: {
          [`${pressable}[data-rim="pending"] &`]: { animation: 'none' }
        }
      }
    }
  }
]);

/** Accepted: the rim turns solid and fades out. */
export const accepted = style([
  rim,
  {
    backgroundColor: token('press.accepted'),
    filter: `drop-shadow(${glow(token('press.accepted'), token('press.glow'))})`,

    selectors: {
      [`${pressable}[data-rim="accepted"] &`]: { animation: `${fadeOut} ${answer} ease-in forwards`, opacity: 1 }
    },

    '@media': {
      '(prefers-reduced-motion: reduce)': {
        selectors: {
          [`${pressable}[data-rim="accepted"] &`]: { animation: 'none' }
        }
      }
    }
  }
]);

/** Refused: the rim turns solid critical and pulses three times in the time accepted takes to fade. */
export const refused = style([
  rim,
  {
    backgroundColor: token('press.failed'),
    filter: `drop-shadow(${glow(token('press.failed'), token('press.glow'))})`,

    selectors: {
      [`${pressable}[data-rim="refused"] &`]: {
        animation: `${pulse} calc(${answer} / 3) ease-in-out 3`,
        opacity: 1
      }
    },

    '@media': {
      '(prefers-reduced-motion: reduce)': {
        selectors: {
          [`${pressable}[data-rim="refused"] &`]: { animation: `${hold} ${answer}` }
        }
      }
    }
  }
]);

/** The tap feedback's layer: the widget's content box, which clips it (widgets/pressing.md). */
export const tapLayer = style({
  borderRadius: `max(0px, ${radius} - ${outline})`,
  inset: `calc(${room} + ${outline})`,
  overflow: 'hidden'
});

export const tap = style({
  animation: `${spread} calc(${TRANSITION} * 2) ease-out forwards`,
  aspectRatio: '1',
  backgroundColor: token('press.ripple'),
  borderRadius: '50%',
  left: tapX,
  top: tapY,
  width: '300cqmax',

  '@media': {
    '(prefers-reduced-motion: reduce)': { display: 'none' }
  }
});

/** A ripple held still, partway spread (`ripple`): it doesn't move, so it shows with reduced motion too. */
export const heldTap = style({
  animation: 'none',
  opacity: 0.3,
  transform: 'translate(-50%, -50%) scale(0.12)',

  '@media': {
    '(prefers-reduced-motion: reduce)': { display: 'block' }
  }
});
