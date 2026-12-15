import type { BundledFont } from '@mfdiy/schema';

import '@fontsource-variable/azeret-mono';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/jost';
import '@fontsource-variable/oxanium';
import '@fontsource-variable/saira';
import '@fontsource-variable/space-grotesk';
import '@fontsource/barlow-condensed';
import '@fontsource/ibm-plex-mono';
import '@fontsource/space-mono';
import './fonts.css.js';

export type BundledFontFace = {
  /** How wide its digits are, as a share of its size (tabular figures), so values fill their width. */
  advance: number;
  /**
   * How far its digits' baseline sits above the bottom of a line set solid, as a share of its size,
   * so smaller decimals sit on the whole digits' baseline (widgets/digits.md); measured in Chromium.
   */
  baseline: number;
  /** The family its files register, as CSS takes it. */
  family: string;
};

/**
 * How each font a theme can name is drawn (ADR-0011): its family, loaded here from Fontsource (SIL
 * Open Font License; Martian Mono in `@mfdiy/ui`, VT323 in `fonts.css.ts`, drawn larger), and its
 * digits' width, measured in `docs/research/mfd-fonts.md`. Declaring a font costs nothing until a
 * theme uses it, and then only the scripts it shows are fetched.
 */
export const bundledFontFaces: Record<BundledFont, BundledFontFace> = {
  'Martian Mono': { advance: 0.65, baseline: 0.1, family: "'Martian Mono'" },
  'Azeret Mono': { advance: 0.65, baseline: 0.147, family: "'Azeret Mono Variable'" },
  'Barlow Condensed': { advance: 0.434, baseline: 0.1, family: "'Barlow Condensed'" },
  'IBM Plex Mono': { advance: 0.6, baseline: 0.125, family: "'IBM Plex Mono'" },
  'JetBrains Mono': { advance: 0.6, baseline: 0.14, family: "'JetBrains Mono Variable'" },
  Jost: { advance: 0.58, baseline: 0.153, family: "'Jost Variable'" },
  Oxanium: { advance: 0.578, baseline: 0.21, family: "'Oxanium Variable'" },
  Saira: { advance: 0.62, baseline: 0.152, family: "'Saira Variable'" },
  'Space Grotesk': { advance: 0.62, baseline: 0.154, family: "'Space Grotesk Variable'" },
  'Space Mono': { advance: 0.612, baseline: 0.121, family: "'Space Mono'" },
  VT323: { advance: 0.5, baseline: 0.13, family: "'VT323'" }
};
