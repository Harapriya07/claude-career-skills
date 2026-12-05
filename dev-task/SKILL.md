---
name: dev-task
description: Take a development task (a GitHub issue, bug report, ticket or feature request) from pointer to finished code. First ground yourself in the issue and the affected code, verify the problem is real and find its root cause, ask clarifying questions and wait for a go-ahead, then build it cleanly in its own git worktree, splitting work across subagents where that helps. Use this whenever someone asks you to work on, fix, pick up, tackle, implement or resolve an issue, bug, ticket or task, pastes an issue link or number, or says something like "can you take #123" or "this is broken, fix it", even if they never say "dev task".
---

# dev-task

Most bad changes come from starting too early: fixing a symptom instead of the cause, fixing something that isn't broken, or building what the issue *says* rather than what the reporter *needs*. This skill front-loads understanding so that the code you write at the end is small, obviously correct and clearly tied to the problem.

The flow has four phases. The first three are read-only. **Don't edit project files until the user has given a go-ahead at the end of phase 3.** Scratch reproductions outside the repo, or a throwaway test you delete afterwards, are fine. Put scratch files in the task's scratch folder (see "Worktree layout" under Build) so `dev-clean` can find them later.

1. **Ground**: understand the issue and the code it touches.
2. **Verify**: prove whether the problem is real, and find its root cause.
3. **Clarify**: present findings, ask questions, wait for a go-ahead.
4. **Build**: set up a worktree, implement, verify and hand off.

Pointer: $ARGUMENTS

If there's no pointer (no issue link, number or description), ask for one before doing anything else.

---

## 1. Ground

The goal is to be able to explain the problem, and the code involved, to someone who has never seen either.

**The issue**
- Read the whole thing: body, every comment, linked issues and PRs, screenshots and logs. With GitHub use `gh issue view <n> --comments`, and `gh pr list --search "<n>"` for related PRs. Later comments often change the scope or reveal that it's already fixed.
- Separate what the reporter *observed* from what they *think the cause is* and what they *suggest as a fix*. Those are three different claims, and only the first one is evidence.
- Note the expected behaviour, the actual behaviour, the steps to reproduce and the environment. Write down what's missing.

**Concurrent or prior work**
- Check whether someone else has already done this: open PRs, branches named after the issue (`git branch -a | grep <n>`), existing worktrees (`git worktree list`), recent commits in the area (`git log --oneline -20 -- <paths>`), and sibling directories that look like an existing attempt. Duplicating work that's already in flight is the most expensive way to waste a session. If you find some, stop and report it.

**The code**
- Read the project's `CLAUDE.md`, README and contributing notes for conventions and test commands.
- Find the entry point for the behaviour (route, handler, command, component) and trace the path the issue travels, all the way to where the wrong thing happens. Read those files yourself, not just search results, because you need the actual control flow in your head.
- Look at the callers of the code you'll likely change, and at the tests that cover it. Callers tell you what a change could break. Tests tell you what behaviour is intended.
- `git log -p` / `git blame` on the suspicious lines. A deliberate past decision looks exactly like a bug until you read the commit that made it.
- For broad sweeps ("where else is this pattern used?", "every consumer of this type") an Explore subagent keeps file dumps out of your context. Still read the core path yourself.

## 2. Verify

Decide, with evidence, whether this is a real problem and what causes it. Don't assume it's valid because someone filed it.

**Reproduce it.** In order of preference:
1. A failing automated test that captures the reported behaviour. This becomes the regression test later.
2. Running the app, CLI or script and observing the failure.
3. If neither is feasible, a precise code trace: "input X reaches `foo()` at `path:line`, the condition on `path:line` is false because Y, so Z happens." Cite lines.

**Find the root cause, not just the symptom.** Keep asking "why does that happen?" until you reach the decision or data that is actually wrong. Check whether the same cause produces other symptoms elsewhere, because a good fix resolves all of them.

**Reach a verdict.** One of:
- **Confirmed**: reproduced, root cause identified.
- **Confirmed, different cause**: real, but not for the reason the issue gives (the suggested fix would be wrong or partial).
- **Partially valid**: part of the report holds, part doesn't.
- **Already fixed**: it doesn't reproduce on the current code. Find the commit if you can.
- **Working as intended**: the behaviour is deliberate. Cite the code, test, commit or doc that shows it.
- **Can't reproduce**: say exactly what you tried and what information would help.

