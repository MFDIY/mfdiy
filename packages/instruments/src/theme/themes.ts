import { THEME_SCHEMA_VERSION, type PrimitiveTokenName, type ProfileThemes, type Theme } from '@mfdiy/schema';

/** A value for every primitive token: what an MFD falls back to. Semantic and component tokens have none. */
export type PrimitiveTokenValues = Record<PrimitiveTokenName, string>;

/*
 * Scales were generated in OKLCH from a few pinned colours (the version 1 palette), so neighbouring
 * steps stay clearly distinct. Theme values are visual placeholders until the redesign.
 */

/**
 * Cherenkov, the flagship theme (0020) and the one every MFD falls back to (0027), named after the blue
 * glow around a reactor's core: a pale ice cyan on
 * slate, in Saira, with gold for warning and a true red for critical, which stay apart from the
 * cyan and from each other. A modern look at home beside the game, not a CRT (0022).
 */
export const cherenkov: PrimitiveTokenValues = {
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

  'warning.1': '#0c0600',
  'warning.2': '#251800',
  'warning.3': '#3f2c00',
  'warning.4': '#5c4101',
  'warning.5': '#7a5801',
  'warning.6': '#9a7003',
  'warning.7': '#ba8909',
  'warning.8': '#fec348',
  'warning.9': '#feeccd',

  'critical.1': '#160101',
  'critical.2': '#300506',
  'critical.3': '#4e0c0e',
  'critical.4': '#6e1618',
  'critical.5': '#8f2022',
  'critical.6': '#b22b2d',
  'critical.7': '#d5393a',
  'critical.8': '#fc4f4e',
  'critical.9': '#fee9e7',

  'font.text': 'Saira',
  'font.numeric': 'Saira',
  'label.case': 'uppercase',
  'label.tracking': '0.1em',
  'bar.track.tint': '25%',
  'light.off.tint': '35%',
  'light.fill': 'off',
  'warning.fill': 'off',
  gap: '1.5cqmin',
  padding: '0.12',
  radius: '0.4cqmin',
  'border.width': '0.1cqmin',
  'corner.width': '0.26cqmin',
  'corner.gap': '0.39cqmin',
  glow: '0.5cqmin',
  'text.glow': '0',
  'blink.on': '10',
  'blink.fade': '0'
};

/**
 * A standard theme: green on a dark screen, like a monochrome CRT (0020). Truly monochrome: every scale is
 * the one phosphor colour, at full strength or less excited, never lighter. Warning fills
 * (`warning.fill`), and critical is told from it by its blink, a flash that decays like phosphor
 * (1/12 on, 11/12 fading). Its letters and numbers bloom (`text.glow`), in VT323, a terminal's font (0022).
 */
export const phosphorCrt: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Phosphor CRT',
  tokens: {
    'neutral.1': '#010a02',
    'neutral.2': '#031907',
    'neutral.3': '#072c10',
    'neutral.4': '#0e401b',
    'neutral.5': '#165927',
    'neutral.6': '#217636',
    'neutral.7': '#2d9848',
    'neutral.8': '#3dc65f',
    'neutral.9': '#4ffa7a',

    'accent.1': '#010a02',
    'accent.2': '#031907',
    'accent.3': '#072c10',
    'accent.4': '#0e401b',
    'accent.5': '#165927',
    'accent.6': '#217636',
    'accent.7': '#2d9848',
    'accent.8': '#3dc65f',
    'accent.9': '#4ffa7a',

    'warning.1': '#010a02',
    'warning.2': '#031907',
    'warning.3': '#072c10',
    'warning.4': '#0e401b',
    'warning.5': '#165927',
    'warning.6': '#217636',
    'warning.7': '#2d9848',
    'warning.8': '#3dc65f',
    'warning.9': '#4ffa7a',

    'critical.1': '#010a02',
    'critical.2': '#031907',
    'critical.3': '#072c10',
    'critical.4': '#0e401b',
    'critical.5': '#165927',
    'critical.6': '#217636',
    'critical.7': '#2d9848',
    'critical.8': '#3dc65f',
    'critical.9': '#4ffa7a',

    'font.text': 'VT323',
    'font.numeric': 'VT323',
    'label.case': 'uppercase',
    'label.tracking': '0.06em',
    'bar.track.tint': '25%',
    'light.off.tint': '40%',
    'light.fill': 'off',
    'warning.fill': 'on',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.1cqmin',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '2cqmin',
    'text.glow': '0.8cqmin',
    'blink.on': '1',
    'blink.fade': '11',

    accent: 'accent.9',
    'status.critical': 'critical.9',
    'status.warning': 'warning.9'
  }
};

