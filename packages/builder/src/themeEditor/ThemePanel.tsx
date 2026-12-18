import type { ReactNode } from 'react';

import { scaleNames, scaleSteps, type TokenName, type TokenValues } from '@mfdiy/schema';
import { Box, ColorSwatch, Stack, Sticky, Text, Tooltip, TooltipGroup } from '@mfdiy/ui/components';

import * as styles from './ThemePanel.css.js';
import { resolvedValue, TokenField } from './TokenField.js';
import { ReferenceGrid, ReferencePage, ReferenceWidget } from './WidgetArea.js';
import { drawings } from './drawings.js';
import { paletteRole } from './palette.js';
import { SPECIMEN_SIZE, scaleSection, themeSections, type ThemeSection } from './sections.js';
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
 * The theme editor's fields, in sections: the colour scales, then one section per thing a theme
 * styles, from what gives a theme its identity to what refines it, each headed by its widget as on
 * the reference screen and, where it sets lengths, a drawing that points at each. In one column, the
 * section's title stays in view while its fields scroll under it; where two columns fit, the title
 * and head stay in view beside them.
 */
export function ThemePanel({ onChange, values }: ThemePanelProps) {
  return (
    <Stack spacing='6x'>
      <Section id={scaleSection.id} spanning title={scaleSection.title}>
        <Palette onChange={onChange} values={values} />
      </Section>
      {themeSections
        .filter(section => !section.widget)
        .map(section => (
          <TokenSection key={section.id} onChange={onChange} section={section} values={values} />
        ))}
      <Box aria-labelledby={WIDGETS_HEADING} tagName='section'>
        <Stack spacing='6x'>
          <Stack spacing='2x'>
            <Text id={WIDGETS_HEADING} tagName='h2' variant='heading'>
              Widgets
            </Text>
            <Text color='text.dim' variant='body'>
              Widgets follow the choices above. Change any of them here for one kind of widget.
            </Text>
          </Stack>
          {themeSections
            .filter(section => section.widget)
            .map(section => (
              <TokenSection key={section.id} level='h3' onChange={onChange} section={section} values={values} />
            ))}
        </Stack>
      </Box>
    </Stack>
  );
}

const WIDGETS_HEADING = 'theme-widgets-title';

type TokenSectionProps = ThemePanelProps & {
  /** The title's heading level: `h3` under the Widgets heading. */
  level?: 'h2' | 'h3' | undefined;
  section: ThemeSection;
};

/** A section of tokens, headed by its widget and, where it sets lengths, a drawing. */
function TokenSection({ level = 'h2', onChange, section, values }: TokenSectionProps) {
  return (
    <Section
      head={
        <>
          {section.grid ? (
            <ReferenceGrid size={section.size ?? SPECIMEN_SIZE} values={values}>
              {section.grid.map(name => specimens[name])}
            </ReferenceGrid>
          ) : section.page ? (
            <ReferencePage columns={section.page.columns} size={section.size ?? SPECIMEN_SIZE} values={values}>
              {section.page.specimens.map(name => specimens[name])}
            </ReferencePage>
          ) : (
            <ReferenceWidget size={section.size ?? SPECIMEN_SIZE} values={values}>
              {specimens[section.specimen]}
            </ReferenceWidget>
          )}
          {drawings[section.id]?.(values)}
        </>
      }
      id={section.id}
      level={level}
      title={section.title}
    >
      <Stack spacing='4x'>
        {section.tokens.map(name => (
          <TokenField key={name} name={name} onChange={onChange} values={values} />
        ))}
      </Stack>
    </Section>
  );
}

type SectionProps = {
  children: ReactNode;
  /** Under the title: above the fields, or beside them where there's room. */
  head?: ReactNode | undefined;
  id: string;
  /** The title's heading level. Defaults to `h2`. */
  level?: 'h2' | 'h3' | undefined;
  /** Spans both columns, its title above it, where two columns fit. */
  spanning?: boolean | undefined;
  title: string;
};

function Section({ children, head, id, level = 'h2', spanning = false, title }: SectionProps) {
  const headingId = `${sectionElementId(id)}-title`;
  const heading = (
    <Sticky>
      <Box paddingBottom='2x' paddingTop='2x'>
        <Text id={headingId} tagName={level} variant='heading'>
          {title}
        </Text>
      </Box>
    </Sticky>
  );

  if (spanning) {
    return (
      <Box
        aria-labelledby={headingId}
        display='flex'
        flexDirection='column'
        gap='4x'
        id={sectionElementId(id)}
        tagName='section'
      >
        {heading}
        {children}
      </Box>
    );
  }

  return (
    <Box
      aria-labelledby={headingId}
      display='flex'
      flexDirection={{ default: 'column', [styles.BESIDE]: 'row' }}
      gap='4x'
      id={sectionElementId(id)}
      tagName='section'
    >
      <Box alignSelf='flex-start' className={styles.aside} flexDirection='column' flexShrink='0' gap='4x'>
        {heading}
        {head}
      </Box>
      <Box flexGrow='1' minWidth='none'>
        {children}
      </Box>
    </Box>
  );
}

/**
 * The colour scales as a table across the whole width on every device: a row per scale, named at its
 * start, under a header naming each step, so `neutral.5` is found without counting. Each step's
 * tooltip says what it's generally for.
 */
function Palette({ onChange, values }: ThemePanelProps) {
  return (
    <TooltipGroup>
      <Box className={styles.palette} columnGap='1x' display='grid' role='table' rowGap='2x'>
        <Box className={styles.row} role='row'>
          <Box role='columnheader' />
          {scaleSteps.map(step => (
            <Box key={step} role='columnheader' textAlign='center'>
              <Text color='text.dim' variant='label'>
                {step}
              </Text>
            </Box>
          ))}
        </Box>
        {scaleNames.map(scale => (
          <Box className={styles.row} key={scale} role='row'>
            <Box alignItems='center' display='flex' paddingRight='2x' role='rowheader'>
              <Text color='text.dim' variant='label'>
                {scale}
              </Text>
            </Box>
            {scaleSteps.map(step => {
              const name = `${scale}.${step}` as const;

              return (
                <Box key={step} minWidth='none' role='cell'>
                  <Tooltip label={paletteRole(name)}>
                    <Box>
                      <ColorSwatch
                        label={name}
                        onChange={value => onChange(name, value)}
                        value={resolvedValue(name, values)}
                      />
                    </Box>
                  </Tooltip>
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>
    </TooltipGroup>
  );
}
