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
 * - a relative link that doesn't resolve, or whose `#anchor` names no heading of its target, in the
 *   context's Markdown (not research notes, which aren't context);
 * - a path in backticks that doesn't exist, from the repository root or the file's own folder (not in
 *   ADRs, which never change, nor paths git ignores);
 * - a rule's `paths` or a knowledge page's `code` that matches nothing;
 * - an `ADR-NNNN` citation, anywhere in the repository, of a record that doesn't exist;
 * - a knowledge page cited in code by its path in `docs/knowledge/` (`design/numbers.md`) that doesn't
 *   exist;
 * - a citation of a legacy record by its bare number (`0018`): its ADRs and pages took over (not in ADRs,
 *   which never change);
 * - a stale `docs/adrs/README.md` (`adr.ts index --check`);
 * - code in backticks split over two lines (outside ADRs), which hides its paths from this check;
 * - a skill cited by a numbered section (`verify`, section 2), or a skill that links into another's folder,
 *   outside ADRs: either sends a session to read the file, where it should load the skill;
 * - a skill whose `name` isn't its folder's, or whose `SKILL.md` never names one of its scripts or
 *   references;
 * - `CLAUDE.md` over 5 KB, or everything loaded in every session over 10 KB (ADR-0001's hard budgets);
 * - the skills' listing (each `- <name>: <description>` line, at about 3 characters a token, as `/context`
 *   counts these descriptions) over a quarter of the tokens that `skillListingBudgetFraction` in
 *   `.claude/settings.json` gives a 1M-token window, the smallest MFDIY's context is sized for: the rest is for Claude Code's own skills and each
 *   contributor's.
 *
 * It warns on citations of superseded records outside `docs/adrs/`, and on the soft budgets: a
 * skill, a skill's description or a knowledge page over its "about" size. In Markdown, code (fenced or in
 * backticks) is an example: its links and citations aren't checked.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative as relativeHere, resolve, sep } from 'node:path';
import { basename, dirname, join, matchesGlob, normalize, relative } from 'node:path/posix';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const rulesDir = join(root, '.claude', 'rules');
const skillsDir = join(root, '.claude', 'skills');

const KB = 1000;
const CLAUDE_MD_BUDGET = 5 * KB;
const ALWAYS_LOADED_BUDGET = 10 * KB;
const SKILL_BUDGET = 10 * KB;
const SKILL_DESCRIPTION_BUDGET = 300;
const KNOWLEDGE_PAGE_WORDS = 800;
const SMALLEST_CONTEXT_WINDOW = 1_000_000;
const CHARACTERS_PER_TOKEN = 3;
const DEFAULT_LISTING_FRACTION = 0.01;
const REPOSITORY_LISTING_SHARE = 0.25;

type Rule = { file: string; paths: string[]; size: number };

const fail = (message: string): never => {
  console.error(`context: ${message}`);
  process.exit(1);
};

/** A path from Node with forward slashes, as git and the context write them: on Windows, Node gives backslashes. */
const slashed = (path: string) => path.replaceAll(sep, '/');

const listFiles = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .map(name => join(dir, slashed(name)))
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

type Over = { failed: string[]; warned: string[] };

/** Prints a size against its budget: ✗ over a hard budget (ADR-0001's "under"), ! over a soft one ("about"). */
const row = (over: Over, label: string, size: number, budget: number, hard: boolean, unit = kb) => {
  const isOver = size > budget;
  if (isOver) (hard ? over.failed : over.warned).push(`${label}: ${unit(size)}, over ${unit(budget)}`);
  console.log(`${isOver ? (hard ? '✗' : '!') : '✓'} ${label.padEnd(64)} ${unit(size).padStart(8)} / ${unit(budget)}`);
};

const skillFiles = () => listFiles(skillsDir).filter(file => file.endsWith('SKILL.md'));

