import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { PROTOCOL_VERSION, ServerMessageSchema } from '@mfdiy/schema';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v from 'valibot';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { WebSocket, type ClientOptions } from 'ws';

const MEBIBYTE = 1024 * 1024;

let data: string;
let bridge: ChildProcess;
let port: string;
const sockets: WebSocket[] = [];

// The bridge as a player runs it, on any free port, so what `main.ts` puts together is what's tested.
beforeAll(async () => {
  data = await mkdtemp(join(tmpdir(), 'mfdiy-main-'));
  bridge = spawn(
    process.execPath,
    ['--import', 'tsx', 'src/main.ts', '--port', '0', '--no-static', '--source', 'simulator', '--data', data],
    { cwd: fileURLToPath(new URL('..', import.meta.url)) }
  );

  port = await new Promise((resolve, reject) => {
    let output = '';
    const read = (chunk: Buffer) => {
      output += chunk.toString();

      const listening = /http:\/\/localhost:(\d+)/.exec(output)?.[1];

      if (listening) {
        resolve(listening);
      }
    };

    bridge.stdout?.on('data', read);
    bridge.stderr?.on('data', read);
    bridge.once('error', reject);
    bridge.once('exit', () => reject(new Error(`The bridge stopped before listening:\n${output}`)));
  });
}, 30_000);

afterEach(() => {
  for (const socket of sockets.splice(0)) {
    socket.terminate();
  }
});

afterAll(async () => {
  if (bridge.exitCode === null) {
    bridge.kill();
    await once(bridge, 'exit');
  }

  await rm(data, { recursive: true, force: true });
});

function open({ path = '/ws', ...options }: ClientOptions & { path?: string } = {}): WebSocket {
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`, options);

  sockets.push(socket);

  return socket;
}

function outcome(socket: WebSocket): Promise<'accepted' | 'refused'> {
  return new Promise(resolve => {
    socket.once('open', () => resolve('accepted'));
    socket.once('error', () => resolve('refused'));
  });
}

describe('who may connect', () => {
  it("accepts the bridge's own page, and a program that sends no origin", async () => {
    expect(await outcome(open({ origin: `http://127.0.0.1:${port}` }))).toBe('accepted');
    expect(await outcome(open())).toBe('accepted');
  });

  it('refuses a website', async () => {
    expect(await outcome(open({ origin: 'https://example.com' }))).toBe('refused');
  });

  it('refuses a website that points its own name at the bridge', async () => {
    expect(await outcome(open({ origin: 'http://example.com', headers: { host: 'example.com' } }))).toBe('refused');
  });

  it('refuses any path but its own', async () => {
    expect(await outcome(open({ path: '/' }))).toBe('refused');
  });
});

it("sends the game's whole catalogue first, in a message the app can read", async () => {
  const [raw] = (await once(open(), 'message')) as [Buffer];

  expect(v.parse(ServerMessageSchema, JSON.parse(raw.toString()))).toMatchObject({
    type: 'hello',
    protocol: PROTOCOL_VERSION,
    game: starCitizen.game,
    source: 'simulator',
    signals: starCitizen.signals,
    actions: starCitizen.actions
  });
});

describe('the size of a message', () => {
  // Answered as invalid, so the bridge has read it.
  const request = JSON.stringify({ type: 'document-save', requestId: 'large' });

  it('reads one of 1 MiB', async () => {
    const socket = open();
    const answer = new Promise(resolve => {
      socket.on('message', (raw: Buffer) => {
        const message = v.parse(ServerMessageSchema, JSON.parse(raw.toString()));

        if (message.type === 'document-result') {
          resolve(message);
        }
      });
    });

    await once(socket, 'open');
    socket.send(request.padEnd(MEBIBYTE));

    expect(await answer).toEqual({ type: 'document-result', requestId: 'large', status: 'invalid' });
  });

  it('closes the connection on a larger one', async () => {
    const socket = open();

    await once(socket, 'open');
    socket.send(request.padEnd(MEBIBYTE + 1));

    expect((await once(socket, 'close'))[0]).toBe(1009);
  });
});
