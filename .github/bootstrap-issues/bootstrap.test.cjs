const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const bootstrap = require('./bootstrap.cjs');

const marker = '<!-- template-bootstrap:01-customer-details.md -->';
const title = '[Feature]: View customer details from the customer list';
const workflow = readFileSync(join(__dirname, '../workflows/bootstrap-issues.yml'), 'utf8');

function fixture({ labels = [], existing = [], failure = '' } = {}) {
  const calls = [];
  const issues = [...existing];
  const api = Object.fromEntries(['listLabelsForRepo', 'listForRepo'].map((name) => [name, name]));
  for (const method of ['createLabel', 'getLabel', 'create', 'get']) {
    api[method] = async (parameters) => {
      calls.push({ method, parameters });
      if (failure === method) throw Object.assign(new Error(`${method} failed`), { status: 403 });
      if (method === 'createLabel') labels.push({ name: parameters.name });
      if (method === 'getLabel') return { data: { name: 'type: feature' } };
      if (method === 'create') {
        const issue = {
          ...parameters, number: issues.length + 1, html_url: 'https://github.com/example/training/issues/1',
          labels: parameters.labels.map((name) => ({ name })),
        };
        issues.push(issue);
        return { data: issue };
      }
      if (method === 'get') {
        const saved = { ...issues.find((issue) => issue.number === parameters.issue_number) };
        if (failure === 'body mismatch') saved.body = 'Unexpected body';
        if (failure === 'title mismatch') saved.title = 'Unexpected title';
        if (failure === 'label mismatch') saved.labels = [];
        return { data: saved };
      }
      return { data: {} };
    };
  }
  return {
    calls, issues,
    github: {
      rest: { issues: api },
      paginate: async (method, parameters) => {
        calls.push({ method, parameters });
        if (failure === method) throw new Error(`${method} failed`);
        return method === 'listLabelsForRepo' ? labels : issues;
      },
    },
    context: { repo: { owner: 'example', repo: 'training' } },
    core: { info: () => {} },
  };
}

