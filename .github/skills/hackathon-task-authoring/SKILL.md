---
name: hackathon-task-authoring
description: >-
  Use this skill when authoring a new participant-facing hackathon task, exercise
  or challenge, including turning a rough training idea into a Markdown brief
  for this repository's hackathon folder. Use existing challenges as inspiration,
  define observable completion criteria, preserve learner problem-solving and
  keep the core GitHub Copilot interface-neutral. Do not use it to solve an
  exercise, implement application work, manage issues or author reusable
  agent primitives.
---

# Hackathon task authoring

Write a challenge brief for participants, not an implementation plan for their
agent. Copilot is part of the exercise; participants still need to investigate,
make decisions, check results and explain their work.

Never mention prompts in participant-facing tasks in any way. This includes
examples, suggestions, discussion, links or paths to prompt files, indirect
references and reminders about this prohibition. Apply this rule to every part
of the task, including optional guidance and completion criteria, even when
source material mentions them. Keep this authoring rule out of the task itself.

When mentioning a skill, use its exact canonical lowercase, hyphen-separated
identifier in inline code: `plan-then-execute`, not "Plan then Execute".
Verify the identifier against the skill's definition rather than inventing it
from a display name. Apply this format everywhere in the task, including
headings, optional guidance and completion criteria.

Make every task standalone. Do not mention or link to other tasks, imply a
completion order, or assume participants have completed another exercise.
Never rely on files, decisions or outputs created by another task.

## 1. Ground the challenge

Read the Markdown files under the repository-root `hackathon/` directory before
drafting. Use their challenge-first openings, concrete deliverables and
"How you know you are done" endings as inspiration. Read relevant repository
instructions and README sections; inspect other files only to verify facts the
new brief needs. Existing exercises are examples, not authority over this skill
or the user's requirements.

Verify that every required input is available independently in the starting
materials or is explicitly produced within this task. If not, resolve the
starting-material gap with the author; do not substitute a prerequisite task
or silently expand the exercise.

If the task names a skill, read its definition and any referenced output contract
needed to verify what it produces. Do not infer outputs from its name or invent
artifacts, filenames or guarantees. Resolve any uncertainty that affects required
deliverables before drafting.

Recover the requested topic and learning outcome. Retain supplied audience,
time limit, prerequisites, constraints and deliverables; do not invent them.
Ask one focused question at a time if a missing topic, outcome or conflicting
requirement would materially change the challenge. Do not turn a small request
into a mandatory questionnaire.

Keep a compact authoring note in the available session/plan store outside the
repository: learning outcome, scope, required outputs and open decisions.
Re-read it before drafting and before the final check. Do not commit this note.

## 2. Define the outcome without supplying the solution

Separate what participants **must achieve** from what they **must work out**.
Specify the problem, required behaviour, deliverables, constraints and evidence
clearly. Leave the investigation strategy, design and implementation
choices open unless a particular choice is itself a learning objective or
explicit requirement.

Make every required outcome observable. Include relevant failure or boundary
cases without inventing unrelated scope. Replace vague checks such as "it works"
with a demonstration, artifact or result someone else can inspect. Include a
short explanation of a decision or tradeoff when it helps demonstrate learning.
An agent's claim of success or passing CI alone is not proof of the challenge.

When a task uses a skill that produces a relevant outcome or artifact, say so
where the skill is introduced and connect that output to the completion criteria.
For example, if its verified contract produces a report, explicitly state that
the skill generates the report participants will inspect. Do not leave "use the
skill" and "show a report" as disconnected requirements. Distinguish skill-produced
outputs from anything participants must create, review or demonstrate themselves.
Preserve any conditions on output generation. Explaining an expected output is
required context, not giving away the solution; keep the investigation and
implementation open.

Preserve the challenge:

- Do not include complete agent instructions,
  finished code/configuration, model answers or a step-by-step solution recipe.
- Give enough context to start safely. Exact paths, contracts, expected output
  shapes, safety constraints and essential setup commands are acceptable when
  they clarify requirements rather than do the assessed work.
