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

export type BundledFontFace = {
  /** How wide its digits are, as a share of its size (tabular figures), so values fill their width. */
  advance: number;
  /** The family its files register, as CSS takes it. */
  family: string;
};

/**
 * How each font a theme can name is drawn (0022): its family, loaded here from Fontsource (SIL Open
 * Font License; Martian Mono in `@mfdiy/ui`), and its digits' width, measured in
 * `docs/research/mfd-fonts.md`. Declaring a font costs nothing until a theme uses it, and then only
 * the scripts it shows are fetched.
 */
export const bundledFontFaces: Record<BundledFont, BundledFontFace> = {
  'Martian Mono': { advance: 0.65, family: "'Martian Mono'" },
  'Azeret Mono': { advance: 0.65, family: "'Azeret Mono Variable'" },
  'Barlow Condensed': { advance: 0.434, family: "'Barlow Condensed'" },
  'IBM Plex Mono': { advance: 0.6, family: "'IBM Plex Mono'" },
  'JetBrains Mono': { advance: 0.6, family: "'JetBrains Mono Variable'" },
  Jost: { advance: 0.58, family: "'Jost Variable'" },
  Oxanium: { advance: 0.578, family: "'Oxanium Variable'" },
  Saira: { advance: 0.62, family: "'Saira Variable'" },
  'Space Grotesk': { advance: 0.62, family: "'Space Grotesk Variable'" },
  'Space Mono': { advance: 0.612, family: "'Space Mono'" }
};
