import chalk from 'chalk';

const PREFIX = '  ';

export const log = {
  step(msg) {
    console.log(`\n${PREFIX}${chalk.bold.blue('▸')}  ${chalk.bold(msg)}`);
  },

  ok(msg) {
    console.log(`${PREFIX}${chalk.green('✓')}  ${msg}`);
  },

  skip(msg) {
    console.log(`${PREFIX}${chalk.yellow('○')}  ${chalk.dim(msg)}`);
  },

  warn(msg) {
    console.log(`${PREFIX}${chalk.yellow('⚠')}  ${msg}`);
  },

  error(msg) {
    console.error(`\n${PREFIX}${chalk.red('✗')}  ${chalk.bold(msg)}\n`);
  },

  info(msg) {
    console.log(`${PREFIX}${chalk.dim(msg)}`);
  },

  dim(msg) {
    console.log(`${PREFIX}${chalk.dim(msg)}`);
  },

  blank() {
    console.log('');
  },

  table(rows) {
    const maxKeyLen = Math.max(...rows.map(([k]) => k.length));
    for (const [key, value] of rows) {
      console.log(`${PREFIX}${chalk.dim(key.padEnd(maxKeyLen + 2))}${value}`);
    }
  },

  keyValue(key, value) {
    console.log(`${PREFIX}${chalk.dim(key + ':')} ${value}`);
  },

  json(obj) {
    console.log(JSON.stringify(obj, null, 2));
  },

  guide(lines) {
    console.log('');
    console.log(`${PREFIX}${chalk.bgBlue.white.bold(' HOW TO GET THIS ')}`);
    console.log(`${PREFIX}${chalk.blue('│')}`);
    for (const line of lines) {
      if (line === '') {
        console.log(`${PREFIX}${chalk.blue('│')}`);
      } else if (line.startsWith('http')) {
        console.log(`${PREFIX}${chalk.blue('│')}  ${chalk.cyan.underline(line)}`);
      } else if (/^\d+\./.test(line)) {
        console.log(`${PREFIX}${chalk.blue('│')}  ${chalk.white(line)}`);
      } else if (line.startsWith('→')) {
        console.log(`${PREFIX}${chalk.blue('│')}  ${chalk.yellow(line)}`);
      } else if (line.startsWith('!')) {
        console.log(`${PREFIX}${chalk.blue('│')}  ${chalk.red.bold(line.slice(1).trim())}`);
      } else {
        console.log(`${PREFIX}${chalk.blue('│')}  ${chalk.dim(line)}`);
      }
    }
    console.log(`${PREFIX}${chalk.blue('│')}`);
    console.log(`${PREFIX}${chalk.blue('└──────────────────')}`);
    console.log('');
  },

  hint(msg) {
    console.log(`${PREFIX}${chalk.blue('ℹ')}  ${chalk.dim(msg)}`);
  },

  example(label, value) {
    console.log(`${PREFIX}   ${chalk.dim(label + ':')} ${chalk.yellow(value)}`);
  },
};
