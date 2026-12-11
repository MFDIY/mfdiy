/**
 * The facts a pull request's description must mention (the create-pull-request skill), read from the
 * branch's commits against `main` (`upstream/main` in a fork, else `origin/main`). Run from anywhere in
 * the repository:
 *
 *   node .claude/skills/create-pull-request/scripts/pr-facts.ts [<base> [<head>]]
 *
 * A base or head given (a stacked branch, a past change) replaces `main` and `HEAD`.
 * Prints the commits, then the files that change by kind: records, knowledge pages, context, stories,
 * screenshot baselines (as story names) and `package.json` files. Uncommitted changes are listed as a warning.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd();

const root = git('rev-parse', '--show-toplevel');
const remote = git('remote').split('\n').includes('upstream') ? 'upstream' : 'origin';
const [main = `${remote}/main`, head = 'HEAD'] = process.argv.slice(2);
const base = git('merge-base', main, head);

type Change = { path: string; status: string };

const changes: Change[] = git('diff', '--name-status', '--find-renames', `${base}...${head}`)
  .split('\n')
  .filter(Boolean)
  .map(line => {
    const [status, ...paths] = line.split('\t');
    return { path: paths.at(-1)!, status: status![0]! };
  });

const verb: Record<string, string> = { A: 'added', D: 'removed', M: 'changed', R: 'moved' };

const section = (title: string, lines: string[]) => {
  if (lines.length > 0) console.log(`\n${title}\n${lines.map(line => `- ${line}`).join('\n')}`);
};

const listed = (test: (path: string) => boolean) =>
  changes.filter(change => test(change.path)).map(change => `${verb[change.status] ?? change.status}: ${change.path}`);

const titleOf = (path: string) => {
  const file = join(root, path);
  return existsSync(file) ? (/^# (.+)$/m.exec(readFileSync(file, 'utf8'))?.[1] ?? path) : path;
};

/** `…/__screenshots__/Bar.stories.tsx/Compare-Segment-Gaps-1-chromium-darwin.png` → `Bar: Compare Segment Gaps`. */
const storyOf = (path: string) => {
  const match = /__screenshots__\/(.+?)\.stories\.tsx\/(.+?)-\d+-[a-z]+-[a-z0-9]+\.png$/.exec(path);
  return match ? `${match[1]}: ${match[2]!.replace(/-/g, ' ')}` : path;
};

const commits = git('log', '--reverse', '--format=%h %s', `${base}..${head}`).split('\n').filter(Boolean);
console.log(`Against ${main} (${base.slice(0, 7)}): ${commits.length} commit(s), ${changes.length} file(s)`);
section('Commits', commits);

const adrs = changes.filter(change => /^docs\/adrs\/ADR-\d{4}-/.test(change.path));
section('Records (approving the pull request accepts the ones added)', [
  ...adrs.filter(change => change.status === 'A').map(change => `added: ${titleOf(change.path)}`),
  ...adrs.filter(change => change.status !== 'A').map(change => `${verb[change.status]}: ${titleOf(change.path)}`),
  ...listed(path => /^docs\/decisions\/\d{4}-/.test(path))
]);
section(
  'Knowledge pages',
  listed(path => path.startsWith('docs/knowledge/'))
);
section(
  'Context: say which correction or convention each carries',
  listed(path => path === 'CLAUDE.md' || path.startsWith('.claude/') || path === 'docs/roadmap.md')
);
section(
  'Stories',
  listed(path => path.endsWith('.stories.tsx'))
);

const baselines = changes.filter(change => change.path.includes('__screenshots__/'));
section(
  'Baselines: say why each changed',
  ['A', 'M', 'D'].flatMap(status =>
    baselines.filter(change => change.status === status).map(change => `${verb[status]}: ${storyOf(change.path)}`)
  )
);
section(
  'Packages: say whether dependencies changed or only scripts',
  listed(path => /(^|\/)package(-lock)?\.json$/.test(path))
);

const uncommitted = (head === 'HEAD' ? git('status', '--porcelain') : '').split('\n').filter(Boolean);
if (uncommitted.length > 0) {
  console.log(`\nNot committed, so not in the pull request (${uncommitted.length}):`);
  console.log(uncommitted.map(line => `  ${line}`).join('\n'));
}
