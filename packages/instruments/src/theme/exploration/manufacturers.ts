import { THEME_SCHEMA_VERSION, type Theme, type TokenValues } from '@mfdiy/schema';

import { colourScale, neutralScale, scaleTokens } from './scales.js';

/*
 * Exploration only, never shipped: one theme per ship and vehicle manufacturer in Star Citizen,
 * in its brand colours, to see how far the theme contract (0022) can take a look. They're named
 * after the manufacturers for this exploration only; themes we ship get names of their own that
 * nod to them, and never use a game's trademarks.
 *
 * Each theme pins one colour per scale (its step 8) and a tinted neutral; `scales.ts` builds the
 * other steps. Warning stays amber and critical red in every theme, shifted where the brand's own
 * colour sits too close to them.
 */

type Look = {
  critical?: string;
  light?: boolean;
  /** The neutral's hue (OKLCH, degrees), how strongly it's tinted, and how far its dark steps are lifted. */
  neutral: [hue: number, chroma: number, lift?: number];
  primary: string;
  secondary: string;
  tokens?: TokenValues;
  warning?: string;
};

const darkStatus = { critical: '#ff4d3d', warning: '#ffb547' };

const lightStatus = { critical: '#c42a1f', warning: '#9a5a00' };

function theme(name: string, look: Look): Theme {
  const light = { light: look.light ?? false };
  const status = look.light ? lightStatus : darkStatus;

  return {
    schema: THEME_SCHEMA_VERSION,
    name,
    tokens: {
      ...scaleTokens('neutral', neutralScale(look.neutral[0], look.neutral[1], { ...light, lift: look.neutral[2] })),
      ...scaleTokens('primary', colourScale(look.primary, light)),
      ...scaleTokens('secondary', colourScale(look.secondary, light)),
      ...scaleTokens('warning', colourScale(look.warning ?? status.warning, light)),
      ...scaleTokens('critical', colourScale(look.critical ?? status.critical, light)),
      ...look.tokens
    }
  };
}

/** Military, imperial: deep navy, ice-blue light, a red rule; sharp and widely spaced. */
const aegis = theme('Aegis Dynamics', {
  neutral: [262, 0.06, 0.035],
  primary: '#b4ccf5',
  secondary: '#e8414b',
  tokens: { 'label.tracking': '0.22em', radius: '0' }
});

/** Military, rugged: olive drab and a pale sage, heavy lines and corners. */
const anvil = theme('Anvil Aerospace', {
  neutral: [120, 0.045, 0.04],
  primary: '#bfdc8e',
  secondary: '#d7c38c',
  tokens: { 'border.width': '2px', 'corner.width': '3px', 'label.tracking': '0.16em', radius: '0' }
});

/** Xi'an: warm, organic, jade light on dark bronze, rounded, labels as typed. */
const aopoa = theme('AopoA', {
  neutral: [45, 0.035, 0.03],
  primary: '#4fe0b0',
  secondary: '#e2b866',
  tokens: { 'label.case': 'none', 'label.tracking': '0.03em', radius: '2.5cqmin' }
});

/** Utility: safety orange on cool grey, thick lines, roomy. Warning moves to yellow and critical to crimson, clear of the orange. */
const argo = theme('ARGO Astronautics', {
  neutral: [250, 0.01],
  critical: '#ff2e5b',
  primary: '#ff7a1a',
  secondary: '#e6e9ee',
  warning: '#ffd60a',
  tokens: { 'border.width': '2px', gap: '2cqmin', 'label.tracking': '0.14em', radius: '0' }
});

/** Banu: a bazaar of colour, turquoise and saffron on plum, soft and round. */
const banu = theme('Banu', {
  neutral: [335, 0.06, 0.035],
  primary: '#35e0cf',
  secondary: '#ffb21a',
  tokens: { 'label.case': 'none', 'label.tracking': '0.04em', radius: '3cqmin' }
});

/** The upstart for everyone: bright sky cyan and an orange secondary on warm charcoal. */
const consolidatedOutland = theme('Consolidated Outland', {
  neutral: [50, 0.014],
  primary: '#4cc9f0',
  secondary: '#ff8a2a',
  tokens: { 'label.tracking': '0.1em', radius: '0.8cqmin' }
});

