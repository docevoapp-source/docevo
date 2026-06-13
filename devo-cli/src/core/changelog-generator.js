import { readFileSync, writeFileSync, existsSync } from 'fs';
import { changelogFile } from '../utils/paths.js';
import { getLatestTag, getCommitsSince } from './git-ops.js';

const CATEGORIES = {
  feat: 'Added',
  fix: 'Fixed',
  refactor: 'Changed',
  perf: 'Performance',
  docs: 'Documentation',
  style: 'Style',
  test: 'Tests',
  chore: 'Maintenance',
};

export function parseCommit(message) {
  const match = message.match(/^(\w+)(?:\(([^)]+)\))?:\s*(.+)/);
  if (!match) return { type: 'other', scope: null, subject: message };
  return { type: match[1], scope: match[2] || null, subject: match[3] };
}

export function groupCommits(commits) {
  const groups = {};
  for (const commit of commits) {
    const parsed = parseCommit(commit.message);
    const category = CATEGORIES[parsed.type] || 'Other';
    if (!groups[category]) groups[category] = [];
    groups[category].push({ ...parsed, hash: commit.hash });
  }
  return groups;
}

export function formatChangelog(version, groups) {
  const date = new Date().toISOString().split('T')[0];
  const lines = [`## v${version} (${date})`, ''];

  const order = ['Added', 'Changed', 'Fixed', 'Performance', 'Documentation', 'Other', 'Maintenance'];
  for (const category of order) {
    if (!groups[category] || groups[category].length === 0) continue;
    lines.push(`### ${category}`);
    for (const item of groups[category]) {
      const scope = item.scope ? `**${item.scope}:** ` : '';
      lines.push(`- ${scope}${item.subject}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export async function generateChangelog(version) {
  const lastTag = await getLatestTag();
  const commits = await getCommitsSince(lastTag);

  if (commits.length === 0) {
    return { text: `## v${version} (${new Date().toISOString().split('T')[0]})\n\n- No changes recorded\n`, commits: [] };
  }

  const groups = groupCommits(commits);
  const text = formatChangelog(version, groups);
  return { text, commits, groups };
}

export function prependChangelog(newEntry) {
  const file = changelogFile();
  let existing = '';

  if (existsSync(file)) {
    existing = readFileSync(file, 'utf-8');
  }

  const header = '# Changelog\n\n';
  const body = existing.replace(/^# Changelog\s*\n*/, '');
  const content = header + newEntry + '\n' + body;
  writeFileSync(file, content);
}
