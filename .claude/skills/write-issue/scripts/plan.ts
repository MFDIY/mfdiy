/**
 * Sets an issue's status, priority and effort on GitHub, which `gh issue` can't yet (the write-issue
 * skill, section 3). Run from anywhere in the repository; leave out what shouldn't change:
 *
 *   node .claude/skills/write-issue/scripts/plan.ts <n> [--status Backlog] [--priority Normal] [--effort Small]
 *
 * The names are GitHub's own; a wrong one is refused with the ones there are. Needs push access. In a
 * fork, the issue is the original repository's (the `upstream` remote).
 */
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const fail = (message: string): never => {
  console.error(`plan: ${message}`);
  process.exit(1);
};

const run = (command: string, args: string[], input?: string): string => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch (error) {
    const { message, stderr } = error as Error & { stderr?: string };
    return fail(stderr?.trim() || message);
  }
};

const remote = run('git', ['remote']).split('\n').includes('upstream') ? 'upstream' : 'origin';
const url = run('git', ['remote', 'get-url', remote]);
const match = /github\.com[:/]([^/]+)\/([^/]+?)(\.git)?$/.exec(url) ?? fail(`${remote} isn't on GitHub: ${url}`);
const [, owner, name] = match as unknown as [string, string, string];

type Field = { data_type: string; id: number; name: string; options?: { name: string }[] };

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { effort: { type: 'string' }, priority: { type: 'string' }, status: { type: 'string' } }
});
const number = positionals[0]?.replace('#', '') ?? '';
const given = Object.values(values).some(value => value !== undefined);
if (positionals.length !== 1 || !/^\d+$/.test(number) || !given) {
  fail('usage: plan.ts <n> [--status <status>] [--priority <priority>] [--effort <effort>]');
}

/** The name as GitHub spells it, or a failure that lists the names there are. */
const named = (what: string, value: string, names: string[]) =>
  names.find(option => option.toLowerCase() === value.toLowerCase()) ??
  fail(`no ${what} "${value}": ${names.join(', ')}`);

// Every name is checked before anything is set, so a wrong one changes nothing.
const wanted = { Effort: values.effort, Priority: values.priority };
const fieldValues: { field_id: number; value: string }[] = [];
const done: string[] = [];
if (values.priority !== undefined || values.effort !== undefined) {
  const fields = JSON.parse(run('gh', ['api', `orgs/${owner}/issue-fields`])) as Field[];
  for (const [title, value] of Object.entries(wanted)) {
    if (value === undefined) continue;
    const field = fields.find(candidate => candidate.name === title) ?? fail(`${owner} has no ${title} field`);
    const options = (field.options ?? []).map(option => option.name);
    const option = named(title.toLowerCase(), value, options);
    fieldValues.push({ field_id: field.id, value: option });
    done.push(`${title.toLowerCase()} ${option}`);
  }
}
let status: string | undefined;
if (values.status !== undefined) {
  const query = `{ repository(owner: "${owner}", name: "${name}") { planningStatuses(first: 20) { nodes { name } } } }`;
  const names = run('gh', [
    'api',
    'graphql',
    '-f',
    `query=${query}`,
    '--jq',
    '.data.repository.planningStatuses.nodes[].name'
  ]);
  status = named('status', values.status, names.split('\n'));
  done.unshift(`status ${status}`);
}

const issue = `repos/${owner}/${name}/issues/${number}`;
if (status !== undefined) run('gh', ['api', '--method', 'PATCH', issue, '-f', `status=${status}`]);
if (fieldValues.length > 0) {
  const body = JSON.stringify({ issue_field_values: fieldValues });
  run('gh', ['api', '--method', 'POST', `${issue}/issue-field-values`, '--input', '-'], body);
}
console.log(`#${number}: ${done.join(', ')}`);
