import { applyTokens, LayoutArea, LayoutGrid, Light, mfdRoot, Pressable, type ThemeOption } from '@mfdiy/instruments';
import { lengthToUnits, tokens, unitsToLength, type PrimitiveTokenName, type TokenValues } from '@mfdiy/schema';
import { mfdiy } from '@mfdiy/ui';
import { Box } from '@mfdiy/ui/components';

import * as styles from './ThemeRack.css.js';

/**
 * The brand's theme (0022), its lengths scaled by how many times shorter the rack's shorter side is
 * than the MFD's above it (16:10, or 10:16 on a narrow page), so they match the MFD's.
 */
function rackTokens(narrow: boolean): TokenValues {
  const shorter = narrow ? styles.RACK_RATIO.narrow : styles.RACK_RATIO.wide / 1.6;

  return Object.fromEntries(
    Object.entries(mfdiy).map(([name, value]) => [
      name,
      tokens[name as PrimitiveTokenName].type === 'length'
        ? unitsToLength((lengthToUnits(value) ?? 0) * shorter)
        : value
    ])
  );
}

export type ThemeRackProps = {
  /** Whether the themes take turns. */
  cycling: boolean;
  /** Whether the flight is held still. */
  holding: boolean;
  /** Two rows of three keys, under a portrait MFD. */
  narrow: boolean;
  /** Turns cycling on or off. */
  onCycle: () => void;
  /** Holds the flight still, or plays it on. */
  onHold: () => void;
  /** Shows a theme, which stops the cycling. */
  onShow: (id: string) => void;
  /** The themes to choose from. */
  options: readonly ThemeOption[];
  /** The id of the theme shown. */
  shown: string;
};

/**
 * A row of push-button Lights under the hero's MFD, in the brand's own theme: one per standard
 * theme, lit while it's shown, then Cycle, lit while they take turns, and Hold, lit while the
 * flight is held still.
 */
export function ThemeRack({ cycling, holding, narrow, onCycle, onHold, onShow, options, shown }: ThemeRackProps) {
  const columns = narrow ? 3 : 6;
  const keys = [
    ...options.map(option => ({
      id: option.id,
      legend: option.theme.name,
      lit: option.id === shown,
      name: option.id === shown ? `${option.theme.name}, shown` : `Show ${option.theme.name}`,
      onPress: () => onShow(option.id)
    })),
    {
      id: 'cycle',
      legend: 'Cycle',
      lit: cycling,
      name: cycling ? 'Stop cycling themes' : 'Cycle themes',
      onPress: onCycle
    },
    { id: 'hold', legend: 'Hold', lit: holding, name: holding ? 'Play the flight' : 'Hold the flight', onPress: onHold }
  ];

  return (
    <Box
      className={[mfdRoot, styles.rack[narrow ? 'narrow' : 'wide']]}
      cssVariables={applyTokens(rackTokens(narrow))}
      display='grid'
    >
      <LayoutGrid className={styles.keys} grid={{ columns, rows: keys.length / columns }} measuresCell minHeight='none'>
        {keys.map((key, index) => (
          <LayoutArea
            area={{ column: (index % columns) + 1, columnSpan: 1, row: Math.floor(index / columns) + 1, rowSpan: 1 }}
            key={key.id}
            minHeight='none'
            minWidth='none'
          >
            <Pressable label={key.name} onPress={key.onPress}>
              <Light label={key.legend} state={key.lit ? 'on' : 'off'} />
            </Pressable>
          </LayoutArea>
        ))}
      </LayoutGrid>
    </Box>
  );
}
