---
name: code-review
description: >-
  Use this skill for GitHub Copilot's agentic code review on pull requests, or
  when asked to review a diff for bugs, regressions or coding-convention compliance.
  Review changes and report actionable findings; do not implement fixes.
---

# Code Review

## Procedure

1. **Understand the change.** Read the PR description, linked requirements and
   diff. Identify the intended behaviour and scope, then read enough surrounding
   code to understand the affected callers and data flow.
2. **Apply repository conventions.** Read [repository instructions](../../copilot-instructions.md)
   and the files in [conditional instructions](../../instructions/) whose `applyTo`
   patterns match the changed paths. Check the applicable API, unit-test,
   acceptance-test, frontend-source or frontend-test conventions; do not apply
   unrelated rules. Use the guidance directly, without restarting this skill.
3. **Check correctness.** Trace changed behaviour through success and failure
   paths. Look for regressions, invalid-input and boundary errors, data loss,
   inconsistent API/UI contracts and unsafe handling of sensitive data.
4. **Check simplicity and scope.** Keep the training purpose in mind. Flag
   unnecessary complexity, unrelated changes and missing updates to affected
   documentation, without demanding unrequested production features.
5. **Assess test evidence.** Inspect relevant tests and available CI results.
   Check that assertions cover changed behaviour and meaningful failure cases.
   Identify specific missing coverage and applicable smoke-test evidence.
   Do not treat unrun checks as failures or claim tests ran without evidence.
6. **Report useful findings.** Prioritise concrete issues introduced or exposed
   by the change. Confirm each against the code or an applicable convention.
   Give a file/line, impact and suggested correction; avoid speculative issues,
   duplicate comments and cosmetic preferences already handled by tooling.

Use the current review interface. A concise finding can follow this format:
`[High/Medium/Low] file:line - Issue. Why it matters. Suggested correction.`
If there are no actionable findings, say so and note any important review limits.

Review only: do not edit files, start services, modify repository settings, approve
or merge the PR. Assess existing test/smoke evidence rather than launching the
development smoke-test workflows during review.
