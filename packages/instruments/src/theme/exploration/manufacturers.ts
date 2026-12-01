import { THEME_SCHEMA_VERSION, type Theme, type TokenValues } from '@mfdiy/schema';

import { colourScale, neutralScale, scaleTokens } from './scales.js';

/*
 * Exploration only, never shipped: one theme per ship and vehicle manufacturer in Star Citizen,
 * in its brand colours, to see how far the theme contract (0022) can take a look. They're named
 * after the manufacturers for this exploration only; themes we ship get names of their own that
 * nod to them, and never use a game's trademarks.
 *
 * Each theme pins one colour per scale (its step 8) and a tinted neutral; `scales.ts` builds the
 * other steps. What makes a brand is mostly in its semantic and component tokens: a background
 * and widget surface that pair two colours, lines, labels or digits in a brand colour, or one
 * colour for everything. Warning and critical are whatever shouts the right amount on brand
 * (0022), not always amber and red. All are dark: cockpits are.
 */

type Look = {
  critical: string;
  light?: boolean;
  /** The neutral's hue (OKLCH, degrees), how strongly it's tinted, and how far its dark steps are lifted. */
  neutral: [hue: number, chroma: number, lift?: number];
  primary: string;
  secondary: string;
  tokens?: TokenValues;
  warning: string;
};

function theme(name: string, look: Look): Theme {
  return {
    schema: THEME_SCHEMA_VERSION,
    name,
    tokens: {
      ...scaleTokens(
        'neutral',
        neutralScale(look.neutral[0], look.neutral[1], { lift: look.neutral[2], light: look.light })
      ),
      ...scaleTokens('primary', colourScale(look.primary, { light: look.light })),
      ...scaleTokens('secondary', colourScale(look.secondary, { light: look.light })),
      ...scaleTokens('warning', colourScale(look.warning, { light: look.light })),
      ...scaleTokens('critical', colourScale(look.critical, { light: look.light })),
      ...look.tokens
    }
  };
}

/**
 * Military, imperial: navy panels on a deeper navy, ice-blue light, and the red rule as red
 * labels. Sharp and widely spaced. Critical is a hot orange-red, louder than the labels.
 */
const aegis = theme('Aegis Dynamics', {
  critical: '#ff5a1f',
  neutral: [262, 0.06, 0.035],
  primary: '#b4ccf5',
  secondary: '#e8414b',
  warning: '#ffc24a',
  tokens: {
    'light.off.text': '#6b7fae',
    'press.cue': '#6b7fae',
    background: '#070b17',
    surface: '#111a31',
    line: '#2c3b62',
    'readout.label': '#f0525b',
    'text.dim': '#f0525b',
    'label.tracking': '0.22em',
    radius: '0'
  }
});

/**
 * Anvil's spec sheets: olive drab panels on charcoal grey, black bars for anything unlit,
 * bone-white light from the hull chevrons, gold tabs as the press corners. Square, heavy lines,
 * narrow bold type. Warning takes the brand's orange.
 */
const anvil = theme('Anvil Aerospace', {
  critical: '#ff3b30',
  neutral: [110, 0.012, 0.03],
  primary: '#e8e4d0',
  secondary: '#d6aa4c',
  warning: '#ff8a1f',
  tokens: {
    background: '#2a2b28',
    surface: '#4b4f3d',
    line: '#6a6f56',
    text: '#f2f0e6',
    'text.dim': '#cfd0bd',
    'readout.label': '#cfd0bd',
    'readout.zeros': '#7d826a',
    'status.off': '#151614',
    'status.off.text': '#9c9e8e',
    'press.cue': '#d6aa4c',
    accent: '#d6aa4c',
    'border.width': '2px',
    'corner.width': '3px',
    glow: '0',
    'label.tracking': '0.06em',
    radius: '0'
  }
});

/**
 * Xi'an: bronze panels on dark aubergine, gold outlines and labels, jade light; rounded, labels as
 * typed. Warning saffron, critical a coral pink.
 */
