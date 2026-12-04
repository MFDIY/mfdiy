import type { MfdDocument } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { DEFAULT_SHAPE, DOCUMENT_SCHEMA_VERSION, withDefaultThresholds } from '@mfdiy/schema';

const history = { seconds: 10 } as const;

/**
 * The hero's profile: one page, as a player would build it, with a landscape layout and a portrait
 * one that shows fewer widgets, steady numbers where the game's jitter would blur them (0018), and
 * the signals' default alerts, so what turns amber or red is what would in the app.
 */
export const demoProfile: MfdDocument = withDefaultThresholds(
  {
    schema: DOCUMENT_SCHEMA_VERSION,
    fit: 'contain',
    name: 'Flight',
    game: 'star-citizen',
    shape: DEFAULT_SHAPE,
    pages: [
      {
        id: 'flight',
        name: 'Flight',
        layouts: [
          {
            orientation: 'landscape',
            grid: { columns: 6, rows: 6 },
            areas: {
              speed: { column: 1, row: 1, columnSpan: 2, rowSpan: 1 },
              'g-force': { column: 3, row: 1, columnSpan: 2, rowSpan: 1 },
              mode: { column: 5, row: 1, columnSpan: 2, rowSpan: 1 },
              quantum: { column: 1, row: 2, columnSpan: 3, rowSpan: 2 },
              hydrogen: { column: 4, row: 2, columnSpan: 3, rowSpan: 2 },
              shield: { column: 1, row: 4, columnSpan: 3, rowSpan: 2 },
              hull: { column: 4, row: 4, columnSpan: 3, rowSpan: 2 },
              gear: { column: 1, row: 6, columnSpan: 1, rowSpan: 1 },
              decoupled: { column: 2, row: 6, columnSpan: 1, rowSpan: 1 },
              esp: { column: 3, row: 6, columnSpan: 1, rowSpan: 1 },
              'g-safe': { column: 4, row: 6, columnSpan: 1, rowSpan: 1 },
              lights: { column: 5, row: 6, columnSpan: 1, rowSpan: 1 },
              doors: { column: 6, row: 6, columnSpan: 1, rowSpan: 1 }
            }
          },
          {
            orientation: 'portrait',
            grid: { columns: 4, rows: 6 },
            areas: {
              speed: { column: 1, row: 1, columnSpan: 2, rowSpan: 1 },
              'g-force': { column: 3, row: 1, columnSpan: 2, rowSpan: 1 },
              quantum: { column: 1, row: 2, columnSpan: 4, rowSpan: 2 },
              shield: { column: 1, row: 4, columnSpan: 4, rowSpan: 2 },
              gear: { column: 1, row: 6, columnSpan: 1, rowSpan: 1 },
              esp: { column: 2, row: 6, columnSpan: 1, rowSpan: 1 },
              lights: { column: 3, row: 6, columnSpan: 1, rowSpan: 1 },
              doors: { column: 4, row: 6, columnSpan: 1, rowSpan: 1 }
            }
          }
        ],
        widgets: [
          {
            id: 'speed',
            type: 'readout',
            bindings: { value: { signal: 'flight.speed', history: { seconds: 30 }, steadyUpTo: 2 } }
          },
          { id: 'g-force', type: 'readout', bindings: { value: { signal: 'flight.g-force', steadyUpTo: 0.2 } } },
          {
            id: 'mode',
            type: 'readout',
            options: { label: 'Mode' },
            bindings: { value: { signal: 'flight.master-mode' } }
          },
          { id: 'quantum', type: 'bar', bindings: { value: { signal: 'fuel.quantum', history } } },
          { id: 'hydrogen', type: 'bar', bindings: { value: { signal: 'fuel.hydrogen', history } } },
          { id: 'shield', type: 'bar', bindings: { value: { signal: 'shields.front', history } } },
          { id: 'hull', type: 'bar', bindings: { value: { signal: 'hull', history } } },
          {
            id: 'gear',
            type: 'light',
            options: { label: 'Gear' },
            bindings: { value: { signal: 'vehicle.gear-down' } }
          },
          {
            id: 'decoupled',
            type: 'light',
            options: { label: 'Decpl' },
            bindings: { value: { signal: 'ifcs.decoupled' } }
          },
          { id: 'esp', type: 'light', options: { label: 'ESP' }, bindings: { value: { signal: 'ifcs.esp' } } },
          {
            id: 'g-safe',
            type: 'light',
            options: { label: 'G-safe' },
            bindings: { value: { signal: 'ifcs.g-safe' } }
          },
          { id: 'lights', type: 'label', options: { label: 'Lights' }, action: 'vehicle.lights-toggle' },
          { id: 'doors', type: 'label', options: { label: 'Doors' }, action: 'vehicle.doors-toggle' }
        ]
      }
    ]
  },
  starCitizen.signals
);
