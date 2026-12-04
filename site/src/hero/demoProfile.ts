import type { Area, Binding, MfdDocument, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { DEFAULT_SHAPE, DOCUMENT_SCHEMA_VERSION, pageSignalId, withDefaultThresholds } from '@mfdiy/schema';

const recent = { seconds: 10 } as const;

/** Steady numbers on every number, as a player would set them against the game's jitter (0018). */
function steady(signal: string, steadyUpTo: number, rest: Omit<Binding, 'signal' | 'steadyUpTo'> = {}): Binding {
  return { signal, steadyUpTo, updatesPerSecond: 10, ...rest };
}

/**
 * The keys that show each page, as a shared subgrid would draw them (0026): the same widgets in
 * the same place on every page, a row across the bottom, each lit while its page is shown.
 */
const pageKeys: WidgetInstance[] = ['flight', 'combat'].map(page => ({
  id: `show-${page}`,
  type: 'light',
  bindings: { value: { signal: pageSignalId(page) } },
  action: { page }
}));

const pageKeyAreas = {
  landscape: {
    'show-flight': { column: 1, row: 6, columnSpan: 5, rowSpan: 1 },
    'show-combat': { column: 6, row: 6, columnSpan: 5, rowSpan: 1 }
  },
  portrait: {
    'show-flight': { column: 1, row: 8, columnSpan: 2, rowSpan: 1 },
    'show-combat': { column: 3, row: 8, columnSpan: 2, rowSpan: 1 }
  }
} satisfies Record<string, Record<string, Area>>;

const landscape = { orientation: 'landscape', grid: { columns: 10, rows: 6 } } as const;
const portrait = { orientation: 'portrait', grid: { columns: 4, rows: 8 } } as const;

/**
 * The hero's profile, as a player would build it: a calm Flight page to start on, and a Combat
 * page full of alerts, behind a row of keys across the bottom of both. Each page has a landscape
 * layout on near-square cells (10 × 6 at 16:10) and a portrait one (4 × 8).
 */
export const demoProfile: MfdDocument = withDefaultThresholds(
  {
    schema: DOCUMENT_SCHEMA_VERSION,
    fit: 'contain',
    name: 'Hero',
    game: 'star-citizen',
    shape: DEFAULT_SHAPE,
    pages: [
      {
        id: 'flight',
        name: 'Flight',
        layouts: [
          {
            ...landscape,
            areas: {
              speed: { column: 1, row: 1, columnSpan: 5, rowSpan: 3 },
              boost: { column: 1, row: 4, columnSpan: 5, rowSpan: 2 },
              'g-force': { column: 6, row: 1, columnSpan: 1, rowSpan: 5 },
              hydrogen: { column: 7, row: 1, columnSpan: 4, rowSpan: 3 },
              gear: { column: 7, row: 4, columnSpan: 2, rowSpan: 2 },
              decoupled: { column: 9, row: 4, columnSpan: 2, rowSpan: 2 },
              ...pageKeyAreas.landscape
            }
          },
          {
            ...portrait,
            areas: {
              speed: { column: 1, row: 1, columnSpan: 3, rowSpan: 2 },
              boost: { column: 1, row: 3, columnSpan: 3, rowSpan: 2 },
              'g-force': { column: 4, row: 1, columnSpan: 1, rowSpan: 4 },
              hydrogen: { column: 1, row: 5, columnSpan: 4, rowSpan: 2 },
              gear: { column: 1, row: 7, columnSpan: 2, rowSpan: 1 },
              decoupled: { column: 3, row: 7, columnSpan: 2, rowSpan: 1 },
              ...pageKeyAreas.portrait
            }
          }
        ],
        widgets: [
          {
            id: 'speed',
            type: 'readout',
            options: { digits: 4 },
            bindings: { value: steady('flight.speed', 2, { history: { seconds: 10, fill: true } }) }
          },
          {
            id: 'boost',
            type: 'bar',
            options: { digits: 3 },
            bindings: {
              value: steady('flight.boost', 0.5, { thresholds: { low: { critical: { on: true, value: 20 } } } })
            }
          },
          {
            id: 'g-force',
            type: 'bar',
            options: { decimals: 1, orientation: 'vertical' },
            bindings: {
              value: steady('flight.g-force', 0.1, {
                thresholds: {
                  high: { critical: { on: false, value: 9 }, warning: { on: true, value: 7 } },
                  low: { critical: { on: false, value: -5 }, warning: { on: true, value: -3 } }
                }
              })
            }
          },
          {
            id: 'hydrogen',
            type: 'bar',
            options: { highEnd: 'Full', lowEnd: 'Empty' },
            bindings: { value: steady('fuel.hydrogen', 0.5) }
          },
          {
            id: 'gear',
            type: 'light',
            options: { label: 'Gear' },
            bindings: { value: { signal: 'vehicle.gear-down' } }
          },
          {
            id: 'decoupled',
            type: 'light',
            options: { label: 'DCPL' },
            bindings: { value: { signal: 'ifcs.decoupled' } }
          },
          ...pageKeys
        ]
      },
      {
        id: 'combat',
        name: 'Combat',
        layouts: [
          {
            ...landscape,
            areas: {
              front: { column: 1, row: 1, columnSpan: 2, rowSpan: 5 },
              rear: { column: 3, row: 1, columnSpan: 2, rowSpan: 5 },
              'cooler-1': { column: 5, row: 1, columnSpan: 3, rowSpan: 2 },
              'cooler-2': { column: 5, row: 3, columnSpan: 3, rowSpan: 2 },
              ammo: { column: 8, row: 1, columnSpan: 3, rowSpan: 2 },
              missiles: { column: 8, row: 3, columnSpan: 3, rowSpan: 1 },
              lock: { column: 8, row: 4, columnSpan: 3, rowSpan: 1 },
              hull: { column: 5, row: 5, columnSpan: 6, rowSpan: 1 },
              ...pageKeyAreas.landscape
            }
          },
          {
            ...portrait,
            areas: {
              front: { column: 1, row: 1, columnSpan: 1, rowSpan: 4 },
              rear: { column: 2, row: 1, columnSpan: 1, rowSpan: 4 },
              'cooler-1': { column: 3, row: 1, columnSpan: 2, rowSpan: 2 },
              'cooler-2': { column: 3, row: 3, columnSpan: 2, rowSpan: 2 },
              ammo: { column: 1, row: 5, columnSpan: 2, rowSpan: 2 },
              missiles: { column: 3, row: 5, columnSpan: 2, rowSpan: 1 },
              lock: { column: 3, row: 6, columnSpan: 2, rowSpan: 1 },
              hull: { column: 1, row: 7, columnSpan: 4, rowSpan: 1 },
              ...pageKeyAreas.portrait
            }
          }
        ],
        widgets: [
          {
            id: 'front',
            type: 'bar',
            options: { label: 'Shield F', orientation: 'vertical' },
            bindings: { value: steady('shields.front', 0.5, { history: recent }) }
          },
          {
            id: 'rear',
            type: 'bar',
            options: { label: 'Shield R', orientation: 'vertical' },
            bindings: { value: steady('shields.rear', 0.5, { history: recent }) }
          },
          {
            id: 'cooler-1',
            type: 'bar',
            options: { label: 'Cooler 1' },
            bindings: { value: steady('coolers.1.temperature', 0.5, { history: recent }) }
          },
          {
            id: 'cooler-2',
            type: 'bar',
            options: { label: 'Cooler 2' },
            bindings: { value: steady('coolers.2.temperature', 0.5, { history: recent }) }
          },
          {
            id: 'ammo',
            type: 'readout',
            options: { digits: 5 },
            bindings: { value: steady('weapons.ammo', 1) }
          },
          {
            id: 'missiles',
            type: 'bar',
            options: { ends: false },
            bindings: { value: steady('weapons.missiles', 0.5) }
          },
          {
            id: 'lock',
            type: 'light',
            options: { label: 'Lock' },
            bindings: { value: { signal: 'combat.incoming-missiles' } }
          },
          { id: 'hull', type: 'bar', bindings: { value: steady('hull', 0.5) } },
          ...pageKeys
        ]
      }
    ]
  },
  starCitizen.signals
);
