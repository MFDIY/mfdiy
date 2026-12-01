import type { CSSProperties } from 'react';

import { assignInlineVars } from '@vanilla-extract/dynamic';

import { digitAdvance } from '../../primitives/shared.css.js';
import { vars } from '../contract.css.js';

/*
 * Exploration only, never shipped: fonts that could be bundled beside Martian Mono, and a pairing
 * for each manufacturer theme, to choose a set from (docs/research/mfd-fonts.md). Every font here
 * has tabular digits and covers more than basic Latin, as the maintainer asked on 2026-12-01; the
 * fonts are Storybook-only dev dependencies from Fontsource (SIL Open Font License).
 */

export type FontCandidate = {
  /** Its digits' width at its normal width and weight, as a share of its size (tabular figures). */
  advance: number;
  character: string;
  /** The family the font's files register. */
  family: string;
  kind: string;
  name: string;
  /** Scripts beyond basic Latin, from the font's files. */
  scripts: string;
};

export const fontCandidates: FontCandidate[] = [
  {
    advance: 0.65,
    character: 'the house font (at 87.5 % width)',
    family: 'Martian Mono',
    kind: 'mono, width and weight',
    name: 'Martian Mono',
    scripts: 'Latin Extended, Cyrillic'
  },
  {
    advance: 0.6,
    character: 'neutral, technical',
    family: 'JetBrains Mono Variable',
    kind: 'mono, weight',
    name: 'JetBrains Mono',
    scripts: 'Latin Extended, Cyrillic, Greek, Vietnamese'
  },
  {
    advance: 0.6,
    character: 'precise, engineered',
    family: 'IBM Plex Mono',
    kind: 'mono',
    name: 'IBM Plex Mono',
    scripts: 'Latin Extended, Cyrillic, Vietnamese'
  },
  {
    advance: 0.612,
    character: 'retro-futurist, quirky',
    family: 'Space Mono',
    kind: 'mono',
    name: 'Space Mono',
    scripts: 'Latin Extended, Vietnamese'
  },
  {
    advance: 0.65,
    character: 'wide, airy',
    family: 'Azeret Mono Variable',
    kind: 'mono, weight',
    name: 'Azeret Mono',
    scripts: 'Latin Extended'
  },
  {
    advance: 0.6,
    character: 'strict mono to soft casual sans, in one heavy file',
    family: 'Recursive Variable',
    kind: 'mono↔sans, casual',
    name: 'Recursive',
    scripts: 'Latin Extended, Vietnamese; not Russian (extended Cyrillic only)'
  },
  {
    advance: 0.62,
    character: 'condensed industrial to expanded, in one file',
    family: 'Saira Variable',
    kind: 'sans, width and weight',
    name: 'Saira',
    scripts: 'Latin Extended, Vietnamese'
  },
  {
    advance: 0.434,
    character: 'DIN-like, utilitarian',
    family: 'Barlow Condensed',
    kind: 'sans, condensed',
    name: 'Barlow Condensed',
    scripts: 'Latin Extended, Vietnamese'
  },
  {
    advance: 0.578,
    character: 'angular sci-fi',
    family: 'Oxanium Variable',
    kind: 'sans, weight',
    name: 'Oxanium',
    scripts: 'Latin Extended'
  },
  {
    advance: 0.58,
    character: 'geometric, elegant',
    family: 'Jost Variable',
    kind: 'sans, weight',
    name: 'Jost',
    scripts: 'Latin Extended, Cyrillic'
  },
  {
    advance: 0.62,
    character: 'quirky grotesk, pairs with Space Mono',
    family: 'Space Grotesk Variable',
    kind: 'sans, weight',
    name: 'Space Grotesk',
    scripts: 'Latin Extended, Vietnamese'
  },
  {
    advance: 0.62,
    character: 'soft sci-fi; its 4 is 0.5 % narrower than its other digits, so only nearly tabular',
    family: 'Exo 2 Variable',
    kind: 'sans, weight',
    name: 'Exo 2',
    scripts: 'Latin Extended, Cyrillic, Vietnamese'
  }
];

