import * as v from 'valibot';

/**
 * The theme tokens: MFDIY's public theming API and the vocabulary its own interface is built
 * from (ADR-0004, ADR-0005).
 *
 * Shared themes depend on these names. Renaming or removing a token is a breaking change that
 * requires a `THEME_SCHEMA_VERSION` bump and a migration (`migrations.ts`). Adding one is not, so the
 * contract only holds tokens something actually reads; new ones arrive with the feature that uses
 * them.
 *
 * Tiers:
 * - `primitive`: the palette and other raw values. The only tokens with default values.
 * - `semantic`: what something means; unset by default and resolved to `fallback` where used.
 * - `component`: one part of one MFD primitive; unset by default and resolved to `fallback`.
 *
 * Semantic and component tokens deliberately have no default value. If they were defined on the
 * MFD root as `var(--primitive)`, the browser would resolve them on the root, and overriding a
 * primitive on one widget wouldn't reach them. Resolving the fallback chain at the point of use
 * (`token()`) keeps every level of override working.
 */
export const THEME_SCHEMA_VERSION = 3;

/**
 * What a token's value is. A `length` is in units, thousandths of the screen's shorter side, written
 * as `cqmin` (`0.1cqmin` is a unit), so everything on an MFD scales with the screen (ADR-0009);
 * `tracking` is letter spacing, in `em`; `cells` is a share of the page's cell, a plain number
 * (`0.12` is 12 % of a cell), for what keeps its proportion to the widget's labels on any grid
 * (ADR-0018); `steps` is a whole number of the blink's steps, from 0 to `BLINK_STEPS` (ADR-0010).
 */
export const tokenTypes = ['color', 'length', 'tracking', 'cells', 'percentage', 'font', 'keyword', 'steps'] as const;

/**
 * How many steps the blink's beat, one second, is cut into (ADR-0010). Every blinking widget counts
 * them on one clock, so however many steps each stays on, they wink in step.
 */
export const BLINK_STEPS = 12;

export type TokenType = (typeof tokenTypes)[number];

/* ---------------- Fonts ---------------- */

/**
 * The fonts a theme can pick from: bundled with MFDIY, so an MFD looks the same on every screen,
 * and loaded in `packages/instruments/src/theme/fonts.ts` (Martian Mono, the interface's too, in
 * `packages/ui/src/styles/fonts.css.ts`). A theme names one; it never supplies its own font stack
 * (ADR-0011). The theme editor offers them in a picker, not a text field. Martian Mono, then the
 * candidates from `docs/research/mfd-fonts.md`, all on trial, to be narrowed before the beta.
 */
export const bundledFonts = [
  'Martian Mono',
  'Azeret Mono',
  'Barlow Condensed',
  'IBM Plex Mono',
  'JetBrains Mono',
  'Jost',
  'Oxanium',
  'Saira',
  'Space Grotesk',
  'Space Mono',
  'VT323'
] as const;

export type BundledFont = (typeof bundledFonts)[number];

/* ---------------- Colour scales ---------------- */

/** Named by role, never by hue, so a theme can recolour a scale without its name becoming wrong. */
export const scaleNames = ['neutral', 'accent', 'warning', 'critical'] as const;

export type ScaleName = (typeof scaleNames)[number];

/** Steps count contrast away from the background, so a light theme reverses a scale. */
export const scaleSteps = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export type ScaleStep = (typeof scaleSteps)[number];

export type ScaleTokenName = `${ScaleName}.${ScaleStep}`;

/** Every step of every scale, scale by scale: the palette (ADR-0007). */
export const scaleTokenNames: readonly ScaleTokenName[] = scaleNames.flatMap(scale =>
  scaleSteps.map(step => `${scale}.${step}` as const)
);

/** Whether a value names a step of the palette, such as `neutral.5`. */
export function isScaleTokenName(value: string): value is ScaleTokenName {
  return (scaleTokenNames as readonly string[]).includes(value);
}

