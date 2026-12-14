/**
 * Checks that the catalogue reaches a device (the add-signal skill): starts the bridge on simulated
 * telemetry, on a free port with a scratch data folder, reads its `hello` and parses it with the
 * app's own schema, as a device does. Run from anywhere in the repository, with tsx, as it imports
 * the workspace's TypeScript:
 *
 *   npx tsx .claude/skills/add-signal/scripts/check-hello.ts [<signal or action id> …]
 *
 * Prints whether the `hello` parses, with the schema's complaints if not, and whether each id given
 * is in it. Exits with 1 if it doesn't parse, an id is missing, or the bridge doesn't start.
 */
import { ServerMessageSchema } from '@mfdiy/schema';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as v from 'valibot';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const ids = process.argv.slice(2);
const data = mkdtempSync(join(tmpdir(), 'mfdiy-hello-'));
const bridge = spawn('npx', ['tsx', 'src/main.ts', '--port', '0', '--no-static', '--data', data], {
  cwd: join(root, 'apps/bridge'),
  detached: process.platform !== 'win32',
  shell: process.platform === 'win32'
});

function finish(code: number): never {
  if (process.platform === 'win32') {
    execFileSync('taskkill', ['/pid', String(bridge.pid), '/t', '/f']);
  } else if (bridge.pid) {
    process.kill(-bridge.pid);
  }

  rmSync(data, { force: true, recursive: true });
  process.exit(code);
}

setTimeout(() => {
  console.error('The bridge sent no hello within 30 s.');
  finish(1);
}, 30_000);

let output = '';

bridge.stdout.on('data', (chunk: Buffer) => {
  output += chunk.toString();

  const port = /http:\/\/localhost:(\d+)/.exec(output)?.[1];

  if (port && !socket) {
    connect(port);
  }
});

let socket: WebSocket | undefined;

function connect(port: string) {
  socket = new WebSocket(`ws://localhost:${port}/ws`);
  socket.addEventListener('message', event => {
    const json: unknown = JSON.parse(String(event.data));

    if (!v.is(v.object({ type: v.literal('hello') }), json)) {
      return;
    }

    const parsed = v.safeParse(ServerMessageSchema, json);

    if (!parsed.success) {
      console.error("The hello doesn't parse, so every device stays on connecting:");
      console.error(JSON.stringify(v.flatten(parsed.issues), null, 2));
      finish(1);
    }

    const sent = new Set<string>();

    if (parsed.output.type === 'hello') {
      for (const item of [...parsed.output.signals, ...parsed.output.actions]) {
        sent.add(item.id);
      }
    }

    console.log(`The hello parses: ${sent.size} signals and actions.`);

    const missing = ids.filter(id => !sent.has(id));

    for (const id of ids) {
      console.log(`${id}: ${sent.has(id) ? 'in it' : 'missing'}`);
    }

    finish(missing.length > 0 ? 1 : 0);
  });
}
