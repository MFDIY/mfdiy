import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

export type RunningBridge = {
  port: string;
  stop(): Promise<void>;
};

/** Starts the bridge as a player runs it, simulating the game, for tests. Port 0 is any free port. */
export async function startBridge(dataDirectory: string, port = '0'): Promise<RunningBridge> {
  const bridge = spawn(
    process.execPath,
    [
      ...['--import', 'tsx', 'src/main.ts', '--no-static', '--source', 'simulator'],
      ...['--port', port, '--data', dataDirectory]
    ],
    { cwd: fileURLToPath(new URL('../..', import.meta.url)) }
  );

  const listening = await new Promise<string>((resolve, reject) => {
    let output = '';
    const read = (chunk: Buffer) => {
      output += chunk.toString();

      const found = /http:\/\/localhost(?::(\d+))?\s/.exec(output);

      if (found) {
        resolve(found[1] ?? '80');
      }
    };

    bridge.stdout.on('data', read);
    bridge.stderr.on('data', read);
    bridge.once('error', reject);
    bridge.once('exit', () => reject(new Error(`The bridge stopped before listening:\n${output}`)));
  });

  return {
    port: listening,
    async stop() {
      if (bridge.exitCode === null && bridge.signalCode === null) {
        bridge.kill();
        await once(bridge, 'exit');
      }
    }
  };
}
