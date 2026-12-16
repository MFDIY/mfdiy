/**
 * What a reviewer must know before reading a pull request (the review-pull-request skill), gathered
 * without checking it out: its commits are fetched as git objects, so none of its code runs and none
 * of its context loads. Changes nothing on GitHub or in the checkout. Run from anywhere in the
 * repository:
 *
 *   node .claude/skills/review-pull-request/scripts/review-facts.ts <n>
 *
 * Prints who it's from, the commit reviewed, CI and earlier reviews; then the files that can run code or
 * steer a session, what the lockfile changes, characters nobody sees, and binary files; then the
 * commands to read it with. In a fork, the pull request is the original repository's (the `upstream`
 * remote).
 */
import { execFileSync } from 'node:child_process';

type Pull = {
  author_association: string;
  base: { ref: string };
  body: string | null;
  draft: boolean;
  head: { repo: { full_name: string } | null; sha: string };
  html_url: string;
  merge_commit_sha: string | null;
  merged: boolean;
  state: string;
  title: string;
  user: { login: string } | null;
};
type Review = { commit_id: string | null; state: string; user: { login: string } | null };
type Entry = {
  hasInstallScript?: boolean;
  integrity?: string;
  license?: string;
  link?: boolean;
  resolved?: string;
  version?: string;
};
type Change = { mode: string; path: string; status: string };

const fail = (message: string): never => {
  console.error(`review-facts: ${message}`);
  process.exit(1);
};

