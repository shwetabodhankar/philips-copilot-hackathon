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
