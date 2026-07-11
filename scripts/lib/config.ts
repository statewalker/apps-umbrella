import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { RepoEntry, ReposConfig } from "./types.ts";

const CONFIG_FILE = "repos.json";

export async function loadConfig(
  rootDir: string,
  defaultRef: string = "main",
): Promise<ReposConfig> {
  const configPath = resolve(rootDir, CONFIG_FILE);
  const raw = await readFile(configPath, "utf-8");
  const json: Record<string, string> = JSON.parse(raw);

  const entries = Object.entries(json);
  if (entries.length === 0) {
    throw new Error(`No repos defined in ${CONFIG_FILE}`);
  }

  const repos: RepoEntry[] = entries.map(([path, value]) => {
    const hashIdx = value.lastIndexOf("#");
    if (hashIdx === -1) {
      return { path, url: value, ref: defaultRef };
    }
    return {
      path,
      url: value.slice(0, hashIdx),
      ref: value.slice(hashIdx + 1) || defaultRef,
    };
  });

  return { repos };
}
