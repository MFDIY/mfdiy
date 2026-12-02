import type { SpecimenName } from './specimens.js';
import type { Area, TokenValues } from '@mfdiy/schema';

import { applyTokens, LayoutArea, LayoutGrid, mfdRoot } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';

import * as styles from './ThemeOverview.css.js';
import { themeSections } from './sections.js';
import { specimens } from './specimens.js';

type Placed = { area: Area; section: string; specimen: SpecimenName };

const at = (column: number, row: number, columnSpan: number, rowSpan: number): Area => ({
  column,
  columnSpan,
  row,
  rowSpan
});

/** A page of every specimen, each opening the section that edits it most. */
const placed: readonly Placed[] = [
  { area: at(1, 1, 5, 3), section: 'readout', specimen: 'readout' },
  { area: at(6, 1, 5, 3), section: 'alerts', specimen: 'readoutWarning' },
  { area: at(11, 1, 5, 3), section: 'alerts', specimen: 'readoutCritical' },
  { area: at(1, 4, 5, 3), section: 'bar', specimen: 'bar' },
  { area: at(6, 4, 5, 3), section: 'bar', specimen: 'barWarning' },
  { area: at(11, 4, 5, 3), section: 'alerts', specimen: 'barCritical' },
  { area: at(1, 7, 4, 2), section: 'light', specimen: 'lightOn' },
  { area: at(5, 7, 4, 2), section: 'light', specimen: 'lightOff' },
  { area: at(9, 7, 4, 2), section: 'light', specimen: 'lightWarning' },
  { area: at(13, 7, 3, 2), section: 'alerts', specimen: 'lightCritical' },
  { area: at(1, 9, 4, 2), section: 'pressing', specimen: 'key' },
  { area: at(5, 9, 4, 2), section: 'pressing', specimen: 'keyPending' },
  { area: at(9, 9, 4, 2), section: 'pressing', specimen: 'keyFailed' },
  { area: at(13, 9, 3, 2), section: 'text', specimen: 'label' }
];

const GRID = { columns: 15, rows: 10 };

export type ThemeOverviewProps = {
  /** Fires with the id of the section that edits the specimen pressed. */
  onPick: (section: string) => void;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * The theme being edited on a page of widgets in fixed states, filling the room it's given as a
 * screen would (0028). Pressing a widget opens the section of the panel that edits it.
 */
export function ThemeOverview({ onPick, values }: ThemeOverviewProps) {
  return (
    <Box
      className={mfdRoot}
      containerType='size'
      cssVariables={applyTokens(values)}
      height='full'
      overflow='hidden'
      width='full'
    >
      <Box className={styles.screen} height='full'>
        <LayoutGrid className={styles.page} grid={GRID} height='full' measuresCell>
          {placed.map(({ area, section, specimen }) => (
            <LayoutArea area={area} key={specimen} minHeight='none' minWidth='none' position='relative'>
              <Box height='full' inert>
                {specimens[specimen]}
              </Box>
              <Box
                appearance='none'
                aria-label={`Edit ${themeSections.find(entry => entry.id === section)?.title ?? section}`}
                backgroundColor='transparent'
                borderStyle='hidden'
                cursor='pointer'
                height='full'
                inset='none'
                onClick={() => onPick(section)}
                outlineColor='focus'
                outlineStyle={{ default: 'none', focusVisible: 'solid' }}
                outlineWidth='focus'
                padding='none'
                position='absolute'
                tagName='button'
                type='button'
                width='full'
              />
            </LayoutArea>
          ))}
        </LayoutGrid>
      </Box>
    </Box>
  );
}