export type FontPairing = {
  /** Its number font's digits' width as this pairing sets it (width, weight, axes), measured. */
  advance: number;
  /** Variable axes beyond width and weight, e.g. Recursive's casual. */
  axes?: string;
  labels: string;
  numbers: string;
  stretch?: string;
  /** The research's pairing this replaces, as one of its fonts no longer qualifies. */
  was?: string;
  weight?: number;
};

/** A pairing per manufacturer theme, by the theme's name. */
export const fontPairings: Record<string, FontPairing> = {
  'Aegis Dynamics': {
    advance: 0.578,
    labels: 'Saira',
    numbers: 'Oxanium',
    stretch: '112.5%',
    was: 'Chakra Petch labels, then Michroma'
  },
  'Anvil Aerospace': {
    advance: 0.6,
    labels: 'Barlow Condensed',
    numbers: 'JetBrains Mono',
    was: 'Big Shoulders Stencil labels',
    weight: 600
  },
  AopoA: { advance: 0.6, axes: '"CASL" 1, "MONO" 1', labels: 'Jost', numbers: 'Recursive', was: 'Quicksand labels' },
  'ARGO Astronautics': { advance: 0.457, labels: 'Barlow Condensed', numbers: 'Barlow Condensed', weight: 500 },
  Banu: { advance: 0.6, axes: '"CASL" 1', labels: 'Recursive', numbers: 'Recursive' },
  'Consolidated Outland': { advance: 0.612, labels: 'Space Grotesk', numbers: 'Space Mono' },
  'Crusader Industries': { advance: 0.6, labels: 'Saira', numbers: 'IBM Plex Mono', was: 'B612 and B612 Mono' },
  'Drake Interplanetary': {
    advance: 0.612,
    labels: 'Barlow Condensed',
    numbers: 'Space Mono',
    was: 'Rajdhani and Share Tech Mono',
    weight: 700
  },
  Esperia: { advance: 0.62, labels: 'Exo 2', numbers: 'Exo 2' },
  'Gatac Manufacture': { advance: 0.65, labels: 'Jost', numbers: 'Azeret Mono', was: 'Quicksand labels' },
  'Greycat Industrial': { advance: 0.482, labels: 'Saira', numbers: 'Saira', stretch: '75%' },
  'Kruger Intergalactic': { advance: 0.6, labels: 'Azeret Mono', numbers: 'IBM Plex Mono', was: 'Michroma labels' },
  MISC: { advance: 0.65, labels: 'Saira', numbers: 'Azeret Mono' },
  Mirai: { advance: 0.578, labels: 'Oxanium', numbers: 'Oxanium' },
  'Origin Jumpworks': { advance: 0.568, labels: 'Jost', numbers: 'Jost', weight: 300 },
  'Roberts Space Industries': {
    advance: 0.65,
    labels: 'Martian Mono',
    numbers: 'Martian Mono',
    stretch: '87.5%'
  },
  'Tumbril Land Systems': {
    advance: 0.6,
    labels: 'Saira',
    numbers: 'JetBrains Mono',
    stretch: '125%',
    was: 'Share Tech Mono numbers'
  }
};

function familyOf(name: string): string {
  return fontCandidates.find(font => font.name === name)?.family ?? name;
}

/** A pairing's fonts on an MFD: their variables, and the type settings the pairing needs. */
export function pairingFonts(pairing: FontPairing): { type: CSSProperties; variables: Record<string, string> } {
  return {
    type: {
      fontStretch: pairing.stretch ?? '100%',
      fontVariationSettings: pairing.axes ?? 'normal',
      fontWeight: pairing.weight ?? 400
    },
    variables: assignInlineVars({
      [digitAdvance]: String(pairing.advance),
      [vars['font.numeric']]: `'${familyOf(pairing.numbers)}'`,
      [vars['font.text']]: `'${familyOf(pairing.labels)}'`
    })
  };
}
