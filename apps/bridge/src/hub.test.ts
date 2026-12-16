import type { TelemetrySource } from './source.js';
import type { WebSocket } from 'ws';

import {
  PROTOCOL_VERSION,
  ServerMessageSchema,
  type ActionMessage,
  type ActionStatus,
  type ClientMessage,
  type GameAdapter,
  type MfdDocument,
  type ServerMessage,
  type SignalValues,
  type Theme
} from '@mfdiy/schema';
import { EventEmitter } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as v from 'valibot';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createHub } from './hub.js';
import { openLibrary, type Library } from './library.js';
import { openThemeLibrary, type ThemeLibrary } from './themeLibrary.js';

const adapter: GameAdapter = {
  game: { id: 'test', name: 'Test' },
  signals: [
    { id: 'speed', label: 'Speed', group: 'Flight', kind: 'number', min: 0, max: 100 },
    { id: 'gear-down', label: 'Gear down', group: 'Flight', kind: 'boolean' }
  ],
  actions: [{ id: 'gear-toggle', label: 'Landing gear', group: 'Flight', holdable: true }],
  starterDocuments: []
};

const document = (name: string): MfdDocument => ({
  schema: 3,
  fit: 'contain',
  name,
  game: 'test',
  shape: { width: 16, height: 10 },
  pages: [
    {
      id: 'one',
      name: 'One',
      widgets: [],
      layouts: [{ orientation: 'any', grid: { columns: 4, rows: 4 }, areas: {} }]
    }
  ]
});

const theme = (name: string): Theme => ({ schema: 3, name, tokens: { 'accent.8': '#3fa9ff' } });

const press = (requestId = 'press', action = 'gear-toggle'): ActionMessage => ({ type: 'action', requestId, action });

class Device extends EventEmitter {
  readonly OPEN = 1;
  readyState = 1;
  received: ServerMessage[] = [];
  close = vi.fn();
  private waiting = new Map<string, (answer: ServerMessage) => void>();

  send(text: string) {
    const message = v.parse(ServerMessageSchema, JSON.parse(text));

    this.received.push(message);

    if ('requestId' in message) {
      this.waiting.get(message.requestId)?.(message);
    }
  }

  say(text: string) {
    this.emit('message', Buffer.from(text));
  }

  tell(message: ClientMessage) {
    this.say(JSON.stringify(message));
  }

  ask(message: Exclude<ClientMessage, { type: 'watch' }>): Promise<ServerMessage> {
    return new Promise(resolve => {
      this.waiting.set(message.requestId, resolve);
      this.tell(message);
    });
  }

  of<T extends ServerMessage['type']>(type: T) {
    return this.received.filter((message): message is Extract<ServerMessage, { type: T }> => message.type === type);
  }
}

const triggerAction = vi.fn<TelemetrySource['triggerAction']>();

let root: string;
let library: Library;
let themes: ThemeLibrary;
let addresses: string[];
let change: (changed: SignalValues) => void;
let hub: ReturnType<typeof createHub>;

beforeEach(async () => {
  // Files are written for real, so only what the hub keeps time with is faked.
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  triggerAction.mockReset().mockResolvedValue('ok');

  root = await mkdtemp(join(tmpdir(), 'mfdiy-hub-'));
  library = await openLibrary(root, []);
  themes = await openThemeLibrary(root);
  addresses = ['http://192.168.1.20'];

  const listeners = new Set<(changed: SignalValues) => void>();

  change = changed => listeners.forEach(listener => listener(changed));
  hub = createHub(
    {
      kind: 'simulator',
      adapter,
      snapshot: () => ({ speed: 40, 'gear-down': true }),
      subscribe(listener) {
        listeners.add(listener);

        return () => listeners.delete(listener);
      },
      triggerAction,
      stop: () => undefined
    },
    library,
    themes,
    () => addresses
  );
});

afterEach(async () => {
  hub.stop();
  vi.useRealTimers();
  await rm(root, { recursive: true, force: true });
});

function connect(): Device {
  const device = new Device();

  hub.connect(device as unknown as WebSocket);

  return device;
}