const descriptionOf = (text: string) =>
  /^description:\s*(.*)$/m
    .exec(frontMatter(text))?.[1]
    ?.trim()
    .replace(/^(['"])(.*)\1$/, '$2') ?? '';

/** Words after the front matter: runs with a letter or digit, so a table's pipes and a list's dashes don't count. */
const words = (text: string) =>
  text
    .replace(/^---\n[\s\S]*?\n---/, '')
    .split(/\s+/)
    .filter(word => /[\p{L}\p{N}]/u.test(word)).length;

const listingFraction = () => {
  const settings = join(root, '.claude', 'settings.json');
  if (!existsSync(settings)) return DEFAULT_LISTING_FRACTION;
  const { skillListingBudgetFraction } = JSON.parse(readFileSync(settings, 'utf8')) as {
    skillListingBudgetFraction?: unknown;
  };
  return typeof skillListingBudgetFraction === 'number' ? skillListingBudgetFraction : DEFAULT_LISTING_FRACTION;
};

const knowledgePages = () => listFiles(join(root, 'docs', 'knowledge')).filter(file => !/(^|\/)README\.md$/.test(file));

const budget = (exit = true): Over => {
  const rules = readRules();
  const claudeMd = join(root, 'CLAUDE.md');
  const claudeSize = existsSync(claudeMd) ? statSync(claudeMd).size : 0;
  const always = rules.filter(rule => rule.paths.length === 0);
  const alwaysSize = claudeSize + always.reduce((sum, rule) => sum + rule.size, 0);
  const over: Over = { failed: [], warned: [] };
  const count = (n: number) => String(n);

  console.log('Loaded in every session (hard budgets: ✗ fails)');
  row(over, 'CLAUDE.md', claudeSize, CLAUDE_MD_BUDGET, true);
  for (const rule of always) console.log(`  ${rule.file.padEnd(64)} ${kb(rule.size).padStart(8)}`);
  row(over, 'Together', alwaysSize, ALWAYS_LOADED_BUDGET, true);

  console.log('\nScoped rules (no budget: only the sessions that need them load them)');
  for (const rule of rules.filter(rule => rule.paths.length > 0))
    console.log(`  ${rule.file.padEnd(64)} ${kb(rule.size).padStart(8)}`);

  console.log('\nSkills, and their descriptions in characters (soft budgets from here: ! warns)');
  for (const skill of skillFiles()) {
    const file = relative(root, skill);
    row(over, file, statSync(skill).size, SKILL_BUDGET, false);
    const description = descriptionOf(readFileSync(skill, 'utf8'));
    if (description === '') over.failed.push(`${file}: no description, so Claude can't pick the skill`);
    row(over, `${file} description`, [...description].length, SKILL_DESCRIPTION_BUDGET, false, count);
  }

  const characters = skillFiles().reduce((sum, skill) => {
    const name = basename(dirname(skill));
    return sum + [...`- ${name}: ${descriptionOf(readFileSync(skill, 'utf8'))}\n`].length;
  }, 0);
  const listing = Math.ceil(characters / CHARACTERS_PER_TOKEN);
  const fraction = listingFraction();
  const listingBudget = Math.floor(SMALLEST_CONTEXT_WINDOW * fraction * REPOSITORY_LISTING_SHARE);
  console.log(`\nThe skills' listing, in tokens (hard: ✗ fails), at skillListingBudgetFraction ${fraction}`);
  row(over, 'Every skill, on a 1M-token window', listing, listingBudget, true, count);

  const pages = knowledgePages();
  if (pages.length > 0) console.log('\nKnowledge pages, in words');
  for (const page of pages) {
    row(over, relative(root, page), words(readFileSync(page, 'utf8')), KNOWLEDGE_PAGE_WORDS, false, count);
  }

  if (exit) {
    if (over.warned.length > 0) console.log(`\nOver a soft budget\n${over.warned.map(line => `! ${line}`).join('\n')}`);
    if (over.failed.length > 0) fail(`over budget: ${over.failed.join('; ')} (the edit-context skill)`);
  }
  return over;
};

const match = (files: string[]) => {
  if (files.length === 0) fail('name at least one file');
  const rules = readRules();
  for (const file of files) {
    const path = slashed(relativeHere(root, resolve(file)));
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

/** Markdown that is context. */
const contextFiles = (files: string[]) =>
  files.filter(
    file =>
      file.endsWith('.md') &&
      (/^[^/]+\.md$/.test(file) ||
        file.startsWith('.claude/') ||
        file.startsWith('docs/') ||
        file.startsWith('.github/')) &&
      !file.startsWith('docs/research/')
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

/** GitHub's anchor for a heading: its text, lower case, without punctuation, spaces as hyphens. */
const slug = (heading: string) =>
  heading
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

/** The anchors of a Markdown file's headings, numbered as GitHub numbers repeats. */
const anchors = (text: string) => {
  const found = new Set<string>();
  for (const line of prose(text, true)) {
    const heading = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line)?.[1];
    if (heading === undefined) continue;
    const base = slug(heading);
    let anchor = base;
    for (let n = 1; found.has(anchor); n++) anchor = `${base}-${n}`;
    found.add(anchor);
  }
  return found;
};

/** Every place a skill is cited by a numbered section, also when the citation runs onto the next line. */
const sectionCitations = (text: string, skills: string[]) => {
  const name = `\`?(?<![\\w/-])(${skills.join('|')})(?![\\w/-])\`?`;
  const section = '(?:sections?|steps?)\\s+\\d+';
  const gap = '[\\s*/#]+';
  const pattern = new RegExp(
    `${name}(?:\\s+skill)?(?:['’]s|,)?${gap}${section}|${section}${gap}(?:of|in)${gap}(?:the${gap})?${name}`,
    'g'
  );
  return [...text.matchAll(pattern)].map(match => ({
    line: text.slice(0, match.index).split('\n').length,
    skill: match[1] ?? match[2]!
  }));
};

const GLOB = /[*?{[]/;

/** A legacy record's bare number, `0001` to `0029`, rather than part of a longer number, a range or an id. */
const LEGACY_CITATION = /(?<![\w.+#-])00(?:0[1-9]|[12]\d)(?![\w-])/g;

/** This script, whose comments name made-up citations. */
const CHECK = '.claude/skills/edit-context/scripts/context.ts';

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
  const anchorCache = new Map<string, Set<string>>();
  const anchorsOf = (path: string) => {
    if (!anchorCache.has(path)) anchorCache.set(path, anchors(readFileSync(join(root, path), 'utf8')));
    return anchorCache.get(path)!;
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
        if (/^[a-z]+:/i.test(target!)) continue;
        const [pathPart, anchor] = decodeURI(target!).split('#') as [string, string | undefined];
        const path = pathPart === '' ? file : normalize(join(fileDir, pathPart)).replace(/\/$/, '');
        if (!exists(path)) failures.push(`${file}:${index + 1}: link to ${target}, which doesn't exist`);
        else if (anchor && path.endsWith('.md') && !anchorsOf(path).has(anchor)) {
          failures.push(`${file}:${index + 1}: link to ${target}, whose heading doesn't exist`);
        }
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

  const skills = skillFiles().map(skill => basename(dirname(skill)));
  for (const file of files.filter(file => /\.(md|[cm]?[jt]sx?|ya?ml)$/.test(file))) {
    if (file.startsWith('docs/adrs/') || file === CHECK) continue;
    const text = readFileSync(join(root, file), 'utf8');
    const own = /^\.claude\/skills\/([^/]+)\//.exec(file)?.[1];
    for (const { line, skill } of sectionCitations(
      file.endsWith('.md') ? prose(text, true).join('\n') : text,
      skills
    )) {
      failures.push(`${file}:${line}: cites ${skill} by section; name the skill, so a session loads it`);
    }
    if (own === undefined || !file.endsWith('.md')) continue;
    prose(text, false).forEach((line, index) => {
      for (const [, target] of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        const linked = /^\.claude\/skills\/([^/]+)\//.exec(normalize(join(dirname(file), target!)))?.[1];
        if (linked && linked !== own) {
          failures.push(`${file}:${index + 1}: links into ${linked}'s folder; name the skill, so a session loads it`);
        }
      }
    });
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
  const areas = [...new Set(knowledgePages().map(page => relative(join(root, 'docs', 'knowledge'), dirname(page))))];
  const pageCitation = new RegExp(`(?<![\\w/.-])(?:docs/knowledge/)?((?:${areas.join('|')})/[\\w-]+\\.md)\\b`, 'g');
  const pattern = `ADR-[0-9]{4}|00[0-2][0-9]|(${areas.join('|')})/[a-z0-9-]+\\.md`;
  const cited = execFileSync(
    'git',
    ['grep', '--untracked', '-n', '-I', '-E', pattern, '--', '.', ':!package-lock.json'],
    { cwd: root, encoding: 'utf8' }
  )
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
    if (!file!.endsWith('.md')) {
      for (const [, page] of line.matchAll(pageCitation)) {
        if (!exists(`docs/knowledge/${page}`)) {
          failures.push(`${file}:${lineNumber}: cites ${page}, which isn't in docs/knowledge/`);
        }
      }
    }
    if (file!.startsWith('docs/adrs/ADR-') || file === CHECK) continue;
    for (const [number] of line.matchAll(LEGACY_CITATION)) {
      failures.push(`${file}:${lineNumber}: cites legacy record ${number}; cite the ADR or page that took it over`);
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

  const over = budget(false);
  failures.push(...over.failed.map(line => `over budget: ${line}`));
  warnings.push(...over.warned.map(line => `over a soft budget: ${line}`));

  if (warnings.length > 0) console.log(`\nWarnings\n${warnings.map(warning => `! ${warning}`).join('\n')}`);
  if (failures.length > 0) {
    console.error(`\nFailures\n${failures.map(failure => `✗ ${failure}`).join('\n')}`);
    fail(`${failures.length} problem(s) in the context (the edit-context skill)`);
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
