import type { PrimitiveTokenName } from '@mfdiy/schema';

/**
 * `mfdiy`: the project's own theme, used by the builder interface and the marketing pages
 * (design/brand.md). It is the brand, so it never changes with the user's MFD theme. Dark only.
 *
 * Panel white: the interface has no hue of its own. Warm white on near-black, and selection and
 * the primary action invert to solid white. Colour is kept for meaning (warning, critical) and for
 * the user's MFD. Scales were generated in OKLCH from pinned colours so steps stay distinct.
 */
export const mfdiy: Record<PrimitiveTokenName, string> = {
  'neutral.1': '#0b0b0a',
  'neutral.2': '#151413',
  'neutral.3': '#1f1e1c',
  'neutral.4': '#2a2926',
  'neutral.5': '#4a4843',
  'neutral.6': '#716d65',
  'neutral.7': '#9a958a',
  'neutral.8': '#c9c4b8',
  'neutral.9': '#ece8de',

  // The neutral scale with a brighter top, so selection is the brightest thing in the interface.
  'accent.1': '#0b0b0a',
  'accent.2': '#151413',
  'accent.3': '#1f1e1c',
  'accent.4': '#2a2926',
  'accent.5': '#4a4843',
  'accent.6': '#716d65',
  'accent.7': '#9a958a',
  'accent.8': '#f2eee4',
  'accent.9': '#ffffff',

  // Magenta, the cockpit's route colour. Not used by the interface yet.

  'warning.1': '#0d0601',
  'warning.2': '#1a0f02',
  'warning.3': '#2a1b05',
  'warning.4': '#3e290a',
  'warning.5': '#5c3e13',
  'warning.6': '#825a1f',
  'warning.7': '#b27d2f',
  'warning.8': '#ffb547',
  'warning.9': '#fee7cc',

  'critical.1': '#130301',
  'critical.2': '#240704',
  'critical.3': '#380e09',
  'critical.4': '#511811',
  'critical.5': '#75271d',
  'critical.6': '#a53b2d',
  'critical.7': '#e15340',
  'critical.8': '#ff5f4a',
  'critical.9': '#ffd9d3',

  'font.text': 'Martian Mono',
  'font.numeric': 'Martian Mono',
  'label.case': 'uppercase',
  'label.tracking': '0.14em',
  'bar.track.tint': '25%',
  'light.off.tint': '40%',
  'history.fill.tint': '35%',
  'light.fill': 'off',
  'warning.fill': 'off',
  // MFD lengths, in units (ADR-0009); the interface has its own sizes, in pixels.
  gap: '1.5cqmin',
  padding: '0.12',
  radius: '0',
  'border.width': '0.13cqmin',
  'corner.width': '0.26cqmin',
  'corner.gap': '0.39cqmin',
  glow: '1cqmin',
  'text.glow': '0',
  'blink.on': '10',
  'blink.fade': '0'
};
