import { tokenNames, tokens, type TokenName } from '@mfdiy/schema';
import { createVar, globalStyle, style } from '@vanilla-extract/css';

import { cell, pageCell } from '../primitives/shared.css.js';
import { vars } from '../theme/contract.css.js';
import { token } from '../theme/token.js';

export const columns = createVar();
export const rows = createVar();

/** The theme's lengths, in units: thousandths of the screen's shorter side, as `cqmin` (ADR-0009). */
const screenLengths = tokenNames.filter(name => tokens[name].type === 'length');

const measured = Object.fromEntries(
  screenLengths.map(name => [name, createVar({ syntax: '<length>', inherits: true, initialValue: '0px' })])
) as Record<TokenName, string>;

/**
 * Works out the theme's lengths in pixels against the screen, on the element that fills it, and
 * hands them to what's inside as the tokens themselves. A `cqmin` is otherwise measured against the
 * nearest container wherever it's used, and every widget is one, so a unit would mean something
 * else in each widget (themes/values.md). Inside, `token()` reads the lengths in pixels, with the
 * page's own.
 */
export const measuresLengths = style({
  vars: Object.fromEntries(screenLengths.map(name => [measured[name], token(name)]))
});

globalStyle(`${measuresLengths} > *`, {
  vars: Object.fromEntries(screenLengths.map(name => [vars[name], measured[name]]))
});

/**
 * Measures the page's cell on its grid, against the screen it fills: the screen less one gap (the
 * page's padding on either side, less the gap after the last cell), shared by the cells, as on the
 * MFD and the canvas alike. Inside a size container, the page's own padding is `gap` (ADR-0018). Its
 * lengths are measured too (`measuresLengths`).
 */
export const measuresCell = style([
  measuresLengths,
  {
    vars: {
      [pageCell]: `min((100cqw - ${token('gap')}) / ${columns}, (100cqh - ${token('gap')}) / ${rows})`,
      [cell]: pageCell
    }
  }
]);
