/**
 * The open issues as the triage-issues skill reads them, from GitHub with `gh`. Changes nothing. Run
 * from anywhere in the repository:
 *
 *   node .claude/skills/triage-issues/scripts/issues.ts list            milestones, every issue, and the marks to fix
 *   node .claude/skills/triage-issues/scripts/issues.ts read [<n>…]     bodies and comments, all or the ones given
 *
 * `list` goes by the marks alone (the write-issue skill, section 3): what's free to take, then the rest
 * of the backlog, then what someone has, then drafts, each by priority, then effort. An issue edited or commented on after its marks
 * were last set is listed as one to read again. Priority and effort show only to those who may see the
 * organization's fields. In a fork, the issues are the original repository's (the `upstream` remote).
 */
import { execFileSync } from 'node:child_process';

type Comment = { author: { login: string } | null; authorAssociation: string; body: string; createdAt: string };
type Issue = {
  assignees: { nodes: { login: string }[] };
  author: { login: string } | null;
  authorAssociation: string;
  blockedBy: { nodes: { number: number; state: string }[] };
  body: string;
  closedByPullRequestsReferences: { nodes: { number: number }[] };
  comments: { nodes: Comment[]; totalCount: number };
  createdAt: string;
  issueType: { name: string } | null;
  issueFieldValues: { nodes: { field?: { name: string }; name?: string }[] };
  labels: { nodes: { name: string }[] };
  lastEditedAt: string | null;
  milestone: { title: string } | null;
  number: number;
  parent: { number: number } | null;
  status: { name: string } | null;
  subIssuesSummary: { completed: number; total: number };
  timelineItems: { nodes: { createdAt: string }[] };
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
        number title body createdAt updatedAt lastEditedAt authorAssociation author { login }
        milestone { title }
        labels(first: 20) { nodes { name } }
        status { name }
        assignees(first: 10) { nodes { login } }
        issueType { name }
        issueFieldValues(first: 10) {
          nodes { ... on IssueFieldSingleSelectValue { name field { ... on IssueFieldSingleSelect { name } } } }
        }
        parent { number }
        subIssuesSummary { completed total }
        blockedBy(first: 20) { nodes { number state } }
        closedByPullRequestsReferences(first: 5) { nodes { number } }
        comments(last: 100) { totalCount nodes { body createdAt authorAssociation author { login } } }
        timelineItems(last: 1, itemTypes: [LABELED_EVENT, UNLABELED_EVENT, ISSUE_FIELD_ADDED_EVENT, ISSUE_FIELD_CHANGED_EVENT]) {
          nodes {
            ... on LabeledEvent { createdAt }
            ... on UnlabeledEvent { createdAt }
            ... on IssueFieldAddedEvent { createdAt }
            ... on IssueFieldChangedEvent { createdAt }
          }
        }
      }
    }
  }
}`;

/** The names a field offers, in GitHub's order, so renaming one there changes nothing here. */
const optionsOf = (field: string): string[] => {
  const query = `{ repository(owner: "${owner}", name: "${name}") { issueFields(first: 25) { nodes {
    ... on IssueFieldSingleSelect { name options { name } } } } } }`;
  const answer = JSON.parse(run('gh', ['api', 'graphql', '-f', `query=${query}`])) as {
    data: { repository: { issueFields: { nodes: { name?: string; options?: { name: string }[] }[] } } };
  };
  const found = answer.data.repository.issueFields.nodes.find(node => node.name === field);
  return (found?.options ?? []).map(option => option.name);
};

const fetchIssues = (): Issue[] => {
  const args = ['api', 'graphql', '--paginate', '--slurp', '-f', `query=${QUERY}`];
  const pages = JSON.parse(run('gh', [...args, '-F', `owner=${owner}`, '-F', `name=${name}`])) as {
    data: { repository: { issues: { nodes: Issue[] } } };
  }[];
  return pages.flatMap(page => page.data.repository.issues.nodes);
};

const labelsOf = (issue: Issue) => issue.labels.nodes.map(label => label.name);
const takenBy = (issue: Issue) => issue.assignees.nodes.map(assignee => assignee.login);
const openBlockers = (issue: Issue) => issue.blockedBy.nodes.filter(blocker => blocker.state === 'OPEN');

/** In the order `list` shows them. */
const STATUSES = ['Backlog', 'Todo', 'In progress', 'In review', 'Draft'];

const statusOf = (issue: Issue) => issue.status?.name ?? '-';
const fieldOf = (issue: Issue, field: string) =>
  issue.issueFieldValues.nodes.find(value => value.field?.name === field)?.name ?? '-';

/** The place of a value among `names`; one that isn't there goes last. */
const rank = (names: string[], value: string) => (names.includes(value) ? names.indexOf(value) : names.length);

/** What an issue waits on: open issues, something outside them (its "Blocked:" line), or a decision. */
const waitsOf = (issue: Issue): string[] => {
  const blockers = openBlockers(issue).map(blocker => `#${blocker.number}`);
  return [
    ...(blockers.length > 0 ? [`blocked by ${blockers.join(' ')}`] : []),
    ...(/^(\*\*)?Blocked:/m.test(issue.body) ? ['blocked from outside'] : []),
    ...(labelsOf(issue).includes('needs decision') ? ['needs decision'] : [])
  ];
};

