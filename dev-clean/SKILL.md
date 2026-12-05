---
name: dev-clean
description: Clean up after a dev task once its work is shipped. Removes the task's git worktree, its local branch and scratch files, stops the dev servers, watchers, containers and background tasks it left running, and prunes stale worktree records. Before deleting anything it checks that the work has really been shipped (pushed, PR open or merged, nothing committed after the merge), and asks the user before anything that would lose local-only work (uncommitted changes, unpushed commits, stashes, ignored files that exist nowhere else). Use whenever the user says "clean up", "tidy up after that task", "remove the worktree", "kill the servers", "we're done with #412", "clean up merged worktrees", or invokes /dev-clean, including after dev-ship reports a merged PR.
---

# dev-clean

`dev-task` builds each task in its own worktree and leaves it, with any servers and scratch files, in place for `dev-ship`. This skill removes all of that once it's no longer needed. Clean-up is where work gets lost, so this skill is built around one question: **does this work exist somewhere other than this machine?** Anything that doesn't is at risk, and the user decides what happens to it.

Target: $ARGUMENTS

The target may be an issue number, a branch, a PR number, a worktree path, `all` (every task worktree of the repo), or empty. If empty and the current directory is inside a task worktree, clean that one. If empty and you're in a main checkout or a folder of repos, list the task worktrees you find with their ship status (step 2) and ask which to clean, recommending the ones that are fully shipped.

`dev-task`'s layout, for finding things:

```
<parent of repo>/<repo>-worktrees/
  <n>-<slug>/          worktree, on branch fix/<n>-<slug> (or feat/…)
  .scratch/<n>-<slug>/ throwaway files for the task
```

