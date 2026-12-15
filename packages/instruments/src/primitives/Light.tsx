import { useRef } from 'react';

import { Frame } from './Frame.js';
import { Legend } from './Legend.js';
import * as styles from './Light.css.js';
import { useBlink } from './useBlink.js';

export const lightStates = ['off', 'on', 'warning', 'critical'] as const;

export type LightState = (typeof lightStates)[number];

export const lightTints = ['on', 'warning', 'critical'] as const;

export type LightTint = (typeof lightTints)[number];

export type LightProps = {
  label: string;
  state: LightState;
  /**
   * The colour it lights in first, which it shows faintly while off: amber for a light that warns
   * (widgets/light.md).
   */
  tint?: LightTint | undefined;
};

/**
 * An annunciator light (widgets/light.md). Off, a dark lens with its legend faintly in the colour it
 * lights in first; lit, the legend and its rim glow in the light's colour, amber at warning; critical
 * fills it red, as on a Readout and a Bar, and each blink lights it red instead. A long legend goes
 * on two lines, then shrinks until it fits (`Legend`). Given an action, it's a lit push-button, like
 * in a cockpit, or a page button lit while its page is shown.
 */
export function Light({ label, state, tint = 'on' }: LightProps) {
  const frame = useRef<HTMLDivElement>(null);

  useBlink(frame, state === 'critical');

  return (
    <Frame
      alignItems='center'
      className={styles.light}
      data-state={state}
      data-tint={tint}
      display='flex'
      justifyContent='center'
      ref={frame}
      role='status'
    >
      <Legend text={label} />
    </Frame>
  );
}
