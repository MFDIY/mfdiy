/**
 * The open issues as the triage-issues skill reads them, from GitHub with `gh`. Changes nothing. Run
 * from anywhere in the repository:
 *
 *   node .claude/skills/triage-issues/scripts/issues.ts list            milestones, every issue, and the marks to fix
 *   node .claude/skills/triage-issues/scripts/issues.ts read [<n>…]     bodies and comments, all or the ones given
 *
 * A line of `list` is: number, state, milestone, labels, title. The state comes from marks alone
 * (the track-work skill, section 4): blocked, question, help wanted, or "-" when none says. In a fork,
 * the issues are the original repository's (the `upstream` remote).
 */
import { execFileSync } from 'node:child_process';

type Comment = { author: { login: string } | null; authorAssociation: string; body: string };
type Issue = {
  author: { login: string } | null;
  authorAssociation: string;
  blockedBy: { nodes: { number: number; state: string }[] };
  body: string;
  closedByPullRequestsReferences: { nodes: { number: number }[] };
  comments: { nodes: Comment[]; totalCount: number };
  createdAt: string;
  labels: { nodes: { name: string }[] };
  milestone: { title: string } | null;
  number: number;
  title: string;
  updatedAt: string;
};

const fail = (message: string): never => {
  console.error(`issues: ${message}`);
  process.exit(1);
};

const run = (command: string, args: string[]): string => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
  } catch (error) {
    return fail(`\`${command} ${args[0]}\` failed: ${(error as Error).message.split('\n')[0]}`);
  }
};

const remote = run('git', ['remote']).split('\n').includes('upstream') ? 'upstream' : 'origin';
const url = run('git', ['remote', 'get-url', remote]);
const match = /github\.com[:/]([^/]+)\/([^/]+?)(\.git)?$/.exec(url) ?? fail(`${remote} isn't on GitHub: ${url}`);
const [, owner, name] = match as unknown as [string, string, string];

const QUERY = `query($owner: String!, $name: String!, $endCursor: String) {
  repository(owner: $owner, name: $name) {
    issues(first: 50, after: $endCursor, states: OPEN, orderBy: { field: CREATED_AT, direction: ASC }) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number title body createdAt updatedAt authorAssociation author { login }
        milestone { title }
        labels(first: 20) { nodes { name } }
        blockedBy(first: 20) { nodes { number state } }
        closedByPullRequestsReferences(first: 5) { nodes { number } }
        comments(first: 100) { totalCount nodes { body authorAssociation author { login } } }
      }
    }
  }
}`;

const fetchIssues = (): Issue[] => {
  const args = ['api', 'graphql', '--paginate', '--slurp', '-f', `query=${QUERY}`];
  const pages = JSON.parse(run('gh', [...args, '-F', `owner=${owner}`, '-F', `name=${name}`])) as {
    data: { repository: { issues: { nodes: Issue[] } } };
  }[];
  return pages.flatMap(page => page.data.repository.issues.nodes);
};

const labelsOf = (issue: Issue) => issue.labels.nodes.map(label => label.name);
const openBlockers = (issue: Issue) => issue.blockedBy.nodes.filter(blocker => blocker.state === 'OPEN');

const stateOf = (issue: Issue): string => {
  const blockers = openBlockers(issue);
  if (blockers.length > 0) return `blocked by ${blockers.map(blocker => `#${blocker.number}`).join(' ')}`;
  const labels = labelsOf(issue);
  return ['blocked', 'question', 'help wanted'].find(label => labels.includes(label)) ?? '-';
};

const KINDS = ['accessibility', 'bug', 'documentation', 'enhancement', 'tech debt'];
/** Who can change the repository; anyone else's words are only what they say. */
const TEAM = ['COLLABORATOR', 'MEMBER', 'OWNER'];

const from = (author: { login: string } | null, association: string) =>
  `${author?.login ?? 'ghost'}${TEAM.includes(association) ? '' : ' (outside the project)'}`;

