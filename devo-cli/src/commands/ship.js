import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { showBanner, showResult } from '../ui/banner.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';
import { confirm, select } from '../ui/prompts.js';
import { loadConfig } from '../utils/config.js';
import { readVersion, readVersionCode, bumpVersion, applyVersion } from '../core/version-manager.js';
import { checkPrerequisites } from '../core/device-manager.js';
import { fullBuild, formatSize } from '../core/build-android.js';
import {
  isClean,
  getCurrentBranch,
  getCommitSha,
  getFullSha,
  createBranch,
  commitAll,
  createTag,
  push,
  pushTags,
} from '../core/git-ops.js';
import { generateChangelog, prependChangelog } from '../core/changelog-generator.js';
import * as gdrive from '../integrations/gdrive.js';
import * as s3 from '../integrations/s3.js';
import * as supabase from '../integrations/supabase.js';

export function registerShipCommand(program) {
  program
    .command('ship')
    .description('Full release pipeline: bump → branch → build → upload → DB')
    .option('--dry-run', 'Show what would happen without doing it')
    .option('--skip-build', 'Skip the build step (use latest APK)')
    .option('--skip-upload', 'Skip upload to cloud storage')
    .option('--skip-db', 'Skip Supabase update')
    .option('--skip-git', 'Skip git branch/tag/push')
    .option('-c, --clean', 'Force clean prebuild')
    .action(async (options) => {
      try {
        await ship(options);
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}

async function ship(options) {
  showBanner('Ship Release');
  const config = loadConfig();

  // ── PHASE 1: Prepare ──────────────────────────────────────
  log.step('Phase 1: Prepare');

  // Check git state
  if (!options.skipGit) {
    const clean = await isClean();
    if (!clean) {
      log.warn('Working directory has uncommitted changes.');
      const proceed = await confirm('Continue anyway?', false);
      if (!proceed) {
        log.info('Aborted. Commit or stash your changes first.');
        process.exit(0);
      }
    }
  }

  // Version bump
  const currentVersion = readVersion();
  log.keyValue('Current version', currentVersion);

  const bumpLevel = await select('Bump type:', [
    { name: `patch (${bumpVersion('patch')})`, value: 'patch' },
    { name: `minor (${bumpVersion('minor')})`, value: 'minor' },
    { name: `major (${bumpVersion('major')})`, value: 'major' },
  ]);

  const nextVersion = bumpVersion(bumpLevel);

  // Generate changelog
  log.step('Generating changelog');
  const { text: changelogText, commits } = await generateChangelog(nextVersion);
  log.ok(`Found ${commits.length} commits since last tag`);
  log.blank();
  console.log(chalk.dim(changelogText));

  // Dry run summary
  if (options.dryRun) {
    log.blank();
    log.step('Dry run summary');
    log.keyValue('Version', `${currentVersion} → ${nextVersion}`);
    log.keyValue('Branch', `${config.git.branchPrefix}${nextVersion}`);
    log.keyValue('Tag', `${config.git.tagPrefix}${nextVersion}`);
    log.keyValue('Build', options.skipBuild ? 'skipped' : 'android release APK');
    log.keyValue('Upload', options.skipUpload ? 'skipped' : uploadTargets(config));
    log.keyValue('DB', options.skipDb ? 'skipped' : config.supabase.url || 'not configured');
    log.blank();
    log.info('Run without --dry-run to execute.');
    return;
  }

  // Confirm
  const proceed = await confirm(`Ship v${nextVersion}?`, true);
  if (!proceed) {
    log.info('Aborted.');
    process.exit(0);
  }

  // ── PHASE 2: Version Bump ─────────────────────────────────
  log.step('Phase 2: Version Bump');
  const versionResult = applyVersion(nextVersion);
  for (const change of versionResult.changes) {
    log.ok(`${change.file} → ${change.value}`);
  }

  // Write changelog
  prependChangelog(changelogText);
  log.ok('CHANGELOG.md updated');

  // ── PHASE 3: Git ──────────────────────────────────────────
  let branch = await getCurrentBranch();
  let commitSha = '';

  if (!options.skipGit) {
    log.step('Phase 3: Git');

    const branchName = `${config.git.branchPrefix}${nextVersion}`;

    // Create branch
    try {
      await createBranch(branchName);
      branch = branchName;
      log.ok(`Branch: ${chalk.bold(branchName)}`);
    } catch (err) {
      if (err.message.includes('already exists')) {
        log.warn(`Branch ${branchName} already exists, staying on current branch`);
      } else {
        throw err;
      }
    }

    // Commit version bump
    await commitAll(`chore: bump version to ${nextVersion}`);
    log.ok(`Commit: chore: bump version to ${nextVersion}`);

    // Tag
    const tagName = `${config.git.tagPrefix}${nextVersion}`;
    await createTag(tagName, `Release ${nextVersion}`);
    log.ok(`Tag: ${chalk.bold(tagName)}`);

    commitSha = await getFullSha();

    // Push
    if (config.git.autoPush) {
      try {
        await push(config.git.remote, branch);
        log.ok(`Pushed to ${config.git.remote}/${branch}`);
        await pushTags(config.git.remote);
        log.ok('Tags pushed');
      } catch (err) {
        log.warn(`Push failed: ${err.message}`);
        log.info(`Push manually: git push ${config.git.remote} ${branch} --tags`);
      }
    }
  } else {
    commitSha = await getFullSha();
  }

  // ── PHASE 4: Build ────────────────────────────────────────
  let buildResult = null;

  if (!options.skipBuild) {
    log.step('Phase 4: Build');

    const prereq = await checkPrerequisites(config);
    if (!prereq.ok) {
      log.warn('Build prerequisites missing:');
      for (const issue of prereq.issues) log.warn(`  ${issue}`);
      log.info('Skipping build. Run manually: devo build android');
    } else {
      buildResult = await fullBuild(nextVersion, { clean: options.clean });
      log.ok(`Build complete (${buildResult.elapsed}s · ${formatSize(buildResult.size)})`);
      log.info(`→ ${buildResult.path}`);
    }
  }

  // ── PHASE 5: Upload & DB ──────────────────────────────────
  let downloadUrl = null;
  let gdriveFileId = null;
  let s3Key = null;

  if (!options.skipUpload && buildResult) {
    log.step('Phase 5: Distribute');

    // Google Drive
    if (gdrive.isConfigured(config)) {
      try {
        const gResult = await gdrive.uploadFile(config, buildResult.path, buildResult.name);
        downloadUrl = gResult.downloadUrl;
        gdriveFileId = gResult.fileId;
        log.ok('Uploaded to Google Drive');
        log.keyValue('Download', chalk.cyan(downloadUrl));
      } catch (err) {
        log.warn(`GDrive upload failed: ${err.message}`);
      }
    }

    // S3
    if (s3.isConfigured(config)) {
      try {
        const sResult = await s3.uploadFile(config, buildResult.path, buildResult.name);
        if (!downloadUrl) downloadUrl = sResult.downloadUrl;
        s3Key = sResult.key;
        log.ok('Uploaded to S3');
      } catch (err) {
        log.warn(`S3 upload failed: ${err.message}`);
      }
    }

    if (!gdrive.isConfigured(config) && !s3.isConfigured(config)) {
      log.skip('No upload targets configured. Run: devo config init');
    }
  }

  // Supabase
  if (!options.skipDb && supabase.isConfigured(config)) {
    log.step('Updating build database');
    const platform = config.project.platforms?.[0] || 'android';
    try {
      await supabase.ensureBuildsTable(config);
      await supabase.insertBuild(config, {
        version: nextVersion,
        versionCode: versionResult.versionCode,
        platform,
        buildType: config.android.buildType || 'release',
        fileName: buildResult?.name || `docevo-${nextVersion}-release.apk`,
        fileSize: buildResult?.size || null,
        downloadUrl,
        gdriveFileId,
        s3Key,
        commitSha,
        branch,
        changelog: changelogText,
      });
      log.ok(`Build record saved (${platform})`);
    } catch (err) {
      log.warn(`DB update failed: ${err.message}`);
    }
  }

  // ── RESULT ─────────────────────────────────────────────────
  const tagName = `${config.git.tagPrefix}${nextVersion}`;
  const lines = [
    `${chalk.green('✓')}  ${chalk.bold(`v${nextVersion} shipped!`)}`,
    '',
    `${chalk.dim('Tag:')}      ${tagName}`,
    `${chalk.dim('Branch:')}   ${branch}`,
  ];

  if (buildResult) {
    lines.push(`${chalk.dim('APK:')}      ${buildResult.name}`);
    lines.push(`${chalk.dim('Size:')}     ${formatSize(buildResult.size)}`);
  }

  if (downloadUrl) {
    lines.push('');
    lines.push(`${chalk.dim('Download:')} ${chalk.cyan(downloadUrl)}`);
  }

  showResult(lines);
}

function uploadTargets(config) {
  const targets = [];
  if (gdrive.isConfigured(config)) targets.push('Google Drive');
  if (s3.isConfigured(config)) targets.push('S3');
  return targets.length > 0 ? targets.join(' + ') : 'none configured';
}
