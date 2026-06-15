import { existsSync, readdirSync, statSync, readFileSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { showBanner } from '../ui/banner.js';
import { loadConfig } from '../utils/config.js';
import { buildsDir, projectPath } from '../utils/paths.js';
import * as gdrive from '../integrations/gdrive.js';
import * as s3 from '../integrations/s3.js';
import * as supabase from '../integrations/supabase.js';

export function registerUploadCommand(program) {
  program
    .command('upload')
    .description('Upload build artifacts to cloud storage')
    .argument('<target>', 'Upload target: gdrive, s3')
    .option('-f, --file <path>', 'Path to file (defaults to latest build)')
    .option('-p, --platform <platform>', 'Platform: android, ios (auto-detected from file)')
    .action(async (target, options) => {
      try {
        switch (target) {
          case 'gdrive':
            await uploadGdrive(options);
            break;
          case 's3':
            await uploadS3(options);
            break;
          default:
            log.error(`Unknown target: ${target}. Use: gdrive, s3`);
            process.exit(1);
        }
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}

const BUILD_EXTENSIONS = ['.apk', '.aab', '.ipa'];

function findLatestBuild(filePath) {
  if (filePath) {
    if (!existsSync(filePath)) throw new Error(`File not found: ${filePath}`);
    return filePath;
  }

  const dir = buildsDir();
  if (!existsSync(dir)) throw new Error(`No builds directory found. Run: devo build android`);

  const builds = readdirSync(dir)
    .filter((f) => BUILD_EXTENSIONS.some((ext) => f.endsWith(ext)))
    .map((f) => ({ name: f, path: join(dir, f), mtime: statSync(join(dir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);

  if (builds.length === 0) throw new Error('No build files (.apk/.ipa) found in builds/. Run: devo build android');

  return builds[0].path;
}

function detectPlatformFromFile(fileName) {
  if (fileName.endsWith('.apk') || fileName.endsWith('.aab')) return 'android';
  if (fileName.endsWith('.ipa')) return 'ios';
  return 'android';
}

function detectBuildType(fileName) {
  if (fileName.includes('-debug')) return 'debug';
  return 'release';
}

function mimeForPlatform(platform) {
  if (platform === 'ios') return 'application/octet-stream';
  return 'application/vnd.android.package-archive';
}

async function uploadGdrive(options) {
  showBanner('Upload to Google Drive');
  const config = loadConfig();

  if (!gdrive.isConfigured(config)) {
    log.error('Google Drive is not configured yet.');
    log.blank();
    log.guide([
      'Quick setup — run these 3 commands:',
      '',
      '1. Get your OAuth Client ID from Google Cloud Console:',
      'https://console.cloud.google.com/apis/credentials',
      '→ devo config set gdrive.clientId YOUR_CLIENT_ID',
      '',
      '2. Get your OAuth Client Secret (shown when you create the client):',
      '→ devo config set gdrive.clientSecret YOUR_CLIENT_SECRET',
      '',
      '3. Get your Drive Folder ID from the folder URL:',
      '→ Open the folder in Google Drive',
      '→ URL: https://drive.google.com/drive/folders/1aBcDeFgHiJk...',
      '→ devo config set gdrive.folderId 1aBcDeFgHiJk...',
      '',
      'Or run the full interactive setup:',
      '→ devo config init',
    ]);
    process.exit(1);
  }

  const filePath = findLatestBuild(options.file);
  const fileName = filePath.split('/').pop();
  const fileSize = statSync(filePath).size;
  const platform = options.platform || detectPlatformFromFile(fileName);
  const buildType = detectBuildType(fileName);

  log.step(`Uploading: ${fileName} (${formatBytes(fileSize)})`);
  log.keyValue('Platform', platform);
  log.keyValue('Build type', buildType);

  const result = await gdrive.uploadFile(config, filePath, fileName);

  log.blank();
  log.ok('Upload complete');
  log.keyValue('File', result.fileName);
  log.keyValue('Download', chalk.cyan(result.downloadUrl));
  if (result.viewUrl) log.keyValue('View', chalk.dim(result.viewUrl));

  // Auto-register in Supabase if configured
  if (supabase.isConfigured(config)) {
    try {
      const version = detectVersion(fileName);
      let commitSha = '', branch = '';
      try {
        const { run } = await import('../utils/shell.js');
        commitSha = (await run('git rev-parse HEAD')).stdout.trim();
        branch = (await run('git branch --show-current')).stdout.trim();
      } catch { /* not in git */ }

      await supabase.ensureBuildsTable(config);
      await supabase.insertBuild(config, {
        version,
        versionCode: parseInt(version.split('.').pop(), 10) || 1,
        platform,
        buildType,
        fileName,
        fileSize,
        downloadUrl: result.downloadUrl,
        gdriveFileId: result.fileId,
        s3Key: null,
        commitSha,
        branch,
        changelog: readChangelogForVersion(version),
      });
      log.ok(`Build registered in Supabase (${platform})`);
    } catch (err) {
      log.warn(`DB registration skipped: ${err.message}`);
    }
  }

  log.blank();
}

async function uploadS3(options) {
  showBanner('Upload to S3');
  const config = loadConfig();

  if (!s3.isConfigured(config)) {
    log.error('S3 is not configured yet.');
    log.blank();
    log.guide([
      'Quick setup:',
      '',
      '1. Create an S3 bucket at:',
      'https://s3.console.aws.amazon.com/s3/buckets',
      '',
      '2. Set the bucket and region:',
      '→ devo config set s3.bucket your-bucket-name',
      '→ devo config set s3.region ap-south-1',
      '',
      '3. Make sure AWS credentials are configured:',
      '→ aws configure',
      '→ Or set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY env vars',
      '',
      '4. Install the AWS SDK:',
      '→ cd devo-cli && npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner',
      '',
      'Or run the full interactive setup:',
      '→ devo config init',
    ]);
    process.exit(1);
  }

  const filePath = findLatestBuild(options.file);
  const fileName = filePath.split('/').pop();

  log.step(`Uploading: ${fileName}`);

  const result = await s3.uploadFile(config, filePath, fileName);

  log.blank();
  log.ok('Upload complete');
  log.keyValue('Bucket', `s3://${result.bucket}/${result.key}`);
  log.keyValue('Download', chalk.cyan(result.downloadUrl));
  log.blank();
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectVersion(fileName) {
  const m = fileName.match(/docevo-(\d+\.\d+\.\d+)/);
  if (m) return m[1];
  const versionPath = projectPath('VERSION');
  if (existsSync(versionPath)) return readFileSync(versionPath, 'utf-8').trim();
  return '0.0.0';
}

function readChangelogForVersion(version) {
  const clPath = projectPath('CHANGELOG.md');
  if (!existsSync(clPath)) return '';
  const content = readFileSync(clPath, 'utf-8');
  const start = content.indexOf(`## ${version}`);
  if (start === -1) return '';
  const next = content.indexOf('\n## ', start + 1);
  return content.slice(start, next === -1 ? undefined : next).trim();
}
