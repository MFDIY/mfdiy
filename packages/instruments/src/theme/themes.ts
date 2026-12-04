import { THEME_SCHEMA_VERSION, type PrimitiveTokenName, type ProfileThemes, type Theme } from '@mfdiy/schema';

/** A value for every primitive token: what an MFD falls back to. Semantic and component tokens have none. */
export type PrimitiveTokenValues = Record<PrimitiveTokenName, string>;

/*
 * Scales were generated in OKLCH from a few pinned colours (the version 1 palette), so neighbouring
 * steps stay clearly distinct. Theme values are visual placeholders until the redesign.
 */

export const phosphor: PrimitiveTokenValues = {
  'neutral.1': '#050806',
  'neutral.2': '#0b180f',
  'neutral.3': '#122a1a',
  'neutral.4': '#183c26',
  'neutral.5': '#1e5032',
  'neutral.6': '#24653e',
  'neutral.7': '#2a7a4b',
  'neutral.8': '#72bb8d',
  'neutral.9': '#b9ffd3',

  'accent.1': '#030905',
  'accent.2': '#0f2017',
  'accent.3': '#19402c',
  'accent.4': '#246242',
  'accent.5': '#2e8758',
  'accent.6': '#3bad6f',
  'accent.7': '#49d685',
  'accent.8': '#59ff9c',
  'accent.9': '#bafece',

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
  'critical.9': '#ffe4df',

  'font.text': 'Martian Mono',
  'font.numeric': 'Martian Mono',
  'label.case': 'uppercase',
  'label.tracking': '0.12em',
  'bar.track.tint': '25%',
  'light.off.tint': '40%',
  'light.fill': 'off',
  gap: '1.5cqmin',
  padding: '0.12',
  radius: '0.1cqmin',
  'border.width': '0.13cqmin',
  'corner.width': '0.26cqmin',
  'corner.gap': '0.39cqmin',
  glow: '0.3cqmin',
  'blink.on': '10',
  'blink.fade': '0'
};

/** A standard theme: amber on a dark screen, Phosphor's shapes and red (0020). */
export const amberCrt: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Amber CRT',
  tokens: {
    'neutral.1': '#0d0802',
    'neutral.2': '#1c1303',
    'neutral.3': '#2d1e05',
    'neutral.4': '#3e2a07',
    'neutral.5': '#51360a',
    'neutral.6': '#65420e',
    'neutral.7': '#7a4f12',
    'neutral.8': '#bb915a',
    'neutral.9': '#ffd9a0',

    'accent.1': '#0c0602',
    'accent.2': '#24180a',
    'accent.3': '#442e14',
    'accent.4': '#66461e',
    'accent.5': '#8a6028',
    'accent.6': '#b07b33',
    'accent.7': '#d7983d',
    'accent.8': '#ffb547',
    'accent.9': '#fee7cc',

    'warning.1': '#0a0701',
    'warning.2': '#151103',
    'warning.3': '#241e08',
    'warning.4': '#352d0f',
    'warning.5': '#4f451a',
    'warning.6': '#716329',
    'warning.7': '#9c883b',
    'warning.8': '#ffe066',
    'warning.9': '#fff6d6',

    'critical.1': '#130301',
    'critical.2': '#240704',
    'critical.3': '#380e09',
    'critical.4': '#511811',
    'critical.5': '#75271d',
    'critical.6': '#a53b2d',
    'critical.7': '#e15340',
    'critical.8': '#ff5f4a',
    'critical.9': '#ffe4df',

    'font.text': 'Martian Mono',
    'font.numeric': 'Martian Mono',
    'label.case': 'uppercase',
    'label.tracking': '0.12em',
    'bar.track.tint': '25%',
    'light.off.tint': '40%',
    'light.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.1cqmin',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0.3cqmin',
    'blink.on': '10',
    'blink.fade': '0'
  }
};

