import {
  DocumentIdSchema,
  StoredThemeSchema,
  type DocumentStatus,
  type StoredTheme,
  type Theme,
  type ThemeRequest
} from '@mfdiy/schema';
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import * as v from 'valibot';

/** Far beyond what anyone makes by hand; stops a runaway client filling the disk. */
const MAX_THEMES = 200;

export type ThemeLibraryResult = { status: DocumentStatus; id?: string; revision?: number };

export type ThemeLibrary = {
  list(): StoredTheme[];
  /** Never throws: whatever goes wrong is the result's status. */
  handle(request: ThemeRequest): Promise<ThemeLibraryResult>;
  /** Called after a change is on disk. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
};

/**
 * The player's own themes (themes/theme-library.md), one JSON file each in `themes`, beside the
 * profiles' folder, saved the way profiles are (app/saving-profiles.md): explicitly, with a revision,
 * refusing changes made to an older one. Kept in memory too, and files are only ever named after ids
 * from memory.
 */
export async function openThemeLibrary(dataDirectory: string): Promise<ThemeLibrary> {
  const directory = join(dataDirectory, 'themes');
  const themes = new Map<string, StoredTheme>();
  const listeners = new Set<() => void>();
  let queue: Promise<unknown> = Promise.resolve();

  const path = (id: string) => join(directory, `${id}.json`);

  async function load() {
    for (const file of await readdir(directory)) {
      const id = file.replace(/\.json$/, '');

      if (id === file || !v.is(DocumentIdSchema, id)) {
        continue;
      }

      try {
        const stored = v.parse(StoredThemeSchema, JSON.parse(await readFile(join(directory, file), 'utf8')));

        themes.set(id, { ...stored, id });
      } catch (error) {
        console.warn(`Skipped theme ${file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  /** Writes to a temporary file first, so a crash halfway never damages the saved theme. */
  async function write(stored: StoredTheme): Promise<ThemeLibraryResult> {
    const temporary = `${path(stored.id)}.tmp`;

    await writeFile(temporary, `${JSON.stringify(stored, null, 2)}\n`, { flush: true });
    await rename(temporary, path(stored.id));

    themes.set(stored.id, stored);
    notify();

    return { status: 'ok', id: stored.id, revision: stored.revision };
  }

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  async function create(theme: Theme): Promise<ThemeLibraryResult> {
    if (themes.size >= MAX_THEMES) {
      return { status: 'full' };
    }

    return await write({ id: randomBytes(8).toString('hex'), revision: 1, updatedAt: Date.now(), theme });
  }

  async function perform(request: ThemeRequest): Promise<ThemeLibraryResult> {
    if (request.type === 'theme-create') {
      return await create(request.theme);
    }

    const current = themes.get(request.id);

    if (!current) {
      return { status: 'not-found' };
    }

    if (request.type === 'theme-save' && isDeepStrictEqual(request.theme, current.theme)) {
      // Nothing to save, or a retry after the first attempt's answer got lost.
      return { status: 'ok', id: current.id, revision: current.revision };
    }

    if (request.revision !== current.revision) {
      return { status: 'stale' };
    }

    if (request.type === 'theme-save') {
      return await write({ ...current, revision: current.revision + 1, updatedAt: Date.now(), theme: request.theme });
    }

    await rm(path(current.id), { force: true });
    themes.delete(current.id);
    notify();

    return { status: 'ok', id: current.id, revision: current.revision };
  }

  /** One request at a time, so a revision can't change between checking it and writing. */
  function handle(request: ThemeRequest): Promise<ThemeLibraryResult> {
    const result = queue.then(() =>
      perform(request).catch((error: unknown): ThemeLibraryResult => {
        console.error(`Could not handle ${request.type}:`, error);

        return { status: 'failed' };
      })
    );

    queue = result;

    return result;
  }

  await mkdir(directory, { recursive: true });
  await load();

  return {
    list: () => [...themes.values()],
    handle,
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    }
  };
}