function connected(): Device {
  const device = connect();

  device.received = [];

  return device;
}

async function createDocument(name: string): Promise<string> {
  const { id } = await library.handle({ type: 'document-create', requestId: '1', document: document(name) });

  return id ?? '';
}

async function createTheme(name: string): Promise<string> {
  const { id } = await themes.handle({ type: 'theme-create', requestId: '1', theme: theme(name) });

  return id ?? '';
}

describe('connecting', () => {
  it('sends the game, every value, the profiles and the themes, the game first', async () => {
    const documentId = await createDocument('Fighter');
    const themeId = await createTheme('Dusk');

    expect(connect().received).toMatchObject([
      {
        type: 'hello',
        protocol: PROTOCOL_VERSION,
        addresses: ['http://192.168.1.20'],
        game: adapter.game,
        source: 'simulator',
        signals: adapter.signals,
        actions: adapter.actions
      },
      { type: 'frame', values: { speed: 40, 'gear-down': true } },
      { type: 'library', documents: [{ id: documentId, name: 'Fighter' }] },
      { type: 'themes', themes: [{ id: themeId, theme: { name: 'Dusk' } }] }
    ]);
  });

  it("asks for the PC's addresses each time, as its network can change", () => {
    connect();
    addresses = ['http://10.0.0.5'];

    expect(connect().of('hello')).toMatchObject([{ addresses: ['http://10.0.0.5'] }]);
  });
});

describe('frames', () => {
  it('sends every device what changed, merged into one frame', () => {
    const devices = [connected(), connected()];

    change({ speed: 41, 'gear-down': false });
    change({ speed: 42 });
    vi.advanceTimersByTime(50);

    for (const device of devices) {
      expect(device.received).toMatchObject([{ type: 'frame', values: { speed: 42, 'gear-down': false } }]);
    }

    change({ speed: 43 });
    vi.advanceTimersByTime(50);

    expect(devices[0]?.of('frame').at(-1)?.values).toEqual({ speed: 43 });
  });

  it('sends nothing while nothing changes', () => {
    const device = connected();

    vi.advanceTimersByTime(1000);

    expect(device.received).toEqual([]);
  });

  it('carries on for the others when a device leaves', () => {
    const leaving = connected();
    const staying = connected();

    leaving.emit('close');
    change({ speed: 41 });
    vi.advanceTimersByTime(50);

    expect(leaving.received).toEqual([]);
    expect(staying.of('frame')).toHaveLength(1);
    expect(hub.clientCount).toBe(1);
  });
});

describe('pressing', () => {
  it('passes a press and its hold to the game, and answers only the device that pressed', async () => {
    const device = connected();
    const other = connected();

    expect(await device.ask({ type: 'action', requestId: 'a', action: 'gear-toggle', holdMs: 500 })).toEqual({
      type: 'action-result',
      requestId: 'a',
      status: 'ok'
    });
    expect(triggerAction.mock.calls).toEqual([['gear-toggle', 500]]);
    expect(other.received).toEqual([]);
  });

  it.each<ActionStatus>(['unavailable', 'failed'])('answers what the game says: %s', async status => {
    triggerAction.mockResolvedValue(status);

    expect(await connected().ask(press())).toMatchObject({ status });
  });

  it('answers that a press failed when the game throws', async () => {
    triggerAction.mockRejectedValue(new Error('gone'));

    expect(await connected().ask(press())).toMatchObject({ status: 'failed' });
  });

  it("never passes on an action the game doesn't list", async () => {
    expect(await connected().ask(press('a', 'self-destruct'))).toMatchObject({ status: 'unknown-action' });
    expect(triggerAction).not.toHaveBeenCalled();
  });

  it('passes on ten presses a second from each device, and refuses the rest', async () => {
    const device = connected();
    const statuses = async (count: number) => {
      const answers = await Promise.all(Array.from({ length: count }, (_, index) => device.ask(press(`${index}`))));

      return answers.map(answer => 'status' in answer && answer.status);
    };

    expect(await statuses(12)).toEqual([...Array<string>(10).fill('ok'), 'rate-limited', 'rate-limited']);
    expect(triggerAction).toHaveBeenCalledTimes(10);

    // Another device isn't held back by this one.
    expect(await connected().ask(press())).toMatchObject({ status: 'ok' });

    vi.advanceTimersByTime(900);
    expect(await statuses(1)).toEqual(['rate-limited']);

    vi.advanceTimersByTime(101);
    expect(await statuses(1)).toEqual(['ok']);
  });
});