/**
 * A standard light theme, inspired by e-ink (0020): black ink on warm paper, with colour only for
 * warning and critical, so they're the only colour on screen. E-ink reflects light rather than
 * giving it off, so nothing glows; a lit Light has a heavy ink rim instead (`light.rim.width`).
 * Its scales run dark from the paper (0022). Like every standard theme, it takes every colour from
 * its palette: leading zeros and history follow steps of their own, fainter than their defaults.
 */
export const paper: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Paper',
  tokens: {
    'neutral.1': '#e7e4dc',
    'neutral.2': '#d3cfc5',
    'neutral.3': '#bdb9ae',
    'neutral.4': '#a9a59b',
    'neutral.5': '#938f85',
    'neutral.6': '#7d796f',
    'neutral.7': '#5c5850',
    'neutral.8': '#3b3933',
    'neutral.9': '#1d1c19',

    'accent.1': '#f7f5f1',
    'accent.2': '#e4e2db',
    'accent.3': '#d3cfc5',
    'accent.4': '#c0bcb2',
    'accent.5': '#aeaaa0',
    'accent.6': '#9c988e',
    'accent.7': '#8a867c',
    'accent.8': '#1d1c19',
    'accent.9': '#000000',

    'warning.1': '#fff3e5',
    'warning.2': '#f1dfc8',
    'warning.3': '#e4caab',
    'warning.4': '#d6b690',
    'warning.5': '#c8a274',
    'warning.6': '#ba8f57',
    'warning.7': '#ab7c3b',
    'warning.8': '#8c5a00',
    'warning.9': '#412801',

    'critical.1': '#fef2f0',
    'critical.2': '#ffd7d1',
    'critical.3': '#febcb1',
    'critical.4': '#f8a295',
    'critical.5': '#ef897b',
    'critical.6': '#e47061',
    'critical.7': '#d85648',
    'critical.8': '#b3241b',
    'critical.9': '#5d0101',

    'font.text': 'Martian Mono',
    'font.numeric': 'Martian Mono',
    'label.case': 'uppercase',
    'label.tracking': '0.08em',
    'bar.track.tint': '25%',
    'light.off.tint': '30%',
    'light.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    'light.rim.width': '0.39cqmin',
    glow: '0',
    'blink.on': '10',
    'blink.fade': '0',

    history: 'neutral.6',
    zeros: 'neutral.3'
  }
};

/** A candidate for the flagship theme (0020, being chosen): a pale ice cyan on slate, in Saira. */
export const iceCandidate: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Ice',
  tokens: {
    'neutral.1': '#050c11',
    'neutral.2': '#0e1920',
    'neutral.3': '#1a2832',
    'neutral.4': '#263844',
    'neutral.5': '#354a58',
    'neutral.6': '#475d6b',
    'neutral.7': '#5d7382',
    'neutral.8': '#9eb1be',
    'neutral.9': '#e5f0f8',

    'accent.1': '#000a0b',
    'accent.2': '#041f21',
    'accent.3': '#0b363a',
    'accent.4': '#164f55',
    'accent.5': '#226a71',
    'accent.6': '#2e868e',
    'accent.7': '#3fa2ac',
    'accent.8': '#7de8f3',
    'accent.9': '#d8f5f8',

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
    'critical.9': '#ffe4df',

    'font.text': 'Saira',
    'font.numeric': 'Saira',
    'label.case': 'uppercase',
    'label.tracking': '0.1em',
    'bar.track.tint': '25%',
    'light.off.tint': '35%',
    'light.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.4cqmin',
    'border.width': '0.1cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0.5cqmin',
    'blink.on': '10',
    'blink.fade': '0'
  }
};