/**
 * A standard theme: amber on a dark screen, like a monochrome CRT (0020). Truly monochrome: every scale is
 * the one phosphor colour, at full strength or less excited, never lighter. Warning fills
 * (`warning.fill`), and critical is told from it by its blink, a flash that decays like phosphor
 * (1/12 on, 11/12 fading). Its letters and numbers bloom (`text.glow`), in VT323, a terminal's font (0022).
 */
export const amberCrt: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Amber CRT',
  tokens: {
    'neutral.1': '#0e0500',
    'neutral.2': '#1f1001',
    'neutral.3': '#351e02',
    'neutral.4': '#4c2e05',
    'neutral.5': '#684009',
    'neutral.6': '#89560f',
    'neutral.7': '#b07017',
    'neutral.8': '#dd8d1f',
    'neutral.9': '#ffb257',

    'accent.1': '#0e0500',
    'accent.2': '#1f1001',
    'accent.3': '#351e02',
    'accent.4': '#4c2e05',
    'accent.5': '#684009',
    'accent.6': '#89560f',
    'accent.7': '#b07017',
    'accent.8': '#dd8d1f',
    'accent.9': '#ffb257',

    'warning.1': '#0e0500',
    'warning.2': '#1f1001',
    'warning.3': '#351e02',
    'warning.4': '#4c2e05',
    'warning.5': '#684009',
    'warning.6': '#89560f',
    'warning.7': '#b07017',
    'warning.8': '#dd8d1f',
    'warning.9': '#ffb257',

    'critical.1': '#0e0500',
    'critical.2': '#1f1001',
    'critical.3': '#351e02',
    'critical.4': '#4c2e05',
    'critical.5': '#684009',
    'critical.6': '#89560f',
    'critical.7': '#b07017',
    'critical.8': '#dd8d1f',
    'critical.9': '#ffb257',

    'font.text': 'VT323',
    'font.numeric': 'VT323',
    'label.case': 'uppercase',
    'label.tracking': '0.06em',
    'bar.track.tint': '25%',
    'light.off.tint': '40%',
    'light.fill': 'off',
    'warning.fill': 'on',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.1cqmin',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '2cqmin',
    'text.glow': '0.8cqmin',
    'blink.on': '1',
    'blink.fade': '11',

    accent: 'accent.9',
    'status.critical': 'critical.9',
    'status.warning': 'warning.9'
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
    'warning.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    'light.rim.width': '0.39cqmin',
    glow: '0',
    'text.glow': '0',
    'blink.on': '10',
    'blink.fade': '0',

    history: 'neutral.6',
    zeros: 'neutral.3'
  }
};

/** A theme a player can choose, by the id their choice is saved under (0027). */
export type ThemeOption = { id: string; theme: Theme };

/** The themes a player can choose from: the built-in ones, Cherenkov first (0020). */
export const themeOptions: readonly ThemeOption[] = [
  { id: 'cherenkov', theme: { schema: THEME_SCHEMA_VERSION, name: 'Cherenkov', tokens: cherenkov } },
  { id: 'phosphor-crt', theme: phosphorCrt },
  { id: 'amber-crt', theme: amberCrt },
  { id: 'paper', theme: paper }
];

/*
 * Candidates for more standard themes (2026-12-07), shown side by side in Storybook (`Theme / Candidates`)
 * and offered in its theme toolbar, but not yet to players: the maintainer picks which ship, and
 * those move into `themeOptions`. Each is whole and takes every colour from its palette, as a
 * standard theme must (0028), and is held to the same checks (`themes.test.ts`).
 */

/**
 * A candidate standard theme, inspired by a cute pink idol cat of the game's world, though never
 * named after her: bubblegum pink on a deep plum, in Jost, rounder than any other theme, with a
 * soft glow on its letters. Lit Lights fill pink like candy buttons (`light.fill`), labels show as
 * typed, and critical pulses rather than flashes, fading into its wink. Lemon for warning and a red
 * leaning orange for critical, so neither is mistaken for the pink.
 */
