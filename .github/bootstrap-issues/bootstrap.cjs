const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

module.exports = async function bootstrap({ github, context, core }) {
  const { owner, repo } = context.repo;
  const sources = readdirSync(__dirname).filter((name) => name.endsWith('.md')).sort();
  if (sources.length === 0) throw new Error('No bootstrap issue sources found.');
  const desired = sources.map((file) => {
    const source = readFileSync(join(__dirname, file), 'utf8').replace(/\r\n/g, '\n');
    const [heading, ...lines] = source.split('\n');
    if (!heading.startsWith('# [Feature]: ') || !lines.join('\n').trim()) {
      throw new Error(`Invalid feature source: ${file}`);
    }
    const marker = `<!-- template-bootstrap:${file} -->`;
    return { title: heading.slice(2), body: `${lines.join('\n').trim()}\n\n${marker}`, marker };
  });

  const label = 'type: feature';
  const labels = await github.paginate(github.rest.issues.listLabelsForRepo, { owner, repo, per_page: 100 });
  if (!labels.some((item) => item.name === label)) {
    const definitions = readFileSync(join(__dirname, '../labels.yml'), 'utf8');
    const definition = definitions.match(/^- name: "type: feature"\n  color: "([0-9a-fA-F]{6})"\n  description: (.+)$/m);
    if (!definition) throw new Error('Missing type: feature definition in .github/labels.yml');
    try {
      await github.rest.issues.createLabel({
        owner, repo, name: label, color: definition[1], description: definition[2],
      });
    } catch (error) {
      // The label-sync workflow can create this label concurrently.
      if (error.status !== 422) throw error;
      const current = await github.rest.issues.getLabel({ owner, repo, name: label });
      if (current.data.name !== label) throw error;
    }
  }

  const existing = await github.paginate(github.rest.issues.listForRepo, {
    owner, repo, state: 'all', per_page: 100,
  });
  for (const issue of desired) {
    const matches = existing.filter((item) => !item.pull_request && item.body?.includes(issue.marker));
    if (matches.length > 1) throw new Error(`Multiple bootstrap issues found for ${issue.title}`);
    if (matches.length === 1) {
      core.info(`Already bootstrapped: ${matches[0].html_url}`);
      continue;
    }
    const created = await github.rest.issues.create({
      owner, repo, title: issue.title, body: issue.body, labels: [label],
    });
    core.info(`Created issue: ${created.data.html_url}`);
    const { data: saved } = await github.rest.issues.get({
      owner, repo, issue_number: created.data.number,
    });
    if (saved.title !== issue.title || saved.body !== issue.body ||
        saved.labels.filter((item) => item.name.startsWith('type: ')).map((item) => item.name).join() !== label) {
      throw new Error(`Created issue did not match its source: ${created.data.html_url}`);
    }
    core.info(`Verified issue: ${saved.html_url}`);
  }
};
