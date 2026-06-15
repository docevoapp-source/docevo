import { existsSync, mkdirSync, copyFileSync, statSync } from 'fs';
import { join, basename } from 'path';
import { run, runBin, stream } from '../utils/shell.js';
import { projectPath, androidDir, apkOutputPath, buildsDir } from '../utils/paths.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';
import { log } from '../ui/logger.js';

export async function ensureDependencies() {
  const nmPath = projectPath('node_modules');
  const lockPath = projectPath('package-lock.json');
  const nmLockPath = join(nmPath, '.package-lock.json');

  if (existsSync(nmPath) && existsSync(nmLockPath)) {
    const lockStat = statSync(lockPath);
    const nmLockStat = statSync(nmLockPath);
    if (lockStat.mtimeMs < nmLockStat.mtimeMs) {
      log.skip('Dependencies up-to-date');
      return;
    }
  }

  startSpinner('Installing packages…');
  await run('npm ci --silent', { cwd: projectPath() });
  stopSpinner(true, 'Packages installed');
}

export async function expoPrebuild(clean = false) {
  if (existsSync(androidDir()) && !clean) {
    log.skip('android/ exists — use --clean to regenerate');
    return;
  }

  startSpinner('Generating native project…');
  try {
    await run('npx expo prebuild --platform android --clean', {
      cwd: projectPath(),
      env: { CI: '1' },
    });
    stopSpinner(true, 'Native project ready');
  } catch (err) {
    stopSpinner(false, 'Prebuild failed');
    throw err;
  }
}

export async function gradleBuild() {
  const androidPath = androidDir();
  if (!existsSync(androidPath)) {
    throw new Error('android/ directory not found — run expo prebuild first');
  }

  startSpinner('Compiling… (first build ~5 min · cached ~30 s)');

  try {
    await runBin('./gradlew', [
      'assembleRelease',
      '--quiet',
      '--build-cache',
      '--parallel',
      '--daemon',
      '-Dorg.gradle.jvmargs=-Xmx2g -XX:+UseG1GC',
    ], { cwd: androidPath });
    stopSpinner(true, 'Gradle build complete');
  } catch (err) {
    stopSpinner(false, 'Gradle build failed');
    throw err;
  }

  const apk = apkOutputPath();
  if (!existsSync(apk)) {
    throw new Error(`APK not found at ${apk}`);
  }

  return apk;
}

export function copyApk(srcApk, version) {
  const dir = buildsDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const destName = `docevo-${version}-release.apk`;
  const destPath = join(dir, destName);
  copyFileSync(srcApk, destPath);

  const size = statSync(destPath).size;
  return { path: destPath, name: destName, size };
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fullBuild(version, options = {}) {
  const t0 = Date.now();

  await ensureDependencies();
  await expoPrebuild(options.clean);
  const apkPath = await gradleBuild();
  const build = copyApk(apkPath, version);
  const elapsed = Math.round((Date.now() - t0) / 1000);

  return { ...build, elapsed };
}
