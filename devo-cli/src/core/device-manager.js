import { existsSync, readFileSync, readdirSync } from 'fs';
import { run, runSudo, commandExists } from '../utils/shell.js';
import { getAdbPath } from '../utils/config.js';

export async function checkPrerequisites(config) {
  const issues = [];
  const info = {};

  // Java
  try {
    const javaVer = await run('java -version 2>&1');
    const match = javaVer.match(/"([^"]+)"/);
    info.java = match ? match[1] : 'found';
  } catch {
    issues.push('Java not found — install openjdk-17-jdk');
  }

  // Android SDK
  const sdkPath = config.android.sdkPath;
  if (!existsSync(sdkPath)) {
    issues.push(`Android SDK not found at ${sdkPath}`);
  } else {
    info.sdk = sdkPath;
  }

  // ADB
  const adb = getAdbPath(config);
  if (!existsSync(adb)) {
    issues.push(`ADB not found at ${adb}`);
  } else {
    info.adb = adb;
  }

  // Node
  try {
    info.node = await run('node --version');
  } catch {
    issues.push('Node.js not found');
  }

  return { ok: issues.length === 0, issues, info };
}

export async function setupUdevRules(vendorIds) {
  const rules = vendorIds
    .map(
      (id) =>
        `SUBSYSTEM=="usb", ATTR{idVendor}=="${id}", MODE="0666", GROUP="plugdev"\n` +
        `ACTION=="add", SUBSYSTEM=="usb", ATTR{idVendor}=="${id}", TEST=="power/control", ATTR{power/control}="on"`
    )
    .join('\n');

  const rulesFile = '/etc/udev/rules.d/51-android.rules';
  await runSudo(`echo '${rules}' > ${rulesFile} && chmod a+r ${rulesFile} && udevadm control --reload-rules && udevadm trigger`);
}

export async function disableUsbAutosuspend(vendorIds) {
  for (const vid of vendorIds) {
    try {
      const devicesDir = '/sys/bus/usb/devices';
      const devices = readdirSync(devicesDir);
      for (const dev of devices) {
        const vendorPath = `${devicesDir}/${dev}/idVendor`;
        if (!existsSync(vendorPath)) continue;
        const vendor = readFileSync(vendorPath, 'utf-8').trim();
        if (vendor !== vid) continue;

        const powerControl = `${devicesDir}/${dev}/power/control`;
        const autoSuspend = `${devicesDir}/${dev}/power/autosuspend`;

        if (existsSync(powerControl)) {
          await runSudo(`echo "on" > ${powerControl}`);
        }
        if (existsSync(autoSuspend)) {
          await runSudo(`echo "-1" > ${autoSuspend}`);
        }
      }
    } catch {
      // non-critical
    }
  }
}

export async function restartAdb(config) {
  const adb = getAdbPath(config);
  await run(`${adb} kill-server`, { reject: false });
  await run(`${adb} start-server`);
}

export async function waitForDevice(config) {
  const adb = getAdbPath(config);
  await run(`${adb} wait-for-device`, { timeout: 60000 });
}

export async function listDevices(config) {
  const adb = getAdbPath(config);
  const output = await run(`${adb} devices -l`);
  const lines = output.split('\n').slice(1).filter((l) => l.trim());
  return lines.map((line) => {
    const parts = line.split(/\s+/);
    const serial = parts[0];
    const state = parts[1];
    const model = line.match(/model:(\S+)/)?.[1] || 'unknown';
    return { serial, state, model };
  });
}

export async function installApk(config, apkPath) {
  const adb = getAdbPath(config);
  await run(`${adb} install -r "${apkPath}"`);
}
