import type { ScaleName, ScaleStep, ScaleTokenName } from '@mfdiy/schema';

type Roles = readonly [string, string, string, string, string, string, string, string, string];

/**
 * What each step of each scale is generally for on an MFD, briefly, as the palette's tooltips say it
 * (themes/theme-editor.md): from step 1, the darkest, to step 9, the brightest.
 */
const roles: Record<ScaleName, Roles> = {
  neutral: [
    'Background',
    'Raised surfaces',
    'Faint fills',
    'Outlines',
    'Strong outlines',
    'Faint text, leading zeros',
    'Label text',
    'Bright text',
    'Text and values'
  ],
  accent: [
    'Tinted background',
    'Tinted surfaces',
    'Bar tracks',
    'Tinted outlines',
    'Strong tinted outlines',
    'Faint accent text',
    'Dim accent text',
    'The accent: lit lights, bar fills',
    'Bright accent text'
  ],
  warning: [
    'Tinted background',
    'Tinted surfaces',
    'Faint warning fills',
    'Warning outlines',
    'Strong warning outlines',
    'Faint warning text',
    'Dim warning text',
    'Warning: lit lights, amber digits',
    'Bright warning text'
  ],
  critical: [
    'Tinted background',
    'Tinted surfaces',
    'Faint critical fills',
    'Critical outlines',
    'Strong critical outlines',
    'Faint critical text',
    'Dim critical text',
    'Critical: red fills',
    'Bright critical text'
  ]
};

/** What a step of the palette is generally for, as its tooltip says it. */
export function paletteRole(step: ScaleTokenName): string {
  const [scale, number] = step.split('.') as [ScaleName, `${ScaleStep}`];

  return roles[scale][Number(number) - 1] ?? '';
}
