---
name: pull-main
description: Pull the latest main from origin and merge it into the current git worktree or branch. Use when the user says a PR was merged, asks to sync with main, pull down latest main, or update the current branch with upstream changes.
license: MIT
---

# Pull Main

Sync the current working branch with the latest `main` from origin. Handles both worktree checkouts and standard single-checkout repositories.

## When to Use

- The user says "merged", "PR merged", or "I've merged it".
- The user asks to "pull down the latest main", "sync with main", or "update my branch".
- After a pull request is merged and the local branch needs upstream changes.

## Workflow

1. **Run the sync in one shell invocation.** This discovers whether `main` is checked out elsewhere, updates it there when possible, merges it into the current branch, and reports the result without separate inspect/pull/merge tool calls:
   ```bash
   set -euo pipefail

   current_branch=$(git branch --show-current)
   if [ -z "$current_branch" ]; then
     printf '%s\n' "Current checkout is detached; refusing to merge." >&2
     exit 1
   fi

   main_worktree=$(git worktree list --porcelain | awk '
     /^worktree / { path = substr($0, 10) }
     /^branch refs\/heads\/main$/ { print path; exit }
   ')

   if [ "$current_branch" = "main" ]; then
     if [ -n "$(git status --porcelain)" ]; then
       printf '%s\n' "Main checkout has uncommitted changes; stopping." >&2
       exit 1
     fi
     git pull --ff-only origin main
     git status --short --branch
     exit
   fi

   if [ -n "$main_worktree" ]; then
     if [ -n "$(git -C "$main_worktree" status --porcelain)" ]; then
       printf 'Main checkout has uncommitted changes; stopping: %s\n' "$main_worktree" >&2
       exit 1
     fi
     git -C "$main_worktree" pull --ff-only origin main
     merge_ref=main
   else
     git fetch origin main
     merge_ref=FETCH_HEAD
   fi

   if ! git merge "$merge_ref"; then
     git status --short
     printf '%s\n' "Merge failed; inspect the output and resolve any conflicts manually." >&2
     exit 1
   fi

   git status --short --branch
   ```

2. **Confirm and report.** Report whether the branch was updated or already current. If the pull, fetch, or merge fails, stop and report the command output; for merge conflicts, list the conflicting files and leave resolution to the user.

## Rules

- Execute automatically without asking for confirmation when the trigger is clear.
- Never force-push or reset — only pull and merge.
- If a merge conflict arises, surface it clearly rather than attempting an automatic resolution.
- Do not operate on unrelated branches; only sync the current working branch with `main`.
