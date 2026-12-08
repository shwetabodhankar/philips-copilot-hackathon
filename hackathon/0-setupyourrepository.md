# Set up your hackathon repository

Get your repository ready for the hackathon: explore it, protect `main` with a
ruleset, and install the GitHub Agentic Workflows and OpenSpec CLIs. Run each
command from the repository root.

1. Explore the repository and open the **View customer details from the
   customer list** feature issue. It holds the feature's requirements and
   acceptance criteria.
2. Protect `main` by running either `scripts/set-branch-ruleset.sh` or
   `scripts/set-branch-ruleset.ps1`. They do the same thing, so pick whichever
   suits you.
3. Install the GitHub Agentic Workflows CLI:

   ```bash
   gh extension install github/gh-aw
   ```

4. Install the OpenSpec CLI. [OpenSpec](https://github.com/Fission-AI/OpenSpec)
   keeps the app's living behaviour specs in `openspec/specs/` and proposes
   changes to them in `openspec/changes/`. Copilot works with them through the
   OpenSpec skills in `.agents/skills/`, which call the `openspec` command. The
   CLI needs Node.js 22.20 or later, so check `node --version` first. Then
   install the pinned version and opt out of telemetry:

   ```bash
   npm install -g @fission-ai/openspec@2.1.1
   openspec config set telemetry.enabled false
   ```

## How you know you are done

- Your repository's issues include the **View customer details from the
  customer list** feature issue, labelled `type: feature`.
- Your repository settings show an active ruleset on `main` that requires
  `build-and-test` and `pr-template-gate`.
- `gh aw --help` runs.
- `openspec --version` prints `2.1.1`, and `openspec list --specs`, run from
  the repository root, shows `customer-api` and `customer-web`.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "We are setting up a controlled learning environment, not just cloning code."
- "Workflow triggers run checks; branch rules decide whether those checks must
  pass before merging. They are separate controls."
- "Verify tools, repository access and Copilot billing before asking an agent
  to make changes."

### Steps

Use the prompts in your preferred Copilot interface. The optional commands
below are for PowerShell, run from your own repository root.

- **1. Inspect before changing settings.** Send:

  ```text
  Read hackathon/0-setupyourrepository.md, README.md and repository instructions.
  Identify this clone's GitHub repository and find the live "View customer
  details from the customer list" feature issue; verify its type: feature label.
  Report tool versions, current main protection and missing prerequisites.
  Do not install tools, change settings, edit issues or expose credentials.
  ```

  Read-only checks:

  ```powershell
  git status --short --branch
  gh auth status
  gh repo view --json nameWithOwner,url
  gh issue list --state open --label "type: feature" --search '"View customer details from the customer list" in:title'
  node --version
  dotnet --version
  gh aw --help
  openspec --version
  openspec list --specs
  ```

  Expect .NET 10 to be available, Node.js 22.20 or later, OpenSpec `2.1.1`,
  and both `customer-api` and `customer-web`. If the feature issue is missing,
  inspect the documented template bootstrap rather than inventing a replacement.

- **2. Install only missing tools.** After reviewing prerequisites, run only
  the installation command needed; the application does not need changing:

  ```powershell
  gh extension install github/gh-aw
  npm install -g @fission-ai/openspec@2.1.1
  openspec config set telemetry.enabled false
  ```

  If a different OpenSpec version is already installed, review the version
  change before replacing it. Repeat the version/spec checks after setup.

- **3. Preview branch protection.** Send:

  ```text
  Inspect scripts/set-branch-ruleset.ps1 and the live repository rulesets.
  Preview the main ruleset using -DryRun and explain the proposed changes.
  It must require build-and-test and pr-template-gate from GitHub Actions.
  Identify existing policy that this script would replace.
  Stop for my approval; do not apply settings or disable workflows.
  ```

  Read-only preview:

  ```powershell
  pwsh -File .\scripts\set-branch-ruleset.ps1 -DryRun
  ```

- **4. Apply only the approved protection.** A repository administrator can
  run the following after reviewing the preview. Do not overwrite an existing
  organization policy without approval.

  ```powershell
  pwsh -File .\scripts\set-branch-ruleset.ps1
  $repo = gh repo view --json nameWithOwner --jq .nameWithOwner
  gh api "repos/$repo/rulesets"
  gh api "repos/$repo/rules/branches/main"
  ```

  Check the live rules apply to `main` and require both named checks. Merely
  seeing the script succeed is not enough. Disabling ruleset enforcement
  does not stop workflows whose trigger is `pull_request`.

- **5. Confirm billing and readiness.** Send:

  ```text
  Verify the repository owner type and confirm with me that organization-billed
  Copilot inference is available: eligible organization-owned repository,
  centralized Copilot billing and Actions token access.
  A personal repository is not eligible for copilot-requests: write.
  If access is missing, report the blocker and ask the facilitator for an
  eligible repository; do not substitute a PAT.
  Summarize pass/fail/blocked for the feature issue, active main rules,
  gh aw and OpenSpec. Do not start implementation or trigger workflows.
  ```

  Confirm owner type without reading secrets:

  ```powershell
  $repo = gh repo view --json nameWithOwner --jq .nameWithOwner
  gh api "repos/$repo" --jq .owner.type
  ```

  `Organization` alone does not prove billing or inference access. Use the
  [authentication requirements](https://github.github.com/gh-aw/reference/auth/#copilot-requests-write-permission)
  and facilitator confirmation.
