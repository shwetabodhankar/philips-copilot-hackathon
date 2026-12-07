import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

function check(t, labels) {
  const directory = mkdtempSync(join(tmpdir(), "label-definitions-test-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  mkdirSync(join(directory, ".github"));
  mkdirSync(join(directory, "scripts"));
  writeFileSync(join(directory, ".github", "labels.yml"), labels);
  const script = join(directory, "scripts", "check-label-definitions.mjs");
  copyFileSync(new URL("./check-label-definitions.mjs", import.meta.url), script);
  return spawnSync(process.execPath, [script], { encoding: "utf8" });
}

for (const name of ['"type: UNCATEGORISED"', "'type: UNCATEGORISED'", "type: UNCATEGORISED"]) {
  test(`accepts ${name} without requiring status labels or an agentic workflow`, (t) => {
    const result = check(t, `- name: ${name}\n  color: "ff0000"\n`);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Label definitions check passed/);
  });
}

test("rejects a catalogue missing the uncategorised label", (t) => {
  const result = check(t, '- name: "type: feature"\n');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /'type: UNCATEGORISED' is not defined/);
  assert.doesNotMatch(result.stdout, /check passed/);
});

test("rejects an empty or unrecognised label catalogue", (t) => {
  const result = check(t, "# No labels\n");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /No label definitions found/);
});
