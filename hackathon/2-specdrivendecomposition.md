# Turn a feature into an OpenSpec change

## The challenge

Use OpenSpec to turn the feature **View customer details from the customer
list** into a change: a proposal, delta specs with testable scenarios, a
design and a task list. The change is the plan: coding agents later work from
its scenarios and tasks, so a vague scenario or a guessed requirement here
will show up again in the implementation.

Your deliverables are:

- the OpenSpec change `add-customer-details`, which passes strict validation
  and traces every feature acceptance criterion (`AC-*`) to requirements and
  `API-n` or `WEB-n` scenarios;
- a merged pull request that adds that change.

## Starting point

Your repository has a feature issue called **View customer details from the
customer list**, with confirmed requirements, out-of-scope items and AC-1 to
AC-3. Its number may differ between repositories, so read the live issue.

The repository already has:

- the living specs `customer-api` (HTTP API behaviour, scenario IDs `API-1`,
  `API-2`, ...) and `customer-web` (browser UI behaviour, `WEB-1`, `WEB-2`,
  ...) in `openspec/specs/`, describing what the app does today;
- `openspec/config.yaml`, the project context and rules that OpenSpec applies
  when it writes a change, including scenario IDs, `Delivers` lines and task
  groups;
- the `openspec-explore` and `openspec-propose` skills in `.agents/skills/`.

The skills run the OpenSpec CLI, so check that `openspec --version` prints
`2.1.1` and `openspec list --specs` shows both capabilities. If the CLI is
missing, install it with `npm install -g @fission-ai/openspec@2.1.1`, which
needs Node.js 22.20 or later. Read both skill definitions so that you know
what each one does and where it stops.

## What you need to achieve

### Understand the feature first

Use `openspec-explore` to investigate the feature, the living specs and the
code behind the customer list. Explore mode reads, asks questions and
sketches options, but does not implement anything. Work out which behaviour
belongs at the API boundary and which in the browser, what the living specs
already cover, and which failure cases the feature implies without spelling
them out. Settle anything the feature leaves open yourself, rather than
leaving the agent to decide.

### Propose the change

Use `openspec-propose` to create a change named `add-customer-details`. The
skill writes `openspec/changes/add-customer-details/` with a `proposal.md`
(what and why), delta specs in `specs/customer-api/` and `specs/customer-web/`
(the requirements and scenarios the change adds or modifies), a `design.md`
(how, written when the change needs one) and a `tasks.md` checklist. It only
plans: it stops once the files exist and does not touch application code.

### Review it critically

Treat the generated change as a first draft. Read every file against the
feature issue and `openspec/config.yaml`, and revise it with Copilot or by
hand until you would hand it to a coding agent.

### Validate and merge it

Run `openspec validate add-customer-details --strict` and fix everything it
reports. `openspec show add-customer-details` and `openspec list` show the
change as OpenSpec reads it.

Raise a pull request and merge it into `main`.

## Constraints

- Stay within the feature. Do not edit the feature issue; raise any conflict.
- Change only `openspec/changes/add-customer-details/`. Do not edit the living
  specs, `openspec/config.yaml` or the OpenSpec skills.
- Do not implement the change or write tests, and do not close the feature.

## Optional extensions

- Use `openspec-explore` on your finished change to find scenarios that a
  coding agent could misread, and tighten them.
- Compare your scenarios with baseline ones such as `API-2` and `WEB-3` for
  style and level of detail.

## How you know you are done

- `openspec/changes/add-customer-details/` is on `main`, with a proposal,
  delta specs for `customer-api` and `customer-web`, and a task list.
- `openspec validate add-customer-details --strict` passes on `main`.
- The pull request is merged into `main`.
- The feature issue is still open.
