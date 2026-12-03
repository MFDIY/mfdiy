import { describe, expect, it } from 'vitest';

import { parseTheme } from './themeFiles.js';

describe('parseTheme', () => {
  it('reads a theme', () => {
    const theme = { schema: 3, name: 'Dusk', tokens: { 'accent.8': '#3fa9ff' } };

    expect(parseTheme(JSON.stringify(theme))).toEqual({ status: 'ok', theme });
  });

  it('refuses what isn’t JSON, or isn’t a theme', () => {
    expect(parseTheme('not json')).toEqual({ status: 'unreadable' });
    expect(parseTheme(JSON.stringify({ name: 'Dusk' }))).toEqual({ status: 'unreadable' });
    expect(parseTheme(JSON.stringify({ schema: 3, name: 'Dusk', tokens: { nonsense: 'x' } }))).toEqual({
      status: 'unreadable'
    });
  });
});
