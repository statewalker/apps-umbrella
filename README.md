# apps-umbrella

A **minimal parent** for building the StateWalker **chat** and **wiki** apps. It checks
out only the repos those two apps need (pinned to exact SHAs, cloned over public HTTPS),
installs, builds, and dev-runs them — nothing else.

It is a trimmed cousin of the full `statewalker/umbrella`: no rename codemod, no
history-import, no catalog sync/validation, no github-project or architecture-doc tooling.

## What it builds

| App | Package | Dev |
| --- | --- | --- |
| Chat | `@statewalker/chat-mini-app` | `:3460` |
| Wiki | `@statewalker/wiki-viewer-app` | Vite default `:5173` |

## Checked-out repos (`repos.json`, SHA-pinned, HTTPS)

- [`statewalker/sandclaw`](https://github.com/statewalker/sandclaw) — the two apps + `app-shell` + chat fragments
- `statewalker/statewalker-shared`, `statewalker/statewalker-workbench`,
  `statewalker/statewalker-indexer`, `statewalker/statewalker-content`,
  `statewalker/webrun-files` — the dependency layers

`@statewalker/fsm` is consumed from npm (not checked out).

## Use

```sh
git clone https://github.com/statewalker/apps-umbrella.git
cd apps-umbrella
pnpm install                 # preinstall runs scripts/init.ts: clones each pinned repo over HTTPS + checks out its SHA
pnpm build                   # build every package + both apps
pnpm --filter @statewalker/chat-mini-app dev     # chat  -> http://localhost:3460
pnpm --filter @statewalker/wiki-viewer-app dev   # wiki  -> http://localhost:5173
```

No SSH key is required — every repo clones over HTTPS.

## Bumping a pinned repo

To move one sub-repo to a newer commit:

1. Edit its SHA in [`repos.json`](repos.json) (this governs future fresh clones).
2. Re-sync the existing working copy:
   ```sh
   pnpm repo:checkout workspaces/<name> <new-sha>
   ```
   Re-running `init` will **not** move an already-cloned repo — use `repo:checkout`.

## License

MIT.