Also assess: how many users or paths it affects, how severe it is, and whether the fix the issue proposes (if any) is the right one.

## 3. Clarify and wait

Present your findings in this shape. Keep it tight; the user should be able to read it in a minute.

```
## <issue title or one-line summary>

**Verdict:** <one of the verdicts above>, <one sentence why>

**What's happening:** <root cause in plain terms, with path:line references>

**Evidence:** <the failing test / command output / trace>

**Proposed approach:** <the change you'd make, the files involved, and why this approach over the obvious alternative, if there is one>

**Scope:** <what's in, and anything deliberately left out>

**Defaults I'll take unless you object:** <decisions with one obvious answer, one line each>

**Open questions:** <one line per question, numbered, with your recommendation>. Taking them one at a time below.
```

Good questions resolve real forks: ambiguous expected behaviour, a trade-off between two valid fixes, whether to widen scope to a related symptom you found, or a product decision the code can't answer. Don't ask things you could find out by reading the code, and don't pad the list. If there are no genuine questions, say so and ask for a go-ahead anyway.

If the verdict is *already fixed*, *working as intended* or *can't reproduce*, don't propose building anything. Recommend the next step (close the issue, comment asking for detail, and so on) and let the user decide.

### Go through the questions one at a time

Put the clear-cut decisions in the defaults list, then work through the real questions **one at a time**, starting with question 1 in the same message as the findings. For each one, explain it in plain language:
- what the decision is and why it comes up (the code or behaviour that forces it, with `path:line`)
- the options, with what each one means for the user, the code and the tests
- your recommendation and the reason for it

Assume the user hasn't read the code recently. They often ask "explain point 1 in full detail", so give that level of detail up front, not a one-liner. Then **stop and wait for their answer** before moving on to the next question. If an answer changes the approach or makes a later question moot, say so and update the list. Start the next question with a one-line recap of what was decided ("Q1: both or neither. Q2: …").

After the last question, restate the approach with every decision folded in, and ask for the go-ahead.

**Don't build until every question has an answer and the user has given the go-ahead.** Understanding that looks complete from the inside is often subtly off, and a two-line correction now is far cheaper than a rewrite later. If the user corrects you, update the findings and confirm again.

## 4. Build

### Assign the issue