const run = (command: string, args: string[]): string => {
  try {
    return execFileSync(command, args, {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } catch (error) {
    const { message, stderr } = error as Error & { stderr?: string };
    return fail(`\`${command} ${args.slice(0, 3).join(' ')}\` failed: ${stderr?.trim() || message}`);
  }
};
const git = (...args: string[]) => run('git', args);
const gh = <T>(...args: string[]) => JSON.parse(run('gh', args)) as T;

const number = process.argv[2] ?? '';
if (!/^\d+$/.test(number)) fail('give the pull request’s number');

const remote = git('remote').split('\n').includes('upstream') ? 'upstream' : 'origin';
const url = git('config', '--get', `remote.${remote}.url`).trim();
const repo = /github\.com[:/]([^/]+\/[^/]+?)(\.git)?$/.exec(url)?.[1] ?? fail(`${remote} isn't on GitHub: ${url}`);

const pull = gh<Pull>('api', `repos/${repo}/pulls/${number}`);
const reviews = gh<Review[]>('api', `repos/${repo}/pulls/${number}/reviews?per_page=100`);
const { closingIssuesReferences: closes } = gh<{ closingIssuesReferences: { number: number }[] }>(
  ...['pr', 'view', number, '--repo', repo, '--json', 'closingIssuesReferences']
);
const { workflow_runs: runs } = gh<{ workflow_runs: { conclusion: string | null; name: string }[] }>(
  ...['api', `repos/${repo}/actions/runs?head_sha=${pull.head.sha}&per_page=100`]
);
const { check_runs: checks } = gh<{ check_runs: { conclusion: string | null; name: string; status: string }[] }>(
  ...['api', `repos/${repo}/commits/${pull.head.sha}/check-runs?per_page=100`]
);

// Objects only: no checkout, no tags, no submodules.
const fetchFlags = ['--quiet', '--no-tags', '--no-recurse-submodules'];
git('fetch', ...fetchFlags, remote, `+refs/heads/${pull.base.ref}:refs/remotes/${remote}/${pull.base.ref}`);
git('fetch', ...fetchFlags, remote, `refs/pull/${number}/head`);
const { sha } = pull.head;
const main = `${remote}/${pull.base.ref}`;
// A merged one is compared with `main` as it was before it.
const base = git('merge-base', pull.merged ? `${pull.merge_commit_sha}^1` : main, sha).trim();

/** A file as it is at a commit, or nothing when it isn't there. */
const fileAt = (commit: string, path: string) =>
  git('ls-tree', '--name-only', commit, '--', path).trim() === '' ? undefined : git('show', `${commit}:${path}`);

// Renames are listed as a removal and an addition, so a file moved somewhere it runs is seen there.
const raw = git('diff', '--raw', '-z', '--no-renames', base, sha).split('\0').filter(Boolean);
const changes: Change[] = [];
for (let index = 0; index < raw.length; index += 2) {
  const [, mode, , , status] = raw[index]!.split(' ');
  changes.push({ mode: mode!, path: raw[index + 1]!, status: status! });
}

const verb: Record<string, string> = { A: 'added', D: 'removed', M: 'changed', T: 'changed type' };
/** Quoted when a name holds anything but plain characters, so it can't pass for another line. */
const shown = (path: string) => (/^[\w@+./$()[\]-]+$/.test(path) ? path : JSON.stringify(path));
const describe = ({ path, status }: Change) => `${verb[status] ?? status}: ${shown(path)}`;

const section = (title: string, lines: string[]) => {
  if (lines.length > 0) console.log(`\n${title}\n${lines.map(line => `- ${line}`).join('\n')}`);
};

/** Files that run on a reviewer's machine or in CI, or that a Claude Code session obeys. First match wins. */
const KINDS: [string, RegExp][] = [
  ['Steers Claude Code', /(^|\/)(\.claude\/|\.mcp\.json$|(CLAUDE|AGENTS)(\.local)?\.md$)/i],
  ['Runs on GitHub, or decides who approves', /^\.github\/|(^|\/)CODEOWNERS$/],
  [
    'Runs on install, commit or any npm command',
    /(^|\/)(package\.json|package-lock\.json|npm-shrinkwrap\.json|\.npmrc|\.husky\/.*|\.pnpmfile\.cjs|\.tool-versions)$|^lint-staged/
  ],
  [
    'Runs when the tools do: lint, tests, Storybook, builds',
    /(^|\/)(scripts|\.storybook)\/|^packages\/config\/|\.config\.[cm]?[jt]s$|(^|\/)(tsconfig[^/]*\.json|\.prettierrc[^/]*|wrangler\.jsonc?|\.babelrc[^/]*|\.env[^/]*|\.dev\.vars[^/]*)$|\.(sh|cmd|bat|ps1)$/
  ],
  ['Changes what git or an editor does', /(^|\/)(\.gitattributes|\.gitmodules|\.gitignore|\.vscode\/.*|\.idea\/.*)$/]
];
const kindOf = (change: Change) => {
  if (change.mode === '120000') return 'A symbolic link, which can point outside the repository';
  if (change.mode === '160000') return 'A submodule, which brings in another repository';
  const kind = KINDS.find(([, pattern]) => pattern.test(change.path))?.[0];
  return kind ?? (change.mode === '100755' ? 'Executable' : undefined);
};

const author = pull.user?.login ?? 'a deleted account';
const owners = fileAt(main, '.github/CODEOWNERS') ?? '';
const isOwner = new RegExp(`@${author.replace(/[[\]]/g, '\\$&')}(\\s|$)`, 'im').test(owners);
const from = pull.head.repo?.full_name ?? 'a deleted fork';

console.log(`#${number} ${JSON.stringify(pull.title)} (${pull.state}${pull.draft ? ', draft' : ''})`);
console.log(pull.html_url);
console.log(
  `From ${author} (${isOwner ? 'a code owner' : 'not a code owner'}, ${pull.author_association}), in ${from}`
);
console.log(`Commit to review: ${sha}`);
console.log(`Closes: ${closes.map(issue => `#${issue.number}`).join(', ') || 'no issue'}`);

const waiting = runs.filter(({ conclusion }) => conclusion === 'action_required').map(({ name }) => name);
section('CI', [
  ...waiting.map(name => `${name}: waits for a maintainer to let it run`),
  ...checks.map(({ conclusion, name, status }) => `${name}: ${conclusion ?? status}`),
  ...(waiting.length + checks.length === 0 ? ['nothing has run for this commit'] : [])
]);
section(
  'Reviewed before',
  reviews.map(
    ({ commit_id: at, state, user }) =>
      `${state} by ${user?.login ?? 'a deleted account'} at ${at?.slice(0, 7) ?? 'an unknown commit'}${at === sha ? '' : ', not the commit above'}`
  )
);
section('Commits', git('log', '--reverse', '--format=%h %s', `${base}..${sha}`).split('\n').filter(Boolean));

console.log('\n== Read these first: they can run code or steer a session ==');
const risky = changes.filter(kindOf);
if (risky.length === 0) console.log('None.');
for (const kind of new Set(risky.map(kindOf))) {
  section(kind!, risky.filter(change => kindOf(change) === kind).map(describe));
}

const lockAt = (commit: string) =>
  (JSON.parse(fileAt(commit, 'package-lock.json') ?? '{}') as { packages?: Record<string, Entry> }).packages ?? {};
if (changes.some(({ path }) => path === 'package-lock.json')) {
  const before = lockAt(base);
  const after = lockAt(sha);
  const moved = Object.entries(after).filter(
    ([path, entry]) =>
      path.includes('node_modules/') &&
      !entry.link &&
      (['version', 'resolved', 'integrity', 'hasInstallScript'] as const).some(
        key => before[path]?.[key] !== entry[key]
      )
  );
  section('What the lockfile installs that it didn’t before', [
    ...moved.map(([path, entry]) => {
      const was = before[path];
      const notes = [
        `${was ? `${was.version} → ` : 'new, '}${entry.version}`,
        entry.license ?? 'NO LICENCE GIVEN',
        ...(entry.hasInstallScript ? ['RUNS A SCRIPT ON INSTALL'] : []),
        ...(entry.resolved?.startsWith('https://registry.npmjs.org/') ? [] : [`NOT FROM NPM: ${entry.resolved}`]),
        ...(entry.integrity ? [] : ['NO INTEGRITY HASH']),
        ...(was?.version === entry.version ? ['SAME VERSION, DIFFERENT CONTENTS OR SOURCE'] : [])
      ];
      return `${shown(path.replace(/^node_modules\//, ''))}: ${notes.join(', ')}`;
    }),
    ...(moved.length === 0 ? ['nothing'] : [])
  ]);
}

/** Zero-width, direction-changing and tag characters: text a person reading the diff doesn't see. */
const UNSEEN = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u{E0000}-\u{E007F}]/gu;
const codes = (text: string) => [
  ...new Set([...text.matchAll(UNSEEN)].map(([char]) => `U+${char.codePointAt(0)!.toString(16).toUpperCase()}`))
];
const unseen: string[] = [];
const note = (place: string, text: string) => {
  if (codes(text).length > 0) unseen.push(`${place}: ${codes(text).join(' ')}`);
};
note('the title', pull.title);
note('the description', pull.body ?? '');
note('a commit message', git('log', '--format=%B', `${base}..${sha}`));
for (const { path, status } of changes) {
  note(`the name ${JSON.stringify(path)}`, path);
  if (status === 'D') continue;
  let line = 0;
  for (const text of git(
    'diff',
    '--no-ext-diff',
    '--no-textconv',
    '--no-renames',
    '-U0',
    base,
    sha,
    '--',
    `:(literal)${path}`
  ).split('\n')) {
    const hunk = /^@@ -\S+ \+(\d+)/.exec(text);
    if (hunk) line = Number(hunk[1]);
    else if (line > 0 && text.startsWith('+')) note(`${shown(path)}:${line++}`, text);
  }
}
if (/<!--/.test(pull.body ?? '')) unseen.push('the description has HTML comments, which GitHub doesn’t show');
section('Text a reader doesn’t see', unseen);

const binary = git('diff', '--numstat', '-z', '--no-renames', base, sha)
  .split('\0')
  .filter(line => line.startsWith('-\t-\t'))
  .map(line => line.slice(4));
const isBaseline = (path: string) => path.includes('__screenshots__/') && path.endsWith('.png');
section('Binary files, which the diff can’t show', binary.filter(path => !isBaseline(path)).map(shown));
const baselines = binary.filter(isBaseline).length;

const folders = new Map<string, number>();
for (const { path } of changes.filter(change => !kindOf(change))) {
  const folder = path.split('/').slice(0, 2).join('/');
  folders.set(folder, (folders.get(folder) ?? 0) + 1);
}
console.log('\n== Then the rest ==');
section(
  'Files by folder',
  [...folders].map(([folder, count]) => `${shown(folder)}: ${count}`)
);
if (baselines > 0) console.log(`- of which screenshot baselines: ${baselines}`);

console.log(`
Read it without checking it out:
  git diff ${base.slice(0, 12)} ${sha.slice(0, 12)} -- <path>…
  git show ${sha.slice(0, 12)}:<path>
  node .claude/skills/create-pull-request/scripts/pr-facts.ts ${base.slice(0, 12)} ${sha.slice(0, 12)}`);
