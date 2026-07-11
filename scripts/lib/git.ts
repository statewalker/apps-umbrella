import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import { promisify } from "node:util";

const exec = promisify(execFile);

/**
 * Run a git command and return stdout.
 */
export async function git(
  args: string[],
  opts?: { cwd?: string },
): Promise<string> {
  const { stdout } = await exec("git", args, {
    cwd: opts?.cwd,
    maxBuffer: 10 * 1024 * 1024,
  });
  return stdout.trim();
}

/**
 * Check if a path exists on disk.
 */
export async function pathExists(p: string): Promise<boolean> {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clone a repository into the given path.
 */
export async function cloneRepo(url: string, repoPath: string): Promise<void> {
  await git(["clone", url, repoPath]);
}

/**
 * Fetch latest from origin (branches + tags, prune stale).
 */
export async function fetchRepo(repoPath: string): Promise<void> {
  await git(["fetch", "--prune", "--tags", "origin"], { cwd: repoPath });
}

/**
 * Checkout a ref in a repository.
 *
 * For branches: creates/resets a local tracking branch via -B.
 * For tags or other refs: detached HEAD.
 */
export async function checkoutRef(
  repoPath: string,
  ref: string,
): Promise<void> {
  if (await isRemoteBranch(repoPath, ref)) {
    await git(["checkout", "-B", ref, `origin/${ref}`], { cwd: repoPath });
  } else {
    await git(["checkout", "--detach", ref], { cwd: repoPath });
  }
}

/**
 * Check if a ref is a remote branch.
 */
async function isRemoteBranch(repoPath: string, ref: string): Promise<boolean> {
  try {
    await git(["rev-parse", "--verify", `refs/remotes/origin/${ref}`], {
      cwd: repoPath,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get the current HEAD ref name.
 * Returns branch name if on a branch, or short SHA if detached.
 */
export async function getCurrentRef(repoPath: string): Promise<string> {
  try {
    return await git(["symbolic-ref", "--short", "HEAD"], { cwd: repoPath });
  } catch {
    return git(["rev-parse", "--short", "HEAD"], { cwd: repoPath });
  }
}

/**
 * Check if the repo has uncommitted changes (staged or unstaged).
 */
export async function isDirty(repoPath: string): Promise<boolean> {
  const status = await git(["status", "--porcelain"], { cwd: repoPath });
  return status.length > 0;
}

/**
 * Get ahead/behind counts relative to the remote tracking branch.
 * Returns { ahead: 0, behind: 0 } if no upstream is set (e.g., detached HEAD).
 */
export async function getAheadBehind(
  repoPath: string,
): Promise<{ ahead: number; behind: number }> {
  try {
    const result = await git(
      ["rev-list", "--left-right", "--count", "HEAD...@{upstream}"],
      { cwd: repoPath },
    );
    const [ahead, behind] = result.split("\t").map(Number);
    return { ahead, behind };
  } catch {
    return { ahead: 0, behind: 0 };
  }
}
