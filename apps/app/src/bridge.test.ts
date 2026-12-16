import { startBridge, type RunningBridge } from '@mfdiy/bridge/testing';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { DocumentStore } from './documents/DocumentStore.js';
import { TelemetryStore } from './telemetry/TelemetryStore.js';

const PATIENCE = { interval: 10, timeout: 5000 };

let data: string;
let bridge: RunningBridge;
const connections: TelemetryStore[] = [];

beforeAll(async () => {
  data = await mkdtemp(join(tmpdir(), 'mfdiy-app-'));
  bridge = await startBridge(data);
}, 30_000);

afterEach(() => {
  for (const telemetry of connections.splice(0)) {
    telemetry.stop();
  }
});

afterAll(async () => {
  await bridge.stop();
  await rm(data, { recursive: true, force: true });
});

async function openApp() {
  const telemetry = new TelemetryStore(`ws://127.0.0.1:${bridge.port}/ws`);
  const documents = new DocumentStore(telemetry);

  connections.push(telemetry);
  telemetry.start();

  await vi.waitFor(() => {
    expect(telemetry.getConnection().status).toBe('open');
    expect(documents.getLibrary()).toBeDefined();
    expect(documents.getThemes()).toBeDefined();
  }, PATIENCE);

  return { documents, telemetry };
}

type App = Awaited<ReturnType<typeof openApp>>;

async function watch({ documents }: App, id: string) {
  documents.watch(id, () => undefined);

  return await vi.waitFor(() => {
    const watched = documents.getDocument(id);

    if (watched.status !== 'ready') {
      throw new Error(`The profile is ${watched.status}.`);
    }

    return watched.stored;
  }, PATIENCE);
}

function starterId({ documents }: App): string {
  return documents.getLibrary()?.[0]?.id ?? '';
}

describe('telemetry', () => {
  it('has a value for every signal of the game, and hears of changes', async () => {
    const { telemetry } = await openApp();
    const ids = telemetry.getConnection().hello?.signals.map(signal => signal.id) ?? [];
    const changed = vi.fn();

    expect(ids).not.toEqual([]);
    await vi.waitFor(() => expect(telemetry.selectValues(ids)).not.toContain(null), PATIENCE);

    telemetry.subscribeSignals(ids, changed);
    await vi.waitFor(() => expect(changed).toHaveBeenCalled(), PATIENCE);
  });

  it("hears whether the game took a press, and that it doesn't know an action", async () => {
    const { telemetry } = await openApp();
    const action = telemetry.getConnection().hello?.actions[0]?.id ?? '';

    expect(await telemetry.triggerAction(action)).toBe('ok');
    expect(await telemetry.triggerAction('not-an-action')).toBe('unknown-action');
  });
});

describe('profiles and themes on two devices', () => {
  it("shows one device's save on the other, and refuses a save made to the older revision", async () => {
    const [mine, theirs] = [await openApp(), await openApp()];
    const { document, id, revision } = await watch(mine, starterId(mine));

    await watch(theirs, id);

    expect(
      await mine.documents.request({ type: 'document-save', id, revision, document: { ...document, name: 'Mine' } })
    ).toEqual({ status: 'ok', id, revision: revision + 1 });
    await vi.waitFor(
      () => expect(theirs.documents.getDocument(id)).toMatchObject({ stored: { document: { name: 'Mine' } } }),
      PATIENCE
    );

    expect(
      await theirs.documents.request({ type: 'document-save', id, revision, document: { ...document, name: 'Theirs' } })
    ).toEqual({ status: 'stale' });
  });

  it('shows on the other that a profile is gone', async () => {
    const [mine, theirs] = [await openApp(), await openApp()];
    const copy = await mine.documents.request({ type: 'document-duplicate', id: starterId(mine), name: 'Copy' });

    if (copy.status !== 'ok') {
      throw new Error(`The copy is ${copy.status}.`);
    }

    await watch(theirs, copy.id);
    await mine.documents.request({ type: 'document-delete', id: copy.id, revision: copy.revision });

    await vi.waitFor(() => {
      expect(theirs.documents.getDocument(copy.id)).toEqual({ status: 'missing' });
      expect(theirs.documents.getLibrary()?.map(summary => summary.id)).not.toContain(copy.id);
    }, PATIENCE);
  });

  it("shares the player's themes, and refuses a save made to the older revision", async () => {
    const [mine, theirs] = [await openApp(), await openApp()];
    const theme = (name: string) => ({ schema: 3 as const, name, tokens: { 'accent.8': '#3fa9ff' } });
    const created = await mine.documents.request({ type: 'theme-create', theme: theme('Dusk') });

    if (created.status !== 'ok') {
      throw new Error(`The theme is ${created.status}.`);
    }

    const { id, revision } = created;

    await mine.documents.request({ type: 'theme-save', id, revision, theme: theme('Dawn') });
    await vi.waitFor(
      () => expect(theirs.documents.getThemes()).toMatchObject([{ id, theme: { name: 'Dawn' } }]),
      PATIENCE
    );

    expect(await theirs.documents.request({ type: 'theme-save', id, revision, theme: theme('Noon') })).toEqual({
      status: 'stale'
    });
  });
});

it('keeps its profile while the bridge is gone, then reconnects and follows it again', async () => {
  const app = await openApp();
  const { id } = await watch(app, starterId(app));

  await bridge.stop();
  await vi.waitFor(() => expect(app.telemetry.getConnection().status).toBe('closed'), PATIENCE);

  expect(app.documents.getDocument(id).status).toBe('ready');
  expect(await app.telemetry.triggerAction('any')).toBe('disconnected');

  bridge = await startBridge(data, bridge.port);
  await vi.waitFor(() => expect(app.telemetry.getConnection().status).toBe('open'), PATIENCE);

  const other = await openApp();
  const { revision } = await watch(other, id);

  await other.documents.request({ type: 'document-rename', id, revision, name: 'After' });
  await vi.waitFor(
    () => expect(app.documents.getDocument(id)).toMatchObject({ stored: { document: { name: 'After' } } }),
    PATIENCE
  );
}, 20_000);
