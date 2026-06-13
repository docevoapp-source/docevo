import { fileURLToPath } from 'url';
import { dirname, resolve, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const CLI_ROOT = resolve(__dirname, '..', '..');
export const CREDENTIALS_DIR = join(CLI_ROOT, '.credentials');

export function findProjectRoot(startDir = process.cwd()) {
  let dir = startDir;
  while (dir !== '/') {
    if (existsSync(join(dir, 'app.json')) && existsSync(join(dir, 'package.json'))) {
      return dir;
    }
    dir = dirname(dir);
  }
  return process.cwd();
}

export function projectPath(...segments) {
  return join(findProjectRoot(), ...segments);
}

export function buildsDir() {
  return projectPath('builds');
}

export function versionFile() {
  return projectPath('VERSION');
}

export function appJsonFile() {
  return projectPath('app.json');
}

export function packageJsonFile() {
  return projectPath('package.json');
}

export function changelogFile() {
  return projectPath('CHANGELOG.md');
}

export function configFile() {
  return projectPath('.devo.json');
}

export function androidDir() {
  return projectPath('android');
}

export function apkOutputPath() {
  return projectPath('android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
}
