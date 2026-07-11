import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { loadConfig } from "./lib/config.ts";
import { checkoutRef, cloneRepo, pathExists } from "./lib/git.ts";
import { log } from "./lib/log.ts";

const ROOT = resolve(import.meta.dirname, "..");

async function init() {
  const config = await loadConfig(ROOT);

  const { repos } = config;
  log.header(`Initializing ${repos.length} repositories...`);

  // Process repos sequentially to avoid SSH connection limits.
  for (const entry of repos) {
    const repoPath = resolve(ROOT, entry.path);

    log.step(entry.path, `@ ${entry.ref}`);

    // Ensure parent directory exists (e.g., packages/ or apps/)
    const repoParent = resolve(repoPath, "..");
    await mkdir(repoParent, { recursive: true });

    if (!(await pathExists(repoPath))) {
      // Clone and checkout the desired ref
      log.info(`Cloning: ${entry.url}`);
      await cloneRepo(entry.url, repoPath);
      await checkoutRef(repoPath, entry.ref);
      log.ok("Done");
    } else {
      log.warn("Repository already exists, skipping (use sync to update)");
    }
  }

  log.header("Installing dependencies for cloned packages...");
  // Strip npm/pnpm lifecycle env vars so pnpm doesn't think it's running
  // recursively inside another install (this script runs from preinstall).
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([k]) => !k.startsWith("npm_") && !k.startsWith("PNPM_"),
    ),
  );
  await new Promise<void>((ok, fail) => {
    const child = spawn("pnpm", ["install", "--ignore-scripts"], {
      cwd: ROOT,
      env,
      stdio: "inherit",
    });
    child.on("close", (code: number | null) =>
      code === 0 ? ok() : fail(new Error(`pnpm install exited with ${code}`)),
    );
    child.on("error", fail);
  });

  log.header("Initialization complete.");
}

init().catch((err) => {
  log.error(err.message);
  process.exit(1);
});
