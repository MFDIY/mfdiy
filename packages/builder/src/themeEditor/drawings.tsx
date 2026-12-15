import type { TokenName, TokenValues } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { lengthPixels, REFERENCE_CELL } from '@mfdiy/instruments';

import { DRAWING_SCALE, Drawing } from './Drawing.js';
import { resolvedValue } from './TokenField.js';
import { WidgetArea } from './WidgetArea.js';
import { withReferenceGap } from './reference.js';
import { specimens } from './specimens.js';

/*
 * The technical drawings that head some of the theme editor's sections (themes/theme-editor.md), each
 * pointing at the lengths its section sets.
 */

/** The page shown above and left of a widget in a drawing, in pixels, so its outer edges show. */
const MARGIN = 16;

/**
 * The box model along the top left corner of a pressable Readout, its left edges running down into
 * the dimensions: the corner box (its corners, and the air inside them), the box's line and
 * roundness, and the padding inside it.
 */
function BoxDrawing({ values }: { values: TokenValues }) {
  const length = (name: TokenName) => lengthPixels(name, values, DRAWING_SCALE);
  const cell = REFERENCE_CELL * DRAWING_SCALE;
  const corners = MARGIN + length('corner.width');
  const box = corners + length('corner.gap');
  const line = box + length('border.width');

  return (
    <Drawing
      above={[{ from: box, label: 'radius', to: box + length('radius') }]}
      aboveReach={x => (x === box ? box + length('radius') : box)}
      cropHeight={MARGIN + 0.6 * cell}
      dimensions={[
        { from: line, label: 'padding', to: line + Number(resolvedValue('padding', values)) * cell },
        { from: box, label: 'border.width', to: line },
        { from: corners, label: 'corner.gap', to: box },
        { from: MARGIN, label: 'corner.width', to: corners }
      ]}
      values={values}
    >
      <WidgetArea
        place={{ left: MARGIN, top: MARGIN }}
        scale={DRAWING_SCALE}
        size={{ columns: 5, rows: 3 }}
        values={values}
      >
        {specimens.boxModel}
      </WidgetArea>
    </Drawing>
  );
}

/** Each section's drawing, by its id; sections without one show only their widget. */
export const drawings: Partial<Record<string, (values: TokenValues) => ReactNode>> = {
  box: values => <BoxDrawing values={withReferenceGap(values)} />
};
