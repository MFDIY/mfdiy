import type { SignalValues } from '@mfdiy/schema';

/** How long the scripted flight lasts before it starts again, in seconds. */
export const FLIGHT_SECONDS = 40;

type Key = readonly [seconds: number, value: number];

/*
 * A short flight, told in keys: take off, a hard turn (G-force warns), into NAV, the front shield
 * takes fire (warning), quantum fuel runs low and then critical, back to SCM, decouple, land and
 * refuel. Every alert the hero shows comes from the signals' own default alerts.
 */
const speed: Key[] = [
  [0, 0],
  [2, 0],
  [8, 212],
  [12, 188],
  [15, 212],
  [22, 1186],
  [26, 1152],
  [29, 214],
  [33, 168],
  [36.5, 24],
  [38, 0]
];
const gForce: Key[] = [
  [0, 1],
  [5, 1.6],
  [10, 2.4],
  [12, 5.2],
  [13, 7.8],
  [14.5, 2.2],
  [17, 1.1],
  [26, 1.2],
  [27.5, 3.4],
  [29, 1.4],
  [34, 1.9],
  [37, 1]
];
const hydrogen: Key[] = [
  [0, 88],
  [36, 61],
  [38, 61],
  [40, 88]
];
const quantum: Key[] = [
  [0, 38],
  [6, 35],
  [20, 12],
  [24, 8],
  [28, 8],
  [33, 27],
  [40, 38]
];
const shieldFront: Key[] = [
  [0, 100],
  [17, 100],
  [19, 54],
  [21, 19],
  [23, 22],
  [30, 88],
  [33, 100]
];
const hull: Key[] = [
  [0, 100],
  [19, 100],
  [21, 91],
  [37, 91],
  [39.5, 100]
];

/** The value at `t` between keys, eased in and out so every change starts and ends gently. */
function along(keys: readonly Key[], t: number): number {
  const next = keys.findIndex(([at]) => at > t);

  if (next <= 0) {
    return (next === 0 ? keys[0] : keys.at(-1))?.[1] ?? 0;
  }

  const [from, start] = keys[next - 1]!;
  const [to, end] = keys[next]!;
  const share = (t - from) / (to - from);

  return start + (end - start) * share * share * (3 - 2 * share);
}

/** A small, repeatable wobble, as a value from the game never holds perfectly still. */
function wobble(t: number, size: number): number {
  return size * (0.6 * Math.sin(t * 5.3) + 0.4 * Math.sin(t * 2.1 + 1));
}

/** Every signal the hero shows, `seconds` into the flight; it loops every `FLIGHT_SECONDS`. */
export function flightAt(seconds: number): SignalValues {
  const t = ((seconds % FLIGHT_SECONDS) + FLIGHT_SECONDS) % FLIGHT_SECONDS;
  const flying = t > 2 && t < 37;

  return {
    'flight.g-force': along(gForce, t) + wobble(t * 1.7, 0.06),
    'flight.master-mode': t >= 15 && t < 28 ? 'nav' : 'scm',
    'flight.speed': Math.max(0, along(speed, t) + (flying ? wobble(t, 1.2) : 0)),
    'fuel.hydrogen': along(hydrogen, t),
    'fuel.quantum': along(quantum, t),
    hull: along(hull, t),
    'ifcs.decoupled': t >= 29 && t < 33,
    'ifcs.esp': true,
    'ifcs.g-safe': t < 12 || t >= 15,
    'shields.front': along(shieldFront, t) + (t > 18 && t < 30 ? wobble(t * 2, 0.8) : 0),
    'vehicle.gear-down': t < 3.5 || t >= 35
  };
}
