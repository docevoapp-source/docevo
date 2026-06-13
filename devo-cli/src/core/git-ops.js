import simpleGit from 'simple-git';
import { findProjectRoot } from '../utils/paths.js';

function getGit() {
  return simpleGit(findProjectRoot());
}

export async function isClean() {
  const git = getGit();
  const status = await git.status();
  return status.isClean();
}

export async function getStatus() {
  const git = getGit();
  return git.status();
}

export async function getCurrentBranch() {
  const git = getGit();
  const branch = await git.revparse(['--abbrev-ref', 'HEAD']);
  return branch.trim();
}

export async function getCommitSha() {
  const git = getGit();
  const sha = await git.revparse(['HEAD']);
  return sha.trim().slice(0, 8);
}

export async function getFullSha() {
  const git = getGit();
  const sha = await git.revparse(['HEAD']);
  return sha.trim();
}

export async function createBranch(branchName) {
  const git = getGit();
  await git.checkoutLocalBranch(branchName);
  return branchName;
}

export async function commitAll(message) {
  const git = getGit();
  await git.add('.');
  const result = await git.commit(message);
  return result.commit;
}

export async function createTag(tagName, message) {
  const git = getGit();
  await git.addAnnotatedTag(tagName, message || `Release ${tagName}`);
  return tagName;
}

export async function push(remote, branch) {
  const git = getGit();
  await git.push(remote, branch);
}

export async function pushTags(remote) {
  const git = getGit();
  await git.pushTags(remote);
}

export async function getLatestTag() {
  const git = getGit();
  try {
    const tag = await git.raw(['describe', '--tags', '--abbrev=0']);
    return tag.trim();
  } catch {
    return null;
  }
}

export async function getCommitsSince(ref) {
  const git = getGit();
  try {
    const logOpts = ref ? { from: ref, to: 'HEAD' } : { maxCount: 50 };
    const commits = await git.log(logOpts);
    return commits.all.map((c) => ({
      hash: c.hash.slice(0, 8),
      message: c.message,
      date: c.date,
      author: c.author_name,
    }));
  } catch {
    return [];
  }
}

export async function getRemotes() {
  const git = getGit();
  return git.getRemotes(true);
}

export async function getBranchTrackingInfo() {
  const git = getGit();
  const status = await git.status();
  return {
    current: status.current,
    tracking: status.tracking,
    ahead: status.ahead,
    behind: status.behind,
  };
}
