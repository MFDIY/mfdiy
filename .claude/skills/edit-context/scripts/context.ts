/**
 * The mechanical checks of the edit-context skill (ADR-0001). Run from anywhere in the repository:
 *
 *   node .claude/skills/edit-context/scripts/context.ts budget
 *   node .claude/skills/edit-context/scripts/context.ts match packages/ui/src/components/Button/Button.tsx …
 *   node .claude/skills/edit-context/scripts/context.ts unmatched
 *
 * `budget` and `unmatched` exit with 1 when something is over budget or matches nothing.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, matchesGlob, relative, resolve } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const rulesDir = join(root, '.claude', 'rules');
const skillsDir = join(root, '.claude', 'skills');

const KB = 1000;
const CLAUDE_MD_BUDGET = 5 * KB;
const ALWAYS_LOADED_BUDGET = 10 * KB;
const SCOPED_RULE_BUDGET = 3 * KB;
const SKILL_BUDGET = 10 * KB;

type Rule = { file: string; paths: string[]; size: number };

const fail = (message: string): never => {
  console.error(`context: ${message}`);
  process.exit(1);
};

const listFiles = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .map(name => join(dir, name))
        .filter(path => statSync(path).isFile() && path.endsWith('.md'))
        .sort()
    : [];

const frontMatterPaths = (text: string): string[] => {
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) return [];
  const lines = match[1].split('\n');
  const start = lines.findIndex(line => /^paths:\s*$/.test(line));
  if (start === -1) return [];
  const paths: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const item = /^\s+-\s+['"]?(.+?)['"]?\s*$/.exec(line);
    if (!item) break;
    paths.push(item[1]);
  }
  return paths;
};

const readRules = (): Rule[] =>
  listFiles(rulesDir).map(file => {
    const text = readFileSync(file, 'utf8');
    return { file: relative(root, file), paths: frontMatterPaths(text), size: Buffer.byteLength(text) };
  });

const trackedFiles = () =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);

const kb = (bytes: number) => `${(bytes / KB).toFixed(1)} KB`;

const row = (label: string, size: number, budget: number) => {
  const over = size > budget;
  console.log(`${over ? '✗' : '✓'} ${label.padEnd(64)} ${kb(size).padStart(8)} / ${kb(budget)}`);
  return over;
};

const budget = () => {
  const rules = readRules();
  const claudeMd = join(root, 'CLAUDE.md');
  const claudeSize = existsSync(claudeMd) ? statSync(claudeMd).size : 0;
  const always = rules.filter(rule => rule.paths.length === 0);
  const alwaysSize = claudeSize + always.reduce((sum, rule) => sum + rule.size, 0);
  let over = false;

  console.log('Loaded in every session');
  over = row('CLAUDE.md', claudeSize, CLAUDE_MD_BUDGET) || over;
  for (const rule of always) console.log(`  ${rule.file.padEnd(64)} ${kb(rule.size).padStart(8)}`);
  over = row('Together', alwaysSize, ALWAYS_LOADED_BUDGET) || over;

  console.log('\nScoped rules');
  for (const rule of rules.filter(rule => rule.paths.length > 0)) {
    over = row(rule.file, rule.size, SCOPED_RULE_BUDGET) || over;
  }

  console.log('\nSkills');
  for (const skill of listFiles(skillsDir).filter(file => file.endsWith('SKILL.md'))) {
    over = row(relative(root, skill), statSync(skill).size, SKILL_BUDGET) || over;
  }

  if (over) fail('over budget: move detail to its home (the edit-context skill, section 4)');
};

const match = (files: string[]) => {
  if (files.length === 0) fail('name at least one file');
  const rules = readRules();
  for (const file of files) {
    const path = relative(root, resolve(process.cwd(), file));
    const loaded = rules.filter(rule => rule.paths.some(glob => matchesGlob(path, glob)));
    console.log(`${path}\n${loaded.map(rule => `  ${rule.file}`).join('\n') || '  (no scoped rules)'}`);
  }
  const always = rules.filter(rule => rule.paths.length === 0);
  console.log(`\nAlways loaded: CLAUDE.md${always.map(rule => `, ${rule.file}`).join('')}`);
};

const unmatched = () => {
  const files = trackedFiles();
  const empty = readRules().flatMap(rule =>
    rule.paths.filter(glob => !files.some(file => matchesGlob(file, glob))).map(glob => `${rule.file}: ${glob}`)
  );
  if (empty.length === 0) return console.log('Every glob matches at least one file.');
  console.log(empty.join('\n'));
  fail(`${empty.length} glob(s) match no file`);
};

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case 'budget':
    budget();
    break;
  case 'match':
    match(args);
    break;
  case 'unmatched':
    unmatched();
    break;
  default:
    fail('usage: context.ts budget | match <file>… | unmatched');
}
