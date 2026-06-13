import { Command } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import { registerRunCommand } from './commands/run.js';
import { registerBuildCommand } from './commands/build.js';
import { registerVersionCommand } from './commands/version.js';
import { registerShipCommand } from './commands/ship.js';
import { registerUploadCommand } from './commands/upload.js';
import { registerDbCommand } from './commands/db.js';
import { registerGitCommand } from './commands/git.js';
import { registerStatusCommand } from './commands/status.js';
import { registerConfigCommand } from './commands/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf-8'));

export function createCli() {
  const program = new Command();

  program
    .name('devo')
    .version(pkg.version)
    .description('Docevo developer CLI — build, version, ship, and manage releases');

  registerRunCommand(program);
  registerBuildCommand(program);
  registerVersionCommand(program);
  registerShipCommand(program);
  registerUploadCommand(program);
  registerDbCommand(program);
  registerGitCommand(program);
  registerStatusCommand(program);
  registerConfigCommand(program);

  return program;
}
