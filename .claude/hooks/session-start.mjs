/**
 * Claude Code's SessionStart hook (`.claude/settings.json`). Prints notes for the session, if any:
 * the wrong Node version, dependencies missing (installed with `npm ci`) or out of date with the
 * lockfile, a fork without the `upstream` remote, and how far the checkout is behind the main branch
 * (ADR-0003). Always exits 0.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const notes = [];

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', timeout: 20_000 }).trim();

const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

const checkNode = () => {
  const wanted = /^nodejs\s+(\d+)/m.exec(readFileSync(join(root, '.tool-versions'), 'utf8'))?.[1];
  const running = process.versions.node.split('.')[0];
  if (wanted && running !== wanted) {
    notes.push(
      `Node ${process.versions.node} is running, but MFDIY needs Node ${wanted} (\`.tool-versions\`). ` +
        'Ask the person to switch before installing or running anything.'
    );
  }
  return !wanted || running === wanted;
};

const outOfDate = () => {
  const installedFile = join(root, 'node_modules', '.package-lock.json');
  if (!existsSync(installedFile)) return true;
  const locked = readJson(join(root, 'package-lock.json')).packages;
  const installed = readJson(installedFile).packages;
  return Object.entries(locked).some(
    ([path, entry]) =>
      path.includes('node_modules/') &&
      !entry.optional &&
      (installed[path]?.version !== entry.version || installed[path]?.resolved !== entry.resolved)
  );
};

const checkDependencies = () => {
  if (!existsSync(join(root, 'node_modules'))) {
    const result = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], {
      cwd: root,
      encoding: 'utf8',
      shell: process.platform === 'win32',
      timeout: 240_000
    });
    notes.push(
      result.status === 0
        ? 'Installed the dependencies with `npm ci`.'
        : `\`npm ci\` failed; run it before any check:\n${(result.stderr || '').trim().split('\n').slice(-5).join('\n')}`
    );
  } else if (outOfDate()) {
    notes.push(
      '`node_modules` is out of date with `package-lock.json`: run `npm ci` before any check. It replaces ' +
        '`node_modules`, so not while a dev server or Storybook runs from this checkout.'
    );
  }
};

const repositoryOf = url => /github\.com[:/]([^/]+\/[^/]+?)(\.git)?$/i.exec(url)?.[1].toLowerCase();

const checkUpstream = () => {
  if (git('remote').split('\n').includes('upstream')) return;
  const original = readJson(join(root, 'package.json')).repository.url.replace(/^git\+/, '');
  const origin = repositoryOf(git('remote', 'get-url', 'origin'));
  if (!origin || origin === repositoryOf(original)) return;
  notes.push(
    `\`origin\` (${origin}) is a fork, and there's no \`upstream\` remote, so the skills and their scripts would ` +
      `take the fork for the original. Before starting work: \`git remote add upstream ${original}\`.`
  );
};

const checkBehind = () => {
  const remote = git('remote').split('\n').includes('upstream') ? 'upstream' : 'origin';
  git('fetch', '--quiet', remote, 'main');
  const behind = Number(git('rev-list', '--count', `HEAD..${remote}/main`));
  if (behind === 0) return;
  const branch = git('branch', '--show-current');
  notes.push(
    branch === 'main'
      ? `This checkout is ${behind} commits behind \`${remote}/main\`: start new work from a fresh \`${remote}/main\`.`
      : `\`${branch || 'HEAD'}\` is ${behind} commits behind \`${remote}/main\`: rebase before building further on it.`
  );
};

const attempt = (check, what) => {
  try {
    check();
  } catch (error) {
    notes.push(`Couldn't check ${what}: ${error.message.split('\n')[0]}`);
  }
};

attempt(() => checkNode() && checkDependencies(), 'Node and the dependencies');
attempt(checkUpstream, 'whether this is a fork');
attempt(checkBehind, 'how far behind main this checkout is');

if (notes.length > 0) console.log(`MFDIY session checks:\n${notes.map(note => `- ${note}`).join('\n')}`);
