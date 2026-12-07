# Changelog Sanitiser

Load this asset only when drafting or normalising `CHANGELOG.md`'s `[Unreleased]` section.

## Editorial rules

- Write one concise line per shipped change from the user's point of view: what they can now do, what works better, or what changed for them. Cite the delivered issue number on every line.
- Delivered issues are those closed by merged pull requests: features (closed by the pull request that archives their OpenSpec change), bugs and chores. If several pull requests served one issue, such as a feature's spec, implementation and archive pull requests, consolidate them into one user-facing entry rather than repeating the same outcome.
- Use Keep a Changelog categories: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, and `Security`. Place each item where a user would look for that kind of change.
- Prefix a human-confirmed breaking entry with `**BREAKING:**` so a future reader can find it. Do not add that marker based on agent inference.
- Drop internal churn from notes, however much work it took: CI and workflow changes, build tooling, lint configuration, behaviour-neutral refactors, test-only changes, invisible dependency bumps, and contributor-only documentation.
- Record every dropped issue/change and its reason in the release evidence. Dropping from the notes is never silent in the evidence record.
- If dropping internal churn leaves no user-facing entry, apply the SemVer Rubric's refusal rule. Do not pad the changelog.

## Entry template

```markdown
### Added

- <User-visible outcome in one concise sentence> (#<issue>)

### Fixed

- **BREAKING:** <Human-confirmed incompatible outcome from the user's point of view> (#<issue>)
```