const scaleDescriptions: Record<ScaleName, string> = {
  neutral: 'Neutral: backgrounds, lines and text.',
  accent: 'Accent: the theme’s colour, and whatever is on.',
  warning: 'Warning: needs attention soon (amber by default).',
  critical: 'Critical: act now (red by default).'
};

const stepRoles: Record<ScaleStep, string> = {
  1: 'background',
  2: 'raised surface, unlit fill',
  3: 'hover fill',
  4: 'hairline',
  5: 'strong line',
  6: 'faint text',
  7: 'dim text',
  8: 'solid: lit, selected',
  9: 'brightest text'
};

type ScaleTokenSpec = { tier: 'primitive'; type: 'color'; description: string };

const scaleTokens = Object.fromEntries(
  scaleNames.flatMap(scale =>
    scaleSteps.map(step => [
      `${scale}.${step}`,
      { tier: 'primitive', type: 'color', description: `${scaleDescriptions[scale]} Step ${step}: ${stepRoles[step]}.` }
    ])
  )
) as Record<ScaleTokenName, ScaleTokenSpec>;

/* ---------------- The contract ---------------- */

/**
 * `sharesBeatWith` names the `steps` token a fade shares the beat with: together they never exceed
 * `BLINK_STEPS`, so whatever a theme picks still winks in step with every other
 * blinking widget (ADR-0010).
 */
type StepsLimits = { sharesBeatWith?: string };

type TokenSpec =
  | ({ tier: 'primitive'; type: TokenType; description: string; values?: readonly string[] } & StepsLimits)
  | ({ tier: 'semantic' | 'component'; type: TokenType; fallback: string; description: string } & StepsLimits);

