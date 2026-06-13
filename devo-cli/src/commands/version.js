import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { readVersion, readVersionCode, bumpVersion, setVersion, applyVersion } from '../core/version-manager.js';

export function registerVersionCommand(program) {
  const cmd = program
    .command('version')
    .description('Manage app version');

  cmd
    .command('show')
    .description('Show current version')
    .action(() => {
      const version = readVersion();
      const code = readVersionCode();
      log.blank();
      log.keyValue('Version', chalk.bold(version));
      log.keyValue('Version code', String(code));
      log.blank();
    });

  cmd
    .command('bump')
    .description('Bump version (patch, minor, major)')
    .argument('<level>', 'Bump level: patch, minor, major')
    .action(async (level) => {
      try {
        if (!['patch', 'minor', 'major'].includes(level)) {
          log.error(`Invalid bump level: ${level}. Use: patch, minor, major`);
          process.exit(1);
        }

        const current = readVersion();
        const next = bumpVersion(level);

        log.blank();
        log.info(`${current} → ${chalk.bold.green(next)} (${level})`);
        log.blank();

        const result = applyVersion(next);

        for (const change of result.changes) {
          log.ok(`${change.file} → ${change.field} = ${change.value}`);
        }
        log.blank();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('set')
    .description('Set exact version')
    .argument('<version>', 'Semantic version (x.y.z)')
    .action(async (version) => {
      try {
        setVersion(version); // validates
        const result = applyVersion(version);

        log.blank();
        for (const change of result.changes) {
          log.ok(`${change.file} → ${change.field} = ${change.value}`);
        }
        log.blank();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  // Default action: show version
  cmd.action(() => {
    const version = readVersion();
    const code = readVersionCode();
    log.blank();
    log.keyValue('Version', chalk.bold(version));
    log.keyValue('Version code', String(code));
    log.blank();
  });
}
