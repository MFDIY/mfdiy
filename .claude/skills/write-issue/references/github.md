# What GitHub offers for issues

Read when choosing how to show something on an issue, or when building a filter or a view. Use what
GitHub has before adding a label: a label is only for what nothing below can say.

| To say                               | Use               | Set it                                         | Filter                              |
| ------------------------------------ | ----------------- | ---------------------------------------------- | ----------------------------------- |
| What kind of work it is              | Issue type        | `gh issue edit <n> --type <type>`              | `type:Bug`, `type:"Tech Debt"`      |
| Where it is on its way to done       | Status            | `plan.ts <n> --status <status>`                | `status:Backlog`, `-status:Draft`   |
| How much it hurts                    | Priority field    | `plan.ts <n> --priority <priority>`            | `field.priority:Urgent`             |
| How big it is                        | Effort field      | `plan.ts <n> --effort <effort>`                | `field.effort:Large`                |
| Who has it                           | Assignee          | `gh issue edit <n> --add-assignee <login>`     | `no:assignee`, `assignee:@me`       |
| It's a part of a bigger issue        | Parent            | `gh issue edit <n> --parent <parent>`          | `has:sub-issue`, `has:parent-issue` |
| It has to come after another         | Blocked by        | `gh issue edit <n> --add-blocked-by <other>`   | `is:blocked`, `is:blocking`         |
| It must be done for a goal           | Milestone         | `gh issue edit <n> --milestone "<title>"`      | `milestone:"<title>"`               |
| Another issue holds the same problem | Duplicate         | `gh issue close <n> --duplicate-of <other>`    | `reason:duplicate`                  |
| A pull request finishes it           | A closing word    | `Closes #NN` in the pull request's description | `linked:pr`                         |
| Anything else                        | Label (`area: …`) | `gh issue edit <n> --add-label "<label>"`      | `label:"needs decision"`            |

`plan.ts` is `node .claude/skills/write-issue/scripts/plan.ts`. New issues take `--type`, `--parent`,
`--blocked-by`, `--milestone` and `--label` in `gh issue create` too.

What milestones are for, what each priority and effort means, and a label for an area that has none yet:

```sh
gh api repos/MFDIY/mfdiy/milestones --jq '.[] | "\(.title): \(.description)"'
gh api orgs/MFDIY/issue-fields --jq '.[] | select(.options) | "\(.name):", (.options[] | "  \(.name): \(.description)")'
gh label list --search "area:"
gh label create "area: <folder>" --color c5def5 --description "<what the area covers>"
```

## Views

The repository's shared views, in the sidebar of its Issues page. Use their names when pointing someone at
a list. Each filter starts with `is:issue is:open`:

- **Needs triage:** `no:type`, as a new issue starts in `Backlog` with nothing else set
- **Ready to pick up:** `status:Backlog no:assignee has:type -is:blocked -field.effort:Large`
- **Unblocks other work:** `status:Backlog no:assignee has:type has:blocking -has:blocked-by -field.effort:Large`,
  the part of Ready to pick up to look at first. An issue that's `Large` or still a `Draft` can hold up
  others too, and shows only with `is:blocking` alone.
- **Needs a decision:** `label:"needs decision"`, with `-field.priority:Wishlist` to leave the wishlist out
- **In flight:** `(status:Todo OR status:"In progress" OR status:"In review")`
- **Needs splitting:** `field.effort:Large -has:sub-issue -status:Draft`, as a `Draft` is decided before it's
  split (`split-issue`), and an issue with sub-issues already is

One is a board, for an overview: columns by status, a swimlane for each milestone, sorted by priority and then
effort. Its filter is whole, without `is:open`, so finished work shows under Done:

- **Milestones:** `is:issue has:milestone -status:"Not planned" -status:Duplicate`. Moving a card to Todo
  assigns nobody, so assign the person instead, which moves it.

A filter without a view, for whoever has a device or a Windows PC at hand:
`is:issue is:open label:"needs hardware" -is:blocked`.

Anyone with triage access makes or changes a shared view, in the browser only, as the API doesn't offer them
yet. Change this list with the view.

## What GitHub doesn't do

As far as we've found:

- A parent doesn't close when its last sub-issue does.
- "Blocked by" links only to issues, so a wait on anything else is a line in the text.
- `gh issue` sets neither the status nor the fields, which is why `plan.ts` exists.
- Views sort by several things in turn, but not by what an issue blocks, so that's a view of its own.
- Issue types, fields and their options belong to the organization, so only its owners change them.
  Read the options before relying on one: `plan.ts` names them when it refuses a wrong one.

Statuses and board views are a public preview and change often. When this page is wrong, look at
`gh issue edit --help` and GitHub's docs, then fix the page.
