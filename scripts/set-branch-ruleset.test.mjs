import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const cases = [
  {
    name: "default",
    bashArgs: [],
    powershellArgs: "",
    rulesetName: "default-branch-gate",
    targetRef: "refs/heads/main",
    statusChecks: ["build-and-test", "pr-template-gate"],
    approvals: 0,
    strict: false,
  },
  {
    name: "explicit status checks replace the defaults",
    bashArgs: ["--status-check", "build-and-test", "--status-check", "lint"],
    powershellArgs: "-StatusCheck @('build-and-test', 'lint')",
    rulesetName: "default-branch-gate",
    targetRef: "refs/heads/main",
    statusChecks: ["build-and-test", "lint"],
    approvals: 0,
    strict: false,
  },
  {
    name: "custom",
    bashArgs: [
      "--ruleset-name", "develop", "--target-ref", "refs/heads/develop",
      "--status-check", "lint", "--status-check", "test",
      "--required-approvals", "1", "--strict",
    ],
    powershellArgs: "-RulesetName develop -TargetRef refs/heads/develop -StatusCheck @('lint', 'test') -RequiredApprovals 1 -Strict",
    rulesetName: "develop",
    targetRef: "refs/heads/develop",
    statusChecks: ["lint", "test"],
    approvals: 1,
    strict: true,
  },
];

for (const scenario of cases) {
  test(`${scenario.name} dry runs preserve protection rules without Copilot review`, (t) => {
    const directory = mkdtempSync(join(tmpdir(), "branch-ruleset-test-"));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    const logPath = join(directory, "gh.log");
    writeFileSync(join(directory, "gh"), `#!/bin/sh
printf '%s\\n' "$*" >> "$GH_TEST_LOG"
case "$*" in
  "auth status") exit 0 ;;
  "repo view --json nameWithOwner --jq .nameWithOwner") echo example/repo ;;
  "api apps/github-actions --jq .id") echo 15368 ;;
  *) echo "Unexpected gh call: $*" >&2; exit 1 ;;
esac
`, { mode: 0o755 });

    const commands = [
      ["bash", ["scripts/set-branch-ruleset.sh", "--dry-run", ...scenario.bashArgs]],
      ["pwsh", ["-NoProfile", "-NonInteractive", "-Command",
        `& ./scripts/set-branch-ruleset.ps1 -DryRun ${scenario.powershellArgs}`]],
    ];
    const payloads = commands.map(([command, args]) => {
      const result = spawnSync(command, args, {
        cwd: repoRoot,
        encoding: "utf8",
        env: { ...process.env, PATH: `${directory}:${process.env.PATH}`, GH_TEST_LOG: logPath },
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, `${command}: ${result.stdout}\n${result.stderr}`);
      assert.match(result.stdout, /\[dry-run\] No changes will be made\. Payload:/);
      return JSON.parse(result.stdout.slice(result.stdout.indexOf("{")));
    });

    assert.deepEqual(payloads[0], payloads[1], "Bash and PowerShell payloads must match");
    assert.deepEqual(payloads[0], {
      name: scenario.rulesetName,
      target: "branch",
      enforcement: "active",
      bypass_actors: [],
      conditions: { ref_name: { include: [scenario.targetRef], exclude: [] } },
      rules: [
        { type: "deletion" },
        { type: "non_fast_forward" },
        {
          type: "pull_request",
          parameters: {
            required_approving_review_count: scenario.approvals,
            dismiss_stale_reviews_on_push: false,
            required_reviewers: [],
            require_code_owner_review: false,
            require_last_push_approval: false,
            required_review_thread_resolution: false,
            allowed_merge_methods: ["merge", "squash", "rebase"],
          },
        },
        {
          type: "required_status_checks",
          parameters: {
            strict_required_status_checks_policy: scenario.strict,
            do_not_enforce_on_create: false,
            required_status_checks: scenario.statusChecks.map((context) => ({
              context,
              integration_id: 15368,
            })),
          },
        },
      ],
    });
    assert.deepEqual(readFileSync(logPath, "utf8").trim().split("\n"), [
      "auth status",
      "repo view --json nameWithOwner --jq .nameWithOwner",
      "api apps/github-actions --jq .id",
      "auth status",
      "repo view --json nameWithOwner --jq .nameWithOwner",
      "api apps/github-actions --jq .id",
    ], "Dry runs must only perform the expected read-only lookups");
  });
}
