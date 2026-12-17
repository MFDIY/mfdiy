/**
 * Checks that a change touched only comments in code, as retiring an area's pages must (ADR-0050).
 * Run from anywhere in the repository:
 *
 *   node .claude/skills/write-knowledge-page/scripts/comments-only.ts [<base>]
 *
 * Compares every TypeScript file that differs from <base> (by default where the branch left
 * origin/main), uncommitted changes included, with both versions' comments stripped. Prints each file
 * and whether only comments changed; exits with 1 when any file changed otherwise, or was added or
 * deleted. A renamed test shows as a change: check that it's only the name.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

const base = git('rev-parse', process.argv[2] ?? git('merge-base', 'origin/main', 'HEAD').trim()).trim();
const printer = ts.createPrinter({ removeComments: true });

const stripped = (path: string, text: string) => {
  const kind = path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;

  return printer.printFile(ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, kind));
};

const changed = git('diff', '--name-only', base, '--', '*.ts', '*.tsx', '*.mts', '*.cts').split('\n').filter(Boolean);

let failed = false;

for (const path of changed) {
  const full = join(root, path);
  const before =
    git('ls-tree', '--name-only', base, '--', path).trim() === '' ? undefined : git('show', `${base}:${path}`);
  const after = existsSync(full) ? readFileSync(full, 'utf8') : undefined;

  if (before === undefined || after === undefined) {
    console.log(`${before === undefined ? 'added' : 'deleted'}: ${path}`);
    failed = true;
  } else if (stripped(path, before) === stripped(path, after)) {
    console.log(`comments only: ${path}`);
  } else {
    console.log(`code changed: ${path}`);
    failed = true;
  }
}

console.log(`${changed.length} file(s) compared with ${base.slice(0, 7)}.`);
process.exit(failed ? 1 : 0);