export const tokens = {
  /* ---------------- Primitive ---------------- */
  ...scaleTokens,
  'font.text': { tier: 'primitive', type: 'font', values: bundledFonts, description: 'Font for labels and text.' },
  'font.numeric': { tier: 'primitive', type: 'font', values: bundledFonts, description: 'Font for values.' },
  'label.case': {
    tier: 'primitive',
    type: 'keyword',
    values: ['uppercase', 'none'],
    description: 'Letter case of labels: `uppercase`, or `none` to show them as typed.'
  },
  'label.tracking': { tier: 'primitive', type: 'tracking', description: 'Letter spacing of labels.' },
  'light.off.tint': {
    tier: 'primitive',
    type: 'percentage',
    description: 'Light: how much of the colour it lights in an unlit legend shows, mixed into `light.off.text`.'
  },
  'bar.track.tint': {
    tier: 'primitive',
    type: 'percentage',
    description:
      "Bar: how much of its alert's colour tints its empty tracks at warning and while critical winks, mixed into the surface."
  },
  'history.fill.tint': {
    tier: 'primitive',
    type: 'percentage',
    description:
      "How strongly the area under a history's line is filled, where it's filled: 0% leaves only the line, 100% is as strong as the line."
  },
  'light.fill': {
    tier: 'primitive',
    type: 'keyword',
    values: ['off', 'on'],
    description:
      'Light: `on` fills a lit Light with its colour, as a critical one is, its legend in `light.fill.text`; `off` lights only its legend and rim.'
  },
  'warning.fill': {
    tier: 'primitive',
    type: 'keyword',
    values: ['off', 'on'],
    description:
      'Warning: `on` fills a Readout, a Bar or a Light at warning, as critical does, in its warning colour; critical is then told from it by its blink. `off` colours only what turns amber.'
  },
  gap: {
    tier: 'primitive',
    type: 'length',
    description: 'Space between widgets, and around them.'
  },
  padding: {
    tier: 'primitive',
    type: 'cells',
    description:
      "Space inside a widget's box, around what it shows, as a share of the page's cell, so labels and padding keep their proportion on any grid."
  },
  radius: {
    tier: 'primitive',
    type: 'length',
    description: "Corner radius of widgets, and of their parts unless a part's own radius is set."
  },
  'border.width': {
    tier: 'primitive',
    type: 'length',
    description: 'Width of outlines, and the least width of thin lines.'
  },
  'corner.width': {
    tier: 'primitive',
    type: 'length',
    description:
      'Thickness of the corners that mark a widget that can be pressed. Every widget keeps room for them, so they line up. 0 for none.'
  },
  'corner.gap': {
    tier: 'primitive',
    type: 'length',
    description: 'Space between the corners of a widget that can be pressed and the widget itself.'
  },
  glow: {
    tier: 'primitive',
    type: 'length',
    description: 'Blur radius of the glow around lit elements. 0 turns it off.'
  },
  'text.glow': {
    tier: 'primitive',
    type: 'length',
    description:
      "Blur radius of a glow around every letter and digit, in its own colour, like a CRT's phosphor. 0 turns it off."
  },
  'blink.on': {
    tier: 'primitive',
    type: 'steps',
    description:
      "Critical blinks: how many of the beat's twelve steps it's red before it fades or winks. 10 is five sixths of a second; 12 never blinks; 0 never lights up, showing only the wink."
  },
  'blink.fade': {
    tier: 'primitive',
    type: 'steps',
    sharesBeatWith: 'blink.on',
    description:
      'Critical blinks: how many steps it takes to fade into the wink after its steps on, then red again at once on the beat, like a CRT. Together with its steps on, never more than twelve; 0 cuts at once.'
  },

  /* ---------------- Semantic ---------------- */
  background: {
    tier: 'semantic',
    type: 'color',
    fallback: 'neutral.1',
    description: 'Behind the widgets: the MFD itself, and the gaps between widgets.'
  },
  surface: {
    tier: 'semantic',
    type: 'color',
    fallback: 'background',
    description: "Widget surfaces: inside a widget's outline. Unless set, widgets sit on the background."
  },
  text: { tier: 'semantic', type: 'color', fallback: 'neutral.9', description: 'Text.' },
  'text.dim': { tier: 'semantic', type: 'color', fallback: 'neutral.7', description: 'Labels and secondary text.' },
  'text.faint': {
    tier: 'semantic',
    type: 'color',
    fallback: 'neutral.6',
    description: 'Text that should recede, dimmer than labels, such as leading zeros.'
  },
  line: { tier: 'semantic', type: 'color', fallback: 'neutral.4', description: 'Outlines.' },
  accent: {
    tier: 'semantic',
    type: 'color',
    fallback: 'accent.8',
    description:
      "The theme's colour, where it marks rather than reports: the focus ring, the prompt to tap to engage, a press waiting for the game. What's on follows it unless set."
  },
  'status.on': { tier: 'semantic', type: 'color', fallback: 'accent', description: 'On, nominal.' },
  'status.warning': { tier: 'semantic', type: 'color', fallback: 'warning.8', description: 'Warning.' },
  'status.critical': { tier: 'semantic', type: 'color', fallback: 'critical.8', description: 'Critical.' },
  'status.warning.text': {
    tier: 'semantic',
    type: 'color',
    fallback: 'neutral.1',
    description: 'Text on warning, where a theme fills what warns (`warning.fill`).'
  },
  'status.critical.text': {
    tier: 'semantic',
    type: 'color',
    fallback: 'neutral.1',
    description: 'Text on critical.'
  },
  'critical.glow': {
    tier: 'semantic',
    type: 'length',
    fallback: 'glow',
    description: 'Blur radius of the glow around what is critical. 0 turns it off.'
  },
  track: {
    tier: 'semantic',
    type: 'color',
    fallback: 'accent.3',
    description:
      "The empty part of anything that fills, such as a bar's track: a step brighter than unlit, so it stands out from the surface."
  },
  history: {
    tier: 'semantic',
    type: 'color',
    fallback: 'text.dim',
    description: "A value's recent history, as a widget draws it; beyond a threshold, it takes the status colour."
  },
  zeros: {
    tier: 'semantic',
    type: 'color',
    fallback: 'text.faint',
    description: 'Leading zeros, dimmer than the digits that count.'
  },

  /* ---------------- Component ---------------- */
  'label.text': {
    tier: 'component',
    type: 'color',
    fallback: 'text',
    description: 'Label: its text, without an action, on the page.'
  },
  'label.key.text': {
    tier: 'component',
    type: 'color',
    fallback: 'text',
    description: "Label: its text, when it has an action, on its key's surface."
  },
  'label.key.surface': {
    tier: 'component',
    type: 'color',
    fallback: 'surface',
    description: 'Label: its key, when it has an action, so it sits among Lights as one more key.'
  },
  'label.key.line': {
    tier: 'component',
    type: 'color',
    fallback: 'line',
    description: "Label: its key's outline, when it has an action."
  },
  'label.key.line.width': {
    tier: 'component',
    type: 'length',
    fallback: 'border.width',
    description:
      "Label: its key's outline width; a bare Label keeps the same room, so its legend sits where a key's would."
  },
  'light.on': {
    tier: 'component',
    type: 'color',
    fallback: 'status.on',
    description: 'Light: legend and rim when on.'
  },
  'light.on.text': {
    tier: 'component',
    type: 'color',
    fallback: 'light.on',
    description: 'Light: legend when on, if not the colour of its rim.'
  },
  'light.line': {
    tier: 'component',
    type: 'color',
    fallback: 'line',
    description: 'Light: its outline while unlit.'
  },
  'light.line.width': {
    tier: 'component',
    type: 'length',
    fallback: 'border.width',
    description: "Light: its outline's width."
  },
  'light.off.surface': {
    tier: 'component',
    type: 'color',
    fallback: 'surface',
    description: "Light: lens, unless it's lit and filled."
  },
  'light.off.text': {
    tier: 'component',
    type: 'color',
    fallback: 'light.off.surface',
    description:
      'Light: legend when off, before the colour it lights in is mixed in at `light.off.tint`. The lens unless set, so only that colour shows.'
  },
  'light.fill.text': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical.text',
    description: 'Light: legend when lit and filled (`light.fill`).'
  },
  'light.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'glow',
    description: 'Light: blur radius of its glow when lit, and of its legend. 0 turns it off.'
  },
  'light.critical.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'critical.glow',
    description: 'Light: blur radius of the glow around it when critical. 0 turns it off.'
  },
  'light.rim.width': {
    tier: 'component',
    type: 'length',
    fallback: 'light.line.width',
    description:
      'Light: thickness of its rim when lit, drawn inwards from its outline. Unless set, as thick as the outline; a theme without glow thickens it, so a lit Light still stands out.'
  },
  'light.warning': {
    tier: 'component',
    type: 'color',
    fallback: 'status.warning',
    description: 'Light: legend and rim when warning.'
  },
  'light.warning.text': {
    tier: 'component',
    type: 'color',
    fallback: 'light.warning',
    description: 'Light: legend when warning, if not the colour of its rim.'
  },
  'light.critical': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical',
    description: 'Light: fill when critical.'
  },
  'light.critical.text': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical.text',
    description: 'Light: label when critical.'
  },
  'bar.line': { tier: 'component', type: 'color', fallback: 'line', description: 'Bar: its outline.' },
  'bar.line.width': {
    tier: 'component',
    type: 'length',
    fallback: 'border.width',
    description: "Bar: its outline's width."
  },
  'bar.fill': { tier: 'component', type: 'color', fallback: 'status.on', description: 'Bar: fill.' },
  'bar.warning': {
    tier: 'component',
    type: 'color',
    fallback: 'status.warning',
    description: 'Bar: at warning, its label, unit, end labels, box and the tint of its tracks.'
  },
  'bar.critical': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical',
    description:
      'Bar: when critical, its fill; while it winks, its fill, value, label, unit, end labels, box and the tint of its tracks.'
  },
  'bar.fill.warning': {
    tier: 'component',
    type: 'color',
    fallback: 'bar.warning',
    description: 'Bar: fill and value, warning.'
  },
  'bar.fill.radius': {
    tier: 'component',
    type: 'length',
    fallback: 'bar.track.radius',
    description: "Bar: corner radius of the fill's leading end. Unless set, as round as the track."
  },
  'bar.range.radius': {
    tier: 'component',
    type: 'length',
    fallback: 'bar.fill.radius',
    description: "Bar: corner radius of the recent range's ends. Unless set, as round as the fill."
  },
  'bar.threshold.radius': {
    tier: 'component',
    type: 'length',
    fallback: 'bar.fill.radius',
    description: "Bar: corner radius of a threshold's part where it starts. Unless set, as round as the fill."
  },
  'bar.track': { tier: 'component', type: 'color', fallback: 'track', description: 'Bar: empty track.' },
  'bar.track.radius': {
    tier: 'component',
    type: 'length',
    fallback: 'radius',
    description: "Bar: corner radius of its tracks, the bar's own and those beside it. Unless set, the theme's radius."
  },
  'bar.label': { tier: 'component', type: 'color', fallback: 'text.dim', description: 'Bar: label.' },
  'bar.unit': { tier: 'component', type: 'color', fallback: 'text.dim', description: 'Bar: unit.' },
  'bar.value': { tier: 'component', type: 'color', fallback: 'text', description: 'Bar: value.' },
  'bar.history': {
    tier: 'component',
    type: 'color',
    fallback: 'history',
    description: "Bar: the value's recent range, on the rail beside the bar."
  },
  'bar.fill.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'glow',
    description: 'Bar: blur radius of the glow around its fill. 0 turns it off.'
  },
  'bar.critical.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'critical.glow',
    description: 'Bar: blur radius of the glow around it when critical. 0 turns it off.'
  },
  'readout.line': {
    tier: 'component',
    type: 'color',
    fallback: 'line',
    description: 'Readout: its outline, when it is boxed.'
  },
  'readout.line.width': {
    tier: 'component',
    type: 'length',
    fallback: 'border.width',
    description: "Readout: its outline's width, when it is boxed."
  },
  'readout.value': { tier: 'component', type: 'color', fallback: 'text', description: 'Readout: value.' },
  'readout.unit': { tier: 'component', type: 'color', fallback: 'text.dim', description: 'Readout: unit.' },
  'readout.label': { tier: 'component', type: 'color', fallback: 'text.dim', description: 'Readout: label.' },
  'readout.warning': {
    tier: 'component',
    type: 'color',
    fallback: 'status.warning',
    description: 'Readout: at warning, its value, zeros, label, unit and box.'
  },
  'readout.critical': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical',
    description: 'Readout: when critical, its fill; while it winks, its value, zeros, label, unit and box.'
  },
  'light.blink.on': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.on',
    description: 'Light: how many steps of the beat it stays on while critical blinks.'
  },
  'light.blink.fade': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.fade',
    sharesBeatWith: 'light.blink.on',
    description: 'Light: how many steps of the beat it takes to fade into the wink while critical blinks.'
  },
  'readout.blink.on': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.on',
    description: 'Readout: how many steps of the beat it stays on while critical blinks.'
  },
  'readout.blink.fade': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.fade',
    sharesBeatWith: 'readout.blink.on',
    description: 'Readout: how many steps of the beat it takes to fade into the wink while critical blinks.'
  },
  'bar.blink.on': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.on',
    description: 'Bar: how many steps of the beat it stays on while critical blinks.'
  },
  'bar.blink.fade': {
    tier: 'component',
    type: 'steps',
    fallback: 'blink.fade',
    sharesBeatWith: 'bar.blink.on',
    description: 'Bar: how many steps of the beat it takes to fade into the wink while critical blinks.'
  },
  'readout.history': {
    tier: 'component',
    type: 'color',
    fallback: 'history',
    description: "Readout: the value's history, drawn behind it."
  },
  'readout.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'critical.glow',
    description: 'Readout: blur radius of the glow around it when critical. 0 turns it off.'
  },
  'readout.zeros': {
    tier: 'component',
    type: 'color',
    fallback: 'zeros',
    description: 'Readout: leading zeros, and the dashes shown without a value.'
  },
  'bar.zeros': {
    tier: 'component',
    type: 'color',
    fallback: 'zeros',
    description: 'Bar: leading zeros, and the dashes shown without a value.'
  },
  'press.cue': {
    tier: 'component',
    type: 'color',
    fallback: 'text.dim',
    description: 'Pressable widgets: the corners that show they can be pressed.'
  },
  'press.accepted': {
    tier: 'component',
    type: 'color',
    fallback: 'status.on',
    description: 'Pressable widgets: the corners once the game accepted the press.'
  },
  'press.pending': {
    tier: 'component',
    type: 'color',
    fallback: 'accent',
    description: 'Pressable widgets: waiting for the game to answer.'
  },
  'press.ripple': {
    tier: 'component',
    type: 'color',
    fallback: 'text',
    description: 'Pressable widgets: the ripple from where they were touched.'
  },
  'press.glow': {
    tier: 'component',
    type: 'length',
    fallback: 'critical.glow',
    description:
      'Pressable widgets: blur radius of the glow around the rim as the game answers a press. 0 turns it off.'
  },
  'press.failed': {
    tier: 'component',
    type: 'color',
    fallback: 'status.critical',
    description: 'Pressable widgets: the game refused the press.'
  }
} as const satisfies Record<string, TokenSpec>;

