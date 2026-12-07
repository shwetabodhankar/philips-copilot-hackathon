#!/usr/bin/env bash
#
# set-branch-ruleset.sh
#
# Creates or updates a branch protection ruleset, and wires up the required
# status checks. By default these are build-and-test, from the "Pull Request
# CI" workflow (.github/workflows/ci.yml), and pr-template-gate, from
# .github/workflows/pr-template-gate.yml. Pass the status-check option to
# replace the defaults with your own list.
#
# By default this targets refs/heads/main explicitly, not the dynamic
# "~DEFAULT_BRANCH" placeholder GitHub also accepts. ~DEFAULT_BRANCH silently
# retargets to whatever branch is currently configured as the repository's
# default — so if the default branch is later changed (e.g. to `develop` as
# the integration branch, with `main` preserved), a ruleset still using that
# placeholder stops protecting `main` and starts protecting the new default
# instead, leaving `main` unprotected. Pin --target-ref explicitly per branch
# instead of relying on this placeholder.
#
# This exists because the GitHub web UI's "Add checks" picker is a typeahead
# over check runs it has already *observed* on the repo — it does not read the
# workflow YAML. On a repo where the workflow has never run (no PRs yet), the
# check name is unfindable in the UI. The REST API has no such restriction and
# accepts an arbitrary context name, so this script can configure the gate
# before the first pipeline run.
#
# The ruleset applies:
#   - deletion            — the branch cannot be deleted
#   - non_fast_forward    — no force pushes
#   - pull_request        — changes must arrive via PR
#   - required_status_checks — the required checks must pass before merge
#
# The status check is pinned to the GitHub Actions app so a third-party app
# cannot satisfy the gate by reporting a check of the same name.
#
# The script is idempotent: it looks up the ruleset by name, creates it if
# absent, and replaces it in full if present. Re-running is safe.
#
# Usage:
#   ./scripts/set-branch-ruleset.sh                          # create or update
#   ./scripts/set-branch-ruleset.sh --dry-run                # print payload, read-only API calls
#   ./scripts/set-branch-ruleset.sh --strict                 # also require branches be up to date
#   ./scripts/set-branch-ruleset.sh --required-approvals 1
#   ./scripts/set-branch-ruleset.sh --target-ref refs/heads/develop --ruleset-name develop
#   ./scripts/set-branch-ruleset.sh --status-check build-and-test   # replaces the default checks; repeat for more
#
# Requirements:
#   - bash 4+
#   - jq
#   - GitHub CLI (`gh`) installed and authenticated (`gh auth login`)
#   - Admin permission on the repository
#   - Run from anywhere inside the repo (script resolves the repo automatically)

set -euo pipefail

RulesetName='default-branch-gate'
TargetRef='refs/heads/main'
StatusChecks=('build-and-test' 'pr-template-gate')
StatusChecksOverridden=false
RequiredApprovals=0
Strict=false
DryRun=false

usage() {
    grep '^#' "$0" | sed -n '/^# Usage:/,/^# Requirements:/p' | sed '$d' | sed 's/^# \{0,1\}//'
}

while [ $# -gt 0 ]; do
    case "$1" in
        --ruleset-name)
            RulesetName="$2"
            shift 2
            ;;
        --target-ref)
            TargetRef="$2"
            shift 2
            ;;
        --status-check)
            if [ "$StatusChecksOverridden" = false ]; then
                StatusChecks=()
                StatusChecksOverridden=true
            fi
            StatusChecks+=("$2")
            shift 2
            ;;
        --required-approvals)
            RequiredApprovals="$2"
            shift 2
            ;;
        --strict)
            Strict=true
            shift
            ;;
        --dry-run)
            DryRun=true
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            echo "Unknown argument: $1" >&2
            usage >&2
            exit 1
            ;;
    esac
done

