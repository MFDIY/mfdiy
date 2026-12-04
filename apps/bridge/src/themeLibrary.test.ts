import type { Theme } from '@mfdiy/schema';

import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { openThemeLibrary, type ThemeLibrary } from './themeLibrary.js';

const theme = (name: string, accent = '#3fa9ff'): Theme => ({ schema: 3, name, tokens: { 'accent.8': accent } });

let root: string;
let data: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'mfdiy-themes-'));
  data = join(root, 'data');
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(root, { recursive: true, force: true });
});

async function create(library: ThemeLibrary, name: string): Promise<string> {
  const { id } = await library.handle({ type: 'theme-create', requestId: '1', theme: theme(name) });

  return id ?? '';
}

describe('openThemeLibrary', () => {
  it('starts empty, as built-in themes are never stored', async () => {
    expect((await openThemeLibrary(data)).list()).toEqual([]);
  });

  it('keeps themes across restarts', async () => {
    const id = await create(await openThemeLibrary(data), 'Dusk');

    expect((await openThemeLibrary(data)).list()).toMatchObject([{ id, revision: 1, theme: { name: 'Dusk' } }]);
  });

  it('saves a change, raising the revision, and tells subscribers', async () => {
    const library = await openThemeLibrary(data);
    const id = await create(library, 'Dusk');
    const listener = vi.fn();

    library.subscribe(listener);

    expect(
      await library.handle({ type: 'theme-save', requestId: '2', id, revision: 1, theme: theme('Dawn', '#ff8800') })
    ).toEqual({ status: 'ok', id, revision: 2 });
    expect(library.list()[0]?.theme).toEqual(theme('Dawn', '#ff8800'));
    expect(listener).toHaveBeenCalledOnce();
  });

  it('refuses a save or delete made to an older revision', async () => {
    const library = await openThemeLibrary(data);
    const id = await create(library, 'Dusk');

    await library.handle({ type: 'theme-save', requestId: '2', id, revision: 1, theme: theme('Dawn') });

    expect(await library.handle({ type: 'theme-save', requestId: '3', id, revision: 1, theme: theme('Noon') })).toEqual(
      { status: 'stale' }
    );
    expect(await library.handle({ type: 'theme-delete', requestId: '4', id, revision: 1 })).toEqual({
      status: 'stale'
    });
  });

  it('accepts a save that changes nothing, whatever its revision', async () => {
    const library = await openThemeLibrary(data);
    const id = await create(library, 'Dusk');

    await library.handle({ type: 'theme-save', requestId: '2', id, revision: 1, theme: theme('Dawn') });

    expect(await library.handle({ type: 'theme-save', requestId: '3', id, revision: 1, theme: theme('Dawn') })).toEqual(
      { status: 'ok', id, revision: 2 }
    );
  });

  it('deletes a theme and its file', async () => {
    const library = await openThemeLibrary(data);
    const id = await create(library, 'Dusk');

    expect(await library.handle({ type: 'theme-delete', requestId: '2', id, revision: 1 })).toMatchObject({
      status: 'ok'
    });
    expect(library.list()).toEqual([]);
    expect(await readdir(join(data, 'themes'))).toEqual([]);
    expect(await library.handle({ type: 'theme-delete', requestId: '3', id, revision: 1 })).toEqual({
      status: 'not-found'
    });
  });

  it('skips a file it can’t read, and leaves it alone', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await openThemeLibrary(data);
    await writeFile(join(data, 'themes', 'abcdef0123456789.json'), '{ "broken": true }');

    expect((await openThemeLibrary(data)).list()).toEqual([]);
    expect(await readdir(join(data, 'themes'))).toEqual(['abcdef0123456789.json']);
  });
});