export type TokenName = keyof typeof tokens;

export const tokenNames = Object.keys(tokens) as TokenName[];

export type PrimitiveTokenName = {
  [K in TokenName]: (typeof tokens)[K]['tier'] extends 'primitive' ? K : never;
}[TokenName];

/** Kebab-case CSS custom property name without the leading dashes, e.g. `mfd-status-on`. */
export function toCssVariableName(token: TokenName): string {
  return `mfd-${token.replaceAll('.', '-')}`;
}

function fallbackChain(name: TokenName): TokenName[] {
  const spec: TokenSpec = tokens[name];

  return 'fallback' in spec ? [name, ...fallbackChain(spec.fallback as TokenName)] : [name];
}

/**
 * Returns a CSS value for a token that resolves its whole fallback chain at the point of use,
 * e.g. `token('light.on')` → `var(--mfd-light-on, var(--mfd-status-on, var(--mfd-accent-8)))`.
 *
 * Always use this in styles instead of naming the variables directly, so overrides at any level
 * (document, page, widget) and any tier take effect.
 */
export function token(name: TokenName): string {
  return fallbackChain(name).reduceRight(
    (inner, link) => `var(--${toCssVariableName(link)}${inner ? `, ${inner}` : ''})`,
    ''
  );
}

/**
 * The value a token ends up with in a theme: its own, or the first one set along its fallback
 * chain, and where that names a palette step (`neutral.5`), the step's. For themes that never change at runtime, such as the brand's (`mfdiy`), so their tokens
 * can be resolved once at build time.
 */
