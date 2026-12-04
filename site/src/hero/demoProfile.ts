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
 * the same place on every page, each lit while its page is shown.
 */
const pageKeys: WidgetInstance[] = ['flight', 'combat'].map(page => ({
  id: `show-${page}`,
  type: 'light',
  bindings: { value: { signal: pageSignalId(page) } },
  action: { page }
}));

const pageKeyAreas = {
  landscape: {
    'show-flight': { column: 1, row: 5, columnSpan: 2, rowSpan: 1 },
    'show-combat': { column: 3, row: 5, columnSpan: 2, rowSpan: 1 }
  },
  portrait: {
    'show-flight': { column: 1, row: 8, columnSpan: 2, rowSpan: 1 },
    'show-combat': { column: 3, row: 8, columnSpan: 2, rowSpan: 1 }
  }
} satisfies Record<string, Record<string, Area>>;

/**
 * The hero's profile, as a player would build it: a calm Flight page to start on, and a Combat
 * page full of alerts, behind keys in the same place on both. Each page has a landscape layout on
 * square cells (8 × 5 at 16:10) and a portrait one (4 × 8).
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
            orientation: 'landscape',
            grid: { columns: 8, rows: 5 },
            areas: {
              speed: { column: 1, row: 1, columnSpan: 3, rowSpan: 2 },
              'g-force': { column: 4, row: 1, columnSpan: 3, rowSpan: 2 },
              boost: { column: 7, row: 1, columnSpan: 2, rowSpan: 4 },
              hydrogen: { column: 1, row: 3, columnSpan: 6, rowSpan: 2 },
              ...pageKeyAreas.landscape,
              gear: { column: 5, row: 5, columnSpan: 2, rowSpan: 1 },
              decoupled: { column: 7, row: 5, columnSpan: 2, rowSpan: 1 }
            }
          },
          {
            orientation: 'portrait',
            grid: { columns: 4, rows: 8 },
            areas: {
              speed: { column: 1, row: 1, columnSpan: 4, rowSpan: 2 },
              'g-force': { column: 1, row: 3, columnSpan: 3, rowSpan: 2 },
              boost: { column: 4, row: 3, columnSpan: 1, rowSpan: 4 },
              hydrogen: { column: 1, row: 5, columnSpan: 3, rowSpan: 2 },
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
            id: 'g-force',
            type: 'readout',
            options: { decimals: 1 },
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
            id: 'boost',
            type: 'bar',
            options: { digits: 3, orientation: 'vertical' },
            bindings: {
              value: steady('flight.boost', 0.5, {
                history: recent,
                thresholds: { low: { critical: { on: true, value: 20 } } }
              })
            }
          },
          {
            id: 'hydrogen',
            type: 'bar',
            options: { highEnd: 'Full', lowEnd: 'Empty' },
            bindings: { value: steady('fuel.hydrogen', 0.5) }
          },
          ...pageKeys,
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
          }
        ]
      },
      {
        id: 'combat',
        name: 'Combat',
        layouts: [
          {
            orientation: 'landscape',
            grid: { columns: 8, rows: 5 },
            areas: {
              front: { column: 1, row: 1, columnSpan: 3, rowSpan: 2 },
              rear: { column: 4, row: 1, columnSpan: 3, rowSpan: 2 },
              hull: { column: 7, row: 1, columnSpan: 2, rowSpan: 5 },
              'cooler-1': { column: 1, row: 3, columnSpan: 3, rowSpan: 1 },
              'cooler-2': { column: 1, row: 4, columnSpan: 3, rowSpan: 1 },
              ammo: { column: 4, row: 3, columnSpan: 3, rowSpan: 1 },
              missiles: { column: 4, row: 4, columnSpan: 3, rowSpan: 1 },
              ...pageKeyAreas.landscape,
              lock: { column: 5, row: 5, columnSpan: 2, rowSpan: 1 }
            }
          },
          {
            orientation: 'portrait',
            grid: { columns: 4, rows: 8 },
            areas: {
              front: { column: 1, row: 1, columnSpan: 3, rowSpan: 2 },
              rear: { column: 1, row: 3, columnSpan: 3, rowSpan: 2 },
              hull: { column: 4, row: 1, columnSpan: 1, rowSpan: 5 },
              'cooler-1': { column: 1, row: 5, columnSpan: 3, rowSpan: 1 },
              'cooler-2': { column: 1, row: 6, columnSpan: 3, rowSpan: 1 },
              lock: { column: 4, row: 6, columnSpan: 1, rowSpan: 1 },
              ammo: { column: 1, row: 7, columnSpan: 2, rowSpan: 1 },
              missiles: { column: 3, row: 7, columnSpan: 2, rowSpan: 1 },
              ...pageKeyAreas.portrait
            }
          }
        ],
        widgets: [
          {
            id: 'front',
            type: 'bar',
            options: { label: 'Shield F' },
            bindings: { value: steady('shields.front', 0.5, { history: recent }) }
          },
          {
            id: 'rear',
            type: 'bar',
            options: { label: 'Shield R' },
            bindings: { value: steady('shields.rear', 0.5, { history: recent }) }
          },
          {
            id: 'hull',
            type: 'bar',
            options: { orientation: 'vertical' },
            bindings: { value: steady('hull', 0.5, { history: recent }) }
          },
          {
            id: 'cooler-1',
            type: 'readout',
            options: { label: 'Cooler 1' },
            bindings: { value: steady('coolers.1.temperature', 0.5, { history: { seconds: 30, fill: true } }) }
          },
          {
            id: 'cooler-2',
            type: 'readout',
            options: { label: 'Cooler 2' },
            bindings: { value: steady('coolers.2.temperature', 0.5, { history: { seconds: 30, fill: true } }) }
          },
          { id: 'ammo', type: 'bar', options: { ends: false }, bindings: { value: steady('weapons.ammo', 0.5) } },
          {
            id: 'missiles',
            type: 'bar',
            options: { ends: false },
            bindings: { value: steady('weapons.missiles', 0.5) }
          },
          ...pageKeys,
          {
            id: 'lock',
            type: 'light',
            options: { label: 'Lock' },
            bindings: { value: { signal: 'combat.missile-lock' } }
          }
        ]
      }
    ]
  },
  starCitizen.signals
);