if ! command -v gh >/dev/null 2>&1; then
    echo "Error: GitHub CLI ('gh') is not installed. Install it from https://cli.github.com/" >&2
    exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
    echo "Error: 'jq' is not installed. Install it from https://jqlang.org/" >&2
    exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
    echo "Error: gh is not authenticated. Run 'gh auth login' first." >&2
    exit 1
fi

Repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)

# App id 15368 is GitHub Actions. Resolved at runtime rather than hardcoded so
# the script still works against GitHub Enterprise Server, where it differs.
ActionsAppId=$(gh api apps/github-actions --jq .id)

echo "Repository:   $Repo"
echo "Ruleset:      $RulesetName"
echo "Target ref:   $TargetRef"
echo "Status checks: $(IFS=', '; echo "${StatusChecks[*]}") (app id $ActionsAppId)"

# Build the required_status_checks array as JSON from the StatusChecks bash array.
status_checks_json=$(printf '%s\n' "${StatusChecks[@]}" | jq -R . | jq -s .)

payload=$(jq -n \
    --arg name "$RulesetName" \
    --arg target_ref "$TargetRef" \
    --argjson required_approvals "$RequiredApprovals" \
    --argjson strict "$Strict" \
    --argjson actions_app_id "$ActionsAppId" \
    --argjson status_checks "$status_checks_json" \
    '{
        name: $name,
        target: "branch",
        enforcement: "active",
        bypass_actors: [],
        conditions: {
            ref_name: {
                include: [$target_ref],
                exclude: []
            }
        },
        rules: [
            { type: "deletion" },
            { type: "non_fast_forward" },
            {
                type: "pull_request",
                parameters: {
                    required_approving_review_count: $required_approvals,
                    dismiss_stale_reviews_on_push: false,
                    required_reviewers: [],
                    require_code_owner_review: false,
                    require_last_push_approval: false,
                    required_review_thread_resolution: false,
                    allowed_merge_methods: ["merge", "squash", "rebase"]
                }
            },
            {
                type: "required_status_checks",
                parameters: {
                    strict_required_status_checks_policy: $strict,
                    do_not_enforce_on_create: false,
                    required_status_checks: [
                        $status_checks[] | { context: ., integration_id: $actions_app_id }
                    ]
                }
            }
        ]
    }')

if [ "$DryRun" = true ]; then
    echo "----------------------------------------"
    echo "[dry-run] No changes will be made. Payload:"
    echo "$payload"
    exit 0
fi

existingId=$(gh api "repos/$Repo/rulesets" --jq "map(select(.name == \"$RulesetName\")) | .[0].id // empty")

tempFile=$(mktemp)
trap 'rm -f "$tempFile"' EXIT

# Avoid a trailing newline that some gh versions reject.
printf '%s' "$payload" > "$tempFile"

if [ -z "$existingId" ]; then
    echo "No ruleset named '$RulesetName' found — creating it."
    result=$(gh api -X POST "repos/$Repo/rulesets" --input "$tempFile")
else
    # PUT is a full replacement, not a merge: every rule to keep must be
    # present in the payload above, or it is silently dropped.
    echo "Ruleset '$RulesetName' exists (id $existingId) — updating it."
    result=$(gh api -X PUT "repos/$Repo/rulesets/$existingId" --input "$tempFile")
fi

appliedId=$(echo "$result" | jq -r .id)
appliedEnforcement=$(echo "$result" | jq -r .enforcement)
appliedRules=$(echo "$result" | jq -r '[.rules[].type] | join(", ")')

echo "----------------------------------------"
echo "Ruleset applied: id $appliedId, enforcement '$appliedEnforcement'"
echo "Rules: $appliedRules"
echo "View: https://github.com/$Repo/rules/$appliedId"
echo ""
echo "Note: a required check that never reports leaves PRs pending forever."
echo "      Ensure '$(IFS=', '; echo "${StatusChecks[*]}")' runs on every PR targeting the default branch."
