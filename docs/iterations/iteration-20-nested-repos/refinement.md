# Iteration 20: Nested repositories

> **Status: done.** Verified with F5 in a workspace with nested repositories.

Iteration 19 gave every repository in the workspace its own section and session. Discovery still asks git for one repository per workspace folder: `getRepositories()` runs `rev-parse --show-toplevel` in each folder and stops there. A repository cloned inside a folder, or a submodule, never gets a section. VS Code's Source Control view does show them. It finds them with the git extension's own scan, which the user tunes with `git.repositoryScanMaxDepth`, `git.detectSubmodules`, and related settings.

This iteration finds those repositories too. Each gets its own section, session, and panel, exactly like a top-level one.

## Scope

### In scope

- Discovery finds repositories and submodules below each workspace folder.
- The list follows the git extension. ReviewMate shows the repositories Source Control shows, limited to those under a workspace folder, so the user's existing `git.*` scan settings apply to both.
- When the git extension is missing or disabled, discovery works as today: one repository per workspace folder.
- Order is workspace folder order, then nested repositories by path within their folder.
- Repositories that share a basename get distinct names.
- An edit inside a nested repository refreshes that repository only, never its parent.
- A nested repository that the git extension opens or closes is added or removed without a reload.
- The parent's diff does not change. A submodule stays one non-commentable row. An untracked nested repository adds nothing to the parent's untracked files.

### Out of scope

- A filesystem scan of our own, or a ReviewMate setting for scan depth.
- Showing a submodule's own changes inside the parent's panel, or linking the parent's submodule row to the submodule's section.
- Repositories outside every workspace folder that the git extension opened for a single file.
- Remotes other than `origin`. That stays as in iteration 19.

## Design

### Discovery

`getRepositories()` merges two sources:

1. The per-folder `rev-parse --show-toplevel` lookup, as today. It always runs, so a workspace folder's own repository is found even before the git extension has finished its scan.
2. The `vscode.git` API's `repositories`, kept when their root is a workspace folder or lies below one.

Roots are deduped by path. The order and the dedupe live in a pure function that takes the folders, the folder roots, and the git extension's roots, so they can be unit-tested without VS Code.

If the git extension is not active yet, discovery uses the first source alone. The extension's later `onDidOpenRepository` events already trigger a debounced rediscovery, which picks up the nested repositories as they open. Startup therefore shows the top-level repositories first and the nested ones a moment later.

Each nested repository keeps an empty `folders` list. It is reached by path routing through its own root, so it needs no folder mapping.

### Naming

A repository's name is the basename of its root. When two discovered repositories share a basename, each of them is named by its path relative to the workspace folder that contains it, such as `packages/a/lib` and `packages/b/lib`. A workspace folder's own repository keeps its basename unless it collides too. Naming is a pure function over the full list, so a name can change when a colliding repository appears or goes away. The name is used in section labels, panel titles, poll notifications, `list_repos`, and the `repo:` PR filter.

Reviews and prefs are keyed by `repoRoot`, so a name change moves nothing.

### Routing and lifecycle

`repoForPath()` already picks the longest root that contains a path. A file inside a nested repository routes to that repository, and the parent never sees it. A git state event from a nested repository routes the same way. Today the watcher drops those events because no session contains them.

Opening and closing repositories reuses iteration 19's lifecycle. A closed nested repository stops polling and its panel closes. Its reviews and prefs stay stored, so it is restored when it opens again.

### Parent diff

A submodule's pointer change already normalizes to an `unsupported` row with a note. That stays.

An untracked nested repository is listed by `git ls-files --others` as one directory entry with a trailing slash, such as `inner/`. The per-file diff on that entry prints nothing today, so it is dropped already. The untracked synthesis skips entries that end in a slash explicitly, so it neither relies on that behavior nor spends a git call on them.

### MCP

`repo` matching already accepts a name, a folder name, or a full path. It also accepts the folder-relative path, so both forms of a disambiguated name work. `list_repos` shows the new names. Nothing else changes.

## Acceptance criteria

- [x] A workspace with no nested repositories looks and behaves exactly as before.
- [x] A repository below a workspace folder, within `git.repositoryScanMaxDepth`, gets its own section, session, and panel in every view.
- [x] Submodules get sections when `git.detectSubmodules` is on, and none when it is off.
- [x] With the git extension disabled, discovery finds one repository per workspace folder, as today.
- [x] Discovery order and dedupe are a pure function. _(Unit-tested: folder order, nested order by path, a root found by both sources, a git extension root outside every folder.)_
- [x] Two repositories with the same basename get distinct names, and MCP `repo` accepts the name and the relative path. _(Unit-tested.)_
- [x] An edit inside a nested repository refreshes only that repository. A branch switch in it refreshes only that repository.
- [x] Opening or closing a nested repository in Source Control updates every view without a reload. A closed one stops polling and its panel closes.
- [x] A parent with an untracked nested repository diffs normally and lists none of the nested repository's files. A submodule change in the parent still shows as one non-commentable row.
- [x] Docs: `docs/spec.md` row 20 links this refinement and the §8 status line is current. `docs/protocol.md` notes the naming rule. ADR-0012 has an addendum on discovery through the git extension. `README.md` and the MCP section of `CLAUDE.md` mention nested repositories.
- [x] The gates pass: `format:check`, `lint`, `typecheck`, `test`, `build`, `package`.
