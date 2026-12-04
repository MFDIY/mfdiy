import type { SignalValues } from '@mfdiy/schema';

import { along, jitter, type Key } from './curves.js';

/** How long the Flight page's scripted flight lasts before it starts again, in seconds. */
export const FLIGHT_SECONDS = 60;

/** When the ship lifts off and when it touches down, in seconds. */
export const TAKE_OFF = 3;
export const TOUCHDOWN = 55;

/** When boost is used and how long it lasts, in seconds. */
export const BOOST_START = 14;
export const BOOST_SECONDS = 10;

/** The approach: decoupled from here until touchdown, and the gear down a moment later. */
export const APPROACH = 45;
export const GEAR_DOWN = 48;

/** When the landing gear comes up after take-off. */
export const GEAR_UP = 7;

/*
 * An SCM hop, in keys: lift off and creep up to speed, boost through a turn (all of it in 10 s, past
 * 7 g) to 670 m/s, reached after 8 s, drift back down to SCM's 420 m/s, pushing over twice (below 0 g), approach decoupled with the gear down, land and refuel.
 */
const speed: Key[] = [
  [0, 0],
  [TAKE_OFF, 0],
  [5, 10],
  [8, 80],
  [11, 220],
  [BOOST_START, 370],
  [16, 490],
  [19, 615],
  [BOOST_START + 8, 670],
  [BOOST_START + BOOST_SECONDS, 670],
  [30, 590],
  [36, 500],
  [41, 440],
  [43, 425],
  [46, 340],
  [49, 190],
  [52, 65],
  [54, 10],
  [TOUCHDOWN, 0],
  [FLIGHT_SECONDS, 0]
];

const hydrogen: Key[] = [
  [0, 100],
  [TAKE_OFF, 100],
  [BOOST_START, 92],
  [BOOST_START + BOOST_SECONDS, 74],
  [APPROACH, 61],
  [TOUCHDOWN, 55],
  [57, 55],
  [59.5, 100],
  [FLIGHT_SECONDS, 100]
];

/** Boosting through a turn pulls past 7 g, for as long as boost lasts. */
const boostPull: Key[] = [
  [BOOST_START - 0.4, 0],
  [BOOST_START + 0.4, 7.4],
  [BOOST_START + 5, 7.9],
  [BOOST_START + BOOST_SECONDS - 0.4, 7.4],
  [BOOST_START + BOOST_SECONDS + 0.3, 0]
];

/** When the pilot pushes the nose over, hard enough to warn, and again more gently. */
export const MANOEUVRE = 32;

/** Pushing over: sudden dips in G-force, below zero, on top of what speeding up or slowing down takes. */
const pushOver: Key[] = [
  [MANOEUVRE - 0.5, 0],
  [MANOEUVRE, -5.4],
  [MANOEUVRE + 0.6, -5.2],
  [MANOEUVRE + 1.2, 0],
  [MANOEUVRE + 5, 0],
  [MANOEUVRE + 5.4, -3.1],
  [MANOEUVRE + 5.9, 0]
];

/** Boost: full until it's used, empty 10 s later, then recharging after a pause, full again by the loop's end. */
function boostAt(t: number): number {
  const used = t - BOOST_START;
  const recharging = t - (BOOST_START + BOOST_SECONDS + 2);

  if (used < 0) {
    return 100;
  }

  if (used < BOOST_SECONDS) {
    return 100 * (1 - used / BOOST_SECONDS);
  }

  return Math.min(100, Math.max(0, (100 * recharging) / (FLIGHT_SECONDS - 2 - (BOOST_START + BOOST_SECONDS + 2))));
}

/** The ship's speed without the game's jitter, for the G-force it takes. */
function speedAt(t: number): number {
  return along(speed, t);
}

/** G-force from how hard the ship speeds up or slows down, on top of the planet's 1 g, or the boost's turn. */
function gForceAt(t: number): number {
  const step = 0.05;
  const acceleration = (speedAt(t + step) - speedAt(t - step)) / (2 * step);

  return Math.max(Math.hypot(1, acceleration / 9.81), along(boostPull, t)) + along(pushOver, t);
}

/** The Flight page's signals, `seconds` into its flight; it loops every `FLIGHT_SECONDS`. */
export function flightAt(seconds: number): SignalValues {
  const t = ((seconds % FLIGHT_SECONDS) + FLIGHT_SECONDS) % FLIGHT_SECONDS;
  const flying = t > TAKE_OFF && t < TOUCHDOWN;

  return {
    'flight.boost': boostAt(t),
    'flight.g-force': gForceAt(t) + (flying ? jitter(t, 0.04) : 0),
    'flight.speed': Math.max(0, speedAt(t) + (flying ? jitter(t * 1.3, 1.6) : 0)),
    'fuel.hydrogen': Math.min(100, along(hydrogen, t)),
    'ifcs.decoupled': t >= APPROACH && t < TOUCHDOWN,
    'vehicle.gear-down': t < GEAR_UP || t >= GEAR_DOWN
  };
}
