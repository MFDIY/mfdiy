import { resolveToken, type TokenName } from '@mfdiy/schema';

import { mfdiy } from './mfdiy.js';

/*
 * The builder interface's tokens (ADR-0005). Shared names (`surface`, `text.dim`, `status.critical`,
 * …) mean the same as in MFD themes and are resolved from the `mfdiy` theme along the same fallback
 * chains, once, at build time, as `mfdiy` never changes. The rest are private to the interface: interaction states, spacing,
 * sizes and the editing overlay. None of them can be changed by a user's theme.
 */

const shared = (name: TokenName): string => {
  const value = resolveToken(name, mfdiy);

  if (value === undefined) {
    throw new Error(`The mfdiy theme has no value for ${name}.`);
  }

  return value;
};

/** Appends an alpha channel to a `#rrggbb` colour. */
const alpha = (hex: string, amount: string) => `${hex}${amount}`;

/** Editing controls look the same on every MFD theme, so they stand out from any of them (design/brand.md). */
const EDIT = '#4db8ff';

export const chromeTokens = {
  /* Colours: shared meaning */
  surface: shared('surface'),
  text: shared('text'),
  'text.dim': shared('text.dim'),
  'text.faint': shared('text.faint'),
  line: shared('line'),
  accent: shared('accent'),
  'status.warning': shared('status.warning'),
  'status.critical': shared('status.critical'),
  'status.critical.text': shared('status.critical.text'),

  /* Colours: the interface only */
  'surface.raised': mfdiy['neutral.2'],
  'accent.text': mfdiy['neutral.1'],
  backdrop: alpha(mfdiy['neutral.1'], 'cc'),
  'line.strong': mfdiy['neutral.5'],
  'line.bright': mfdiy['neutral.6'],
  'accent.hover': mfdiy['accent.9'],
  'accent.pressed': mfdiy['neutral.8'],
  hover: alpha(mfdiy['accent.8'], '14'),
  pressed: alpha(mfdiy['accent.8'], '33'),
  focus: mfdiy['accent.8'],
  'critical.hover': alpha(mfdiy['critical.8'], '1a'),
  'critical.pressed': alpha(mfdiy['critical.8'], '33'),

  /* Editing overlay on the canvas */
  'canvas.edit': EDIT,
  'canvas.ghost': alpha(EDIT, '40'),
  'canvas.overlap': mfdiy['critical.8'],
  'canvas.overlap.fill': alpha(mfdiy['critical.8'], '73'),
  'canvas.shared.fill': alpha(mfdiy['neutral.7'], '66'),
  'canvas.cross': alpha(mfdiy['neutral.7'], '66'),
  'canvas.halo': '0 0 0 1px #000b',
  /**
   * The selection, its marching ants and its handles: light over dark, so one of them shows on any
   * theme (design/brand.md).
   */
  'canvas.selection.dark': '#000000',
  'canvas.selection.light': '#ffffff',

  /* Type */
  font: `"${mfdiy['font.text']}", ui-monospace, monospace`,
  'font.stretch': '87.5%',
  'font.size.label': '10.5px',
  'font.size.body': '12px',
  'font.size.value': '13px',
  'font.size.heading': '15px',
  /** The landing page's headline, the one size larger than a heading (`site/`). */
  'font.size.display': '34px',
  'font.weight.regular': '400',
  'font.weight.bold': '600',
  'tracking.label': mfdiy['label.tracking'],
  'line-height.body': '1.5',
  'line-height.heading': '1.2',

  /* Spacing and sizes */
  'spacing.1x': '3px',
  'spacing.2x': '5px',
  'spacing.3x': '8px',
  'spacing.4x': '13px',
  'spacing.5x': '21px',
  'spacing.6x': '34px',
  'spacing.7x': '55px',
  'spacing.8x': '89px',
  'spacing.none': '0px',
  /** The one height every control shares (buttons, fields, …), so they always line up (design/controls.md). */
  'size.control': '32px',
  'size.canvas.handle': '24px',
  /** A side panel beside the canvas, such as the widget library (builder/panels-and-sheets.md). */
  'size.panel': '280px',
  /**
   * A page in one column, padding included, as wide as the narrowest phone, so it's laid out the same
   * on every device (themes/theme-editor.md).
   */
  'size.column': '320px',
  /** Two such columns side by side, where they fit (themes/theme-editor.md). */
  'size.columns': '640px',
  /** The widest the landing page's content gets (`site/`). */
  'size.page': '1120px',
  /** The widest a tab gets; a longer name is cut short with an ellipsis. */
  'size.tab': '110px',
  'border.hairline': '1px',
  'border.edit': '2px',
  'focus.width': '1px',
  'focus.offset': '2px',

  /* Motion */
  'duration.click': '60ms',
  'duration.short': '150ms',
  'duration.long': '300ms'
} as const;

export type ChromeTokenName = keyof typeof chromeTokens;

/** On touch screens every control is at least a fingertip in size (ADR-0021). */
export const coarsePointerTokens = {
  'size.control': '44px',
  'size.canvas.handle': '44px'
} as const satisfies Partial<Record<ChromeTokenName, string>>;