As soon as the user gives the go-ahead, and before any other build step, assign them to the issue: `gh issue edit <n> --add-assignee @me` (add `--repo <owner>/<repo>` if you're not in that repo). The go-ahead is the moment the user takes the work on, and the assignment tells the team it's in flight. `--add-assignee` keeps any existing assignees; if someone else was already assigned, mention it. Skip this only when the pointer isn't a GitHub issue. If the command fails, say so and carry on building.

### Set up the worktree

Build every task in its own git worktree, never in the main checkout. The main checkout may hold the user's own work in progress, and separate worktrees let several tasks run side by side without touching each other. Phases 1 to 3 are read-only, so they can run in whatever checkout you started in; create the worktree right after the assignment.

**Worktree layout.** Worktrees live next to the repo, not inside it, so nothing has to be added to the repo's `.gitignore`:

```
<parent of repo>/<repo>-worktrees/
  <n>-<slug>/          worktree for the task, on branch fix/<n>-<slug>
  .scratch/<n>-<slug>/ repro scripts, logs and other throwaway files
```

For example `~/code/my-app-worktrees/412-empty-state/`. Use `feat/` instead of `fix/` for features, and follow the repo's own branch convention if `git branch -a` shows one. Without an issue number, use a short slug alone.

**Steps:**
1. If a worktree for this issue already exists (from `git worktree list` in phase 1) and the user wants to resume it, reuse it and skip to step 5.
2. `git -C <repo> fetch origin`, then create the branch from current main, not from whatever the main checkout has checked out: `git -C <repo> worktree add -b <branch> <worktree-path> origin/<default-branch>`. If the branch name already exists locally, stop and ask: it's probably earlier work on the same issue.
3. Copy gitignored files the project needs to run (`.env`, `.env.local`, `.env.test` and the like) from the main checkout, **only where the destination doesn't exist**, and say which ones you copied. Never copy credentials the project doesn't use.
4. Install dependencies with the lockfile command the project uses (`npm ci`, `pnpm install --frozen-lockfile`, `bundle install`, `uv sync`…). Worktrees don't share `node_modules` or virtualenvs.
5. Move any scratch files from phases 1 to 3 into the scratch folder, then work only in the worktree: `cd` into it, or pass absolute paths and `git -C <worktree-path>`. Every edit, test run, server and subagent from here on targets that path. Before each edit, check that the path really is under the worktree; editing the main checkout by mistake defeats the point.

Tell the user the worktree path and branch in one line once it exists.

**Servers and other processes.** Start dev servers, watchers and databases from inside the worktree, so `dev-clean` can find them by their working directory. If the main checkout already has a server on the default port, use another port rather than stopping it. Keep a note of everything you start (command, port, PID or background task ID) for the hand-off.

### Plan the slices

Break the approved approach into units of work. Then decide who does each one:

- **Do it yourself** when the change is small, or when the pieces are tightly coupled (the same function, or decisions that depend on each other). Coordination costs more than it saves at that size.
- **Use subagents** for pieces that are independent and well-bounded: separate modules, a migration plus its consumers, test suites for different layers, or a parallel investigation. Run independent subagents in the same turn so they work concurrently.

Where each subagent works:
- **By default, in the task's worktree**, each owning separate files. Give it the absolute worktree path and tell it to work only there. This keeps everything on one branch with nothing to merge.
- **In its own worktree** (`isolation: "worktree"` on the Agent tool) when parallel subagents could collide: overlapping files, competing servers or ports, or experiments where you'll keep at most one result. Tell it to commit its work on its branch and report the branch name. Bring a result back with `git -C <task-worktree> cherry-pick` or by merging that branch, after reading its diff. Clean up the worktrees you don't keep (or leave them for `dev-clean`, and say so).

A subagent starts with none of your context, so its brief has to carry the grounding. Include:
- the absolute path of the worktree it works in, and that it must not edit anywhere else
- the root cause and the approved approach (a short summary, not the whole discussion)
- the exact files and symbols it owns, and what it must not touch
- the conventions that matter (test command, patterns to copy, with a file that shows them)
- the code standards below
- what "done" means, and what to report back (a summary of the change, test results, anything surprising)

When a subagent finishes, read its diff yourself before moving on. You own the final change, and subagents drift: extra abstractions, comments, and "while I was here" edits.

### Write the code

Start from the reproduction. If you have a failing test, keep it and make it pass. If you reproduced manually, turn that into a test where the project has a test setup.

Code standards. These exist because every extra line is something a reviewer must read and a maintainer must keep true:

- **Solve the root cause with the smallest change that fully fixes it.** No speculative generality, no new abstraction for a single use, no config options nobody asked for.
- **Stay in scope.** No unrelated refactors, renames or formatting churn. If you notice something else worth fixing, mention it in the hand-off instead.
- **Match the surrounding code**: its naming, error handling, idioms and file layout. The change should look like it was always there.
- **Prefer a clear name over a comment.** If you need a comment to explain *what* code does, rename or restructure first.
- **Comments are for the non-obvious *why***: a constraint, a workaround for an external bug, or a warning that stops a plausible wrong edit. Don't write comments that restate the code, narrate the change ("fixed bug where…", "added for #123"), or repeat something already recorded elsewhere. Bug history belongs in the commit message.
- **Leave no residue**: no debug logging, commented-out code, stray TODOs or scratch files.

### Verify and hand off

1. Run the reproduction again, in the worktree, and confirm it's fixed. Run the relevant tests, plus lint and typecheck if the project has them. If anything fails, say so plainly and include the output.
2. Read the full diff (`git -C <worktree-path> diff`) as a reviewer would. Cut anything that doesn't serve the fix: surplus comments, unused code, scope creep. Check that every changed line traces back to the problem.
3. Report back briefly: the worktree path and branch, what changed and why (tied to the root cause), how you verified it, anything you noticed but deliberately left alone, any follow-ups, and anything still running (servers, watchers, extra worktrees) with ports and PIDs.

Apart from the assignment above, don't commit, push or comment on the issue unless the user asks. If the user has a shipping skill (such as `dev-ship`), point to it as the next step, with the worktree path as its target. Leave the worktree, its servers and scratch files in place: `dev-clean` removes them once the work is shipped.
