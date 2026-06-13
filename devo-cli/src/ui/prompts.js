import {
  confirm as askConfirm,
  input as askInput,
  select as askSelect,
  password as askPassword,
} from '@inquirer/prompts';

export async function confirm(message, defaultValue = true) {
  return askConfirm({ message, default: defaultValue });
}

export async function input(message, defaultValue = '') {
  return askInput({ message, default: defaultValue });
}

export async function select(message, choices) {
  return askSelect({ message, choices });
}

export async function password(message) {
  return askPassword({ message, mask: '*' });
}
