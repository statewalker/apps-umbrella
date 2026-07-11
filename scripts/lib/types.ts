export interface RepoEntry {
  /** Git remote URL (SSH or HTTPS) */
  url: string;
  /** Local path relative to umbrella root (e.g., "packages/statewalker-fsm") */
  path: string;
  /** Git ref to checkout: branch name, tag, or SHA */
  ref: string;
}

/** Parsed config returned by loadConfig */
export interface ReposConfig {
  repos: RepoEntry[];
}

export interface RepoStatus {
  entry: RepoEntry;
  /** Whether the repo exists on disk */
  repoExists: boolean;
  /** Current HEAD ref in the repo (branch name, tag, or SHA) */
  currentRef: string | null;
  /** Expected ref from config */
  expectedRef: string;
  /** Whether the repo has uncommitted changes */
  dirty: boolean;
  /** Commits ahead of remote */
  ahead: number;
  /** Commits behind remote */
  behind: number;
}