const aopoa = theme('AopoA', {
  critical: '#ff4f7a',
  neutral: [30, 0.035, 0.03],
  primary: '#4fe0b0',
  secondary: '#d9b46a',
  warning: '#ffb347',
  tokens: {
    background: '#120b10',
    surface: '#261a16',
    line: '#8a6a3e',
    text: '#f6ecdc',
    'text.dim': '#d9b46a',
    'readout.label': '#d9b46a',
    history: '#4fe0b0',
    'label.case': 'none',
    'label.tracking': '0.03em',
    radius: '2.5cqmin'
  }
});

/** Utility: grey panels on a darker grey, everything drawn in safety orange; thick lines, roomy. */
const argo = theme('ARGO Astronautics', {
  critical: '#ff2e5b',
  neutral: [250, 0.01, 0.03],
  primary: '#ff7a1a',
  secondary: '#e6e9ee',
  warning: '#ffe14a',
  tokens: {
    background: '#16181b',
    surface: '#24272b',
    line: '#ff7a1a',
    'text.dim': '#ff9a4d',
    'readout.label': '#ff9a4d',
    'readout.unit': '#ff9a4d',
    'press.cue': '#ff7a1a',
    'border.width': '2px',
    gap: '2cqmin',
    'label.tracking': '0.14em',
    radius: '0'
  }
});

/**
 * Banu: a bazaar, plum panels with turquoise lines, saffron labels and a saffron history; soft and
 * round. Warning a hot orange, critical magenta.
 */
const banu = theme('Banu', {
  critical: '#ff2d8f',
  neutral: [335, 0.06, 0.035],
  primary: '#35e0cf',
  secondary: '#ffb21a',
  warning: '#ff8a1a',
  tokens: {
    background: '#14071a',
    surface: '#2a1131',
    line: '#2a9c93',
    'text.dim': '#ffbf47',
    'readout.label': '#ffbf47',
    history: '#ffb21a',
    'label.case': 'none',
    'label.tracking': '0.04em',
    radius: '3cqmin'
  }
});

/** The upstart for everyone: plain charcoal, no outlines, the numbers themselves in sky cyan. */
const consolidatedOutland = theme('Consolidated Outland', {
  critical: '#ff3b30',
  neutral: [50, 0.014],
  primary: '#4cc9f0',
  secondary: '#ff8a2a',
  warning: '#ff9f1c',
  tokens: {
    background: '#121212',
    surface: '#1f1f1f',
    line: '#1f1f1f',
    'readout.value': '#4cc9f0',
    'bar.value': '#4cc9f0',
    'readout.zeros': '#24566a',
    history: '#ff8a2a',
    'label.tracking': '0.1em',
    radius: '0.8cqmin'
  }
});

/**
 * Orison's skies: a saturated corporate blue, panels a step lighter, white light and sky-blue
 * labels.
 */
const crusader = theme('Crusader Industries', {
  critical: '#ff4b4b',
  neutral: [262, 0.09, 0.08],
  primary: '#e6efff',
  secondary: '#9cc8ff',
  warning: '#ffc23d',
  tokens: {
    background: '#0a1d45',
    surface: '#12306b',
    line: '#2f5fb3',
    'text.dim': '#9cc8ff',
    'readout.label': '#9cc8ff',
    'readout.zeros': '#2f5fb3',
    'light.off': '#183a7a',
    'light.off.text': '#7fa6e0',
    'bar.track': '#183a7a',
    history: '#9cc8ff',
    'status.on.text': '#0a1d45',
    gap: '1.8cqmin',
    'label.tracking': '0.1em',
    radius: '0.8cqmin'
  }
});

/**
 * Industrial hazard: hazard-yellow widgets on black, drawn in black. Warning a dark burnt
 * orange and critical red, deep enough to read on the yellow; lights on black get brighter ones.
 */
