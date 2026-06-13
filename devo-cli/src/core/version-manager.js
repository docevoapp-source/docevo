import { readFileSync, writeFileSync } from 'fs';
import semver from 'semver';
import { versionFile, appJsonFile, packageJsonFile } from '../utils/paths.js';

export function readVersion() {
  try {
    return readFileSync(versionFile(), 'utf-8').trim();
  } catch {
    return '0.0.0';
  }
}

export function readVersionCode() {
  try {
    const appJson = JSON.parse(readFileSync(appJsonFile(), 'utf-8'));
    return appJson.expo?.android?.versionCode || 1;
  } catch {
    return 1;
  }
}

export function bumpVersion(level) {
  const current = readVersion();
  const next = semver.inc(current, level);
  if (!next) throw new Error(`Invalid bump: ${level} on ${current}`);
  return next;
}

export function setVersion(version) {
  if (!semver.valid(version)) throw new Error(`Invalid semver: ${version}`);
  return version;
}

export function applyVersion(version) {
  const currentCode = readVersionCode();
  const newCode = currentCode + 1;
  const changes = [];

  // VERSION file
  writeFileSync(versionFile(), version + '\n');
  changes.push({ file: 'VERSION', field: 'version', value: version });

  // package.json
  const pkgPath = packageJsonFile();
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
  pkg.version = version;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  changes.push({ file: 'package.json', field: 'version', value: version });

  // app.json
  const appPath = appJsonFile();
  const appJson = JSON.parse(readFileSync(appPath, 'utf-8'));
  appJson.expo.version = version;
  if (!appJson.expo.android) appJson.expo.android = {};
  appJson.expo.android.versionCode = newCode;
  writeFileSync(appPath, JSON.stringify(appJson, null, 2) + '\n');
  changes.push({ file: 'app.json', field: 'expo.version', value: version });
  changes.push({ file: 'app.json', field: 'expo.android.versionCode', value: String(newCode) });

  return { version, versionCode: newCode, changes };
}
