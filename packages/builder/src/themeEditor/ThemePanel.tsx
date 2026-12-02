import type { ReactNode } from 'react';

import { scaleNames, scaleSteps, type TokenName, type TokenValues } from '@mfdiy/schema';
import { Box, ColorSwatch, Stack, Sticky, Text } from '@mfdiy/ui/components';

import * as styles from './ThemePanel.css.js';
import { resolvedValue, TokenField } from './TokenField.js';
import { ReferenceWidget } from './WidgetArea.js';
import { drawings } from './drawings.js';
import { scaleSection, themeSections } from './sections.js';
import { specimens } from './specimens.js';

/** The id of a section's element, to scroll it into view when a part of the overview is pressed. */
export const sectionElementId = (id: string) => `theme-section-${id}`;

export type ThemePanelProps = {
  /** Fires with a token's new value, or `undefined` to follow its fallback again. */
  onChange: (name: TokenName, value: string | undefined) => void;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * The theme editor's fields, in sections (0028): the colour scales, then one section per thing a
 * theme styles, each headed by its widget as on the reference screen and, where it sets lengths, a
 * drawing that points at each. In one column, the section's title stays in view while its fields
 * scroll under it; where two columns fit, the title and head stay in view beside them.
 */
export function ThemePanel({ onChange, values }: ThemePanelProps) {
  return (
    <Stack spacing='6x'>
      <Section id={scaleSection.id} title={scaleSection.title}>
        <Stack spacing='4x'>
          {scaleNames.map(scale => (
            <Stack key={scale} spacing='2x'>
              <Text color='text.dim' variant='label'>
                {scale}
              </Text>
              <Box display='flex' gap='1x'>
                {scaleSteps.map(step => {
                  const name = `${scale}.${step}` as const;

                  return (
                    <Box flexGrow='1' key={step} minWidth='none'>
                      <ColorSwatch
                        label={`${name}`}
                        onChange={value => onChange(name, value)}
                        value={resolvedValue(name, values)}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Stack>
          ))}
        </Stack>
      </Section>
      {themeSections.map(section => (
        <Section
          head={
            <>
              <ReferenceWidget size={section.size} values={values}>
                {specimens[section.specimen]}
              </ReferenceWidget>
              {drawings[section.id]?.(values)}
            </>
          }
          id={section.id}
          key={section.id}
          title={section.title}
        >
          <Stack spacing='4x'>
            {section.tokens.map(name => (
              <TokenField key={name} name={name} onChange={onChange} values={values} />
            ))}
          </Stack>
        </Section>
      ))}
    </Stack>
  );
}

type SectionProps = {
  children: ReactNode;
  /** Under the title: above the fields, or beside them where there's room. */
  head?: ReactNode | undefined;
  id: string;
  title: string;
};

function Section({ children, head, id, title }: SectionProps) {
  const headingId = `${sectionElementId(id)}-title`;

  return (
    <Box
      aria-labelledby={headingId}
      display='flex'
      flexDirection={{ default: 'column', [styles.BESIDE]: 'row' }}
      gap='4x'
      id={sectionElementId(id)}
      tagName='section'
    >
      <Box alignSelf='flex-start' className={styles.aside} flexDirection='column' flexShrink='0' gap='4x' width='panel'>
        <Sticky>
          <Box paddingBottom='2x' paddingTop='2x'>
            <Text id={headingId} tagName='h2' variant='heading'>
              {title}
            </Text>
          </Box>
        </Sticky>
        {head}
      </Box>
      <Box flexGrow='1' minWidth='none'>
        {children}
      </Box>
    </Box>
  );
}