test('creates and verifies the supplied feature and its label in the instance repository', async () => {
  const state = fixture();
  await bootstrap(state);
  assert.equal(state.issues.length, 1);
  const issue = state.issues[0];
  assert.equal(issue.title, title);
  const source = readFileSync(join(__dirname, '01-customer-details.md'), 'utf8');
  assert.equal(issue.body, `${source.split('\n').slice(1).join('\n').trim()}\n\n${marker}`);
  const form = readFileSync(join(__dirname, '../ISSUE_TEMPLATE/feature.yml'), 'utf8');
  const headings = [...form.matchAll(/^\s+label: (.+)$/gm)].map((match) =>
    `### ${match[1]}`.replace('6. Provisional Acceptance Criteria', '6. Acceptance Criteria'));
  assert.deepEqual(issue.body.match(/^### .+$/gm), headings);
  assert.deepEqual(issue.labels, [{ name: 'type: feature' }]);
  for (const { parameters } of state.calls) {
    assert.equal(parameters.owner, 'example');
    assert.equal(parameters.repo, 'training');
  }
  assert.deepEqual(state.calls.find((call) => call.method === 'listForRepo').parameters,
    { owner: 'example', repo: 'training', state: 'all', per_page: 100 });
  assert.equal(state.calls.at(-1).method, 'get');
});

test('generated feature has its acceptance criteria once and no design-stage content', async () => {
  const state = fixture();
  await bootstrap(state);
  const issue = state.issues[0];
  assert.notEqual(issue.number, 6);
  assert.match(issue.body, /^### 6\. Acceptance Criteria$/m);
  assert.doesNotMatch(issue.body, /Provisional|Issue #\d+/i);
  const expected = [
    "- **AC-1:** Given a user has found a customer in the customer list, when the user selects that customer's name, then a separate page for that customer opens without the user needing to remember or enter a customer ID. [M01-03, M01-07, M02-02]",
    "- **AC-2:** Given a customer detail page is opened, then it shows that customer's own record with first name, last name and email address, retrieved when the page opens. [M02-01, M02-04]",
    '- **AC-3:** Given a user is on a customer detail page, when they select the top-left “Back to customers” button, then they return to the customer list regardless of how they arrived at the detail page. [M02-02, M02-04]',
  ];
  assert.deepEqual(issue.body.match(/^- \*\*AC-\d+:\*\* .+$/gm), expected);
  assert.doesNotMatch(issue.body, /Technical Design|Technical Architect|Scrum Master|SC-\d|task issue|work decomposition/i);
  const readback = state.calls.find((call) => call.method === 'get');
  assert.equal(readback.parameters.issue_number, issue.number);
});

test('does not recreate an existing label', async () => {
  const state = fixture({ labels: [{ name: 'type: feature' }] });
  await bootstrap(state);
  assert.ok(!state.calls.some((call) => call.method === 'createLabel'));
});

test('tolerates the label-sync workflow winning the label creation race', async () => {
  const state = fixture();
  state.github.rest.issues.createLabel = async () => {
    throw Object.assign(new Error('Already exists'), { status: 422 });
  };
  await bootstrap(state);
  assert.ok(state.calls.some((call) => call.method === 'getLabel'));
  assert.equal(state.issues.length, 1);
});

test('does not hide a failed label creation when the label still does not exist', async () => {
  const state = fixture();
  state.github.rest.issues.createLabel = async () => {
    throw Object.assign(new Error('Invalid label'), { status: 422 });
  };
  state.github.rest.issues.getLabel = async () => { throw new Error('Not found'); };
  await assert.rejects(bootstrap(state), /Not found/);
  assert.equal(state.issues.length, 0);
});

test('retries reuse an issue, including closed or edited issues, without overwriting it', async () => {
  const state = fixture();
  await bootstrap(state);
  state.issues[0].title = 'Participant edited title';
  state.issues[0].body = `Participant edits\n${marker}`;
  state.issues[0].state = 'closed';
  await bootstrap(state);
  assert.equal(state.issues.length, 1);
  assert.equal(state.issues[0].body, `Participant edits\n${marker}`);
  assert.equal(state.calls.filter((call) => call.method === 'create').length, 1);
});

test('does not mistake a pull request for the seeded issue', async () => {
  const state = fixture({ existing: [{ body: marker, pull_request: {} }] });
  await bootstrap(state);
  assert.equal(state.issues.length, 2);
});

test('rejects ambiguous duplicate markers', async () => {
  const state = fixture({ existing: [{ body: marker }, { body: marker }] });
  await assert.rejects(bootstrap(state), /Multiple bootstrap issues/);
  assert.ok(!state.calls.some((call) => call.method === 'create'));
});

for (const failure of ['listLabelsForRepo', 'listForRepo', 'createLabel', 'create', 'get',
  'title mismatch', 'body mismatch', 'label mismatch']) {
  test(`surfaces ${failure} without retrying creation`, async () => {
    const state = fixture({ failure });
    await assert.rejects(bootstrap(state), /failed|did not match/);
    assert.ok(state.calls.filter((call) => call.method === 'create').length <= 1);
  });
}

function command(cwd, executable, args, env = {}) {
  const result = spawnSync(executable, args, {
    cwd, encoding: 'utf8', env: { ...process.env, ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('cleanup removes only bootstrap assets and pushes the deletion to the default branch', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'bootstrap-cleanup-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const remote = join(root, 'remote.git');
  const checkout = join(root, 'checkout');
  command(root, 'git', ['init', '--bare', remote]);
  command(root, 'git', ['init', '-b', 'training', checkout]);
  command(checkout, 'git', ['config', 'user.name', 'Test']);
  command(checkout, 'git', ['config', 'user.email', 'test@example.com']);
  mkdirSync(join(checkout, '.github/bootstrap-issues'), { recursive: true });
  mkdirSync(join(checkout, '.github/workflows'), { recursive: true });
  writeFileSync(join(checkout, 'README.md'), 'Keep application files.\n');
  copyFileSync(join(__dirname, 'bootstrap.cjs'), join(checkout, '.github/bootstrap-issues/bootstrap.cjs'));
  writeFileSync(join(checkout, '.github/bootstrap-issues/01-feature.md'), '# Feature\n');
  writeFileSync(join(checkout, '.github/workflows/bootstrap-issues.yml'), workflow);
  command(checkout, 'git', ['add', '.']);
  command(checkout, 'git', ['commit', '-m', 'Initial template']);
  command(checkout, 'git', ['remote', 'add', 'origin', remote]);
  command(checkout, 'git', ['push', '-u', 'origin', 'training']);
  const cleanup = workflow.split('        run: |\n')[1].split('\n')
    .map((line) => line.replace(/^          /, '')).join('\n');
  const hook = join(remote, 'hooks/pre-receive');
  writeFileSync(hook, '#!/bin/sh\necho "Branch rules blocked cleanup" >&2\nexit 1\n', { mode: 0o755 });
  const blocked = spawnSync('bash', ['-e', '-c', cleanup], {
    cwd: checkout, encoding: 'utf8', env: { ...process.env, DEFAULT_BRANCH: 'training' },
  });
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr, /Branch rules blocked cleanup/);
  assert.match(command(root, 'git', ['--git-dir', remote, 'ls-tree', '-r', '--name-only', 'training']),
    /\.github\/bootstrap-issues\/01-feature.md/);
  rmSync(hook);
  const retry = join(root, 'retry');
  command(root, 'git', ['clone', '--branch', 'training', remote, retry]);
  command(retry, 'bash', ['-e', '-c', cleanup], { DEFAULT_BRANCH: 'training' });
  assert.equal(command(root, 'git', ['--git-dir', remote, 'ls-tree', '-r', '--name-only', 'training']),
    'README.md\n');
  assert.equal(command(retry, 'git', ['status', '--porcelain']), '');
  assert.match(command(retry, 'bash', ['-e', '-c', cleanup], { DEFAULT_BRANCH: 'training' }),
    /already removed/);
});

test('workflow gates destructive cleanup, serialises retries and skips the template and forks', () => {
  assert.match(workflow, /on:\n  push:\n  workflow_dispatch:/);
  assert.match(workflow, /github.repository != 'epam-agent-forge\/philips-hackathon'/);
  assert.match(workflow, /!github.event.repository.is_template/);
  assert.match(workflow, /!github.event.repository.fork/);
  assert.match(workflow, /github.ref == format\('refs\/heads\/\{0\}', github.event.repository.default_branch\)/);
  assert.match(workflow, /group: bootstrap-template-issues\n  cancel-in-progress: false/);
  assert.match(workflow, /issues: write\n      contents: write/);
  assert.ok(workflow.indexOf('await require(path)') < workflow.indexOf('git rm'));
  assert.doesNotMatch(workflow, /always\(\)|continue-on-error/);
  assert.match(workflow, /if \(!fs.existsSync\(path\)\)/);
});
