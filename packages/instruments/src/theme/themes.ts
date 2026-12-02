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

  'primary.1': '#030905',
  'primary.2': '#0f2017',
  'primary.3': '#19402c',
  'primary.4': '#246242',
  'primary.5': '#2e8758',
  'primary.6': '#3bad6f',
  'primary.7': '#49d685',
  'primary.8': '#59ff9c',
  'primary.9': '#bafece',

  'secondary.1': '#01090d',
  'secondary.2': '#03141a',
  'secondary.3': '#08222a',
  'secondary.4': '#0f333e',
  'secondary.5': '#1b4c5b',
  'secondary.6': '#296d81',
  'secondary.7': '#3c96b1',
  'secondary.8': '#5ad8ff',
  'secondary.9': '#d0f2fe',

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
  'light.off.tint': '40%',
  gap: '1.5cqmin',
  radius: '0.5cqmin',
  'border.width': '1px',
  'corner.width': '2px',
  'corner.gap': '3px',
  glow: '1.5cqmin',
  duration: '250ms'
};

/** A built-in theme: recolours three scales and leaves everything else to the defaults. */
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

    'primary.1': '#0c0602',
    'primary.2': '#24180a',
    'primary.3': '#442e14',
    'primary.4': '#66461e',
    'primary.5': '#8a6028',
    'primary.6': '#b07b33',
    'primary.7': '#d7983d',
    'primary.8': '#ffb547',
    'primary.9': '#fee7cc',

    'warning.1': '#0a0701',
    'warning.2': '#151103',
    'warning.3': '#241e08',
    'warning.4': '#352d0f',
    'warning.5': '#4f451a',
    'warning.6': '#716329',
    'warning.7': '#9c883b',
    'warning.8': '#ffe066',
    'warning.9': '#fff6d6'
  }
};

/**
 * A built-in light theme, inspired by e-ink (0020): black ink on warm paper, with colour only for
 * warning and critical, so they're the only colour on screen. E-ink reflects light rather than
 * giving it off, so nothing glows; a lit Light has a heavy ink rim instead (`light.rim.width`).
 * Its scales run dark from the paper (0022).
 */
export const paper: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Paper',
  tokens: {
    'neutral.1': '#f8f7f4',
    'neutral.2': '#ebe9e6',
    'neutral.3': '#dddad6',
    'neutral.4': '#cac7c1',
    'neutral.5': '#b1aea7',
    'neutral.6': '#8f8c85',
    'neutral.7': '#6f6b64',
    'neutral.8': '#403d36',
    'neutral.9': '#1d1a15',

    'primary.1': '#f5f5f4',
    'primary.2': '#e2e2e0',
    'primary.3': '#cfcfcd',
    'primary.4': '#bdbcba',
    'primary.5': '#abaaa7',
    'primary.6': '#999894',
    'primary.7': '#878682',
    'primary.8': '#1d1c19',
    'primary.9': '#000000',

    'secondary.1': '#f6f5f3',
    'secondary.2': '#e3e2df',
    'secondary.3': '#d0cfcb',
    'secondary.4': '#bebcb7',
    'secondary.5': '#aca9a4',
    'secondary.6': '#9a9791',
    'secondary.7': '#89867f',
    'secondary.8': '#4d4a43',
    'secondary.9': '#1f1d18',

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

    'label.tracking': '0.08em',
    'light.off.tint': '30%',
    'light.rim.width': '3px',
    glow: '0',
    radius: '0',

    background: '#e7e4dc',
    line: '#a9a59b',
    text: '#1d1c19',
    'text.dim': '#5c5850',
    'status.on.text': '#e7e4dc',

    'bar.track': '#d3cfc5',
    history: '#7d796f',
    'readout.zeros': '#bdb9ae'
  }
};

/** A theme a player can choose, by the id their choice is saved under (0027). */
export type ThemeOption = { id: string; theme: Theme };

/** The themes a player can choose from: the built-in ones, Phosphor first (0020). */
export const themeOptions: readonly ThemeOption[] = [
  { id: 'phosphor', theme: { schema: THEME_SCHEMA_VERSION, name: 'Phosphor', tokens: phosphor } },
  { id: 'amber-crt', theme: amberCrt },
  { id: 'paper', theme: paper }
];

export const builtInThemes: Theme[] = themeOptions.map(option => option.theme);

/** The theme every MFD wears unless the player chooses another (0027). */
export const defaultThemeOption = themeOptions[0]!;

/** The theme with this id, or `undefined` if the player has none such, which counts as not chosen (0027). */
export function findThemeOption(id: string | undefined): ThemeOption | undefined {
  return themeOptions.find(option => option.id === id);
}

/**
 * The theme a page wears (0027): its own, else its profile's, else the default, Phosphor. A theme
 * that no longer exists is skipped, so the next layer shows.
 */
export function shownTheme(themes: ProfileThemes | undefined, pageId: string): ThemeOption {
  return findThemeOption(themes?.pages?.[pageId]) ?? findThemeOption(themes?.profile) ?? defaultThemeOption;
}