/** A candidate for the flagship theme (0020, being chosen): a deeper teal-cyan on a near-neutral grey, in Jost. */
export const tealCandidate: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Teal',
  tokens: {
    'neutral.1': '#050a0c',
    'neutral.2': '#0f171a',
    'neutral.3': '#1c272a',
    'neutral.4': '#29373b',
    'neutral.5': '#39494e',
    'neutral.6': '#4c5c61',
    'neutral.7': '#617278',
    'neutral.8': '#a2b1b6',
    'neutral.9': '#e8f0f3',

    'accent.1': '#000a09',
    'accent.2': '#001f1f',
    'accent.3': '#023736',
    'accent.4': '#045150',
    'accent.5': '#076d6b',
    'accent.6': '#0a8987',
    'accent.7': '#03a7a4',
    'accent.8': '#44ddd9',
    'accent.9': '#d3f7f5',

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
    'critical.9': '#ffe4df',

    'font.text': 'Jost',
    'font.numeric': 'Jost',
    'label.case': 'uppercase',
    'label.tracking': '0.14em',
    'bar.track.tint': '25%',
    'light.off.tint': '40%',
    'light.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.2cqmin',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0.3cqmin',
    'blink.on': '10',
    'blink.fade': '0'
  }
};

/** A candidate for the flagship theme (0020, being chosen): a cyan leaning blue on navy, in Barlow Condensed. */
export const skyCandidate: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Sky',
  tokens: {
    'neutral.1': '#070e16',
    'neutral.2': '#111a26',
    'neutral.3': '#1d2938',
    'neutral.4': '#29384c',
    'neutral.5': '#384a61',
    'neutral.6': '#495c74',
    'neutral.7': '#5e728a',
    'neutral.8': '#9fb0c5',
    'neutral.9': '#e6effc',

    'accent.1': '#00090f',
    'accent.2': '#031d28',
    'accent.3': '#0a3444',
    'accent.4': '#154d63',
    'accent.5': '#216782',
    'accent.6': '#2d82a4',
    'accent.7': '#3d9ec5',
    'accent.8': '#63ccf8',
    'accent.9': '#daf3ff',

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
    'critical.9': '#ffe4df',

    'font.text': 'Barlow Condensed',
    'font.numeric': 'Barlow Condensed',
    'label.case': 'uppercase',
    'label.tracking': '0.08em',
    'bar.track.tint': '25%',
    'light.off.tint': '35%',
    'light.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.6cqmin',
    'border.width': '0.1cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0.6cqmin',
    'blink.on': '10',
    'blink.fade': '0'
  }
};

/** A theme a player can choose, by the id their choice is saved under (0027). */
export type ThemeOption = { id: string; theme: Theme };

/** The themes a player can choose from: the built-in ones, Phosphor first (0020). */
export const themeOptions: readonly ThemeOption[] = [
  { id: 'phosphor', theme: { schema: THEME_SCHEMA_VERSION, name: 'Phosphor', tokens: phosphor } },
  { id: 'amber-crt', theme: amberCrt },
  { id: 'paper', theme: paper },
  { id: 'ice', theme: iceCandidate },
  { id: 'teal', theme: tealCandidate },
  { id: 'sky', theme: skyCandidate }
];

export const builtInThemes: Theme[] = themeOptions.map(option => option.theme);

/** The theme every MFD wears unless the player chooses another (0027). */
export const defaultThemeOption = themeOptions[0]!;

/**
 * The theme with this id among `options` (the player's, from `useThemeOptions`; the built-in ones
 * by default), or `undefined` if there's none such, which counts as not chosen (0027).
 */
export function findThemeOption(
  id: string | undefined,
  options: readonly ThemeOption[] = themeOptions
): ThemeOption | undefined {
  return options.find(option => option.id === id);
}

/**
 * The theme a page wears (0027): its own, else its profile's, else the default, Phosphor. A theme
 * that no longer exists is skipped, so the next layer shows.
 */
export function shownTheme(
  themes: ProfileThemes | undefined,
  pageId: string,
  options: readonly ThemeOption[] = themeOptions
): ThemeOption {
  return (
    findThemeOption(themes?.pages?.[pageId], options) ?? findThemeOption(themes?.profile, options) ?? defaultThemeOption
  );
}
