/**
 * The mechanical checks of the edit-context skill (ADR-0001). Run from anywhere in the repository:
 *
 *   node .claude/skills/edit-context/scripts/context.ts check        (npm run check:context)
 *   node .claude/skills/edit-context/scripts/context.ts budget
 *   node .claude/skills/edit-context/scripts/context.ts match packages/ui/src/components/Button/Button.tsx …
 *   node .claude/skills/edit-context/scripts/context.ts unmatched
 *
 * `check`, `budget` and `unmatched` exit with 1 when something fails. `check` runs them all and fails on:
 *
 * - a relative link that doesn't resolve, in the context's Markdown (not legacy records, the inbox or
 *   research notes, which aren't context yet);
 * - a path in backticks that doesn't exist, from the repository root or the file's own folder (not in
 *   ADRs, which are snapshots and never change, nor paths git ignores);
 * - a rule's `paths` or a knowledge page's `code` that matches nothing;
 * - an `ADR-NNNN` citation, anywhere in the repository, of a record that doesn't exist;
 * - a stale `docs/adrs/README.md` (`adr.ts index --check`);
 * - code in backticks split over two lines (outside ADRs), which hides its paths from this check;
 * - a skill whose `name` isn't its folder's, or whose `SKILL.md` never names one of its scripts or
 *   references;
 * - anything over budget.
 *
 * It warns on citations of superseded records outside `docs/adrs/`. In Markdown, code (fenced or in
 * backticks) is an example: its links and citations aren't checked.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, matchesGlob, normalize, relative, resolve } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const rulesDir = join(root, '.claude', 'rules');
const skillsDir = join(root, '.claude', 'skills');

const KB = 1000;
const CLAUDE_MD_BUDGET = 5 * KB;
const ALWAYS_LOADED_BUDGET = 10 * KB;
const SCOPED_RULE_BUDGET = 3 * KB;
const SKILL_BUDGET = 10 * KB;
const SKILL_DESCRIPTION_BUDGET = 300;
const KNOWLEDGE_PAGE_WORDS = 1200;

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

const frontMatter = (text: string) => /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';

const frontMatterPaths = (text: string, key = 'paths'): string[] => {
  const lines = frontMatter(text).split('\n');
  const start = lines.findIndex(line => new RegExp(`^${key}:\\s*$`).test(line));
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

const skillFiles = () => listFiles(skillsDir).filter(file => file.endsWith('SKILL.md'));

const descriptionOf = (text: string) =>
  /^description:\s*(.*)$/m
    .exec(frontMatter(text))?.[1]
    ?.trim()
    .replace(/^(['"])(.*)\1$/, '$2') ?? '';

const words = (text: string) =>
  text
    .replace(/^---\n[\s\S]*?\n---/, '')
    .split(/\s+/)
    .filter(Boolean).length;

const knowledgePages = () =>
  listFiles(join(root, 'docs', 'knowledge')).filter(file => !/(^|\/)(README|_inbox)\.md$/.test(file));

const budget = (exit = true) => {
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

  console.log('\nSkills, and their descriptions in characters');
  for (const skill of skillFiles()) {
    over = row(relative(root, skill), statSync(skill).size, SKILL_BUDGET) || over;
    const description = descriptionOf(readFileSync(skill, 'utf8'));
    const length = [...description].length;
    const tooLong = description === '' || length > SKILL_DESCRIPTION_BUDGET;
    console.log(`${tooLong ? '✗' : '✓'}   description ${String(length).padStart(62)} / ${SKILL_DESCRIPTION_BUDGET}`);
    over = tooLong || over;
  }

  const pages = knowledgePages();
  if (pages.length > 0) console.log('\nKnowledge pages, in words');
  for (const page of pages) {
    const count = words(readFileSync(page, 'utf8'));
    const tooLong = count > KNOWLEDGE_PAGE_WORDS;
    console.log(
      `${tooLong ? '✗' : '✓'} ${relative(root, page).padEnd(64)} ${String(count).padStart(8)} / ${KNOWLEDGE_PAGE_WORDS}`
    );
    over = tooLong || over;
  }

  if (over && exit) fail('over budget: move detail to its home (the edit-context skill, section 4)');
  return over;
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

const unmatchedGlobs = (files: string[]) =>
  readRules().flatMap(rule =>
    rule.paths.filter(glob => !files.some(file => matchesGlob(file, glob))).map(glob => `${rule.file}: ${glob}`)
  );

const unmatched = () => {
  const empty = unmatchedGlobs(trackedFiles());
  if (empty.length === 0) return console.log('Every glob matches at least one file.');
  console.log(empty.join('\n'));
  fail(`${empty.length} glob(s) match no file`);
};

/** Markdown that is context, and whether its backticked paths are checked: not in ADRs, which never change. */
const contextFiles = (files: string[]) =>
  files.filter(
    file =>
      file.endsWith('.md') &&
      (/^[^/]+\.md$/.test(file) ||
        file.startsWith('.claude/') ||
        file.startsWith('docs/') ||
        file.startsWith('.github/')) &&
      !/^docs\/decisions\/\d{4}-/.test(file) &&
      !file.startsWith('docs/research/') &&
      file !== 'docs/knowledge/_inbox.md'
  );