Worktrees made elsewhere (by the Agent tool's `isolation: "worktree"`, `EnterWorktree`, or by hand, often under `<repo>/.claude/worktrees/`) are cleaned the same way. `git worktree list --porcelain` finds them all.

---

## Hard rules

- **Never delete anything at risk without the user's explicit answer for that item.** "Clean up" is not consent to lose work. At-risk is defined in step 2.
- **Never touch the main checkout's working tree**: no checkout, reset, clean, restore or stash there. Reading it (`status`, `fetch`, `diff`) is fine.
- **No force by default.** Use `git worktree remove` without `--force` and `git branch -d`, not `-D`. Use the forced form only when step 2 proved the work is shipped (for example a squash-merged branch that `-d` refuses) or the user agreed to discard it, and say which.
- **Stop only processes tied to the task**: their working directory is inside the worktree, or you started them for this task. Anything else (a server from the main checkout, something the user started) needs the user's OK.
- **Never delete a remote branch, close a PR, or comment anywhere** without asking. Those are visible to the team.
- **Never delete gitignored files that exist only in the worktree** (local DBs, `.env` changes, generated keys) without asking. Copies of the main checkout's files are fine to remove.

## 1. Inventory

For each target worktree, collect:

- **Path, branch and repo**: from `git worktree list --porcelain`. The main checkout is the first entry; never treat it as a target.
- **PR**: `gh pr list --head <branch> --state all --json number,state,mergedAt,headRefOid,url`. Note open, merged or closed, and the PR's head commit.
- **Upstream**: `git -C <wt> rev-parse --abbrev-ref @{u}` (may be missing), after `git -C <wt> fetch origin --prune`.
- **Processes**: anything whose working directory is inside the worktree. `lsof -d cwd -Fpn 2>/dev/null` lists every process's cwd (`p<pid>` then `n<path>` lines); keep those whose path is the worktree path or starts with it plus `/`, then `ps -o pid,command -p <pids>` for what they are and `lsof -a -iTCP -sTCP:LISTEN -p <pids>` for their ports. Also include background tasks you started in this session for the task (stop those with TaskStop), and anything `dev-task`'s hand-off listed as running.
- **Containers**: `docker compose ls --format json` (if Docker is installed and running); keep projects whose config file is inside the worktree.
- **Scratch**: `<repo>-worktrees/.scratch/<n>-<slug>/`, and any scratch paths the conversation mentions.

## 2. Check what's shipped

Run every check, for every worktree. Don't stop at the first problem: the user needs the whole picture to decide.

| Check | Command | At risk if |
|---|---|---|
| Uncommitted changes | `git -C <wt> status --porcelain` | any tracked change or untracked file (not ignored) |
| Unpushed commits | `git -C <wt> log --oneline @{u}..HEAD`, or `origin/<default>..HEAD` when there's no upstream | any commit listed |
| Commits after merge | PR merged: is `HEAD` the PR's `headRefOid` or an ancestor of it? (`git merge-base --is-ancestor HEAD <headRefOid>`) | `HEAD` has commits the merged PR doesn't |
| Stashes | `git -C <repo> stash list` (stashes are shared by all worktrees); keep entries whose message names the branch (`On <branch>:` / `WIP on <branch>:`) | any entry for this branch. Removing the worktree doesn't delete it, but deleting the branch orphans it from its context, so list it |
| Ignored files unique to the worktree | `git -C <wt> status --porcelain --ignored`, skipping regenerable directories (`node_modules`, `dist`, `build`, `.next`, `coverage`, `.venv`, caches); compare each remaining file with the same path in the main checkout (`cmp`) | the file is missing from the main checkout or differs from it |
| Scratch files | list the scratch folder | only if a file looks like it holds results the user wanted kept (notes, a benchmark, a recording). Repro scripts and logs are throwaway |

Then give each worktree a status:

- **Shipped**: PR merged, nothing at risk. Clean it without asking.
- **Pushed, not merged**: everything is on the remote (open PR, closed-unmerged PR, or pushed branch with no PR), nothing local-only. The work is safe, but the user may still be working on it, so confirm once: "PR #612 is still open. Remove the local worktree? The branch stays on GitHub."
- **At risk**: any check above failed. Go to step 3.

Present the inventory and statuses in one short table before changing anything:

```
| Worktree | Branch | PR | Status | At risk | Running |
|---|---|---|---|---|---|
| 412-empty-state | fix/412-empty-state | #615 merged | shipped | none | vite :5174 (PID 81234) |
| 398-date-parse | fix/398-date-parse | none | at risk | 2 unpushed commits, 1 modified file | none |
```

## 3. Resolve what's at risk

For each at-risk worktree, show exactly what would be lost: file paths with a one-line `git diff --stat`, commit hashes and subjects, stash entries, unique ignored files. Then ask with AskUserQuestion, one question per worktree (several worktrees can go in one call), with these options, recommending the first that fits:

1. **Ship it first**: stop cleaning this worktree and hand off to `dev-ship` with the worktree path. Recommend this when the changes look like finished work on the task.
2. **Back it up, then clean**: push the branch (`git push -u origin <branch>`, only after asking, since it's visible to the team) or save a patch outside the worktree: `git -C <wt> diff HEAD > ~/dev-clean-backups/<repo>-<branch>-<date>.patch` plus `git format-patch` for unpushed commits, and copy unique ignored files alongside it. Recommend this when the work might matter but isn't ready to ship.
3. **Discard it**: the user confirms the listed work can be lost. Only then use `--force` / `-D`.
4. **Skip**: leave this worktree untouched.

If the user says "discard", repeat back the specific items being discarded in your reply as you do it. Never fold at-risk items into a bulk "yes".

## 4. Clean

Do these in order for each worktree being cleaned:

1. **Leave the worktree first.** If the shell's working directory is inside it, `cd` to the main checkout.
2. **Stop processes.** TaskStop for your own background tasks. For other processes, `kill <pid>` (SIGTERM), wait up to 5 seconds (use a short polling loop, not `sleep`), and `kill -9` only those still alive. Then check the ports are free (`lsof -iTCP:<port> -sTCP:LISTEN`). Containers: `docker compose -f <file> down`. Add `-v` only if the user agrees, since volumes can hold data.
3. **Remove the worktree**: `git -C <repo> worktree remove <wt>`. If git refuses because of modified or untracked files, that means step 2 missed something: stop, show what git reported, and go back to step 3 for this worktree. Use `--force` only for a worktree the user agreed to discard, or one where the only leftovers are regenerable build output.
4. **Delete the local branch**: `git -C <repo> branch -d <branch>`. A squash-merged or rebase-merged branch fails `-d`; use `-D` only if step 2 confirmed the PR merged with nothing after it. Keep the branch if the user chose "Skip" or wants it kept.
5. **Remote branch**: if the PR merged and `origin/<branch>` still exists, ask whether to delete it (`git push origin --delete <branch>`). Many repos delete it on merge automatically; `fetch --prune` already showed whether it's gone.
6. **Scratch**: delete `<repo>-worktrees/.scratch/<n>-<slug>/` (minus anything the user asked to keep), then remove `.scratch/` and `<repo>-worktrees/` if they're empty (`rmdir`, which refuses on non-empty folders).
7. **Prune**: `git -C <repo> worktree prune` and `git -C <repo> fetch origin --prune`, to clear records of worktrees deleted by hand and remote branches gone from GitHub.

Finally, if the main checkout is on the default branch and `git status --porcelain` is empty, fast-forward it so the next task starts from current main: `git -C <repo> pull --ff-only`. If it's on another branch or has changes, leave it and say so.

## 5. Report

Keep it short:

```
**Cleaned:** 412-empty-state (worktree, branch, scratch); stopped vite :5174
**Backed up:** 398-date-parse → ~/dev-clean-backups/…patch, then cleaned
**Left alone:** 377-auth-retry (PR #601 still open, you chose to keep it)
**Still running:** none  |  or what's still running and why
**Main checkout:** fast-forwarded to <short sha>  |  or why not
```