const drake = theme('Drake Interplanetary', {
  critical: '#ff1a5a',
  neutral: [65, 0.02],
  primary: '#f5c400',
  secondary: '#8c8c8c',
  warning: '#ff6a00',
  tokens: {
    background: '#0b0b0a',
    surface: '#f5c400',
    line: '#f5c400',
    text: '#141208',
    'text.dim': '#4a3d00',
    'readout.label': '#4a3d00',
    'readout.unit': '#4a3d00',
    'readout.value': '#141208',
    'readout.zeros': '#bf9900',
    'bar.value': '#141208',
    'bar.track': '#d4a900',
    'bar.fill': '#141208',
    history: '#141208',
    'light.off': '#2a2306',
    'light.off.text': '#a08a3a',
    'light.critical.text': '#141208',
    'press.cue': '#f5c400',
    'press.ripple': '#141208',
    'status.warning': '#7a2e00',
    'status.critical': '#d0101a',
    'status.critical.text': '#ffffff',
    'light.warning': '#ff6a00',
    'light.critical': '#ff1a5a',
    'border.width': '2px',
    'corner.width': '3px',
    'label.tracking': '0.14em',
    radius: '0'
  }
});

/** Tevarin heritage: indigo panels, violet lines and light, teal labels; flowing, labels as typed. */
const esperia = theme('Esperia', {
  critical: '#ff3d6e',
  neutral: [292, 0.065, 0.035],
  primary: '#b98cff',
  secondary: '#48e0d2',
  warning: '#ffc857',
  tokens: {
    background: '#100b22',
    surface: '#1d1640',
    line: '#5b46a8',
    'text.dim': '#5fe6da',
    'readout.label': '#5fe6da',
    history: '#48e0d2',
    'label.case': 'none',
    'label.tracking': '0.05em',
    radius: '1.5cqmin'
  }
});

/** Xi'an commercial: sandstone panels with no outlines, aqua numbers and labels; rounded, as typed. */
const gatac = theme('Gatac Manufacture', {
  critical: '#ff5470',
  neutral: [75, 0.03, 0.03],
  primary: '#5fe6ff',
  secondary: '#e8c99a',
  warning: '#ffb347',
  tokens: {
    'light.off.text': '#3f8f9e',
    background: '#17130c',
    surface: '#2e261a',
    line: '#2e261a',
    text: '#f3e6cc',
    'text.dim': '#5fe6ff',
    'readout.label': '#5fe6ff',
    'readout.value': '#9ff0ff',
    'bar.value': '#9ff0ff',
    'readout.zeros': '#4a5a52',
    'label.case': 'none',
    'label.tracking': '0.04em',
    radius: '2cqmin'
  }
});

/**
 * Chrome yellow and industrial grey: a mid-grey MFD with darker inset panels, yellow lines and
 * labels. Warning orange, clear of the yellow.
 */
const greycat = theme('Greycat Industrial', {
  critical: '#ff3b30',
  neutral: [250, 0.004, 0.06],
  primary: '#ffd60a',
  secondary: '#c8ccd2',
  warning: '#ff8c1a',
  tokens: {
    'light.off.text': '#8a8d92',
    background: '#33363a',
    surface: '#1a1b1d',
    line: '#ffd60a',
    'text.dim': '#ffd60a',
    'readout.label': '#ffd60a',
    'press.cue': '#ffd60a',
    'border.width': '2px',
    'label.tracking': '0.12em',
    radius: '0'
  }
});

/**
 * Silver and white since the Wolf: monochrome white on black, precise and wide. Its old red and
 * yellow come back only as the alarms.
 */
const kruger = theme('Kruger Intergalactic', {
  critical: '#e5333a',
  neutral: [240, 0.008],
  primary: '#e4e9ef',
  secondary: '#9aa3ad',
  warning: '#ffcf33',
  tokens: {
    background: '#0a0b0d',
    line: '#c3cad2',
    'text.dim': '#9aa3ad',
    'readout.label': '#9aa3ad',
    'readout.zeros': '#3b4148',
    'label.tracking': '0.3em',
    radius: '0'
  }
});

