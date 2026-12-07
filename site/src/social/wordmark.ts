import type { Area, MfdDocument, Page, SignalValue, TokenValues, WidgetInstance } from '@mfdiy/schema';

import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { DEFAULT_SHAPE, DOCUMENT_SCHEMA_VERSION, withDefaultThresholds } from '@mfdiy/schema';

/** A widget of the wordmark and the value it's stopped at. */
type Part = { area: Area; value: SignalValue; widget: WidgetInstance };

/** A blank legend, as a player would type a space, so no part shows its signal's name. */
const BLANK = ' ';

const LETTERS = 'MFDIY';

/** A stroke of a letter on a 3 × 5 grid: across (`h`) or upright (`v`), from its column and row, this many cells long. */
type Stroke = readonly ['h' | 'v', number, number, number];

const strokes: Record<string, readonly Stroke[]> = {
  M: [
    ['h', 1, 1, 3],
    ['v', 1, 2, 4],
    ['v', 2, 2, 2],
    ['v', 3, 2, 4]
  ],
  F: [
    ['v', 1, 1, 5],
    ['h', 2, 1, 2],
    ['h', 2, 3, 1]
  ],
  D: [
    ['v', 1, 1, 5],
    ['h', 2, 1, 1],
    ['h', 2, 5, 1],
    ['v', 3, 2, 3]
  ],
  I: [
    ['h', 1, 1, 3],
    ['v', 2, 2, 3],
    ['h', 1, 5, 3]
  ],
  Y: [
    ['v', 1, 1, 2],
    ['v', 3, 1, 2],
    ['h', 1, 3, 3],
    ['v', 2, 4, 2]
  ]
};

/** Percentages the strokes are bound to, in turn, nearly full, so each letter reads whole. */
const FULL = [
  'hull',
  'shields.front',
  'shields.rear',
  'shields.left',
  'shields.right',
  'fuel.hydrogen',
  'fuel.quantum'
];

/** Strokes, as `letter:index`, that run hot: amber or red on a cooler's temperature. */
const HOT: Record<string, readonly [string, number]> = {
  'F:2': ['coolers.1.temperature', 90],
  'Y:3': ['coolers.2.temperature', 106]
};

/** Each letter of the wordmark built from Bars, one per stroke, on a 21 × 11 page of square cells. */
function strokesPage(): { page: Page; values: Record<string, SignalValue> } {
  const parts: Part[] = [];

  [...LETTERS].forEach((letter, index) => {
    const left = 2 + index * 4;

    strokes[letter]!.forEach(([direction, column, row, length], stroke) => {
      const hot = HOT[`${letter}:${stroke}`];
      const full = FULL[parts.length % FULL.length]!;

      const area = {
        column: left + column - 1,
        row: 3 + row,
        columnSpan: direction === 'h' ? length : 1,
        rowSpan: direction === 'v' ? length : 1
      };

      parts.push(
        length === 1
          ? {
              area,
              value: hot ? hot[1] : true,
              widget: {
                id: `${letter}-${stroke}`,
                type: 'light',
                options: { label: BLANK },
                bindings: { value: { signal: hot ? hot[0] : 'vehicle.lights' } }
              }
            }
          : {
              area,
              value: hot ? hot[1] : 100 - ((parts.length * 7) % 13),
              widget: {
                id: `${letter}-${stroke}`,
                type: 'bar',
                options: { ends: false, label: BLANK, ...(direction === 'v' ? { orientation: 'vertical' } : {}) },
                bindings: { value: { signal: hot ? hot[0] : full } }
              }
            }
      );
    });
  });

  return page('strokes', 'Strokes', { columns: 21, rows: 11 }, parts);
}

/** A 5 × 7 dot-matrix face, a row at a time. */
const glyphs: Record<string, readonly string[]> = {
  M: ['10001', '11011', '10101', '10001', '10001', '10001', '10001'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100']
};

/** Dots, as `letter-row-column`, lit amber or red by a number past its alert levels. */
const HOT_DOTS: Record<string, readonly [string, number]> = {
  'M-2-2': ['coolers.1.temperature', 90],
  'Y-6-2': ['coolers.2.temperature', 106]
};

/** The wordmark as an annunciator panel: a Light per dot of each letter, lit where the letter is. */
function matrixPage(id: string, name: string): { page: Page; values: Record<string, SignalValue> } {
  const parts: Part[] = [];

  [...LETTERS].forEach((letter, index) => {
    glyphs[letter]!.forEach((line, row) => {
      [...line].forEach((dot, column) => {
        const hot = HOT_DOTS[`${letter}-${row}-${column}`];

        parts.push({
          area: { column: 2 + index * 6 + column, row: 5 + row, columnSpan: 1, rowSpan: 1 },
          value: hot ? hot[1] : dot === '1',
          widget: {
            id: `${id}-${letter}-${row}-${column}`,
            type: 'light',
            options: { label: BLANK },
            bindings: { value: { signal: hot ? hot[0] : 'vehicle.lights' } }
          }
        });
      });
    });
  });

  return page(id, name, { columns: 31, rows: 16 }, parts);
}

function page(
  id: string,
  name: string,
  grid: { columns: number; rows: number },
  parts: readonly Part[]
): { page: Page; values: Record<string, SignalValue> } {
  return {
    page: {
      id,
      name,
      layouts: [
        {
          orientation: 'landscape',
          grid,
          areas: Object.fromEntries(parts.map(part => [part.widget.id, part.area]))
        }
      ],
      widgets: parts.map(part => part.widget)
    },
    values: Object.fromEntries(parts.map(part => [part.widget.id, part.value]))
  };
}

const built = [strokesPage(), matrixPage('matrix', 'Matrix'), matrixPage('matrix-filled', 'Matrix filled')];

/** Tokens a page of the wordmark changes in the theme it wears, as a player's theme could. */
export const wordmarkTokens: Record<string, TokenValues> = {
  'matrix-filled': { 'light.fill': 'on' },
  strokes: { 'light.fill': 'on' }
};

/** The wordmark, MFDIY, built from widgets on a page of its own, one page for each way of drawing it. */
export const wordmark: MfdDocument = withDefaultThresholds(
  {
    schema: DOCUMENT_SCHEMA_VERSION,
    fit: 'contain',
    name: 'Wordmark',
    game: 'star-citizen',
    shape: DEFAULT_SHAPE,
    pages: built.map(entry => entry.page)
  },
  starCitizen.signals
);

/** The value each widget of the wordmark is stopped at, by widget id. */
export const wordmarkValues: Record<string, SignalValue> = Object.assign({}, ...built.map(entry => entry.values));
