import { scaleSteps, type ScaleName, type ScaleTokenName } from '@mfdiy/schema';

/*
 * Colour maths in OKLCH: the contrast and distance the built-in themes are checked against, and a
 * first sketch of the theme editor's seeding, which builds a scale from one pinned colour so
 * neighbouring steps stay clearly distinct (themes/standard-themes.md, themes/theme-editor.md). Not
 * part of the contract.
 */

type Oklch = { c: number; h: number; l: number };

function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function fromLinear(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map(index => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255)) as [
    number,
    number,
    number
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
  };
}

function oklchToLinearRgb({ c, h, l }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1
  ];
}

/** The colour as hex, losing chroma until it fits in sRGB, so its lightness and hue stay put. */
export function oklchToHex(colour: Oklch): string {
  let c = colour.c;
  let rgb = oklchToLinearRgb({ ...colour, c });

  while (rgb.some(channel => channel < -0.0001 || channel > 1.0001) && c > 0) {
    c = Math.max(0, c - 0.002);
    rgb = oklchToLinearRgb({ ...colour, c });
  }

  return `#${rgb
    .map(channel =>
      Math.round(Math.min(1, Math.max(0, fromLinear(Math.min(1, Math.max(0, channel))))) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

/** Relative luminance, for WCAG contrast. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(index => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255)) as [
    number,
    number,
    number
  ];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours, 1 to 21. */
export function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];

  return (light + 0.05) / (dark + 0.05);
}

type ScaleOptions = {
  /** A light theme: steps count contrast away from a light background, so the scale runs dark. */
  light?: boolean | undefined;
};

type NeutralOptions = ScaleOptions & {
  /**
   * Raises the dark steps (OKLCH lightness, e.g. 0.03), most at the background and fading out by
   * the text, so a strongly tinted surface shows its colour: near black, there's little room for it.
   */
  lift?: number | undefined;
};

/**
 * A neutral scale: a tinted grey of one hue, from background to brightest text. `chroma` is the
 * tint at its strongest (around 0.01 for a near-grey, 0.05 for a strongly coloured neutral).
 */
export function neutralScale(hue: number, chroma: number, { lift = 0, light = false }: NeutralOptions = {}): string[] {
  const lightness = light
    ? [0.975, 0.935, 0.89, 0.83, 0.75, 0.64, 0.53, 0.36, 0.22]
    : [0.13, 0.19, 0.255, 0.32, 0.39, 0.46, 0.54, 0.75, 0.95];
  const tint = light ? [0.25, 0.4, 0.55, 0.7, 0.8, 0.9, 1, 1, 0.9] : [0.45, 0.6, 0.75, 0.9, 1, 1, 1, 0.8, 0.45];

  return lightness.map((l, index) =>
    oklchToHex({ c: chroma * (tint[index] ?? 1), h: hue, l: light ? l : l + lift * Math.max(0, 1 - index / 7) })
  );
}

/**
 * A colour scale pinned at step 8 (solid: lit, selected) to `solid`, the brand colour
 * as given. Steps 1–7 climb evenly towards it in its hue; step 9 is a pale tint of it for the
 * brightest text.
 */
export function colourScale(solid: string, { light = false }: ScaleOptions = {}): string[] {
  const pinned = hexToOklch(solid);
  const first = light ? 0.97 : 0.13;
  const seventh = light ? Math.max(pinned.l + 0.1, 0.62) : Math.min(pinned.l - 0.09, 0.66);
  const ninth = light ? Math.min(pinned.l - 0.18, 0.3) : Math.max(0.95, Math.min(0.995, pinned.l + 0.05));
  const tint = [0.22, 0.33, 0.46, 0.58, 0.7, 0.82, 0.92];

  const steps = tint.map((share, index) =>
    oklchToHex({ c: pinned.c * share, h: pinned.h, l: first + ((seventh - first) * index) / 6 })
  );

  return [...steps, solid, oklchToHex({ c: pinned.c * (light ? 0.8 : 0.3), h: pinned.h, l: ninth })];
}

/** A scale's nine values as its tokens, e.g. `{ 'accent.1': …, …, 'accent.9': … }`. */
export function scaleTokens(name: ScaleName, values: string[]): Record<ScaleTokenName, string> {
  return Object.fromEntries(scaleSteps.map((step, index) => [`${name}.${step}`, values[index]])) as Record<
    ScaleTokenName,
    string
  >;
}

/** How far apart two hex colours are in OKLab: about 0.02 is barely visible, 0.1 clearly different. */
export function distance(first: string, second: string): number {
  const [a, b] = [hexToOklch(first), hexToOklch(second)].map(({ c, h, l }) => [
    l,
    c * Math.cos((h * Math.PI) / 180),
    c * Math.sin((h * Math.PI) / 180)
  ]) as [[number, number, number], [number, number, number]];

  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
