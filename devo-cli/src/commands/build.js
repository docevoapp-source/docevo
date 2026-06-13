import { log } from '../ui/logger.js';
import { showBanner } from '../ui/banner.js';
import { loadConfig } from '../utils/config.js';
import { readVersion } from '../core/version-manager.js';
import { checkPrerequisites } from '../core/device-manager.js';
import { fullBuild, formatSize } from '../core/build-android.js';
import { installApk } from '../core/device-manager.js';

export function registerBuildCommand(program) {
  program
    .command('build')
    .description('Build release artifacts')
    .argument('<platform>', 'Target platform: android, ios, web')
    .option('-c, --clean', 'Force clean prebuild')
    .option('--install', 'Install on connected device after build')
    .option('--no-cache', 'Disable Gradle cache')
    .action(async (platform, options) => {
      try {
        switch (platform) {
          case 'android':
            await buildAndroid(options);
            break;
          case 'ios':
            log.error('iOS build not yet implemented');
            process.exit(1);
            break;
          case 'web':
            log.error('Web build not yet implemented');
            process.exit(1);
            break;
          default:
            log.error(`Unknown platform: ${platform}. Use: android, ios, web`);
            process.exit(1);
        }
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}

async function buildAndroid(options) {
  showBanner('Build Android');
  const config = loadConfig();
  const version = readVersion();

  // Prerequisites
  log.step('Environment');
  const prereq = await checkPrerequisites(config);
  if (!prereq.ok) {
    for (const issue of prereq.issues) log.error(issue);
    process.exit(1);
  }
  log.ok(`Java ${prereq.info.java} · SDK → ${prereq.info.sdk}`);

  // Build
  log.step(`Building APK (v${version})`);
  const build = await fullBuild(version, { clean: options.clean });

  log.blank();
  log.ok(`Build complete (${build.elapsed}s · ${formatSize(build.size)})`);
  log.info(`→ ${build.path}`);

  // Install
  if (options.install) {
    log.step('Installing on device');
    try {
      await installApk(config, build.path);
      log.ok('Installed');
    } catch (err) {
      log.warn(`Install failed: ${err.message}`);
    }
  }

  log.blank();
  log.dim(`Install manually: adb install ${build.path}`);
  log.blank();
}