/** Industrial and practical: one colour, teal on teal-black, like a monochrome screen. */
const misc = theme('MISC', {
  critical: '#ff5a5a',
  neutral: [185, 0.06, 0.02],
  primary: '#2fd0b8',
  secondary: '#e9dcc0',
  warning: '#ffd166',
  tokens: {
    background: '#051214',
    text: '#b9f6ec',
    'readout.value': '#2fd0b8',
    'bar.value': '#2fd0b8',
    'text.dim': '#1f9e8c',
    'readout.label': '#1f9e8c',
    line: '#14524a',
    'label.tracking': '0.1em',
    radius: '0.5cqmin'
  }
});

/**
 * MISC's performance brand, after its spec cards: red panels on pure black, white type, lights
 * that go from unlit red to white, and an engine-glow cyan for focus. Sharp, tight and wide.
 * Warning yellow; critical a hot magenta, clear of the brand red.
 */
const mirai = theme('Mirai', {
  critical: '#ff1fcf',
  neutral: [250, 0.015],
  primary: '#f0f2f5',
  secondary: '#c8101e',
  warning: '#ffd21a',
  tokens: {
    background: '#000000',
    surface: '#c8101e',
    line: '#c8101e',
    text: '#ffffff',
    'text.dim': '#ffc4c8',
    'readout.label': '#ffc4c8',
    'readout.zeros': '#ef6e77',
    'status.off': '#6e0910',
    'press.cue': '#ff3d4a',
    accent: '#45d4ff',
    gap: '1.2cqmin',
    glow: '0.8cqmin',
    'label.tracking': '0.1em',
    radius: '0'
  }
});

/**
 * Luxury: black with soft graphite panels, champagne-gold hairlines and labels, warm white light;
 * airy, labels as typed.
 */
const origin = theme('Origin Jumpworks', {
  critical: '#ff4040',
  neutral: [85, 0.012],
  primary: '#f2ece0',
  secondary: '#c9a868',
  warning: '#ff9f1c',
  tokens: {
    background: '#0b0b0b',
    surface: '#1b1a18',
    line: '#8f7444',
    'text.dim': '#c9a868',
    'readout.label': '#c9a868',
    'readout.zeros': '#4a4436',
    history: '#c9a868',
    'press.cue': '#c9a868',
    gap: '2.2cqmin',
    'label.case': 'none',
    'label.tracking': '0.08em',
    radius: '0.3cqmin'
  }
});

/** The founder: the classic look, blue-black with RSI blue light and blue labels. */
const rsi = theme('Roberts Space Industries', {
  critical: '#ff4d3d',
  neutral: [255, 0.04, 0.025],
  primary: '#2f8bff',
  secondary: '#5fd3ff',
  warning: '#ffb547',
  tokens: {
    background: '#060c17',
    surface: '#0d1a2e',
    line: '#24497a',
    'text.dim': '#6aa9ff',
    'readout.label': '#6aa9ff',
    'label.tracking': '0.12em',
    radius: '0.5cqmin'
  }
});

/** Ground forces in the dunes: a lifted sand-brown MFD with darker panels, rust labels, khaki light. */
const tumbril = theme('Tumbril Land Systems', {
  critical: '#ff2e5b',
  neutral: [70, 0.04, 0.04],
  primary: '#d9c08a',
  secondary: '#e2733d',
  warning: '#ff8a00',
  tokens: {
    background: '#2b2217',
    surface: '#1c160e',
    line: '#8a6a43',
    text: '#efe2c6',
    'text.dim': '#ec8550',
    'readout.label': '#ec8550',
    history: '#e2733d',
    'border.width': '2px',
    'label.tracking': '0.12em',
    radius: '0.3cqmin'
  }
});

/** Blue glass MFDs: navy panels, sky-blue light, steel-blue labels; narrow bold type, heavy square lines. */
const forge = theme('Forge', {
  critical: '#ff4848',
  neutral: [255, 0.035, 0.02],
  primary: '#5aa8ff',
  secondary: '#9cc4f2',
  warning: '#ffb020',
  tokens: {
    background: '#070d18',
    surface: '#0f1b2f',
    line: '#2a4670',
    text: '#e8f1ff',
    'text.dim': '#8fb6ea',
    'readout.label': '#8fb6ea',
    'readout.zeros': '#2f4a70',
    'bar.track': '#1d3456',
    'press.cue': '#7f9fc8',
    'border.width': '2px',
    'corner.width': '3px',
    glow: '0.6cqmin',
    'label.tracking': '0.08em',
    radius: '0'
  }
});

