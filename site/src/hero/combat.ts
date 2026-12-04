import type { SignalValues } from '@mfdiy/schema';

import { jitter } from './curves.js';

/** How long the Combat page's fight lasts before it starts again, in seconds. */
export const COMBAT_SECONDS = 56;

/** How often the fight is worked out: as often as the game sends a frame. */
const STEP = 0.05;

/** Bursts of our guns, from and to, in seconds. */
export const BURSTS: readonly (readonly [number, number])[] = [
  [2, 6],
  [10, 15],
  [19, 27],
  [33, 38]
];

/** Our missiles fired, when and how many. */
export const LAUNCHES: readonly (readonly [number, number])[] = [
  [7, 2],
  [17, 2],
  [29, 1],
  [36, 1]
];

/** Enemy missiles hitting us, mostly in the rear, each incoming (locked on) this long before. */
export const HITS = [9, 16.5, 24, 31, 37, 42.5];
export const LOCK_SECONDS = 2.5;

/** Enemy guns raking us, from and to, in seconds. */
const RAKES: readonly (readonly [number, number])[] = [
  [12, 15],
  [26, 30],
  [33, 36],
  [39, 42]
];

/** When the fight is over, and when the ship is repaired and rearmed, ready to start again. */
export const FIGHT_ENDS = 46;
const REARMED = 54;

const MISSILE_DAMAGE = 40;
const REAR_SHARE = 0.75;
const RAKE_DAMAGE = 2.5;
const SHIELD_REGEN = 1;
const REGEN_DELAY = 4;
/** Ballistic rounds: a full load, and how fast a burst spends them. */
const ROUNDS = 1850;
const ROUNDS_PER_SECOND = 55;
const MISSILES = 8;
const COOL = 30;

type State = {
  ammo: number;
  cooler1: number;
  cooler2: number;
  front: number;
  frontHit: number;
  hull: number;
  missiles: number;
  rear: number;
  rearHit: number;
};

const start: State = {
  ammo: ROUNDS,
  cooler1: COOL,
  cooler2: COOL,
  front: 100,
  frontHit: -Infinity,
  hull: 100,
  missiles: MISSILES,
  rear: 100,
  rearHit: -Infinity
};

const within = (spans: readonly (readonly [number, number])[], t: number) =>
  spans.some(([from, to]) => t >= from && t < to);

/** Takes damage on a shield face, spilling what it can't hold onto the hull. */
function hit(state: State, face: 'front' | 'rear', damage: number, t: number) {
  const held = Math.min(state[face], damage);

  state[face] -= held;
  state.hull = Math.max(0, state.hull - (damage - held));
  state[face === 'front' ? 'frontHit' : 'rearHit'] = t;
}

/** The fight, worked out a frame at a time, from a ship fully armed to one repaired and rearmed. */
function fight(): State[] {
  const frames: State[] = [];
  const state = { ...start };
  let ended: State | undefined;

  for (let frame = 0; frame * STEP < COMBAT_SECONDS; frame++) {
    const t = frame * STEP;
    const firing = within(BURSTS, t);

    if (t < FIGHT_ENDS) {
      if (firing) {
        state.ammo = Math.max(0, state.ammo - ROUNDS_PER_SECOND * STEP);
      }

      state.cooler1 += ((firing ? 6.9 : 0) - 0.09 * (state.cooler1 - COOL)) * STEP;
      state.cooler2 += ((firing ? 9.4 : 0) - 0.08 * (state.cooler2 - COOL)) * STEP;

      for (const [at, count] of LAUNCHES) {
        if (t >= at && t - STEP < at) {
          state.missiles -= count;
        }
      }

      for (const at of HITS) {
        if (t >= at && t - STEP < at) {
          hit(state, 'rear', MISSILE_DAMAGE * REAR_SHARE, t);
          hit(state, 'front', MISSILE_DAMAGE * (1 - REAR_SHARE), t);
        }
      }

      if (within(RAKES, t)) {
        hit(state, 'front', RAKE_DAMAGE * STEP, t);

        if (state.rear === 0) {
          state.hull = Math.max(0, state.hull - RAKE_DAMAGE * STEP);
        }
      }

      for (const face of ['front', 'rear'] as const) {
        if (t - state[face === 'front' ? 'frontHit' : 'rearHit'] > REGEN_DELAY) {
          state[face] = Math.min(100, state[face] + SHIELD_REGEN * STEP);
        }
      }

      frames.push({ ...state });
    } else {
      ended ??= { ...state };

      const share = Math.min(1, (t - FIGHT_ENDS) / (REARMED - FIGHT_ENDS));
      const eased = share * share * (3 - 2 * share);
      const towards = (key: keyof State) => ended![key] + (start[key] - ended![key]) * eased;

      frames.push({
        ...state,
        ammo: towards('ammo'),
        cooler1: towards('cooler1'),
        cooler2: towards('cooler2'),
        front: towards('front'),
        hull: towards('hull'),
        missiles: share < 0.5 ? ended.missiles : MISSILES,
        rear: towards('rear')
      });
    }
  }

  return frames;
}

const frames = fight();

/** The Combat page's signals, `seconds` into its fight; it loops every `COMBAT_SECONDS`. */
export function combatAt(seconds: number): SignalValues {
  const t = ((seconds % COMBAT_SECONDS) + COMBAT_SECONDS) % COMBAT_SECONDS;
  const index = Math.min(Math.floor(t / STEP), frames.length - 1);
  const state = frames[index]!;
  const firing = within(BURSTS, t) && t < FIGHT_ENDS;

  return {
    'combat.incoming-missiles': HITS.filter(at => t >= at - LOCK_SECONDS && t < at).length,
    'coolers.1.temperature': Math.min(120, state.cooler1 + jitter(t, firing ? 0.6 : 0.2)),
    'coolers.2.temperature': Math.min(120, state.cooler2 + jitter(t * 1.1 + 3, firing ? 0.6 : 0.2)),
    hull: state.hull,
    'shields.front': state.front,
    'shields.rear': state.rear,
    'weapons.ammo': Math.round(state.ammo),
    'weapons.missiles': state.missiles
  };
}
