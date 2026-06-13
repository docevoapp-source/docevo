import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { loadConfig } from '../utils/config.js';
import { readVersion } from '../core/version-manager.js';
import {
  isClean,
  getCurrentBranch,
  createBranch,
  commitAll,
  createTag,
  push,
  pushTags,
  getCommitSha,
} from '../core/git-ops.js';
import { generateChangelog, prependChangelog } from '../core/changelog-generator.js';

export function registerGitCommand(program) {
  const cmd = program
    .command('git')
    .description('Git automation for releases');

  cmd
    .command('branch')
    .description('Create release branch for current version')
    .option('--push', 'Push branch to remote')
    .action(async (options) => {
      try {
        const config = loadConfig();
        const version = readVersion();
        const branchName = `${config.git.branchPrefix}${version}`;

        log.step(`Creating branch: ${branchName}`);
        await createBranch(branchName);
        log.ok(`Branch created: ${chalk.bold(branchName)}`);

        if (options.push) {
          log.step('Pushing to remote');
          await push(config.git.remote, branchName);
          log.ok(`Pushed to ${config.git.remote}/${branchName}`);
        }
        log.blank();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('tag')
    .description('Tag current commit with version')
    .option('--push', 'Push tag to remote')
    .action(async (options) => {
      try {
        const config = loadConfig();
        const version = readVersion();
        const tagName = `${config.git.tagPrefix}${version}`;

        log.step(`Creating tag: ${tagName}`);
        await createTag(tagName, `Release ${version}`);
        log.ok(`Tag created: ${chalk.bold(tagName)}`);

        if (options.push) {
          log.step('Pushing tag');
          await pushTags(config.git.remote);
          log.ok('Tags pushed');
        }
        log.blank();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('changelog')
    .description('Generate changelog from commits since last tag')
    .option('--write', 'Write to CHANGELOG.md')
    .action(async (options) => {
      try {
        const version = readVersion();

        log.step('Generating changelog');
        const { text, commits } = await generateChangelog(version);

        log.ok(`Found ${commits.length} commits`);
        log.blank();
        console.log(text);

        if (options.write) {
          prependChangelog(text);
          log.ok('Written to CHANGELOG.md');
        }
        log.blank();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}
