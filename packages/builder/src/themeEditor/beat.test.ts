import { describe, expect, it } from 'vitest';

import { fadeIsIdle, fadeRoom, withBeatKept } from './beat.js';

describe('withBeatKept', () => {
  it('lowers a fade that no longer fits beside its steps on', () => {
    expect(withBeatKept('blink.on', '10', { 'blink.fade': '4' })).toEqual([
      ['blink.on', '10'],
      ['blink.fade', '2']
    ]);
  });

  it('leaves a fade that still fits', () => {
    expect(withBeatKept('blink.on', '3', { 'blink.fade': '9' })).toEqual([['blink.on', '3']]);
  });

  it("gives a widget's fade a value of its own when the one it follows no longer fits its steps on", () => {
    expect(withBeatKept('readout.blink.on', '11', { 'blink.fade': '4', 'blink.on': '6' })).toEqual([
      ['readout.blink.on', '11'],
      ['readout.blink.fade', '1']
    ]);
  });
});

describe('fadeRoom and fadeIsIdle', () => {
  it('lets a fade take only what its steps on leave, and idles it at 0 on', () => {
    expect(fadeRoom('blink.fade', { 'blink.on': '10' })).toBe(2);
    expect(fadeIsIdle('blink.fade', { 'blink.on': '0' })).toBe(true);
    expect(fadeIsIdle('readout.blink.fade', { 'blink.on': '10' })).toBe(false);
    expect(fadeIsIdle('blink.on', { 'blink.on': '0' })).toBe(false);
  });
});
