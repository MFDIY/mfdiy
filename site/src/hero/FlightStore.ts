import type { SignalValue, SignalValues } from '@mfdiy/schema';

import { HISTORY_SECONDS, SignalHistory } from '@mfdiy/instruments';

import { combatAt } from './combat.js';
import { flightAt } from './flight.js';

/** As often as the game sends a frame: about 20 times a second. */
const TICK_MS = 50;

/** Where the flight starts, in seconds: just off the pad, so the hero moves from the first frame. */
const START_SECONDS = 5;

/**
 * The hero's telemetry: the Flight page's scripted flight and the Combat page's fight, each on a loop of its own, played at the game's rate, with each number's history
 * recorded as the app's `TelemetryStore` does, and the history before the start filled in, so the
 * widgets' history is there from the first frame.
 */
export class FlightStore {
  #elapsed: number;
  #histories = new Map<string, SignalHistory>();
  #last = 0;
  #listeners = new Set<() => void>();
  #timer: ReturnType<typeof setInterval> | undefined;
  #values: SignalValues;
  #version = 0;

  /** Starts the flight at `start` seconds, just off the pad unless given. */
  constructor(start = START_SECONDS, now = performance.now()) {
    const steps = Math.floor((HISTORY_SECONDS * 1000) / TICK_MS);

    this.#elapsed = start;

    for (let step = steps; step > 0; step--) {
      this.#record(start - (step * TICK_MS) / 1000, now - step * TICK_MS);
    }

    this.#values = this.#record(start, now);
  }

  /** The number's recorded history, for widgets that show one (0018). */
  history(signal: string): SignalHistory | undefined {
    return this.#histories.get(signal);
  }

  /** Plays the flight on, from where it stopped. */
  play() {
    if (this.#timer === undefined) {
      this.#last = performance.now();
      this.#timer = setInterval(() => this.#tick(), TICK_MS);
    }
  }

  /** Stops the flight, as the hero goes. */
  stop() {
    clearInterval(this.#timer);
    this.#timer = undefined;
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  };

  /** Changes on every frame, for `useSyncExternalStore`. */
  version = () => this.#version;

  value(signal: string): SignalValue {
    return this.#values[signal] ?? null;
  }

  #record(seconds: number, time: number): SignalValues {
    const values = { ...flightAt(seconds), ...combatAt(seconds) };

    for (const [signal, value] of Object.entries(values)) {
      if (typeof value === 'number') {
        let history = this.#histories.get(signal);

        if (!history) {
          history = new SignalHistory();
          this.#histories.set(signal, history);
        }

        history.push(time, value);
      }
    }

    return values;
  }

  #tick() {
    const now = performance.now();

    this.#elapsed += (now - this.#last) / 1000;
    this.#last = now;
    this.#values = this.#record(this.#elapsed, now);
    this.#version++;

    for (const listener of this.#listeners) {
      listener();
    }
  }
}
