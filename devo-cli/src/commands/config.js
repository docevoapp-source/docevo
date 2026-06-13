import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { showBanner } from '../ui/banner.js';
import { input, password, confirm, select } from '../ui/prompts.js';
import { loadConfig, saveConfig, getConfigValue, setConfigValue } from '../utils/config.js';
import { configFile } from '../utils/paths.js';
import { isValidConfigKey } from '../utils/validators.js';

export function registerConfigCommand(program) {
  const cmd = program
    .command('config')
    .description('Manage devo CLI configuration');

  cmd
    .command('show')
    .description('Show current configuration')
    .option('--json', 'Output as JSON')
    .action((options) => {
      const config = loadConfig();
      if (options.json) {
        // Mask sensitive values
        const safe = maskSensitive(config);
        console.log(JSON.stringify(safe, null, 2));
      } else {
        printConfig(config);
      }
    });

  cmd
    .command('set')
    .description('Set a config value')
    .argument('<key>', 'Config key (e.g., gdrive.folderId)')
    .argument('<value>', 'Config value')
    .action((key, value) => {
      if (!isValidConfigKey(key)) {
        log.error(`Invalid config key: ${key}`);
        log.info('Valid prefixes: project, android, git, gdrive, s3, supabase, builds');
        process.exit(1);
      }
      setConfigValue(key, value);
      log.ok(`${key} = ${value}`);
    });

  cmd
    .command('get')
    .description('Get a config value')
    .argument('<key>', 'Config key')
    .action((key) => {
      const value = getConfigValue(key);
      if (value === undefined) {
        log.error(`Key not found: ${key}`);
        process.exit(1);
      }
      if (typeof value === 'object') {
        console.log(JSON.stringify(value, null, 2));
      } else {
        console.log(value);
      }
    });

  cmd
    .command('init')
    .description('Interactive first-time setup')
    .action(async () => {
      try {
        await configInit();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  // Default: show
  cmd.action(() => {
    const config = loadConfig();
    printConfig(config);
  });
}

async function configInit() {
  showBanner('First-Time Setup');
  const config = loadConfig();

  console.log(chalk.dim('  This wizard will walk you through setting up each service.'));
  console.log(chalk.dim('  Each step shows how to get the required credentials.\n'));

  // ── Step 1: Google Drive ───────────────────────────────────
  log.step('Step 1/4: Google Drive');
  log.dim('Used to upload APK builds and generate shareable download links.');
  log.blank();

  const setupGdrive = await confirm('Configure Google Drive uploads?', true);
  if (setupGdrive) {

    // Guide: Client ID & Secret
    log.guide([
      'You need a Google Cloud OAuth2 Client ID and Secret.',
      '',
      '1. Go to Google Cloud Console:',
      'https://console.cloud.google.com/apis/credentials',
      '',
      '2. Select your project (or create one)',
      '',
      '3. Click "+ CREATE CREDENTIALS" → "OAuth client ID"',
      '',
      '4. Set Application type = "Web application"',
      '',
      '5. Under "Authorized redirect URIs", add:',
      '→ http://localhost:3333/callback',
      '',
      '6. Click "Create" — you will see the Client ID and Client Secret',
      '',
      '7. If you haven\'t already, enable the Google Drive API:',
      'https://console.cloud.google.com/apis/library/drive.googleapis.com',
      '',
      '! Keep your Client Secret private — never commit it to git',
    ]);

    config.gdrive.clientId = await input('OAuth Client ID:', config.gdrive.clientId || '');
    log.example('Looks like', '258184774338-xxxxx.apps.googleusercontent.com');
    log.blank();

    config.gdrive.clientSecret = await password('OAuth Client Secret:');
    log.example('Looks like', 'GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx');
    log.blank();

    // Guide: Folder ID
    log.guide([
      'You need a Google Drive Folder ID to upload APKs to.',
      '',
      '1. Open Google Drive in your browser',
      'https://drive.google.com',
      '',
      '2. Create a folder (e.g., "Docevo Builds")',
      '',
      '3. Open that folder',
      '',
      '4. Look at the URL bar — the folder ID is the last part:',
      '→ https://drive.google.com/drive/folders/1aBcDeFgHiJkLmNoPqRsTuVwXyZ',
      '→ Folder ID = 1aBcDeFgHiJkLmNoPqRsTuVwXyZ',
      '',
      '5. Copy and paste that ID below',
    ]);

    config.gdrive.folderId = await input('Drive Folder ID:', config.gdrive.folderId || '');
    log.blank();

    log.ok('Google Drive configured');
    log.hint('First upload will open a browser for Google sign-in.');

  } else {
    log.skip('Skipped — you can set this up later with: devo config init');
  }

  // ── Step 2: S3 ─────────────────────────────────────────────
  log.step('Step 2/4: AWS S3 (optional)');
  log.dim('Alternative cloud storage for APK uploads. Generates pre-signed download URLs.');
  log.blank();

  const setupS3 = await confirm('Configure S3 uploads?', false);
  if (setupS3) {

    log.guide([
      'You need an S3 bucket and AWS credentials.',
      '',
      'Create an S3 Bucket:',
      '1. Go to AWS S3 Console:',
      'https://s3.console.aws.amazon.com/s3/buckets',
      '',
      '2. Click "Create bucket"',
      '3. Enter a name (e.g., "docevo-releases")',
      '4. Choose a region (e.g., ap-south-1 for Mumbai)',
      '5. Leave "Block all public access" ON (we use pre-signed URLs)',
      '6. Click "Create bucket"',
      '',
      'Set up AWS credentials:',
      '1. Go to IAM Console → Users → your user → Security credentials',
      'https://console.aws.amazon.com/iam/home#/users',
      '',
      '2. Click "Create access key" → "Command Line Interface"',
      '3. Save the Access Key ID and Secret Access Key',
      '',
      '4. Run this in your terminal:',
      '→ aws configure',
      '→ It will ask for Access Key ID, Secret Key, and Region',
      '',
      'Or set env vars in your shell profile (~/.bashrc):',
      '→ export AWS_ACCESS_KEY_ID=AKIAxxxxxxxxxxxx',
      '→ export AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxx',
      '',
      '! Also install the AWS SDK:',
      '→ cd devo-cli && npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner',
    ]);

    config.s3.bucket = await input('S3 Bucket name:', config.s3.bucket || '');
    log.example('Looks like', 'docevo-releases');
    log.blank();

    config.s3.region = await input('AWS Region:', config.s3.region || 'ap-south-1');
    log.example('Common regions', 'ap-south-1 (Mumbai), us-east-1 (Virginia), eu-west-1 (Ireland)');
    log.blank();

    const expiryDays = await input('Download link expiry (days):', '7');
    config.s3.urlExpiry = parseInt(expiryDays, 10) * 86400;

    log.ok('S3 configured');

  } else {
    log.skip('Skipped — you can set this up later with: devo config init');
  }

  // ── Step 3: Supabase ───────────────────────────────────────
  log.step('Step 3/4: Supabase');
  log.dim('Used to track build records (version, changelog, download URLs) in a database.');
  log.blank();

  const setupDb = await confirm('Configure Supabase?', true);
  if (setupDb) {

    log.guide([
      'You need your Supabase project URL and Service Role Key.',
      '',
      '1. Go to your Supabase project dashboard:',
      'https://supabase.com/dashboard/project/_/settings/api',
      '',
      '2. Find "Project URL" — copy the full URL',
      '→ Looks like: https://abcdefghijk.supabase.co',
      '',
      '3. Scroll down to "Project API keys"',
      '',
      '4. Copy the "service_role" key (NOT the "anon" key)',
      '→ The service_role key has full access — needed for creating tables',
      '→ Starts with: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      '',
      '! The service_role key is SECRET — never expose it in client code or git',
      '',
      'Don\'t have a Supabase project yet?',
      '1. Go to https://supabase.com and sign up (free tier available)',
      '2. Click "New Project"',
      '3. Choose a name, password, and region (ap-south-1 for India)',
      '4. Wait for the project to be ready (~2 min)',
      '5. Then follow the steps above to get the URL and key',
    ]);

    config.supabase.url = await input('Supabase Project URL:', config.supabase.url || '');
    log.example('Looks like', 'https://abcdefghijk.supabase.co');
    log.blank();

    config.supabase.serviceRoleKey = await password('Service Role Key:');
    log.example('Starts with', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
    log.blank();

    // Test connection
    const { startSpinner, stopSpinner } = await import('../ui/spinner.js');
    const supabase = await import('../integrations/supabase.js');

    startSpinner('Testing connection...');
    try {
      await supabase.testConnection(config);
      stopSpinner(true, 'Connected to Supabase');
    } catch (err) {
      stopSpinner(false, 'Connection failed');
      log.warn(`Error: ${err.message}`);
      log.hint('Check that the URL and service_role key are correct.');
      const retry = await confirm('Continue anyway? (you can fix later)', true);
      if (!retry) process.exit(1);
    }

    log.ok('Supabase configured');
    log.hint('Devo will auto-create the "app_builds" table on first ship.');

  } else {
    log.skip('Skipped — you can set this up later with: devo db setup');
  }

  // ── Step 4: Android ────────────────────────────────────────
  log.step('Step 4/4: Android SDK');
  log.dim('Needed for building APKs and connecting to physical devices.');
  log.blank();

  log.guide([
    'Android SDK path:',
    'This is where Android Studio installed the SDK.',
    '',
    'Common locations:',
    '→ Linux:   ~/Android/Sdk',
    '→ macOS:   ~/Library/Android/sdk',
    '→ Windows: C:\\Users\\<you>\\AppData\\Local\\Android\\Sdk',
    '',
    'Not sure? Run in terminal:',
    '→ echo $ANDROID_HOME',
    '',
    'Don\'t have it? Install Android Studio:',
    'https://developer.android.com/studio',
    '',
    'Device Vendor IDs:',
    'Each phone brand has a USB vendor ID used for udev rules on Linux.',
    'To find yours, connect your phone via USB and run:',
    '→ lsusb',
    '',
    'Common vendor IDs:',
    '→ 22d9 = OPPO / Realme / OnePlus',
    '→ 04e8 = Samsung',
    '→ 18d1 = Google Pixel',
    '→ 2717 = Xiaomi',
    '→ 12d1 = Huawei',
    '→ 0bb4 = HTC',
    '→ 22b8 = Motorola',
    '→ 1004 = LG',
    '→ 2a70 = vivo',
  ]);

  config.android.sdkPath = await input('Android SDK path:', config.android.sdkPath);
  log.blank();

  const vendorInput = await input('Device vendor IDs (comma-separated):', config.android.vendorIds.join(','));
  config.android.vendorIds = vendorInput.split(',').map((v) => v.trim()).filter(Boolean);
  log.example('Example', '22d9,04e8 (OPPO + Samsung)');
  log.blank();

  log.ok('Android configured');

  // ── Save ───────────────────────────────────────────────────
  saveConfig(config);
  log.blank();
  log.step('Setup Complete');
  log.ok(`Configuration saved to ${chalk.bold(configFile())}`);
  log.blank();

  // Summary
  log.dim('What\'s configured:');
  log.keyValue('  Google Drive', config.gdrive.clientId ? chalk.green('yes') : chalk.yellow('no'));
  log.keyValue('  S3', config.s3.bucket ? chalk.green('yes') : chalk.yellow('no'));
  log.keyValue('  Supabase', config.supabase.url ? chalk.green('yes') : chalk.yellow('no'));
  log.keyValue('  Android SDK', chalk.green(config.android.sdkPath));
  log.blank();

  log.dim('Next steps:');
  log.info('  devo status              — check project health');
  log.info('  devo run android         — run on device');
  log.info('  devo ship                — build + release');
  log.blank();
}

function printConfig(config) {
  log.blank();
  log.step('Project');
  log.keyValue('  Name', config.project.name);
  log.keyValue('  Package', config.project.package);
  log.keyValue('  Platforms', config.project.platforms.join(', '));

  log.step('Android');
  log.keyValue('  SDK', config.android.sdkPath);
  log.keyValue('  Vendor IDs', config.android.vendorIds.join(', '));

  log.step('Git');
  log.keyValue('  Remote', config.git.remote);
  log.keyValue('  Main branch', config.git.mainBranch);
  log.keyValue('  Branch prefix', config.git.branchPrefix);
  log.keyValue('  Tag prefix', config.git.tagPrefix);

  log.step('Google Drive');
  log.keyValue('  Client ID', config.gdrive.clientId ? mask(config.gdrive.clientId) : chalk.dim('not set'));
  log.keyValue('  Folder ID', config.gdrive.folderId || chalk.dim('not set'));

  log.step('S3');
  log.keyValue('  Bucket', config.s3.bucket || chalk.dim('not set'));
  log.keyValue('  Region', config.s3.region || chalk.dim('not set'));

  log.step('Supabase');
  log.keyValue('  URL', config.supabase.url || chalk.dim('not set'));
  log.keyValue('  Service key', config.supabase.serviceRoleKey ? '••••••••' : chalk.dim('not set'));
  log.keyValue('  Builds table', config.supabase.buildsTable);

  log.step('Builds');
  log.keyValue('  Output dir', config.builds.outputDir);
  log.keyValue('  Name pattern', config.builds.namePattern);

  log.blank();
}

function mask(str) {
  if (!str || str.length < 12) return '••••';
  return str.slice(0, 8) + '••••' + str.slice(-4);
}

function maskSensitive(config) {
  const copy = JSON.parse(JSON.stringify(config));
  if (copy.gdrive.clientSecret) copy.gdrive.clientSecret = '••••••••';
  if (copy.supabase.serviceRoleKey) copy.supabase.serviceRoleKey = '••••••••';
  return copy;
}