/** Anyone could start it now: ready, nobody has it, nothing is in the way, and one pull request can do it. */
const isFree = (issue: Issue) =>
  statusOf(issue) === 'Backlog' &&
  issue.issueType !== null &&
  takenBy(issue).length === 0 &&
  waitsOf(issue).length === 0 &&
  fieldOf(issue, 'Effort') !== 'Large';

const stateOf = (issue: Issue): string => {
  const notes = [...waitsOf(issue), ...(labelsOf(issue).includes('needs hardware') ? ['needs hardware'] : [])];
  return notes.length > 0 ? `${statusOf(issue)} (${notes.join(', ')})` : statusOf(issue);
};

/** Who can change the repository; anyone else's words are only what they say. */
const TEAM = ['COLLABORATOR', 'MEMBER', 'OWNER'];

const from = (author: { login: string } | null, association: string) =>
  `${author?.login ?? 'ghost'}${TEAM.includes(association) ? '' : ' (outside the project)'}`;

/** What the marks get wrong, as far as a script can tell. */
const problemsOf = (issue: Issue): string[] => {
  const labels = labelsOf(issue);
  const status = statusOf(issue);
  const problems: string[] = [];

  if (!issue.issueType) problems.push('no type');
  if (!labels.some(label => label.startsWith('area: '))) problems.push('no area label');
  if (fieldOf(issue, 'Priority') === '-') problems.push('no priority');
  if (fieldOf(issue, 'Effort') === '-') problems.push('no effort');
  if (!/^## What success looks like/m.test(issue.body)) problems.push('no "What success looks like"');
  const taken = takenBy(issue).length > 0;
  if (labels.includes('needs decision') && (status === 'Backlog' || status === 'Todo')) {
    problems.push(`needs a decision, but is in ${status}, not Draft`);
  }
  if (status === 'Backlog' && taken) problems.push('in Backlog, but someone is assigned');
  if (status === 'Todo' && !taken) problems.push('in Todo, but nobody is assigned');
  if (status.startsWith('In ') && openBlockers(issue).length > 0) problems.push(`${status}, but blocked`);
  if (!isFree(issue) && (labels.includes('help wanted') || labels.includes('good first issue'))) {
    problems.push('invites people, but is not free to take');
  }

  // A parent is worked on through its sub-issues, so it's never taken itself.
  const { completed, total } = issue.subIssuesSummary;
  if (status.startsWith('In ') && total === 0) {
    if (!taken) problems.push(`${status}, but nobody is assigned`);
    if (fieldOf(issue, 'Effort') === 'Large') problems.push(`${status}, but Large and not split`);
  }
  if (total > 0 && completed === total) problems.push('every sub-issue is closed: are its own success boxes met?');

  const marked = issue.timelineItems.nodes.at(-1)?.createdAt ?? issue.createdAt;
  const touched = [issue.lastEditedAt ?? '', issue.comments.nodes.at(-1)?.createdAt ?? ''].sort().at(-1)!;
  if (touched > marked) problems.push('edited or commented on since it was marked: read it again');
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

  const priorities = optionsOf('Priority');
  // GitHub lists the largest effort first; the least work goes first here.
  const efforts = optionsOf('Effort').reverse();
  const issues = fetchIssues().sort(
    (a, b) =>
      rank(STATUSES, statusOf(a)) - rank(STATUSES, statusOf(b)) ||
      Number(isFree(b)) - Number(isFree(a)) ||
      rank(priorities, fieldOf(a, 'Priority')) - rank(priorities, fieldOf(b, 'Priority')) ||
      rank(efforts, fieldOf(a, 'Effort')) - rank(efforts, fieldOf(b, 'Effort')) ||
      a.number - b.number
  );
  const shown = ['needs hardware', 'needs decision'];
  console.log(
    `\n${issues.length} open issues: number | type | status | assignee | priority | effort | milestone | labels | title`
  );
  for (const issue of issues) {
    const pulls = issue.closedByPullRequestsReferences.nodes.map(pull => ` [pull request #${pull.number}]`).join('');
    const parts = [
      `#${issue.number}`,
      issue.issueType?.name ?? '-',
      stateOf(issue),
      takenBy(issue).join(', ') || '-',
      fieldOf(issue, 'Priority'),
      fieldOf(issue, 'Effort'),
      issue.milestone?.title ?? '-',
      labelsOf(issue)
        .filter(label => !shown.includes(label))
        .join(', '),
      issue.title
    ];
    const { completed, total } = issue.subIssuesSummary;
    const family = [
      issue.parent ? ` [part of #${issue.parent.number}]` : '',
      total > 0 ? ` [${completed} of ${total} sub-issues done]` : ''
    ].join('');
    console.log(`${parts.join(' | ')}${family}${pulls}`);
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
    if (unread > 0) console.log(`\n--- ${unread} earlier comments: gh issue view ${issue.number} --comments`);
  }
};

const [command, ...rest] = process.argv.slice(2);
if (command === 'list' && rest.length === 0) list();
else if (command === 'read' && rest.every(value => /^#?\d+$/.test(value))) {
  read(rest.map(value => Number(value.replace('#', ''))));
} else fail('usage: issues.ts list | read [<n>…]');