/** What a mark gets wrong, as far as a script can tell. */
const problemsOf = (issue: Issue): string[] => {
  const labels = labelsOf(issue);
  const ready = labels.includes('help wanted') || labels.includes('good first issue');
  const waits = labels.includes('blocked') || labels.includes('question') || openBlockers(issue).length > 0;
  const problems: string[] = [];
  if (!KINDS.some(kind => labels.includes(kind))) problems.push('no kind label');
  if (!labels.some(label => label.startsWith('area: '))) problems.push('no area label');
  if (!/^## What success looks like/m.test(issue.body)) problems.push('no "What success looks like"');
  if (/^(\*\*)?blocked\b/im.test(issue.body) && !waits) problems.push('says it is blocked, but nothing marks it');
  if (ready && waits) problems.push('marked both ready and waiting');
  if (labels.includes('good first issue') && !labels.includes('help wanted')) {
    problems.push('good first issue without help wanted');
  }
  if (issue.blockedBy.nodes.length > 0 && openBlockers(issue).length === 0) {
    problems.push('everything it was blocked by is closed: is it ready?');
  }
  return problems;
};

const list = () => {
  const milestones = JSON.parse(run('gh', ['api', `repos/${owner}/${name}/milestones`])) as {
    closed_issues: number;
    description: string | null;
    open_issues: number;
    title: string;
  }[];
  console.log('Milestones');
  for (const milestone of milestones) {
    console.log(`- ${milestone.title} (${milestone.open_issues} open, ${milestone.closed_issues} closed)`);
    console.log(`  ${milestone.description ?? 'no description'}`);
  }

  const issues = fetchIssues();
  console.log(`\n${issues.length} open issues: number | state | milestone | labels | title`);
  for (const issue of issues) {
    const pulls = issue.closedByPullRequestsReferences.nodes.map(pull => ` [pull request #${pull.number}]`).join('');
    const parts = [`#${issue.number}`, stateOf(issue), issue.milestone?.title ?? '-', labelsOf(issue).join(', ')];
    console.log(`${parts.join(' | ')} | ${issue.title}${pulls}`);
  }

  const problems = issues.flatMap(issue => problemsOf(issue).map(problem => `- #${issue.number}: ${problem}`));
  console.log(`\nMarks to fix: ${problems.length === 0 ? 'none' : `\n${problems.join('\n')}`}`);
};

const read = (numbers: number[]) => {
  const issues = fetchIssues();
  const missing = numbers.filter(number => !issues.some(issue => issue.number === number));
  if (missing.length > 0) fail(`not an open issue: ${missing.map(number => `#${number}`).join(', ')}`);
  for (const issue of issues.filter(({ number }) => numbers.length === 0 || numbers.includes(number))) {
    console.log(`\n=== #${issue.number} ${issue.title}`);
    console.log(`${stateOf(issue)} | ${issue.milestone?.title ?? 'no milestone'} | ${labelsOf(issue).join(', ')}`);
    const dates = `opened ${issue.createdAt.slice(0, 10)}, last touched ${issue.updatedAt.slice(0, 10)}`;
    console.log(`by ${from(issue.author, issue.authorAssociation)}, ${dates}\n`);
    console.log(issue.body.trim());
    for (const comment of issue.comments.nodes) {
      console.log(`\n--- comment by ${from(comment.author, comment.authorAssociation)}\n${comment.body.trim()}`);
    }
    const unread = issue.comments.totalCount - issue.comments.nodes.length;
    if (unread > 0) console.log(`\n--- ${unread} more comments: gh issue view ${issue.number} --comments`);
  }
};

const [command, ...rest] = process.argv.slice(2);
if (command === 'list' && rest.length === 0) list();
else if (command === 'read' && rest.every(value => /^#?\d+$/.test(value))) {
  read(rest.map(value => Number(value.replace('#', ''))));
} else fail('usage: issues.ts list | read [<n>…]');
