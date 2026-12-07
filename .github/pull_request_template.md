## Linked issue

<!--
Use a closing keyword, e.g. "Closes #12", when merging this PR completes the issue: a bug fix,
a chore, or the PR that archives a feature's OpenSpec change. Use "Refs #12" when this PR only
contributes to the issue and must leave it open: a feature's spec PR and its backend and
frontend implementation PRs.
If there is genuinely no linked issue, replace this whole section with exactly: N/A
-->

## Summary

<!-- What changed and why, in two or three sentences a reviewer can read first. -->

## Plan

<!--
What you intended to do, written before or while doing the work, so a reviewer can compare
the delivered change with the intention. Replace the placeholder steps and tick each one done.
An implementation PR for an OpenSpec change also ticks the items it completed in tasks.md.
-->

- [ ] Step 1
- [ ] Step 2
- [ ] Step 3

### Deviations

<!-- Where the delivered work differs from the plan, and why. Write "None" if it doesn't. -->

## Evidence

<!--
Actual checks and observed results, not claims. A reviewer who did not watch the work should
be able to tell what was run, what it printed and which scenarios or checks it supports.
"Done" or a green CI badge on its own is not evidence.
-->

### Criteria

<!--
Map each scenario this PR implements or verifies to the test or check that proves it and its
observed result, using its scenario ID (e.g. API-2), or a short label for a check that has no
scenario. For test-first work, record the failing (red) run before the change and the passing
(green) run after it. Write "N/A" if there is nothing to map.
-->

| Criterion | Test or check | Red (before) | Green (after) |
| --- | --- | --- | --- |
|  |  |  |  |

### Commands run

<!-- Commands actually run, inside the block. If none were run (e.g. docs-only), put exactly N/A inside it. -->

```bash
# e.g. dotnet test backend/tests/CustomerManagement.UnitTests
```

### Output

<!-- The real output of those commands, inside the block - not a description of it. N/A only if no commands were run. -->

```text
# paste the relevant output here
```

### Manual verification

<!-- How the change was exercised by hand (e.g. curl requests and responses, browser checks). Write "N/A" if none. -->

### Not run or failing

<!-- Checks that were proposed but not run, or that failed, and why. Write "None" if everything relevant ran and passed. -->

## Files changed and rationale

| File / area | Change | Rationale |
| --- | --- | --- |
|  |  |  |

## Scope check

<!-- Tick each item once it is true. If one cannot be ticked, explain the exception under Risks and follow-ups. -->

- [ ] Approved specs and scenarios were not changed to fit the implementation.
- [ ] No secrets, local databases or build output are included.
- [ ] Documentation affected by this change is updated, or none is affected.

## Risks and follow-ups

<!-- Known risks, limitations, and follow-up work. Write "None" if there are none. -->