/** A working teal screen: teal digits and light on teal-black, cream labels; plain and practical. */
const hauler = theme('Hauler', {
  critical: '#ff4848',
  neutral: [180, 0.05, 0.02],
  primary: '#2fd0b8',
  secondary: '#e2d4b4',
  warning: '#ffb020',
  tokens: {
    background: '#04110f',
    surface: '#0b1f1c',
    line: '#1f4c45',
    text: '#d4f7ef',
    'readout.value': '#5fe3cf',
    'bar.value': '#5fe3cf',
    'text.dim': '#dcd6c6',
    'readout.label': '#dcd6c6',
    'readout.zeros': '#24524b',
    'bar.track': '#16403a',
    history: '#2fd0b8',
    glow: '1cqmin',
    'label.tracking': '0.1em',
    radius: '0.6cqmin'
  }
});

/** Quiet luxury: warm white light on graphite, champagne labels, no glow; airy, labels as typed. */
const concours = theme('Concours', {
  critical: '#ff4848',
  neutral: [80, 0.01],
  primary: '#f2ece0',
  secondary: '#bba98a',
  warning: '#ffb020',
  tokens: {
    background: '#0a0a0a',
    surface: '#171615',
    line: '#3d3a34',
    text: '#f7f3ea',
    'text.dim': '#bba98a',
    'readout.label': '#bba98a',
    'readout.zeros': '#4a463e',
    'bar.track': '#2e2c28',
    'press.cue': '#8f8268',
    glow: '0',
    gap: '2.2cqmin',
    'label.case': 'none',
    'label.tracking': '0.06em',
    radius: '0.3cqmin'
  }
});

/**
 * Night: everything a dim red on black to spare dark-adapted eyes; sharp and widely spaced.
 * Warning stays amber; critical turns white, the one thing louder than the red.
 */
const watch = theme('Watch', {
  critical: '#f4efec',
  neutral: [28, 0.06, 0.01],
  primary: '#e8402a',
  secondary: '#8a1f14',
  warning: '#ffb020',
  tokens: {
    background: '#000000',
    surface: '#0c0302',
    line: '#3a0d08',
    text: '#f0503a',
    'readout.value': '#f0503a',
    'bar.value': '#f0503a',
    'text.dim': '#b8382a',
    'readout.label': '#b8382a',
    'readout.zeros': '#4a120c',
    'status.off': '#1a0604',
    'status.off.text': '#a8382a',
    'status.on.text': '#000000',
    'status.critical.text': '#3a0000',
    'bar.track': '#2c0a06',
    history: '#8a2418',
    'press.cue': '#b8382a',
    glow: '0.6cqmin',
    'label.tracking': '0.22em',
    radius: '0'
  }
});

/** Daylight: white panels on a pale sky, corporate-blue light, navy ink; no glow, softly rounded. */
const cirrus = theme('Cirrus', {
  light: true,
  critical: '#c8102e',
  neutral: [250, 0.03],
  primary: '#1f5fd1',
  secondary: '#4a8fe0',
  warning: '#946000',
  tokens: {
    background: '#e9f0f9',
    surface: '#ffffff',
    line: '#b9c9e2',
    text: '#0b1a33',
    'text.dim': '#3f5c8c',
    'readout.label': '#3f5c8c',
    'readout.zeros': '#b9c9e2',
    'status.on.text': '#ffffff',
    'status.warning.text': '#ffffff',
    'status.critical.text': '#ffffff',
    history: '#4a8fe0',
    glow: '0',
    'label.tracking': '0.08em',
    radius: '0.8cqmin'
  }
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
  tumbril,
  forge,
  hauler,
  concours,
  watch,
  cirrus
];
