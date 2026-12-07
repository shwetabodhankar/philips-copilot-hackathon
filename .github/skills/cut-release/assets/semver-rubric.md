# SemVer Rubric

Load this asset only when classifying a candidate bump from delivered work.

The repository is at or beyond 1.0.0. Apply post-1.0 semantics; breaking changes do not ride in a minor release.

## First-match signal table

Apply the first matching row to each delivered change, then take the highest confirmed severity across the release. These rows identify evidence to discuss; a major is never inferred by the agent.

| Order | Signal in a delivered change | Candidate signal | Required human decision |
| --- | --- | --- | --- |
| 1 | An API contract may break, or user-facing behaviour may be incompatible with existing use | Major only when the human declares the change breaking | Ask the human with product context whether it is breaking. Do not declare it breaking or wave it through as minor without an answer. |
| 2 | New user-facing capability | Minor | Present as a minor recommendation; the human chooses the final version. |
| 3 | User-facing defect fix or shipped documentation correction | Patch | Present as a patch recommendation; the human chooses the final version. |
| 4 | Internal-only change | No signal | Exclude from the notes and record why in the evidence. |

The collection script's `suggestedBump` is a starting point, not a verdict: its labels and linked issues cannot reveal whether a contract or behaviour change breaks an existing use.

When the human confirms a broken API contract or incompatible user-facing behaviour, classify that change as major. Until the human answers, it remains an unresolved major candidate and blocks a final recommendation.

## Human gates

- A major bump requires the human to declare that a candidate change is breaking. If a change is suspicious but its status is unresolved, stop and ask rather than defaulting to minor.
- Crossing to `2.0.0`, `3.0.0`, or any later `x.0.0` is a separate product-positioning decision. Ask for explicit confirmation of the boundary even when the human has already confirmed a major bump.
- The human approves the complete release proposal, including the final version and changelog text. A recommendation is not approval.

## No-release rule

If every delivered change is internal churn, there is nothing to release. Refuse to draft a hollow patch release just to have something to show.
