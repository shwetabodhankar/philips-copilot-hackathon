# Carry one improvement into your next piece of work

> **Optional.** Chronicle is only available in the Copilot app and Copilot
> CLI. Do this task only if you used one of them for your earlier work.
> Otherwise, skip it.

## The challenge

Use Chronicle to examine your own Copilot work on this repository and choose
one improvement, backed by evidence, to try next time. Your deliverable is a
short reflection that records what you observed, the improvement you chose and
the result that would show whether it helped. You do not need to use every
Chronicle feature or apply every recommendation.

## Starting point

Use your own relevant Copilot sessions from earlier work on this repository.
Check which sessions and date range Chronicle can actually access before
relying on them. If none are available, do not substitute another person's
history or unrelated sessions.

Use Chronicle in whichever of the Copilot app or Copilot CLI you worked in.
See GitHub's
[session data and Chronicle documentation](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/chronicle).

## What you need to achieve

Explore Chronicle's cost guidance and improvement recommendations for the
sessions you selected. Follow up on a useful or surprising result rather
than taking the first suggestion at face value.

Connect at least one recommendation to a specific example from your own
repository history. Distinguish what the session record shows from what
Chronicle infers. Token usage shows how many resources a session used; on
its own it does not show wasted effort, lower quality or a particular saving.

Chronicle's `improve` capability can suggest changes to the current
repository's `.github/copilot-instructions.md`. Review what it proposes and
why; you do not have to change the file. Your improvement may instead be a
change to your own working habits. State when you will try it and what
observable result would tell you whether it helped. You do not need to do
another piece of work to finish.

## Constraints

- Analyse only history you are authorised to use. Do not share secrets,
  sensitive personal information or unrelated session content; a concise,
  redacted summary is enough.
- Keep the reflection focused on the selected repository sessions. Some
  Chronicle queries can use broader history, so check the scope of each result.
- Review recommendations before applying them. Do not overwrite shared
  instructions or change repository files just to demonstrate completion.

## How you know you are done

- Your reflection names the sessions or period reviewed and any gaps in the
  data.
- It links Chronicle's cost and improvement guidance to at least one specific
  example from your own history.
- It names one concrete change to try and the result that will show whether
  it helped.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "The goal is not to generate a flattering activity report. It is to find one
  evidence-backed improvement in how we work with Copilot."
- "Token usage alone does not measure waste or quality. We need a specific
  example, a sensible change and an observable success measure."
- "Use only your own authorised history; keep private details out of the
  reflection."

### Steps

- **1. Establish the accessible history.** In the Copilot app or CLI, send:

  ```text
  Inspect only my own accessible sessions for this repository from the last
  seven days. List the session IDs, dates and relevant work; state access gaps.
  Do not inspect other people's history or other repositories.
  If no suitable sessions exist, stop. Do not edit files.
  ```

- **2. Review cost guidance and recommendations.** Send:

  ```text
  Using only the sessions selected above, use Chronicle's cost guidance and
  improvement recommendations. Give up to three evidence-backed opportunities.
  Cite a specific interaction for each and distinguish recorded facts from
  inference. Do not claim token usage proves waste or quantify unsupported
  savings. Do not apply recommendations or change repository instructions.
  ```

- **3. Investigate one recommendation.** Send:

  ```text
  For the most useful recommendation, show the supporting session example
  and any relevant repository evidence. Explain the likely cause, uncertainty
  and a reasonable alternative explanation.
  Propose one small workflow change and a measurable outcome for my next task.
  Stop for my choice; do not make changes.
  ```

- **4. Write the short reflection.** After choosing, send:

  ```text
  Draft a short reflection in chat: sessions/date range, access limitations,
  the observed example, the improvement I selected, when I will try it and
  what result would show it helped. Include relevant Chronicle guidance.
  Redact secrets and personal or unrelated details.
  Do not export raw session logs, edit shared instructions or invent a result.
  ```

- **Optional Copilot CLI convenience:** `/chronicle` opens its picker;
  `cost-tips`, `tips` and `improve` are documented capabilities. Confirm the
  history scope before relying on output: some queries span repositories.
  Treat `improve` recommendations as proposals and decline file changes unless
  you explicitly approve them.
- **Finish:** explain the selected improvement. Trying it on another task is a
  future action, not a requirement to finish this reflection.
