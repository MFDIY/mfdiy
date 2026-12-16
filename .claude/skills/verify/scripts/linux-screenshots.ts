/**
 * Brings the Linux screenshots CI wrote into this checkout, to read and commit as baselines.
 *
 *   npm run screenshots:linux             the latest CI run of the current branch
 *   npm run screenshots:linux -- <run>    a run by its id (from the run's address)
 *
 * CI's `screenshots` job (`.github/workflows/ci.yml`) runs every story with --update, and uploads
 * the screenshots that are new or differ from their baselines as `linux-screenshots`. This
 * downloads that artifact with `gh` and unpacks it over the repository, then lists what it wrote.
 * In a fork, the runs are the original repository's (the `upstream` remote).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = (...args: string[]): string => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** `owner/name` of the repository CI runs in: upstream's in a fork, otherwise origin's. */
function repository(): string {
  const remote = git('remote').split('\n').includes('upstream') ? 'upstream' : 'origin';
  const url = git('remote', 'get-url', remote);
  const match = /github\.com[:/]([^/]+\/[^/]+?)(\.git)?$/.exec(url);
  return match ? match[1] : fail(`The ${remote} remote isn't on GitHub: ${url}`);
}

const repo = repository();
const gh = (...args: string[]): string =>
  execFileSync('gh', [...args, '--repo', repo], { cwd: root, encoding: 'utf8' }).trim();

interface Run {
  databaseId: number;
  headSha: string;
  status: string;
  url: string;
}

const runFields = 'databaseId,headSha,status,url';
const given = process.argv[2];
const run: Run | undefined = given
  ? (JSON.parse(gh('run', 'view', given, '--json', runFields)) as Run)
  : (
      JSON.parse(
        gh(
          'run',
          'list',
          '--workflow',
          'ci.yml',
          '--branch',
          git('branch', '--show-current'),
          '--limit',
          '1',
          '--json',
          runFields
        )
      ) as Run[]
    )[0];

if (!run) fail('No CI run for this branch yet: push it (from a fork, open its pull request).');
if (run.status !== 'completed') fail(`CI is still running (${run.url}): try again when it's done.`);
if (run.headSha !== git('rev-parse', 'HEAD')) {
  console.warn(`Note: the run was for ${run.headSha.slice(0, 7)}, not this checkout's HEAD.`);
}

const folder = mkdtempSync(join(tmpdir(), 'linux-screenshots-'));
const download = spawnSync(
  'gh',
  ['run', 'download', String(run.databaseId), '--repo', repo, '-n', 'linux-screenshots', '-D', folder],
  { encoding: 'utf8' }
);
const archive = readdirSync(folder).find(name => name.endsWith('.tgz'));
// Read from stdin, as Git for Windows' tar takes the C: in a path for another computer's name.
const tar = (flags: string): string =>
  archive
    ? execFileSync('tar', [flags, '-'], { cwd: root, encoding: 'utf8', input: readFileSync(join(folder, archive)) })
    : '';
const files = tar('-tzf').split(/\r?\n/).filter(Boolean);
tar('-xzf');
rmSync(folder, { force: true, recursive: true });

if (download.status !== 0 && /no (valid )?artifacts?/i.test(download.stderr)) {
  fail(`Run ${run.databaseId} has no screenshots to accept: every story matched (${run.url}).`);
}
if (download.status !== 0) fail(`Couldn't download from run ${run.databaseId}: ${download.stderr.trim()}`);
if (!archive) fail(`The artifact of run ${run.databaseId} holds no archive.`);

console.log(`From ${run.url}, ${files.length} screenshot(s) written:`);
for (const file of files) console.log(`- ${file}`);
console.log('Read each one, then commit those you accept, saying which stories changed and why.');
