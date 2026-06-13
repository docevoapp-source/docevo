import chalk from 'chalk';

export function showBanner(subtitle = '') {
  const title = 'Devo';
  const line = subtitle ? `${title}  ·  ${subtitle}` : title;
  const width = Math.max(line.length + 6, 36);
  const pad = ' '.repeat(Math.max(0, width - line.length - 4));

  console.log('');
  console.log(chalk.bold.blue(`  ╔${'═'.repeat(width)}╗`));
  console.log(chalk.bold.blue(`  ║`) + `  ${chalk.bold(line)}${pad}` + chalk.bold.blue(`║`));
  console.log(chalk.bold.blue(`  ╚${'═'.repeat(width)}╝`));
}

export function showResult(lines) {
  const maxLen = Math.max(...lines.map((l) => stripAnsi(l).length));
  const width = Math.max(maxLen + 4, 40);

  console.log('');
  console.log(chalk.bold.green(`  ╔${'═'.repeat(width)}╗`));
  for (const line of lines) {
    const stripped = stripAnsi(line);
    const pad = ' '.repeat(Math.max(0, width - stripped.length - 4));
    console.log(chalk.bold.green(`  ║`) + `  ${line}${pad}` + chalk.bold.green(`║`));
  }
  console.log(chalk.bold.green(`  ╚${'═'.repeat(width)}╝`));
  console.log('');
}

function stripAnsi(str) {
  return str.replace(/\[[0-9;]*m/g, '');
}
