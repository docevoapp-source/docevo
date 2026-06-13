import { existsSync, statSync, readdirSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { loadConfig } from '../utils/config.js';
import { readVersion, readVersionCode } from '../core/version-manager.js';
import { checkPrerequisites, listDevices } from '../core/device-manager.js';
import { getCurrentBranch, getStatus, getBranchTrackingInfo, getLatestTag } from '../core/git-ops.js';
import { buildsDir, projectPath } from '../utils/paths.js';
import { run } from '../utils/shell.js';
import * as supabaseInteg from '../integrations/supabase.js';
import * as gdriveInteg from '../integrations/gdrive.js';

export function registerStatusCommand(program) {
  program
    .command('status')
    .description('Show project health dashboard')
    .action(async () => {
      try {
        await showStatus();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}

async function showStatus() {
  const config = loadConfig();
  const version = readVersion();
  const versionCode = readVersionCode();

  log.blank();
  console.log(
    `  ${chalk.bold(`Docevo v${version}`)} ${chalk.dim(`(code: ${versionCode})`)}  ·  ${chalk.dim(config.project.package)}`
  );
  console.log(`  ${chalk.dim('─'.repeat(44))}`);
  log.blank();

  // Git
  try {
    const branch = await getCurrentBranch();
    const tracking = await getBranchTrackingInfo();
    const status = await getStatus();
    const clean = status.isClean();
    const state = clean ? chalk.green('clean') : chalk.yellow(`${status.modified.length} modified`);
    const aheadBehind = [];
    if (tracking.ahead) aheadBehind.push(`${tracking.ahead} ahead`);
    if (tracking.behind) aheadBehind.push(`${tracking.behind} behind`);
    const trackInfo = aheadBehind.length > 0 ? ` · ${aheadBehind.join(', ')}` : '';

    log.table([['Git', `${chalk.bold(branch)} (${state})${trackInfo}`]]);
  } catch {
    log.table([['Git', chalk.red('not a git repo')]]);
  }

  // Node
  try {
    const nodeVer = await run('node --version');
    const nmExists = existsSync(projectPath('node_modules'));
    log.table([['Node', `${nodeVer} · node_modules ${nmExists ? chalk.green('✓') : chalk.red('missing')}`]]);
  } catch {
    log.table([['Node', chalk.red('not found')]]);
  }

  // Java + Android
  const prereq = await checkPrerequisites(config);
  if (prereq.info.java) {
    log.table([['Java', prereq.info.java]]);
  }

  // Connected devices
  try {
    const devices = await listDevices(config);
    if (devices.length > 0) {
      const devStr = devices.map((d) => `${d.model} (${d.serial})`).join(', ');
      log.table([['Android', `${chalk.green('✓')} ${devStr}`]]);
    } else {
      log.table([['Android', chalk.dim('no device connected')]]);
    }
  } catch {
    log.table([['Android', chalk.dim('ADB not available')]]);
  }

  // Supabase
  if (supabaseInteg.isConfigured(config)) {
    try {
      await supabaseInteg.testConnection(config);
      const url = new URL(config.supabase.url);
      log.table([['Supabase', `${chalk.green('✓')} connected · ${url.hostname.split('.')[0]}`]]);
    } catch {
      log.table([['Supabase', chalk.red('connection failed')]]);
    }
  } else {
    log.table([['Supabase', chalk.dim('not configured')]]);
  }

  // Google Drive
  if (gdriveInteg.isConfigured(config)) {
    const hasToken = gdriveInteg.hasToken();
    log.table([['GDrive', hasToken ? chalk.green('✓ authenticated') : chalk.yellow('configured, not authenticated')]]);
  } else {
    log.table([['GDrive', chalk.dim('not configured')]]);
  }

  // Last build
  const bDir = buildsDir();
  if (existsSync(bDir)) {
    const apks = readdirSync(bDir)
      .filter((f) => f.endsWith('.apk'))
      .map((f) => ({ name: f, stat: statSync(join(bDir, f)) }))
      .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);

    if (apks.length > 0) {
      const latest = apks[0];
      const size = (latest.stat.size / (1024 * 1024)).toFixed(1);
      const age = timeAgo(latest.stat.mtimeMs);
      log.blank();
      log.table([['Last build', `${latest.name} · ${size} MB · ${age}`]]);
    }
  }

  // Last tag
  try {
    const tag = await getLatestTag();
    if (tag) {
      log.table([['Last tag', chalk.bold(tag)]]);
    }
  } catch {
    // no tags
  }

  log.blank();
}

function timeAgo(ms) {
  const seconds = Math.floor((Date.now() - ms) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
}
