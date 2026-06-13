import { execaCommand, execa } from 'execa';

export async function run(command, opts = {}) {
  const { stdout } = await execaCommand(command, {
    cwd: opts.cwd || process.cwd(),
    env: { ...process.env, ...opts.env },
    timeout: opts.timeout || 0,
    reject: opts.reject !== false,
  });
  return stdout.trim();
}

export async function runBin(bin, args = [], opts = {}) {
  const { stdout } = await execa(bin, args, {
    cwd: opts.cwd || process.cwd(),
    env: { ...process.env, ...opts.env },
    timeout: opts.timeout || 0,
    reject: opts.reject !== false,
  });
  return stdout.trim();
}

export async function stream(command, args = [], opts = {}) {
  const proc = execa(command, args, {
    cwd: opts.cwd || process.cwd(),
    env: { ...process.env, ...opts.env },
    stdio: 'inherit',
    reject: opts.reject !== false,
  });
  return proc;
}

export async function runSudo(command) {
  return execa('sudo', ['bash', '-c', command], { stdio: 'inherit' });
}

export async function commandExists(cmd) {
  try {
    await execaCommand(`which ${cmd}`);
    return true;
  } catch {
    return false;
  }
}