export const kittyCat: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Kitty Cat',
  tokens: {
    'neutral.1': '#140a0f',
    'neutral.2': '#23151c',
    'neutral.3': '#34212c',
    'neutral.4': '#472f3c',
    'neutral.5': '#5a3f4e',
    'neutral.6': '#6d5060',
    'neutral.7': '#846676',
    'neutral.8': '#c0a5b3',
    'neutral.9': '#f9e9f2',

    'accent.1': '#12020a',
    'accent.2': '#2d0c20',
    'accent.3': '#4c1b38',
    'accent.4': '#6d2b51',
    'accent.5': '#8f3c6c',
    'accent.6': '#b44d89',
    'accent.7': '#d861a6',
    'accent.8': '#ff7ac6',
    'accent.9': '#ffe7f2',

    'warning.1': '#0b0700',
    'warning.2': '#221901',
    'warning.3': '#3b2e00',
    'warning.4': '#564402',
    'warning.5': '#735c04',
    'warning.6': '#927401',
    'warning.7': '#b18e01',
    'warning.8': '#ffd23f',
    'warning.9': '#fbeeca',

    'critical.1': '#160100',
    'critical.2': '#310402',
    'critical.3': '#500904',
    'critical.4': '#6f1108',
    'critical.5': '#911a0e',
    'critical.6': '#b42315',
    'critical.7': '#d7301f',
    'critical.8': '#ff4733',
    'critical.9': '#ffe9e5',

    'font.text': 'Jost',
    'font.numeric': 'Jost',
    'label.case': 'none',
    'label.tracking': '0.02em',
    'bar.track.tint': '30%',
    'light.off.tint': '35%',
    'light.fill': 'on',
    'warning.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.14',
    radius: '1.2cqmin',
    'border.width': '0.15cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '1.2cqmin',
    'text.glow': '0.25cqmin',
    'blink.on': '7',
    'blink.fade': '4'
  }
};

/**
 * A candidate standard theme for legibility above all, named after the white light of a metal-halide
 * lamp: white on black, in Barlow Condensed, as tall and narrow as an airliner's displays, with
 * square corners, heavy outlines and no glow. Warning fills high-visibility yellow with black text,
 * lit Lights fill white (`light.fill`), and critical flashes hard, half on and half off, like a
 * master caution. Every colour but warning and critical is a grey, so the accent is white.
 */
export const halide: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Halide',
  tokens: {
    'neutral.1': '#070707',
    'neutral.2': '#141414',
    'neutral.3': '#232323',
    'neutral.4': '#333333',
    'neutral.5': '#454545',
    'neutral.6': '#585858',
    'neutral.7': '#6f6f6f',
    'neutral.8': '#aeaeae',
    'neutral.9': '#eeeeee',

    'accent.1': '#070707',
    'accent.2': '#1a1a19',
    'accent.3': '#302f2e',
    'accent.4': '#474644',
    'accent.5': '#5f5f5c',
    'accent.6': '#797874',
    'accent.7': '#93928e',
    'accent.8': '#ecebe6',
    'accent.9': '#fcfcfa',

    'warning.1': '#0b0700',
    'warning.2': '#211a01',
    'warning.3': '#3a2f00',
    'warning.4': '#544501',
    'warning.5': '#705d02',
    'warning.6': '#8e7605',
    'warning.7': '#ac9007',
    'warning.8': '#ffd60a',
    'warning.9': '#faefc6',

    'critical.1': '#170000',
    'critical.2': '#310202',
    'critical.3': '#500403',
    'critical.4': '#700907',
    'critical.5': '#910f0c',
    'critical.6': '#b41612',
    'critical.7': '#d7221c',
    'critical.8': '#ff3b30',
    'critical.9': '#fee9e6',

    'font.text': 'Barlow Condensed',
    'font.numeric': 'Barlow Condensed',
    'label.case': 'uppercase',
    'label.tracking': '0.06em',
    'bar.track.tint': '25%',
    'light.off.tint': '30%',
    'light.fill': 'on',
    'warning.fill': 'on',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0',
    'border.width': '0.2cqmin',
    'corner.width': '0.3cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0',
    'text.glow': '0',
    'blink.on': '6',
    'blink.fade': '0'
  }
};

/**
 * A candidate standard theme for flying in the dark, named after a darkroom's red lamp: deep red on
 * black, which keeps eyes used to the dark as cockpits' red lighting did. Monochrome as the CRT
 * themes are (0020): every scale is the one red, at full strength or less, never lighter; warning
 * fills (`warning.fill`) and critical is told from it by a hard flash, half on, half off. Barely
 * any glow, so the screen lights the room as little as it can; in Azeret Mono.
 */
