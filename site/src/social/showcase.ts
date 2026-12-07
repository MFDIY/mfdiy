import type { Area, Binding, MfdDocument, SignalValue, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { DEFAULT_SHAPE, DOCUMENT_SCHEMA_VERSION, withDefaultThresholds } from '@mfdiy/schema';

/** A widget stopped: its value, and the value it had `seconds` ago, for those that show a history. */
export type Still = { history?: (seconds: number) => number; value: SignalValue };

type Part = Still & { area: Area; widget: WidgetInstance };

const recent = (seconds: 10 | 30 | 60, fill = false): Pick<Binding, 'history'> => ({ history: { fill, seconds } });

/** The showcase's grid: as many near-square cells as fit beside the card's words. */
export const SHOWCASE_GRID = { columns: 7, rows: 6 };

/**
 * One of each widget, in the states that show what MFDIY draws: a Readout with its history filled
 * behind it, Bars across and upright, warning amber, counted in segments and with their recent range,
 * Lights lit, critical and off, and a key that sends an action to the game.
 */
const parts: Part[] = [
  {
    area: { column: 1, row: 1, columnSpan: 4, rowSpan: 3 },
    history: seconds => 661 - seconds * 7 + 25 * Math.sin(seconds / 3),
    value: 661,
    widget: {
      id: 'speed',
      type: 'readout',
      options: { digits: 4 },
      bindings: { value: { signal: 'flight.speed', history: { fill: true, max: 700, min: 400, seconds: 30 } } }
    }
  },
  {
    area: { column: 5, row: 1, columnSpan: 1, rowSpan: 5 },
    history: seconds => 46 + 12 * Math.sin(seconds / 3),
    value: 46,
    widget: {
      id: 'shield',
      type: 'bar',
      options: { orientation: 'vertical' },
      bindings: { value: { signal: 'shields.rear', ...recent(10) } }
    }
  },
  {
    area: { column: 6, row: 1, columnSpan: 2, rowSpan: 1 },
    value: true,
    widget: {
      id: 'gear',
      type: 'light',
      options: { label: 'Gear' },
      bindings: { value: { signal: 'vehicle.gear-down' } }
    }
  },
  {
    area: { column: 6, row: 2, columnSpan: 2, rowSpan: 1 },
    value: 1,
    widget: {
      id: 'lock',
      type: 'light',
      options: { label: 'Lock' },
      bindings: { value: { signal: 'combat.incoming-missiles' } }
    }
  },
  {
    area: { column: 6, row: 3, columnSpan: 2, rowSpan: 1 },
    value: false,
    widget: {
      id: 'decoupled',
      type: 'light',
      options: { label: 'Dcpl' },
      bindings: { value: { signal: 'ifcs.decoupled' } }
    }
  },
  {
    area: { column: 1, row: 4, columnSpan: 4, rowSpan: 2 },
    history: seconds => 88 - seconds * 0.6 + 3 * Math.sin(seconds),
    value: 91,
    widget: {
      id: 'cooler',
      type: 'bar',
      options: { label: 'Cooler 2' },
      bindings: { value: { signal: 'coolers.2.temperature', ...recent(10) } }
    }
  },
  {
    area: { column: 6, row: 4, columnSpan: 2, rowSpan: 2 },
    value: 0,
    widget: { id: 'cruise', type: 'label', options: { label: 'Cruise' }, action: 'ifcs.cruise-toggle' }
  },
  {
    area: { column: 1, row: 6, columnSpan: 4, rowSpan: 1 },
    value: 5,
    widget: {
      id: 'missiles',
      type: 'bar',
      options: { ends: false },
      bindings: { value: { signal: 'weapons.missiles' } }
    }
  },
  {
    area: { column: 5, row: 6, columnSpan: 3, rowSpan: 1 },
    value: 79,
    widget: {
      id: 'fuel',
      type: 'bar',
      options: { ends: false, label: 'Fuel' },
      bindings: { value: { signal: 'fuel.hydrogen' } }
    }
  }
];

/** The social card's MFD: a profile of one page, as a player would build it. */
export const showcase: MfdDocument = withDefaultThresholds(
  {
    schema: DOCUMENT_SCHEMA_VERSION,
    fit: 'contain',
    name: 'Social card',
    game: 'star-citizen',
    shape: DEFAULT_SHAPE,
    pages: [
      {
        id: 'showcase',
        name: 'Showcase',
        layouts: [
          {
            orientation: 'landscape',
            grid: SHOWCASE_GRID,
            areas: Object.fromEntries(parts.map(part => [part.widget.id, part.area]))
          }
        ],
        widgets: parts.map(part => part.widget)
      }
    ]
  },
  starCitizen.signals
);

/** Each widget of the showcase stopped, by widget id. */
export const showcaseStills: Record<string, Still> = Object.fromEntries(
  parts.map(({ history, value, widget }) => [widget.id, history ? { history, value } : { value }])
);
