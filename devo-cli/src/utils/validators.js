import semver from 'semver';

export function isValidVersion(version) {
  return semver.valid(version) !== null;
}

export function isValidBumpType(type) {
  return ['patch', 'minor', 'major'].includes(type);
}

export function isValidPlatform(platform) {
  return ['android', 'ios', 'web'].includes(platform);
}

export function isValidUploadTarget(target) {
  return ['gdrive', 's3'].includes(target);
}

export function isValidConfigKey(key) {
  const validPrefixes = ['project', 'android', 'git', 'gdrive', 's3', 'supabase', 'builds'];
  const prefix = key.split('.')[0];
  return validPrefixes.includes(prefix);
}
