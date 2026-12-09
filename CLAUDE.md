# ReviewMate

A VS Code extension that renders the local git diff as a PR-style review and exports it for a coding agent. The vision, invariants, and architecture live in [docs/spec.md](docs/spec.md) (the source of truth) and [docs/protocol.md](docs/protocol.md) — read those before changing behavior.

## How work is structured

Work proceeds **one iteration at a time** — never open two at once. Rhythm: **refine → implement → verify**.

- **[docs/spec.md](docs/spec.md)** holds the scope, invariants, and iteration roadmap.
- Each iteration lives in `docs/iterations/iteration-N-*/`:
  - **`refinement.md`** — written _before_ coding: scope in/out, design, and **acceptance criteria up front**. This is the gate to agree on before implementing.
  - Tick the acceptance criteria **in place** as the verification record once built.
  - **`notes.md`** — only for real deviations from the refinement or non-obvious decisions; skip it otherwise.
- Contestable cross-cutting decisions become ADRs in `docs/decisions/`.

## Conventions

- **No doc references in code.** Comments never cite iterations, decisions, ADRs, spec sections, or doc paths — describe behavior in its own terms. Keep those references in `docs/`.
- **Conventional Commits**, enforced. `main` is protected: branch, open a PR, and it is **squash-merged** with the **PR title** as the commit subject (so the title must be conventional).
- Don't commit or push without an explicit go-ahead.
- Gates must pass before pushing (CI runs the same): `pnpm run format:check`, `lint`, `typecheck`, `test`, `build`, `package`. Setup and the F5 dev loop are in [CONTRIBUTING.md](CONTRIBUTING.md).

## MCP integration (participating in a review as an agent)

ReviewMate can run a local MCP server so you can take part in a review. Set it up with the **"ReviewMate: Set up MCP"** command. It prompts for a port and whether to autostart, then writes the connection details to an mcp.json in the extension's per-workspace storage (open it anytime with **Open MCP Config**), with ready-to-run connect commands for Claude Code and other MCP clients (it is a standard MCP server, not tool-specific). Afterwards **Start MCP Server** / **Stop MCP Server** control it, and `agenticReview.mcp.autoStart` runs it on launch. The server is **localhost-only** (`127.0.0.1`, bearer-token).

Once connected, these tools are available. In a workspace with several repositories, including repositories and submodules nested inside a workspace folder, every tool except `list_repos` takes an optional `repo` (a name or path from `list_repos`, or the end of that path such as `packages/lib`). A tool that changes the review (`post_comment`, `reply`, `resolve`, `react`, `edit_comment`, `delete_comment`) requires `repo` when several repositories are open. A read without it acts on the only repository, else the one whose review panel the human focused last, and otherwise errors with the list.

- `list_repos` — the repositories open in the workspace, the diff each shows, and which one is the default.
- `get_diff` — the diff under review as annotated patch text: each line is `<sign> <lineNo> | <code>` (`+` added, `-` removed, space context). To comment, use the shown line number with `side: "old"` for `-` lines and `side: "new"` for `+`/context lines. **Only lines shown here are commentable** (changed lines and their context); others are rejected. On a pull request the patch is preceded by the request itself: number, title, state, base and head, description, and commits.
- `get_active_review` — the review you are participating in, with every thread and comment id. `get_review` / `list_reviews` read a named review or list them all.
- `post_comment` — add a comment on a line or range (`side` "new" for added/context lines, "old" for removed), optionally with a `suggestion`. Omit `startLine` and `side` to comment on the whole file (no `suggestion` there).
- `reply` / `resolve` — respond in a thread or resolve/reopen it.
- `react` — toggle an emoji reaction (👍 👎 👀 ❤️ 🎉) on any comment, addressed by thread id and comment id.
- `edit_comment` / `delete_comment` — revise or withdraw a comment, addressed by its thread id and comment id (both shown by `get_active_review`). On a pull request your own comments and the human reviewer's qualify, never a third party's; on a local review any comment does. Deleting a thread's first comment removes the thread.

Comments you post are authored as the human and marked **"via MCP"**, in the review UI and in `get_active_review` output. They anchor the same way as the human's. When the human submits the review, your comments post under the human's account and keep the "via MCP" mark, so you can find them and edit or delete them for a second Submit. You never apply suggestions to files through ReviewMate. Make the changes by editing files yourself.
