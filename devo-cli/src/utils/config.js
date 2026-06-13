import { readFileSync, writeFileSync, existsSync } from 'fs';
import { configFile } from './paths.js';

const DEFAULTS = {
  project: {
    name: 'docevo',
    package: 'com.anonymous.docevo',
    platforms: ['android'],
  },
  android: {
    sdkPath: process.env.ANDROID_HOME || `${process.env.HOME}/Android/Sdk`,
    adbPath: null,
    vendorIds: ['22d9'],
    buildType: 'release',
    keystorePath: null,
  },
  git: {
    remote: 'origin',
    mainBranch: 'main',
    branchPrefix: 'release/',
    tagPrefix: 'v',
    autoCommit: true,
    autoPush: true,
  },
  gdrive: {
    clientId: null,
    clientSecret: null,
    folderId: null,
    shareMode: 'anyone_with_link',
  },
  s3: {
    bucket: null,
    region: null,
    prefix: 'releases/',
    urlExpiry: 604800,
  },
  supabase: {
    url: null,
    serviceRoleKey: null,
    buildsTable: 'app_builds',
  },
  builds: {
    outputDir: './builds',
    namePattern: 'docevo-{version}-release.apk',
  },
};

export function loadConfig() {
  const path = configFile();
  if (!existsSync(path)) return { ...DEFAULTS };
  try {
    const raw = JSON.parse(readFileSync(path, 'utf-8'));
    return deepMerge(DEFAULTS, raw);
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveConfig(config) {
  writeFileSync(configFile(), JSON.stringify(config, null, 2) + '\n');
}

export function getConfigValue(key) {
  const config = loadConfig();
  return key.split('.').reduce((obj, k) => obj?.[k], config);
}

export function setConfigValue(key, value) {
  const config = loadConfig();
  const keys = key.split('.');
  let obj = config;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!obj[keys[i]] || typeof obj[keys[i]] !== 'object') obj[keys[i]] = {};
    obj = obj[keys[i]];
  }
  if (value === 'true') value = true;
  else if (value === 'false') value = false;
  else if (/^\d+$/.test(value)) value = parseInt(value, 10);

  obj[keys[keys.length - 1]] = value;
  saveConfig(config);
  return config;
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object'
    ) {
      result[key] = deepMerge(target[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export function getAdbPath(config) {
  if (config.android.adbPath) return config.android.adbPath;
  return `${config.android.sdkPath}/platform-tools/adb`;
}
