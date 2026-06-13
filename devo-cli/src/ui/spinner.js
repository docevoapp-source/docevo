import ora from 'ora';

let current = null;

export function startSpinner(text) {
  stopSpinner();
  current = ora({ text, indent: 2 }).start();
  return current;
}

export function stopSpinner(success, text) {
  if (!current) return;
  if (success === true) current.succeed(text || current.text);
  else if (success === false) current.fail(text || current.text);
  else current.stop();
  current = null;
}

export function updateSpinner(text) {
  if (current) current.text = text;
}
