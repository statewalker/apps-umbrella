import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { loadConfig } from "./lib/config.ts";
import {
  checkoutRef,
  fetchRepo,
  getCurrentRef,
  isDirty,
  pathExists,
} from "./lib/git.ts";
import { log } from "./lib/log.ts";

const ROOT = resolve(import.meta.dirname, "..");

async function checkout() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      force: { type: "boolean", short: "f", default: false },
    },
  });

  if (positionals.length < 2) {
    console.log("Usage: npx tsx scripts/checkout.ts <path> <ref>");
    console.log(
      "       npx tsx scripts/checkout.ts packages/statewalker-fsm v2.0.0",
    );
    console.log(
      "       npx tsx scripts/checkout.ts packages/statewalker-fsm feature/x",
    );
    console.log("\nFlags:");
    console.log("  -f, --force   Switch even if repo is dirty");
    process.exit(1);
  }

  const [targetPath, targetRef] = positionals;
  const config = await loadConfig(ROOT);

  const entry = config.repos.find((e) => e.path === targetPath);
  if (!entry) {
    log.error(`Unknown repo path: "${targetPath}"`);
    log.info(
      `Available:\n${config.repos.map((e) => `  ${e.path}`).join("\n")}`,
    );
    process.exit(1);
  }

  const repoPath = resolve(ROOT, entry.path);

  if (!(await pathExists(repoPath))) {
    log.error("Repository not found. Run 'pnpm run repo:init' first.");
    process.exit(1);
  }

  // Fetch latest
  await fetchRepo(repoPath);

  const dirty = await isDirty(repoPath);
  if (dirty && !values.force) {
    log.error(
      "Repository has uncommitted changes. Commit, stash, or use --force.",
    );
    process.exit(1);
  }

  const currentRef = await getCurrentRef(repoPath);
  log.info(`Switching ${entry.path}: ${currentRef} \u2192 ${targetRef}`);

  await checkoutRef(repoPath, targetRef);
  log.ok(`${entry.path} now at ${targetRef}`);
}

checkout().catch((err) => {
  log.error(err.message);
  process.exit(1);
});