export function resolveToken(name: TokenName, values: Partial<Record<TokenName, string>>): string | undefined {
  const value = fallbackChain(name)
    .map(link => values[link])
    .find(found => found !== undefined);

  return value !== undefined && isScaleTokenName(value) && !isScaleTokenName(name) ? values[value] : value;
}

export type FontTokenName = {
  [K in TokenName]: (typeof tokens)[K]['type'] extends 'font' ? K : never;
}[TokenName];

/**
 * A font token as a CSS `font-family`, with a generic fallback for the moment before the bundled
 * font has loaded. Use this instead of `token()` for fonts.
 */
export function fontFamily(name: FontTokenName): string {
  return `${token(name)}, ui-monospace, monospace`;
}

/* ---------------- Value validation ---------------- */

/**
 * Shared themes are untrusted input. Values end up in CSS custom properties, so anything that could
 * load a resource (`url()`, `image-set()`), escape the declaration (`;`, braces), smuggle comments or
 * escapes, or reference other variables is rejected outright before type-specific checks.
 */
const UNSAFE_VALUE = /url\(|image\(|image-set\(|src\(|var\(|env\(|attr\(|expression\(|[;{}<>\\@]|\/\*|\*\//i;

const NUMBER = String.raw`-?(?:\d+(?:\.\d*)?|\.\d+)`;

/**
 * Hex: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. A colour other than the
 * palette's own steps may name a step instead (`neutral.5`), and follows it (ADR-0013).
 */
const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Units only, never negative (ADR-0009): `0`, or `cqmin` measured against the screen. */
const LENGTH_PATTERN = /^(?:0|(?:\d+(?:\.\d*)?|\.\d+)cqmin)$/;

/**
 * A length as the theme editor shows it: a plain number of units (ADR-0009), with no CSS
 * unit, which a player never sees. `undefined` for a value that isn't a length.
 */
export function lengthToUnits(value: string): number | undefined {
  const trimmed = value.trim();

  if (!LENGTH_PATTERN.test(trimmed)) {
    return undefined;
  }

  return trimmed === '0' ? 0 : Math.round(parseFloat(trimmed) * 10 * 1000) / 1000;
}

/** A number of units, as a player types it in the theme editor, as a theme stores it (ADR-0009). */
export function unitsToLength(units: number): string {
  const tenths = Math.round(Math.max(0, units) * 1000) / 10000;

  return tenths === 0 ? '0' : `${tenths}cqmin`;
}

const TRACKING_PATTERN = new RegExp(`^(?:0|${NUMBER}em)$`);

/** A share of the cell: a plain number from 0 to 1, such as `0.12`. */
const CELLS_PATTERN = /^(?:0(?:\.\d+)?|\.\d+|1(?:\.0+)?)$/;

/** A whole or decimal percentage from 0 to 100. */
const PERCENTAGE_PATTERN = /^(?:100|\d{1,2}(?:\.\d+)?)%$/;

const STEPS_PATTERN = /^\d{1,2}$/;

export function isValidTokenValue(token: TokenName, value: string): boolean {
  const trimmed = value.trim();

  if (trimmed.length === 0 || trimmed.length > 200 || UNSAFE_VALUE.test(trimmed)) {
    return false;
  }

  const spec: TokenSpec = tokens[token];

  switch (spec.type) {
    case 'color':
      return HEX_COLOR_PATTERN.test(trimmed) || (!isScaleTokenName(token) && isScaleTokenName(trimmed));
    case 'length':
      return LENGTH_PATTERN.test(trimmed);
    case 'tracking':
      return TRACKING_PATTERN.test(trimmed);
    case 'cells':
      return CELLS_PATTERN.test(trimmed);
    case 'percentage':
      return PERCENTAGE_PATTERN.test(trimmed);
    case 'steps':
      return STEPS_PATTERN.test(trimmed) && Number(trimmed) <= BLINK_STEPS;
    case 'font':
    case 'keyword':
      return 'values' in spec && spec.values !== undefined && spec.values.includes(trimmed);
  }
}

export const TokenValuesSchema = v.pipe(
  v.record(v.picklist(tokenNames), v.string()),
  v.check(
    values => Object.entries(values).every(([token, value]) => isValidTokenValue(token as TokenName, value)),
    'Theme contains an invalid or unsafe token value.'
  )
);

export type TokenValues = Partial<Record<TokenName, string>>;

export const ThemeSchema = v.object({
  schema: v.literal(THEME_SCHEMA_VERSION),
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  author: v.optional(v.pipe(v.string(), v.maxLength(64))),
  tokens: TokenValuesSchema
});

export type Theme = v.InferOutput<typeof ThemeSchema>;