export const safelight: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Safelight',
  tokens: {
    'neutral.1': '#120100',
    'neutral.2': '#280301',
    'neutral.3': '#3f0703',
    'neutral.4': '#580d06',
    'neutral.5': '#76150b',
    'neutral.6': '#961e11',
    'neutral.7': '#b82717',
    'neutral.8': '#da301d',
    'neutral.9': '#fe3a24',

    'accent.1': '#120100',
    'accent.2': '#280301',
    'accent.3': '#3f0703',
    'accent.4': '#580d06',
    'accent.5': '#76150b',
    'accent.6': '#961e11',
    'accent.7': '#b82717',
    'accent.8': '#da301d',
    'accent.9': '#fe3a24',

    'warning.1': '#120100',
    'warning.2': '#280301',
    'warning.3': '#3f0703',
    'warning.4': '#580d06',
    'warning.5': '#76150b',
    'warning.6': '#961e11',
    'warning.7': '#b82717',
    'warning.8': '#da301d',
    'warning.9': '#fe3a24',

    'critical.1': '#120100',
    'critical.2': '#280301',
    'critical.3': '#3f0703',
    'critical.4': '#580d06',
    'critical.5': '#76150b',
    'critical.6': '#961e11',
    'critical.7': '#b82717',
    'critical.8': '#da301d',
    'critical.9': '#fe3a24',

    'font.text': 'Azeret Mono',
    'font.numeric': 'Azeret Mono',
    'label.case': 'uppercase',
    'label.tracking': '0.08em',
    'bar.track.tint': '25%',
    'light.off.tint': '40%',
    'light.fill': 'off',
    'warning.fill': 'on',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.2cqmin',
    'border.width': '0.13cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '0.6cqmin',
    'text.glow': '0',
    'blink.on': '6',
    'blink.fade': '0',

    accent: 'accent.9',
    'status.critical': 'critical.9',
    'status.warning': 'warning.9'
  }
};

/**
 * A candidate standard theme, named after the mineral that glows under ultraviolet light: a violet
 * glow on deep indigo, in Space Grotesk, with fluorescent colours for its alerts, a highlighter's
 * yellow-green for warning and a hot pink-red for critical. A strong glow, on letters and digits
 * too (`text.glow`), as fluorescence blooms.
 */
export const fluorite: Theme = {
  schema: THEME_SCHEMA_VERSION,
  name: 'Fluorite',
  tokens: {
    'neutral.1': '#0c0c17',
    'neutral.2': '#181827',
    'neutral.3': '#26253a',
    'neutral.4': '#35344e',
    'neutral.5': '#454563',
    'neutral.6': '#575776',
    'neutral.7': '#6c6c8c',
    'neutral.8': '#ababc7',
    'neutral.9': '#ecedfe',

    'accent.1': '#080513',
    'accent.2': '#1c142e',
    'accent.3': '#32264e',
    'accent.4': '#49396e',
    'accent.5': '#624e91',
    'accent.6': '#7c63b6',
    'accent.7': '#977ada',
    'accent.8': '#b394ff',
    'accent.9': '#efebff',

    'warning.1': '#060900',
    'warning.2': '#171d00',
    'warning.3': '#2b3402',
    'warning.4': '#404d00',
    'warning.5': '#566700',
    'warning.6': '#6d8300',
    'warning.7': '#859f02',
    'warning.8': '#d9ff3d',
    'warning.9': '#faffee',

    'critical.1': '#160103',
    'critical.2': '#30050d',
    'critical.3': '#4f0c1a',
    'critical.4': '#6f1628',
    'critical.5': '#912036',
    'critical.6': '#b42b46',
    'critical.7': '#d83957',
    'critical.8': '#ff4f6d',
    'critical.9': '#fee9e9',

    'font.text': 'Space Grotesk',
    'font.numeric': 'Space Grotesk',
    'label.case': 'uppercase',
    'label.tracking': '0.1em',
    'bar.track.tint': '25%',
    'light.off.tint': '35%',
    'light.fill': 'off',
    'warning.fill': 'off',
    gap: '1.5cqmin',
    padding: '0.12',
    radius: '0.25cqmin',
    'border.width': '0.12cqmin',
    'corner.width': '0.26cqmin',
    'corner.gap': '0.39cqmin',
    glow: '1.6cqmin',
    'text.glow': '0.35cqmin',
    'blink.on': '10',
    'blink.fade': '0'
  }
};

/** Stories only, until the maintainer picks: candidates for more standard themes, each with its working id. */
export const candidateThemeOptions: readonly ThemeOption[] = [
  { id: 'kitty-cat', theme: kittyCat },
  { id: 'halide', theme: halide },
  { id: 'safelight', theme: safelight },
  { id: 'fluorite', theme: fluorite }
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
 * The theme a page wears (0027): its own, else its profile's, else the default, Cherenkov. A theme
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
