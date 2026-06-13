import { existsSync, readFileSync } from 'fs';
import chalk from 'chalk';
import { log } from '../ui/logger.js';
import { showBanner } from '../ui/banner.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';
import { input, password } from '../ui/prompts.js';
import { loadConfig, saveConfig } from '../utils/config.js';
import { projectPath } from '../utils/paths.js';
import { run } from '../utils/shell.js';
import * as supabase from '../integrations/supabase.js';

export function registerDbCommand(program) {
  const cmd = program
    .command('db')
    .description('Database operations (Supabase)');

  cmd
    .command('setup')
    .description('Connect and verify Supabase')
    .action(async () => {
      try {
        await dbSetup();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('status')
    .description('Show database connection status')
    .action(async () => {
      try {
        await dbStatus();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('migrate')
    .description('Run pending migrations')
    .option('--file <path>', 'Run specific SQL file')
    .action(async (options) => {
      try {
        await dbMigrate(options);
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });

  cmd
    .command('seed')
    .description('Seed development data')
    .action(async () => {
      try {
        await dbSeed();
      } catch (err) {
        log.error(err.message);
        process.exit(1);
      }
    });
}

async function dbSetup() {
  showBanner('Database Setup');
  const config = loadConfig();

  // Try to auto-detect from .env
  let url = config.supabase.url;
  let key = config.supabase.serviceRoleKey;

  if (!url) {
    const envPath = projectPath('.env');
    if (existsSync(envPath)) {
      const envContent = readFileSync(envPath, 'utf-8');
      const urlMatch = envContent.match(/SUPABASE_URL=(.+)/);
      if (urlMatch) {
        url = urlMatch[1].trim();
        log.ok(`Auto-detected Supabase URL from .env`);
      }
    }
  }

  log.step('Supabase Connection');
  log.dim('Connect to your Supabase project to track build records.');

  log.guide([
    'Where to find your Supabase credentials:',
    '',
    '1. Go to your Supabase dashboard:',
    'https://supabase.com/dashboard/project/_/settings/api',
    '',
    '2. "Project URL" is at the top of the page',
    '→ Looks like: https://abcdefghijk.supabase.co',
    '',
    '3. "Service Role Key" is under "Project API keys"',
    '→ Click "Reveal" next to service_role',
    '→ Starts with: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    '',
    '! Use service_role key (NOT the anon key)',
    '! service_role bypasses Row Level Security — needed for table creation',
    '',
    'Don\'t have a project? Create one free at:',
    'https://supabase.com/dashboard/new',
  ]);

  url = await input('Supabase Project URL:', url || '');
  if (!url) {
    log.error('URL is required');
    process.exit(1);
  }
  if (!url.includes('supabase.co')) {
    log.warn('URL does not look like a Supabase URL. Expected: https://xxxxx.supabase.co');
    const proceed = await (await import('../ui/prompts.js')).confirm('Continue anyway?', false);
    if (!proceed) process.exit(1);
  }
  log.blank();

  key = await password('Service Role Key:');
  if (!key) {
    log.error('Service role key is required');
    process.exit(1);
  }
  if (!key.startsWith('eyJ')) {
    log.warn('Key does not look like a JWT. Supabase keys start with "eyJ..."');
  }

  config.supabase.url = url;
  config.supabase.serviceRoleKey = key;

  // Test connection
  log.blank();
  startSpinner('Testing connection...');
  try {
    await supabase.testConnection(config);
    stopSpinner(true, 'Connected to Supabase');
  } catch (err) {
    stopSpinner(false, 'Connection failed');
    log.error(err.message);
    log.blank();
    log.dim('Common fixes:');
    log.info('  - Check that the URL is correct (no trailing slash)');
    log.info('  - Check that you used the service_role key, not the anon key');
    log.info('  - Check that the project is not paused (Supabase pauses inactive free projects)');
    log.blank();
    process.exit(1);
  }

  // Check table count
  const tableCount = await supabase.getTableCount(config);
  if (tableCount !== null) {
    log.ok(`Found ${tableCount} tables in your database`);
  }

  // Ensure builds table
  log.step('Build tracking table');
  log.dim(`Devo stores build records in a "${config.supabase.buildsTable}" table.`);
  await supabase.ensureBuildsTable(config);
  log.ok(`Table '${config.supabase.buildsTable}' is ready`);

  // Save
  saveConfig(config);
  log.blank();
  log.ok('Configuration saved to .devo.json');
  log.blank();
  log.dim('Next: Run "devo db status" to verify anytime.');
  log.blank();
}

async function dbStatus() {
  showBanner('Database Status');
  const config = loadConfig();

  if (!supabase.isConfigured(config)) {
    log.error('Supabase not configured. Run: devo db setup');
    process.exit(1);
  }

  startSpinner('Checking connection...');
  try {
    await supabase.testConnection(config);
    stopSpinner(true, 'Connected');
  } catch (err) {
    stopSpinner(false, 'Not connected');
    log.error(err.message);
    process.exit(1);
  }

  log.blank();
  log.keyValue('URL', config.supabase.url);
  log.keyValue('Builds table', config.supabase.buildsTable);

  const tableCount = await supabase.getTableCount(config);
  if (tableCount !== null) {
    log.keyValue('Tables', String(tableCount));
  }

  // Recent builds
  const builds = await supabase.getBuilds(config, 5);
  if (builds.length > 0) {
    log.blank();
    log.step('Recent builds');
    for (const b of builds) {
      const date = new Date(b.built_at).toLocaleDateString();
      log.ok(`v${b.version} (${b.platform}) — ${date}`);
    }
  }

  log.blank();
}

async function dbMigrate(options) {
  showBanner('Run Migrations');
  const config = loadConfig();

  if (!supabase.isConfigured(config)) {
    log.error('Supabase not configured. Run: devo db setup');
    process.exit(1);
  }

  if (options.file) {
    if (!existsSync(options.file)) {
      log.error(`File not found: ${options.file}`);
      process.exit(1);
    }
    log.step(`Running: ${options.file}`);
    const sql = readFileSync(options.file, 'utf-8');
    const sb = supabase.getClient(config);
    const { error } = await sb.rpc('exec_sql', { sql });
    if (error) {
      log.error(`Migration failed: ${error.message}`);
      process.exit(1);
    }
    log.ok('Migration complete');
  } else {
    // Look for migration files
    const migrationsDir = projectPath('backend', 'phase2', 'schema');
    if (!existsSync(migrationsDir)) {
      log.error(`No migrations directory found at ${migrationsDir}`);
      process.exit(1);
    }

    log.step('Available schema files');
    const { readdirSync } = await import('fs');
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const f of files) {
      log.info(`  ${f}`);
    }
    log.blank();
    log.info('Run a specific file: devo db migrate --file backend/phase2/schema/99-full-schema.sql');
  }

  log.blank();
}

async function dbSeed() {
  showBanner('Seed Data');
  const config = loadConfig();

  if (!supabase.isConfigured(config)) {
    log.error('Supabase not configured. Run: devo db setup');
    process.exit(1);
  }

  const seedFile = projectPath('backend', 'phase2', 'seed', '99-seed-all.sql');
  if (!existsSync(seedFile)) {
    log.error(`Seed file not found: ${seedFile}`);
    process.exit(1);
  }

  log.step('Running seed data');
  startSpinner('Seeding...');

  const sql = readFileSync(seedFile, 'utf-8');
  const sb = supabase.getClient(config);
  const { error } = await sb.rpc('exec_sql', { sql });

  if (error) {
    stopSpinner(false, 'Seed failed');
    log.error(error.message);
    process.exit(1);
  }

  stopSpinner(true, 'Seed data applied');
  log.blank();
}