describe("messages that don't fit the protocol", () => {
  it.each([
    ['not JSON', 'press the button'],
    ['an unknown type', '{"type":"shutdown","requestId":"a"}'],
    ['a press held too long', '{"type":"action","requestId":"a","action":"gear-toggle","holdMs":60000}']
  ])('drops %s, and carries on', async (_, text) => {
    const device = connected();

    device.say(text);

    expect(await device.ask(press('next'))).toMatchObject({ status: 'ok' });
    expect(device.received).toHaveLength(1);
    expect(triggerAction).toHaveBeenCalledOnce();
  });

  it.each(['document-save', 'theme-save'])('answers that a %s is invalid, so the player hears of it', type => {
    const device = connected();

    device.say(JSON.stringify({ type, requestId: 'a' }));

    expect(device.received).toEqual([{ type: 'document-result', requestId: 'a', status: 'invalid' }]);
  });
});

describe('profiles and themes', () => {
  it('refuses a profile saved over a newer revision', async () => {
    const id = await createDocument('Fighter');
    const save = (device: Device, requestId: string, name: string) =>
      device.ask({ type: 'document-save', requestId, id, revision: 1, document: document(name) });

    expect(await save(connected(), 'a', 'Mine')).toEqual({
      type: 'document-result',
      requestId: 'a',
      status: 'ok',
      id,
      revision: 2
    });
    expect(await save(connected(), 'b', 'Theirs')).toEqual({
      type: 'document-result',
      requestId: 'b',
      status: 'stale'
    });
    expect(library.get(id)).toMatchObject({ revision: 2, document: { name: 'Mine' } });
  });

  it('refuses a theme saved over a newer revision', async () => {
    const id = await createTheme('Dusk');
    const save = (device: Device, requestId: string, name: string) =>
      device.ask({ type: 'theme-save', requestId, id, revision: 1, theme: theme(name) });

    expect(await save(connected(), 'a', 'Mine')).toEqual({
      type: 'document-result',
      requestId: 'a',
      status: 'ok',
      id,
      revision: 2
    });
    expect(await save(connected(), 'b', 'Theirs')).toEqual({
      type: 'document-result',
      requestId: 'b',
      status: 'stale'
    });
    expect(themes.list()).toMatchObject([{ revision: 2, theme: { name: 'Mine' } }]);
  });

  it('sends a watched profile at once and on every change, and the new list to every device', async () => {
    const id = await createDocument('Fighter');
    const watching = connected();
    const other = connected();

    watching.tell({ type: 'watch', ids: [id] });
    expect(watching.received).toMatchObject([{ type: 'document', stored: { id, revision: 1 } }]);

    await other.ask({ type: 'document-rename', requestId: 'a', id, revision: 1, name: 'Interceptor' });
    expect(watching.of('document').at(-1)).toMatchObject({
      stored: { revision: 2, document: { name: 'Interceptor' } }
    });

    await other.ask({ type: 'document-delete', requestId: 'b', id, revision: 2 });
    expect(watching.of('document-missing')).toEqual([{ type: 'document-missing', id }]);

    expect(other.of('document')).toEqual([]);
    for (const device of [watching, other]) {
      expect(device.of('library')).toMatchObject([{ documents: [{ name: 'Interceptor' }] }, { documents: [] }]);
    }
  });

  it('sends every device the themes when one changes', async () => {
    const devices = [connected(), connected()];

    await devices[0]?.ask({ type: 'theme-create', requestId: 'a', theme: theme('Dusk') });

    for (const device of devices) {
      expect(device.of('themes')).toMatchObject([{ themes: [{ theme: { name: 'Dusk' } }] }]);
    }
  });
});