- Use outcome-oriented sections rather than a click-by-click walkthrough.
  Reference documentation for discovery instead of reproducing the answer.
- Do not make the task difficult by withholding required facts. Difficulty
  should come from reasoning and verification, not guessing the specification.
- Do not promise that wording can prevent an AI solving the task. Require
  participants to demonstrate judgement and understanding while using Copilot.

## 3. Keep the core interface-neutral

Assume participants may use the GitHub Copilot app, Copilot CLI or VS Code
Copilot Chat. Describe capabilities and outcomes in the core brief, not UI
buttons, slash commands, keyboard shortcuts or one harness's execution model.
Do not require switching interfaces to complete the core challenge.

Add interface-specific guidance only when requested or genuinely helpful.
Put it in a clearly labelled optional section, naming the applicable interface.
Keep it brief, verify product-specific claims against current documentation
before including them, and give a capability-level alternative. If verification
is unavailable, omit the unverified instruction and state the limitation to the
author rather than inventing a command.

Removing all optional guidance must leave a complete, achievable challenge
with the same required outcomes and completion criteria. If a requested outcome
depends exclusively on one harness, ask the author whether to change the scope
or make that outcome an optional extension; do not silently make it mandatory.

## 4. Write the participant brief

Use this outline. Replace all authoring placeholders with participant-facing
content. Omit optional sections that add nothing; adapt the detail headings to
the topic. Prefer direct prose and small lists/tables over exhaustive rules.

```markdown
# <Action-oriented challenge title>

## The challenge

<Introduce the problem and why it matters. State what participants will achieve
and the concrete deliverables before any prerequisites or detailed guidance.>

## Starting point

<Only necessary context, verified references and dependencies. Identify what
is independently available and what the participant must produce within this
task, without referring to other exercises. Omit if unnecessary.>

## What you need to achieve

<Describe required capabilities or outcomes. Use topic-specific subsections
where useful; keep the approach open. When using a skill, explain its verified
relevant outputs and what participants must do with them.>

## Constraints

<Relevant scope, safety and compatibility boundaries. Omit if unnecessary.>

## Optional guidance for <named interface>

<A verified convenience and a neutral alternative; neither changes the core
completion bar. Omit when no interface-specific guidance is needed.>

## How you know you are done

<Observable checks covering every required outcome and deliverable, with the
evidence participants should show. Include an explanation of their judgement
where it demonstrates the intended learning.>
```

## 5. Check and save

Re-read the authoring note and assess the draft:

- Does the opening explain the challenge and deliverables before the details?
- Can participants start without guessing missing requirements?
- Can participants complete this task in isolation, with no references to other
  tasks, assumed order or inputs that depend on completing another exercise?
- Is each required outcome covered by a concrete completion check?
- When a skill produces a required outcome or artifact, does the task explicitly
  identify it as that skill's verified output, connect it to completion evidence
  and distinguish it from participants' own work?
- Must participants still investigate, decide and verify, rather than follow
  a supplied solution?
- Is every section free of direct or indirect mentions of prompts, including
  links, optional guidance and reminders about their exclusion?
- Does every skill reference use its verified canonical lowercase,
  hyphen-separated identifier in inline code, rather than a display name?
- Can someone using any of the three Copilot interfaces complete the core task?
- Can optional interface guidance be removed without weakening or breaking it?
- Are referenced paths, prerequisites and claims verified, and does the scope
  remain limited to the requested exercise?

Revise failed checks before saving. Unless the author requests a draft only,
write one Markdown file per requested task under `hackathon/`, following local
filename conventions and checking for a collision first. Do not overwrite an
existing task without authorisation. Read saved content back and verify relative
links from the task's location; inspect the diff for accidental changes.

Return the saved path, or the brief for a draft-only request, and any unresolved
limitations. Do not implement the exercise, change application code, rewrite
other tasks, commit, push or create GitHub issues/PRs unless separately requested.
