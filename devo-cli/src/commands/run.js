import { log } from '../ui/logger.js';
import { showBanner } from '../ui/banner.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';
import { select } from '../ui/prompts.js';
import { loadConfig } from '../utils/config.js';
import { stream } from '../utils/shell.js';
import { projectPath } from '../utils/paths.js';
import {
  checkPrerequisites,
  setupUdevRules,
  disableUsbAutosuspend,
  restartAdb,
  waitForDevice,
  listDevices,
} from '../core/device-manager.js';

export function registerRunCommand(program) {
  const cmd = program
    .command('run')
    .description('Run app on device or emulator')
    .argument('<platform>', 'Target platform: android, ios, web')
    .option('--device', 'Run on physical device (android)')
    .option('--no-setup', 'Skip USB/ADB setup (android)')
    .action(async (platform, options) => {
      try {
        switch (platform) {
          case 'android':
            await runAndroid(options);
            break;
          case 'ios':
            await runIos(options);
            break;
          case 'web':
            await runWeb(options);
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

  return cmd;
}

async function runAndroid(options) {
  showBanner('Run Android');
  const config = loadConfig();

  if (options.setup !== false) {
    // Prerequisites
    log.step('Checking prerequisites');
    const prereq = await checkPrerequisites(config);
    if (!prereq.ok) {
      for (const issue of prereq.issues) log.error(issue);
      log.blank();
      log.guide([
        'How to fix common prerequisites:',
        '',
        'Java not found:',
        '→ sudo apt install openjdk-17-jdk      (Ubuntu/Debian)',
        '→ brew install openjdk@17               (macOS)',
        '',
        'Android SDK not found:',
        '→ Install Android Studio from:',
        'https://developer.android.com/studio',
        '→ Or set the path: devo config set android.sdkPath /path/to/Sdk',
        '',
        'ADB not found:',
        '→ ADB is included in the Android SDK at: <SDK>/platform-tools/adb',
        '→ Override: devo config set android.adbPath /path/to/adb',
      ]);
      process.exit(1);
    }
    log.ok(`Java ${prereq.info.java} · SDK → ${prereq.info.sdk}`);

    // Udev rules
    log.step('Setting up USB rules');
    try {
      await setupUdevRules(config.android.vendorIds);
      log.ok('Udev rules configured');
    } catch {
      log.warn('Could not set udev rules (may need sudo)');
    }

    // USB autosuspend
    try {
      await disableUsbAutosuspend(config.android.vendorIds);
      log.ok('USB autosuspend disabled');
    } catch {
      log.warn('Could not disable USB autosuspend');
    }

    // ADB
    log.step('Restarting ADB');
    await restartAdb(config);
    log.ok('ADB server restarted');

    // Wait for device
    log.step('Waiting for device');
    log.dim('Unplug & replug your phone if needed, then tap Allow');
    await waitForDevice(config);

    // List devices
    const devices = await listDevices(config);
    if (devices.length === 0) {
      log.error('No devices found');
      process.exit(1);
    }

    for (const d of devices) {
      log.ok(`${d.model} (${d.serial}) — ${d.state}`);
    }
  }

  // Start app
  log.step('Starting app');
  log.blank();
  await stream('npx', ['expo', 'run:android'], { cwd: projectPath() });
}

async function runIos(options) {
  showBanner('Run iOS');
  log.step('Starting iOS app');
  log.blank();
  await stream('npx', ['expo', 'run:ios'], { cwd: projectPath() });
}

async function runWeb(options) {
  showBanner('Run Web');
  log.step('Starting web server');
  log.blank();
  await stream('npx', ['expo', 'start', '--web'], { cwd: projectPath() });
}