/** A file's lines, with fenced code blanked and, unless kept, inline code too: code is an example. */
const prose = (text: string, keepInlineCode: boolean) => {
  let fenced = false;
  return text.split('\n').map(line => {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      return '';
    }
    if (fenced) return '';
    return keepInlineCode ? line : line.replace(/`[^`]*`/g, match => ' '.repeat(match.length));
  });
};

const GLOB = /[*?{[]/;

/** The paths git ignores (worktrees, caches, build output), which can't be checked against tracked files. */
const ignoredPaths = (paths: string[]) => {
  if (paths.length === 0) return new Set<string>();
  const input = paths.flatMap(path => [path, `${path}/`]).join('\n');
  const result = spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: root, encoding: 'utf8', input });
  return new Set(
    result.stdout
      .split('\n')
      .filter(Boolean)
      .map(path => path.replace(/\/$/, ''))
  );
};

/** Whether a word in backticks reads as a path to check, and from which folder, or undefined. */
const pathBase = (word: string, fileDir: string, entries: (dir: string) => Set<string>) => {
  if (/[<>$…]|NNNN|^https?:|^\/|^~|\.\.\./.test(word) || !word.includes('/')) return undefined;
  const first = word.replace(/^\.\//, '').split('/')[0]!;
  if (entries('').has(first)) return '';
  if (fileDir !== '' && entries(fileDir).has(first)) return fileDir;
  return undefined;
};

const check = () => {
  const files = trackedFiles().filter(file => existsSync(join(root, file)));
  const fileSet = new Set(files);
  const dirSet = new Set(
    files.flatMap(file =>
      file
        .split('/')
        .slice(0, -1)
        .map((_, i, parts) => parts.slice(0, i + 1).join('/'))
    )
  );
  const exists = (path: string) => fileSet.has(path) || dirSet.has(path);
  const entryCache = new Map<string, Set<string>>();
  const entries = (dir: string) => {
    if (!entryCache.has(dir)) {
      const prefix = dir === '' ? '' : `${dir}/`;
      entryCache.set(
        dir,
        new Set(files.filter(file => file.startsWith(prefix)).map(file => file.slice(prefix.length).split('/')[0]!))
      );
    }
    return entryCache.get(dir)!;
  };
  const failures: string[] = [];
  const warnings: string[] = [];
  const missingPaths: { at: string; path: string; word: string }[] = [];

  for (const file of contextFiles(files)) {
    const text = readFileSync(join(root, file), 'utf8');
    const fileDir = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '';
    const isAdr = file.startsWith('docs/adrs/');

    prose(text, false).forEach((line, index) => {
      for (const [, target] of line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        if (/^([a-z]+:|#)/i.test(target!)) continue;
        const path = normalize(join(fileDir, decodeURI(target!.split('#')[0]!))).replace(/\/$/, '');
        if (!exists(path)) failures.push(`${file}:${index + 1}: link to ${target}, which doesn't exist`);
      }
    });

    if (isAdr) continue;
    prose(text, true).forEach((line, index) => {
      if ((line.replace(/\\`/g, '').match(/`/g)?.length ?? 0) % 2 === 1) {
        failures.push(`${file}:${index + 1}: code in backticks runs onto the next line; keep it on one`);
      }
      for (const [, code] of line.matchAll(/`([^`]+)`/g)) {
        for (const raw of code!.split(/\s+/)) {
          const word = raw
            .replace(/[),.;:]+$/, '')
            .replace(/:\d+(:\d+)?$/, '')
            .replace(/#.*$/, '');
          const base = pathBase(word, fileDir, entries);
          if (base === undefined) continue;
          const path = normalize(join(base, word)).replace(/\/$/, '');
          const found = GLOB.test(word) ? files.some(tracked => matchesGlob(tracked, path)) : exists(path);
          if (!found) missingPaths.push({ at: `${file}:${index + 1}`, path, word });
        }
      }
    });
  }

  for (const skill of skillFiles()) {
    const folder = relative(root, skill.slice(0, -'/SKILL.md'.length));
    const text = readFileSync(skill, 'utf8');
    const name = /^name:\s*(.+)$/m.exec(frontMatter(text))?.[1]?.trim();
    if (name !== folder.split('/').at(-1))
      failures.push(`${folder}/SKILL.md: name ${name ?? '(none)'} isn't the folder's`);
    for (const part of files.filter(
      file => /^(scripts|references)\//.test(file.slice(folder.length + 1)) && file.startsWith(`${folder}/`)
    )) {
      const own = part.slice(folder.length + 1);
      if (!text.includes(own.split('/').at(-1)!)) failures.push(`${part}: SKILL.md never names it`);
    }
  }

  const ignored = ignoredPaths(missingPaths.map(missing => missing.path));
  for (const { at, path, word } of missingPaths) {
    if (!ignored.has(path)) failures.push(`${at}: \`${word}\` doesn't exist`);
  }

  failures.push(...unmatchedGlobs(files).map(entry => `${entry}: this rule's glob matches no file`));

  for (const page of knowledgePages()) {
    for (const entry of frontMatterPaths(readFileSync(page, 'utf8'), 'code')) {
      const path = entry.replace(/\/$/, '');
      const found = GLOB.test(path) ? files.some(file => matchesGlob(file, path)) : exists(path);
      if (!found) failures.push(`${relative(root, page)}: code entry ${entry} matches nothing`);
    }
  }

  const adrs = new Map(
    files
      .filter(file => /^docs\/adrs\/ADR-\d{4}-/.test(file))
      .map(file => {
        const status =
          readFileSync(join(root, file), 'utf8')
            .split(/^## Status\s*$/m)[1]
            ?.trim()
            .split('\n')[0] ?? '';
        return [file.slice('docs/adrs/'.length, 'docs/adrs/'.length + 8), status] as const;
      })
  );
  const cited = execFileSync('git', ['grep', '--untracked', '-n', '-I', '-E', 'ADR-[0-9]{4}', '--', '.'], {
    cwd: root,
    encoding: 'utf8'
  })
    .split('\n')
    .filter(Boolean);
  const markdownProse = new Map<string, string[]>();
  for (const hit of cited) {
    const [, file, lineNumber] = /^(.+?):(\d+):/.exec(hit)!;
    if (!existsSync(join(root, file!))) continue;
    let line = hit.slice(file!.length + lineNumber!.length + 2);
    if (file!.endsWith('.md')) {
      if (!markdownProse.has(file!)) markdownProse.set(file!, prose(readFileSync(join(root, file!), 'utf8'), false));
      line = markdownProse.get(file!)![Number(lineNumber) - 1] ?? '';
    }
    for (const [id] of line.matchAll(/ADR-\d{4}/g)) {
      const status = adrs.get(id);
      if (status === undefined) failures.push(`${file}:${lineNumber}: cites ${id}, which doesn't exist`);
      else if (status.startsWith('Superseded') && !file!.startsWith('docs/adrs/')) {
        warnings.push(`${file}:${lineNumber}: cites ${id}, ${status.replace(/\]\(.*?\)/g, ']')}`);
      }
    }
  }

  try {
    execFileSync(process.execPath, [join(skillsDir, 'write-adr', 'scripts', 'adr.ts'), 'index', '--check'], {
      cwd: root,
      encoding: 'utf8',
      stdio: 'pipe'
    });
  } catch (error) {
    failures.push(
      String((error as { stderr?: string }).stderr ?? error)
        .trim()
        .replace(/^adr: /, '')
    );
  }

  const overBudget = budget(false);
  if (overBudget) failures.push('over budget (above): move detail to its home (the edit-context skill, section 4)');

  if (warnings.length > 0) console.log(`\nWarnings\n${warnings.map(warning => `! ${warning}`).join('\n')}`);
  if (failures.length > 0) {
    console.error(`\nFailures\n${failures.map(failure => `✗ ${failure}`).join('\n')}`);
    fail(`${failures.length} problem(s) in the context (the edit-context skill, section 4)`);
  }
  console.log('\nThe context check passed.');
};

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case 'check':
    check();
    break;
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
    fail('usage: context.ts check | budget | match <file>… | unmatched');
}