/** Orison's clouds: a light theme, white and sky with corporate blue. */
const crusader = theme('Crusader Industries', {
  light: true,
  neutral: [245, 0.025],
  primary: '#1d5fd1',
  secondary: '#2f8fe8',
  tokens: { gap: '1.8cqmin', 'label.tracking': '0.1em', radius: '0.8cqmin' }
});

/** Industrial, hazard: amber-orange on warm black, chunky. Warning moves to yellow. */
const drake = theme('Drake Interplanetary', {
  neutral: [65, 0.025, 0.02],
  primary: '#ff9d1c',
  secondary: '#ffd200',
  warning: '#ffe14a',
  tokens: { 'border.width': '2px', 'corner.width': '3px', 'label.tracking': '0.14em', radius: '0' }
});

/** Tevarin heritage: violet light and teal on indigo, flowing, labels as typed. */
const esperia = theme('Esperia', {
  neutral: [292, 0.065, 0.035],
  primary: '#b98cff',
  secondary: '#48e0d2',
  tokens: { 'label.case': 'none', 'label.tracking': '0.05em', radius: '1.5cqmin' }
});

/** Xi'an commercial: aqua on dark sandstone, rounded, labels as typed. */
const gatac = theme('Gatac Manufacture', {
  neutral: [75, 0.03, 0.03],
  primary: '#5fe6ff',
  secondary: '#e8c99a',
  tokens: { 'label.case': 'none', 'label.tracking': '0.04em', radius: '2cqmin' }
});

/** Chrome yellow and industrial grey. Warning moves to orange, clear of the yellow. */
const greycat = theme('Greycat Industrial', {
  neutral: [250, 0.004],
  primary: '#ffd60a',
  secondary: '#c8ccd2',
  warning: '#ff8c1a',
  tokens: { 'border.width': '2px', 'label.tracking': '0.12em', radius: '0' }
});

/** Silver and white since the Wolf, its old red and yellow kept as a second accent; precise, wide. */
const kruger = theme('Kruger Intergalactic', {
  neutral: [240, 0.008],
  primary: '#e4e9ef',
  secondary: '#ffcf33',
  tokens: { 'label.tracking': '0.3em', radius: '0' }
});

/** Industrial and practical: teal on teal-grey. */
const misc = theme('MISC', {
  neutral: [205, 0.035, 0.03],
  primary: '#2fd0b8',
  secondary: '#e9dcc0',
  tokens: { 'label.tracking': '0.1em', radius: '0.5cqmin' }
});

/** MISC's performance brand: hot magenta and cyan on blue-black, fast and tight. */
const mirai = theme('Mirai', {
  neutral: [275, 0.045, 0.02],
  primary: '#ff3fae',
  secondary: '#3fe6ff',
  tokens: { gap: '1cqmin', 'label.tracking': '0.18em', radius: '1cqmin' }
});

/**
 * Luxury: a light theme, ivory and graphite with champagne-gold hairlines, airy, labels as typed.
 * What's on is graphite: a gold "on" would sit too close to the amber of a warning.
 */
const origin = theme('Origin Jumpworks', {
  light: true,
  neutral: [85, 0.012],
  primary: '#2e2b26',
  secondary: '#8f6a1c',
  tokens: {
    gap: '2.2cqmin',
    'label.case': 'none',
    'label.tracking': '0.08em',
    line: '#cfb27a',
    'press.cue': '#a98235',
    radius: '0.3cqmin'
  }
});

/** The founder: RSI blue on blue-black. */
const rsi = theme('Roberts Space Industries', {
  neutral: [255, 0.04, 0.025],
  primary: '#2f8bff',
  secondary: '#5fd3ff',
  tokens: { 'label.tracking': '0.12em', radius: '0.5cqmin' }
});

/** Ground forces in the dunes: rust on sand-brown, heavy lines. Critical moves to crimson, clear of the rust. */
const tumbril = theme('Tumbril Land Systems', {
  critical: '#ff2e5b',
  neutral: [70, 0.04, 0.04],
  primary: '#e2733d',
  secondary: '#c9b27c',
  tokens: { 'border.width': '2px', 'label.tracking': '0.12em', radius: '0.3cqmin' }
});

/** Every manufacturer's theme, in alphabetical order. */
export const manufacturerThemes: Theme[] = [
  aegis,
  anvil,
  aopoa,
  argo,
  banu,
  consolidatedOutland,
  crusader,
  drake,
  esperia,
  gatac,
  greycat,
  kruger,
  misc,
  mirai,
  origin,
  rsi,
  tumbril
];
