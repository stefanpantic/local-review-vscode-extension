# ReviewMate — Protocol & Core Data Model

> **Living document.** The contract shared across the extension host and the webview. Defined up front (so no iteration silently breaks it) but **implemented incrementally** — each type/message is tagged with the iteration that introduces it. When the contract changes, update this file in the same change.

These types are the _specification_. `src/protocol/messages.ts` and `src/model/*.ts` must stay in sync. `src/protocol/messages.ts` must be **dependency-free** (imported by both the node and browser bundles).

---

## 1. Diff sources & sides

```ts
// Which diff the reviewer is looking at. A VIEW FILTER, not a storage key (see §5).
type DiffSource =
  | 'worktree-vs-head' // all uncommitted changes vs HEAD (default)   [it.1]
  | 'unstaged' // git diff                                     [it.2]
  | 'staged' // git diff --cached                            [it.2]
  | 'vs-base' // git diff <baseRef>...HEAD                    [it.2]
  | 'pr'; // git diff baseSha...headSha of a fetched PR      [it.11]

// A remote pull/merge request under review (provider-neutral). Present on ReviewDiff when source === 'pr'.
// The head is fetched into a hidden ref and the base into the object store; the working tree is untouched.
interface PrRef {
  provider: string; // e.g. 'github'
  number: number;
  baseSha: string; // three-dot diff base
  headSha: string; // reviewed head commit
  baseRef?: string; // base branch name (display)
  headRef?: string; // head branch name (display)
}

// Which version of the file a row / comment belongs to.
type Side = 'old' | 'new'; // old = base/left, new = head/right

// Diff rendering mode.  [it.3]
type ViewMode = 'unified' | 'split';
```

## 2. Normalized diff model `[it.1]`

Produced by the `git` module. **All** git edge cases are normalized here.

```ts
type FileStatus =
  | 'added'
  | 'modified'
  | 'deleted'
  | 'renamed'
  | 'binary' // any binary change — non-commentable
  | 'unsupported'; // submodule, mode-only change, copy, etc. — non-commentable; specifics in `note`

interface ReviewDiff {
  repoRoot: string;
  source: DiffSource;
  baseRef?: string; // set when source === 'vs-base'
  headSha: string | null; // null on unborn HEAD (fresh repo, no commits)
  files: FileDiff[];
  generatedAt: string; // ISO timestamp, stamped by the host
  pr?: PrRef; // [it.11] set when source === 'pr'
  // Fingerprint of the content above (source, refs, shas, files), stamped by the host once the file list is
  // final. Excludes `generatedAt`, so a re-diff that found no change fingerprints the same. Equal fingerprints
  // mean the diff renders identically and the webview keeps the view it already built; absent means
  // "assume it changed".
  contentId?: string;
}

interface FileDiff {
  status: FileStatus;
  path: string; // new path (post-rename); for 'deleted', the removed path
  oldPath?: string; // present for 'renamed'
  isCommentable: boolean; // false for 'binary' / 'unsupported'
  additions: number;
  deletions: number;
  hunks: Hunk[]; // empty for binary/unsupported
  note?: string; // e.g. "Binary file", "Submodule abc→def", "mode 100644→100755", "copied from X"
}

interface Hunk {
  header: string; // the literal "@@ -a,b +c,d @@ ..." line
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  rows: DiffRow[];
}

type DiffRowType = 'context' | 'add' | 'del';

interface DiffRow {
  type: DiffRowType;
  oldLineNo: number | null; // null for pure additions
  newLineNo: number | null; // null for pure deletions
  text: string; // line content WITHOUT the +/-/space prefix
}

// getState / stateChanged carry a top-level state plus the diff when state === 'ok'.
type ReviewState = 'ok' | 'no-repo' | 'unborn-head' | 'no-changes' | 'error';
interface DiffResult {
  state: ReviewState;
  repoRoot?: string;
  diff?: ReviewDiff;
  message?: string; // for 'error'
}

// Snapshot the webview renders from (getState response / stateChanged event) — it.2.
interface ReviewStatePayload {
  result: DiffResult;
  repoRoot?: string; // [it.19] the repository this panel reviews (absent only in the webview's own error fallback)
  repo?: RepoInfo; // [it.19] its name, HEAD, and branch. Replaces the old `repos` list.
  multiRepo?: boolean; // [it.19] the workspace holds several repositories
  source: DiffSource;
  baseRef?: string;
  viewed: Record<string, boolean>; // filePath -> viewed, for this repo+source
  viewMode: ViewMode; // [it.3]
  whitespace: boolean; // [it.3] hide whitespace (git diff -w)
  wrap: boolean; // [#21] wrap long lines instead of scrolling horizontally
  threads: CommentThread[]; // [it.4] active review, re-anchored against the current diff
  pr?: PrDisplay; // [it.11] the PR under review (source === 'pr'): title, state, author, url, description
  pending?: PendingSummary; // [it.12] staged, not-yet-submitted changes on the PR review
  headStale?: boolean; // [it.12] the PR advanced upstream; show a Refresh banner (never auto-applied)
  sync?: SyncState; // [it.13] live sync health for the PR panel
  viewer?: string; // [it.12] current identity (GitHub login or git user.name); who "your" comments belong to
  config: { largeFileThreshold: number };
}

// [it.13] How the open PR's live sync is doing, for the panel's sync control and banners.
interface SyncState {
  incoming?: number; // upstream comments the poll brought in since the last explicit sync
  paused?: boolean; // the poll has failed repeatedly (offline, rate-limited); the view may be stale
  lastSyncedAt?: string; // ISO
}

// [it.11] Display metadata for the PR under review (from the remote review's stored request).
interface PrDisplay {
  number?: number;
  title?: string;
  author?: string; // login
  state?: string; // 'open' | 'closed' | 'merged'
  isDraft?: boolean; // [it.12] draft PR: render a Draft badge instead of the Open one
  url?: string;
  body?: string; // description (markdown); empty string when there is none
}

// [it.12] The staged change set on a remote review, tallied for the pending indicator + the Submit batch.
interface PendingSummary {
  newComments: number; // brand-new comments and replies (no remote id yet)
  resolvedToggles: number; // imported threads whose resolved state was changed
  edits: number; // your posted comments whose body was changed
  deletes: number; // your posted comments removed locally
  reactions: number; // [it.16] posted comments whose reactions changed (a new comment's own reactions ride with it)
  total: number;
}
```

**Invariant:** every `DiffRow` carries _both_ `oldLineNo` and `newLineNo` (one may be null) — required even in unified mode so comments can anchor to the `old` side and side-by-side (it.3) needs no re-fetch.

`FileStatus` is deliberately coarse: `binary` and `unsupported` both render as a non-commentable note, and copies fold into `renamed`/`added`, so the normalizer stays small. Re-split only if a real diff needs finer handling.

## 3. Webview render model (row descriptors) `[it.1; comment-thread rows it.4]`

The renderer consumes a flat, ordered list of descriptors. Comment threads are **rows**, never DOM children of code rows — this keeps a later windowed virtualizer (it.7) a drop-in behind the same model.

```ts
type RenderRow =
  | { kind: 'file-header'; fileIndex: number }
  | { kind: 'hunk-header'; fileIndex: number; hunkIndex: number }
  | { kind: 'code'; fileIndex: number; hunkIndex: number; rowIndex: number }
  | { kind: 'comment-thread'; threadId: string }; // [it.4]
```

_(Any windowing helpers — e.g. spacer/placeholder rows — are an internal detail of the it.7 virtualizer and are intentionally NOT part of this cross-boundary contract until then.)_

**Not realized yet.** No code builds `RenderRow` today. `DiffView.tsx` walks files, then hunks, then rows, and renders each comment thread inline under its code row. Flattening the render into this model is the first sub-step of iteration 10 (parked). Treat this section as the target shape, not the current one.

**Syntax highlighting `[it.3]`** runs webview-side with Shiki (`shiki/core` + the JS regex engine — no WASM, so no CSP relaxation) and Shiki's bundled `one-dark-pro` (dark) / `light-plus` (light) theme, selected from the webview `body` class (no theme JSON crosses the bridge). To give every row real file context (multi-line comments, template strings, enclosing scope) the webview tokenizes each **whole file** and clips the tokens to the diff by line number; it fetches that text via `getFileTexts` (§7.1) and falls back to per-hunk tokenization when a file's text is unavailable.

## 4. Comments & anchoring `[it.4]`

See [ADR-0003](./decisions/0003-anchoring-model.md). **A diff hash is never part of a comment key.** Anchoring is **content-match scoped to the current diff**.

```ts
// [it.17] Anchor is a discriminated union: LineAnchor for line-level, FileAnchor for file-level comments.
interface LineAnchor {
  kind: 'line';
  filePath: string;
  oldPath?: string; // for renamed files
  side: Side;
  lineNumber: number; // line on `side` at creation time
  endLineNumber?: number; // present for range comments (inclusive); anchored via the start line
  line: string; // EXACT text of the anchored (start) line at creation — the match key
  source: DiffSource; // advisory provenance only (NOT a storage/partition key)
  originalDiffHunk: string; // raw hunk text at creation; lets outdated threads still render + doubles as export context
}
interface FileAnchor {
  kind: 'file';
  filePath: string;
  oldPath?: string;
  source: DiffSource;
}
type Anchor = LineAnchor | FileAnchor;

type AnchorStatus = 'anchored' | 'moved' | 'outdated';

// [it.16] The five supported reactions, in display order (REACTION_EMOJIS). Import drops GitHub's other
// reactions (rocket, laugh, confused).
type ReactionEmoji = '👍' | '👎' | '👀' | '❤️' | '🎉';

interface Comment {
  id: string;
  body: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  author: string; // your GitHub login or git user.name (also for the agent's comments), a remote login (imported), or "unknown"  [it.9/it.11]
  origin?: 'agent'; // set when a coding agent wrote it through MCP. It never changes, including across Submit
  suggestion?: {
    // [it.4b] proposed replacement for the anchored range (capture + export only)
    original: string; // the range's code at creation (captured by the host from its diff)
    replacement: string; // the proposed new code
  };
  // [it.11] set when this comment mirrors one on a remote (populated on import; used for write-back):
  remoteId?: string; // opaque provider comment id (edit/delete target)
  remoteUrl?: string; // permalink to the comment on the remote
  remoteBody?: string; // [it.12] body as imported — a baseline; `body !== remoteBody` is a pending edit to submit
  // On the remote, but inside a review its author never submitted, so nobody else can see it yet. Refreshed
  // from every fetch, so submitting that review upstream clears it on the next sync. Blocks Submit, because
  // a provider allows only one unsubmitted review per person per request.
  remotePending?: boolean;
  localOnly?: boolean; // [it.12] was yours on the remote, deleted there; kept local-only (repost on Submit or discard)
  // [it.13] your pending edit and an upstream edit both moved off the same baseline. Your text is kept and
  // flagged rather than silently overwriting theirs. PERSISTED: each reconcile advances the baseline, so the
  // collision cannot be re-derived on a later pass. Cleared once the edit is no longer pending.
  conflict?: boolean;
  // [it.16] Emoji reactions per comment. Each key is a ReactionEmoji, mapping to the identities who reacted
  // (a GitHub login or `git user.name`, the agent's included). On a PR these round-trip with GitHub.
  reactions?: Partial<Record<ReactionEmoji, string[]>>;
  remoteReactions?: Partial<Record<ReactionEmoji, string[]>>; // baseline from import (same pattern as remoteBody)
}

interface CommentThread {
  id: string;
  anchor: Anchor;
  comments: Comment[]; // comments[0] is the root; the rest are replies
  resolved: boolean;

  // [it.11] opaque provider ids for an imported thread (absent on local-draft threads); in durableThread():
  remoteThreadId?: string; // resolve/unresolve target on the remote
  remoteRootId?: string; // root comment id on the remote (the reply target)
  remoteResolved?: boolean; // [it.12] resolved state as imported — a baseline; `resolved !== remoteResolved` is a pending toggle

  // Runtime-resolved against the currently loaded diff — NOT persisted:
  status?: AnchorStatus;
  resolvedLine?: number | null; // where it currently renders (null when outdated)
  resolvedPath?: string; // [it.18] the file's current path, set only when it was renamed after the comment was made
}
```

**Anchoring algorithm (on every diff load / reload — content-match, no full-file reads, no tuning knob):**

1. **Find the file** in the current diff by `anchor.filePath`, else by `anchor.oldPath` (rename). Not present → `outdated`.
2. **[it.17] File-level anchor** (`kind: 'file'`): file found → `anchored` (resolvedLine null); file absent → `outdated`. Never moves.
3. **Line-level anchor** (`kind: 'line'`): **Match the line** among that file's diffed rows on `anchor.side`, comparing each row's text to `anchor.line`:
   - a row at `anchor.lineNumber` with matching text → `anchored`;
   - else the matching row **closest** to `anchor.lineNumber` → `moved`, `resolvedLine` = its line number;
   - (ties broken by proximity to the old line number.)
4. **No matching row in the current diff** on that side → `outdated`, `resolvedLine = null`; render collapsed against `originalDiffHunk`. **Never delete.**

Anchoring is intentionally **scoped to lines present in the current diff**: a line that has scrolled out of every hunk becomes `outdated` by design (acceptable — the tool is a review-then-export loop, not a full-file annotator). The _same_ algorithm re-anchors a **saved review** when it is loaded (it.5).

## 5. Reviews & storage `[comments it.4; sessions it.5]`

Durable data lives in the host's `workspaceState`, namespaced `agenticReview.*`, keyed by **`(repoRoot, branch)`** (branch joins the key in it.5; source never does — see [§7 of spec.md](./spec.md#7-data--storage-model-overview)). A `Review` is a **branch-tied session**; per `(repoRoot, branch)` one review is **current** and autosaves as you comment. See [ADR-0004](./decisions/0004-state-ownership.md), [ADR-0009](./decisions/0009-review-sessions-vs-export.md).

`[it.11]` A `Review` is a **discriminated union on `kind`**: a `'local'` review is a working-tree/branch diff; a `'remote'` review mirrors a fetched pull request and always carries a `remote` block. A remote review is keyed under the synthetic branch **`pr/<provider>/<number>`** (mirroring `detached@<sha8>`), so it lists distinctly and never becomes a git branch's autosave target. That key is shared, not unique: a request can hold several reviews (successive passes over it), one of them current, and every one of them is remote-kind and imports the request's threads. Opening a request continues its current review; forking a second one is only ever the explicit New Review action. The store sanitizer defaults a legacy record with no `kind` to `'local'` (backward compatibility). "Viewed" flags are namespaced **`pr#<number>`** for a PR, so they never collide across PRs or with local sources.

```ts
interface ReviewBase {
  id: string;
  name: string;
  repoRoot: string;
  branch: string; // the branch, or `pr/<provider>/<number>` for a remote review; `detached@<sha8>` when detached
  createdAt: string; // ISO
  updatedAt: string; // ISO (bumped on every autosave)
  headSha: string | null; // HEAD (local) or the reviewed PR head (remote); null on unborn HEAD
  threads: CommentThread[];
}
type Review =
  | (ReviewBase & { kind: 'local' })
  // [it.12] `pendingDeletes` are remote ids of imported comments deleted locally, to delete on Submit.
  | (ReviewBase & { kind: 'remote'; remote: RemoteRef; pendingDeletes?: string[] }); // [it.11]

// [it.11] The pull/merge request a remote review mirrors (provider-neutral; ids are opaque strings).
interface RemoteRef {
  provider: string; // 'github' (extensible to 'gitlab', etc.)
  id: string; // opaque request id — the GitHub PR number as a string
  number?: number; // numeric request number when the provider has one (GitHub)
  url?: string;
  owner: string;
  repo: string;
  title?: string;
  author?: string; // request author login
  state?: string; // 'open' | 'closed' | 'merged' (draft is a separate flag)
  isDraft?: boolean; // [it.12] a draft PR (state stays 'open'); shown as a distinct Draft badge
  body?: string; // request description (markdown); empty string when there is none
  baseRef?: string;
  baseSha: string;
  headRef?: string;
  headSha: string;
  viewer?: string; // [it.13] the signed-in login when the request was opened; cached so `canEdit` survives a sign-out
}
// Storage keys (all workspaceState):
//   agenticReview.reviews        → Record<repoRoot, Review[]>
//   agenticReview.currentReview  → Record<repoRoot, Record<branch, reviewId>>   (the current review per branch)
//   agenticReview.threads        → LEGACY it.4 active threads; migrated into a Review on first load, then cleared.
//   agenticReview.viewPrefs      → ViewPrefs [it.19]: viewMode, whitespace, wrap, prFilter, commentFilter, commentGroup, commentSort
//   agenticReview.repoPrefs      → Record<repoRoot, RepoPref> [it.19]: { source, baseRef?, pr? } per repository
//   agenticReview.pref           → LEGACY single pref object; split into the two keys above on activation, then cleared.

interface RepoInfo {
  repoRoot: string;
  name: string;
  headSha: string | null;
  branch: string | null;
} // repoRoot is a normalized fsPath string
```

`[it.20]` `name` is the repository's folder name. When two discovered repositories share a folder name, a repository found below a workspace folder is named by its path below that folder with `/` separators, such as `packages/a/lib`. A workspace folder's own repository keeps its folder name. Discovery sets the name, and a refresh keeps it. Storage keys use `repoRoot`, so a name change moves nothing.

### Write-back & sync `[it.12]`

On a remote review, all local work is a **pending change set** derived by diffing the threads against their imported baseline — creates/replies (no `remoteId`), edits (`body !== remoteBody`), resolve toggles (`resolved !== remoteResolved`), `pendingDeletes`, and `[it.16]` reaction changes (`reactions` vs `remoteReactions`). A reaction on a posted comment is sent as a GraphQL add/remove mutation against its node id before Submit creates the review. A reaction on a comment that has never been posted has no id to address, so it travels with that comment in the batch and is applied straight after the comment is created, from the id the creation reports back. Nothing reaches GitHub until a single explicit human **Submit**, which posts it as **one review** pinned to the reviewed `headSha` (so comment lines stay valid; an advanced head renders them outdated, not rejected) with a chosen **event** (`comment` / `approve` / `request-changes`; a closed/merged or self-authored PR restricts it to `comment`). The AI Agent's comments are included, posted under your identity. This single Submit is the only write egress, confined to `src/github/*`; the MCP server gains no network capability.

**Reconcile** is the one merge primitive used by every path that pulls fresh remote threads (open, the background poll, refresh, the panel's sync control, and the pre-submit re-fetch): imported threads take upstream content while local pending is re-applied on top (edited body, resolve toggle, appended replies, and `[it.16]` staged reactions, with their baseline reset to upstream). Adopting content that turns out to be posted already carries its staged reactions over the same way, so one that landed with its comment settles against the fetched baseline and one that did not is still staged for the next Submit. A staged delete's target is **hidden locally** while its id stays queued, so it cannot reappear before the delete is posted `[it.13]`. A pending reply whose thread is gone becomes a standalone draft (never a 404 `in_reply_to`), and a staged delete whose target is gone is dropped.

`[it.13]` Reconcile takes a **`removeMissing`** flag that splits the two kinds of sync apart:

- **Explicit sync** (open, refresh, the sync control, pre-submit) passes `removeMissing: true`. A comment of yours deleted upstream is **kept `localOnly`** (its remote link dropped so it reposts, flagged) rather than removed; someone else's deleted comment is dropped.
- **The background poll** passes `removeMissing: false` and is therefore **strictly non-destructive**: it only adds new threads and comments and refreshes content, and never removes anyone's comment. An upstream deletion appears on the next explicit sync. This is deliberate, and it is what stops a thread vanishing under an open composer. _(An open composer additionally keeps its unsent text across a remount, so no sync can silently discard what you were typing.)_

Reconcile also **adopts** local content that turns out to be posted already, matching on file, side, body, and suggestion among your own content in the fetch: a draft thread whose root is now a fetched thread, and a pending reply that is now a fetched comment in its thread. That is what makes a retry after a partial submit safe: created content has no local id to stamp, so re-import is how it is retired. A pending edit whose upstream body also moved off the imported baseline is flagged **`conflict`** and keeps your text, instead of silently winning.

Reconcile gives a fetched comment that replaces a local one the **fetched author**, and copies the local copy's **`origin`** onto it. The MCP tools create the agent's comments under your identity and mark them `origin: 'agent'`. Submit posts them under your identity, so a fetch returns them authored by you, and GitHub has no record of the origin. Reconcile keeps the origin at adoption and at every later sync and poll, so the `via MCP` badge, the `author:@agent` filter, and the agent's ability to find its own comments all hold after Submit. Your own comments take the fetched login, which need not equal the `git user.name` you wrote them under.

**Submit applies as it goes.** Each id-addressable step (edit, delete, resolve, and `[it.16]` a comment's reactions) is reported back through an `onApplied` callback the moment it lands, and the host retires it from the pending set right then. Whatever the outcome, a reconcile from a fresh fetch runs afterwards. Between the two, a submit that dies partway leaves only genuinely unsent work staged, so a retry finishes the job without posting anything twice. Submit also carries an optional **review summary** as the review body.

**Request metadata is refreshed by every head check.** The explicit sync and the background poll both re-fetch the request to compare its head, so both also fold its display metadata (`title`, `author`, `state`, `isDraft`, `body`, `url`) back into the stored `RemoteRef`. A description edited upstream therefore shows up without reopening the PR. The revision fields (`baseSha`, `headSha`, `baseRef`, `headRef`) are never touched by that refresh: they pin the diff on screen and the commit Submit attaches comments to, and only a deliberate reload moves them.

A background poll (interval from `agenticReview.github.pollInterval`, PR-mode only) runs only while the repository's review panel is open and the VS Code window has focus. It pauses otherwise, and opening the panel or focusing the window runs one tick right away. It live-updates upstream comment changes and flags an advanced head via `headStale` (a Refresh banner, never auto-applied). All PR network mutations (open, refresh, sync, submit, discard) are **serialized behind one lock** `[it.13]`, in the order callers requested them. A waiter that does not get the lock within 30 seconds fails with a message and does not run beside the holder. The poll skips while an operation holds or waits on the lock, and discards its fetch if a mutation started during that fetch, so two of them can never interleave writes to the same review. The extension merges each fetch into the review as stored when the response arrives. Repeated poll failures surface as `sync.paused` rather than a silently stale view, and they also back the poll off: each consecutive failed tick waits twice as long as the last, up to 10 minutes. A successful tick or a successful explicit sync ends the run and returns to the configured interval. A tick that never ran (outside PR mode, or skipped because a mutation holds the lock) leaves the run untouched.

## 6. Message bridge `[it.1]`

A small typed bridge over `postMessage`. `id`-correlated request/response for calls that need a reply; fire-and-forget events for pushes. No uuid registry — a plain incrementing counter with a small pending map. See [ADR-0004](./decisions/0004-state-ownership.md).

```ts
interface Message {
  id?: number; // present → request or its matching response; absent → a broadcast event
  type: string; // message name (see §7)
  payload?: unknown; // request args, response body, or event body
  error?: string; // present on a response → the request failed
}
```

The webview keeps `let seq = 0` and a `Map<number, {resolve, reject}>`. A request posts `{ id: ++seq, type, payload }`; the host replies `{ id, payload }` or `{ id, error }`. Events (`{ type, payload }`, no `id`) flow host→webview and are dispatched to listeners. (An awaited-mutation helper is only _needed_ once a caller must block on its own result — it.4.)

## 7. Messages

### 7.1 Requests (webview → host)

| `type`                 | payload                                                        | response payload                                                                                                                         | Intro                   |
| ---------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `getState`             | `{}`                                                           | `ReviewStatePayload` (the panel's repository, its diff, viewed, and config)                                                              | it.1/it.2 / it.19       |
| `setViewed`            | `{ filePath, viewed }`                                         | `{ ok: true }`                                                                                                                           | it.2                    |
| `setViewPref`          | `{ viewMode?, whitespace?, wrap? }`                            | `{ ok: true }`                                                                                                                           | it.3 / `wrap` #21       |
| `getFileTexts`         | `{ files: {path, oldPath?}[] }`                                | `{ texts }` — full old/new text per file (host resolves repo/source/base) for whole-file highlighting                                    | it.3                    |
| `addComment`           | `{ filePath, side?, startLine?, endLine?, body, suggestion? }` | `CommentThread` — host authors the `Anchor` from its own diff (D2); side+startLine absent = file-level [it.17]                           | it.4 / it.4b / it.17    |
| `editComment`          | `{ threadId, commentId, body, suggestion? }`                   | `CommentThread` — `suggestion` string sets, `null` clears, omit leaves                                                                   | it.4 / suggestion it.4b |
| `deleteComment`        | `{ threadId, commentId }`                                      | `{ threadId, threadDeleted: boolean }`                                                                                                   | it.4                    |
| `replyComment`         | `{ threadId, body, suggestion? }`                              | `CommentThread`                                                                                                                          | it.4 / suggestion it.4b |
| `resolveThread`        | `{ threadId, resolved }`                                       | `CommentThread`                                                                                                                          | it.4                    |
| `toggleReaction`       | `{ threadId, commentId, emoji }`                               | `CommentThread` — toggle the viewer's reaction on a comment                                                                              | it.16                   |
| `submitReview`         | `{}`                                                           | `{ ok: true }` — host owns the event picker + confirmation; pushes refreshed state when done                                             | it.12                   |
| `refreshPullRequest`   | `{}`                                                           | `{ ok: true }` — load the PR's new head + re-import in place (the "new commits" banner action)                                           | it.12                   |
| `syncPullRequest`      | `{}`                                                           | `{ ok: true }` — pull the latest comments and re-check the head (the PR bar's Sync); an explicit sync                                    | it.13                   |
| `discardPendingReview` | `{}`                                                           | `{ ok: true }` — throw away everything staged and take current upstream; the host confirms first                                         | it.13                   |
| `panelRendered`        | `{}`                                                           | `{ ok: true }`. The panel has painted the current diff. The sidebar makes comments clickable only after this, once they can be revealed. | it.12                   |

There is no `reanchorThread` — all re-anchoring is the host's automatic load-time computation (§4), surfaced via `threadsUpdated`. There is no `getThreads` — the (re-anchored) active review rides in `ReviewStatePayload.threads` and updates via `threadsUpdated`, mirroring how `viewed` works (D1). `addComment` sends only a line locator; the host authors the durable `Anchor` (exact line text, `originalDiffHunk`, source) from its own diff — the webview never constructs anchor internals (D2). A comment may carry a **suggestion** `[it.4b]`: the payload's `suggestion` is the proposed replacement text; the host captures the range's current code as `original` and stores `{ original, replacement }`. Suggestions are capture-and-export only (rendered as a before→after diff; serialized by export) — never written to disk.

### 7.2 Events (host → webview, no `id`, no response)

| `type`           | payload                                                  | Intro                                                                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stateChanged`   | `ReviewStatePayload`                                     | it.1/it.2 (after refresh / source switch / the workspace gaining or losing a repository)                                                                                                                                                                   |
| `viewedUpdated`  | `{ viewed: Record<string, boolean> }`                    | it.2                                                                                                                                                                                                                                                       |
| `revealFile`     | `{ filePath, threadId? }`                                | it.2 (scroll the panel to a file). `threadId` (#24) scrolls to that comment thread instead.                                                                                                                                                                |
| `navigate`       | `{ target: 'file' \| 'comment', dir: 'next' \| 'prev' }` | it.7 (keyboard nav: scroll to the next or previous changed file or comment)                                                                                                                                                                                |
| `threadsUpdated` | `{ threads: CommentThread[]; pending?: PendingSummary }` | it.4 (lightweight push after a mutation; diff not re-sent). `pending` [it.12] keeps the PR's pending count + Submit button live without re-sending the diff.                                                                                               |
| `showError`      | `{ message }`                                            | it.1                                                                                                                                                                                                                                                       |
| `submitProgress` | `{ label; done; total } \| null`                         | Pushed while a Submit runs: the batch now running (`label`, e.g. "Posting replies") and how many of the Submit's requests have been sent. `null` once the Submit ends, however it ends. The panel shows it on the Submit button and disables it meanwhile. |

Export (it.6) is host-side too: an `agenticReview.exportReview` command with QuickPicks (format `[it.18]`, scope `all` / `unresolved` / `file`, line references, target `clipboard` / `file` / editor), rendering via a pure formatter per format (Markdown, or JSON as in §9), with no messages. Review sessions (it.5) are host-side as well: the sidebar's `agenticReview.newReview` / `switchReview` / `renameReview` / `deleteReview` / `moveReviewToCurrentBranch` commands change the store, and the host pushes the result to the panel with `stateChanged` or `threadsUpdated`. Source / base-branch selection is **host-side** (command `agenticReview.selectSource`, backed by QuickPick) and uses no webview messages. `[it.19]` There is no repository selection: each panel belongs to one repository, and its requests act on that repository. The Iteration 2 `agenticReview.selectRepo` command is gone. View prefs changed from the palette (`toggleViewMode` / `toggleWhitespace` / `toggleWrap`) likewise reach the panel through `stateChanged`. "Viewed" is host-owned and persisted. The panel toggles it via `setViewed` and both surfaces converge via `viewedUpdated`. Scroll position stays webview-only.

## 8. Validation & versioning

Two distinct concerns — don't conflate them:

- **Persisted `workspaceState`** (comments, saved reviews) is read with **guarded parsing** — it can be stale or corrupt across versions, so a bad structure must degrade gracefully, never crash the host. (Relevant from it.4.)
- **Live messages** come from our own bundled React app speaking this TypeScript-typed contract inside the same VSIX — a trusted boundary. Rely on the shared types plus a single defensive `try/catch` around dispatch; don't hand-write per-message validators.

This contract grows per iteration; bump the intro tags and note breaking changes here when it does.

## 9. Export formats `[it.18]`

**Export Review** writes Markdown or JSON. Both formats select and order threads the same way:

- **Scope.** All threads, unresolved threads only, or the threads of one file. The one-file scope matches the path the thread was made on.
- **Order.** By file path, then start line, then end line. Paths compare by UTF-16 code unit, so the order doesn't depend on the host locale. A file-level thread counts as line 0 and comes first in its file. Old-side and new-side lines sort together in one sequence.
- **Path.** A current export uses the file's current path, so a thread in a file renamed after the comment was made sorts and counts under the new path.

The JSON has a `version` field. We bump it when the shape below breaks.

```ts
interface ReviewExportJson {
  version: 1;
  review: {
    name: string;
    repo: string;
    branch: string; // the review's branch key: a branch name, `detached@<sha8>`, or `pr/<provider>/<number>` for a PR review
    source: string; // label of the diff loaded at export time, e.g. "Uncommitted changes". It can differ from the diff the review was made on.
    lineReferences: 'current' | 'as-reviewed';
    generatedAt: string; // ISO
  };
  summary: { threads: number; files: number; unresolved: number }; // over the exported threads
  threads: ExportedThread[];
}

type ExportedThread = ExportedLineThread | ExportedFileThread;

interface ExportedThreadBase {
  id: string;
  file: string; // the file's current path in a current export
  oldPath: string | null; // the earlier path when the file was renamed, else null
  status: AnchorStatus | null; // null in an as-reviewed export
  resolved: boolean;
  comments: ExportedComment[]; // comments[0] is the root
}

interface ExportedLineThread extends ExportedThreadBase {
  kind: 'line';
  side: Side;
  startLine: number;
  endLine: number; // equals startLine for a single-line thread
  diffHunk: string | null; // the hunk at creation, null when none was captured
}

interface ExportedFileThread extends ExportedThreadBase {
  kind: 'file';
  side: null;
  startLine: null;
  endLine: null;
  diffHunk: null;
}

interface ExportedComment {
  id: string;
  author: string;
  origin: 'agent' | null; // 'agent' when a coding agent wrote it through MCP
  body: string;
  createdAt: string; // ISO
  suggestion: { original: string; replacement: string } | null;
  reactions: Partial<Record<ReactionEmoji, string[]>>; // display order, empty entries dropped, {} when none
}
```

In a current export, `startLine` and `endLine` are the re-anchored lines. An as-reviewed export and an outdated thread use the lines saved on the anchor. When the file was renamed after the comment was made, a current export writes the new path as `file` and the path the comment was made on as `oldPath`. `reactions` is the comment's current state, including unsubmitted changes on a PR. The JSON leaves out PR write-back state (`remote*`, `localOnly`, `conflict`, `pendingDeletes`).

## 10. MCP tools `[it.9; repositories it.19]`

The MCP server exposes the review to a coding agent. Its tools run in the host against the same sessions the UI uses. Tool output is readable text, and the tool list and descriptions live in `src/mcp/tools.ts`.

`post_comment` and `reply` create comments under the human's identity with `origin: 'agent'`, and `react` records its reaction under the human's identity. `get_review` and `get_active_review` print `· via MCP` after the author of each comment with that origin, so the agent can find its own comments before and after Submit.

`[it.19]` A workspace can hold several repositories:

- `list_repos` takes no arguments. It lists each repository's name, path, and diff source, and marks the one a read without `repo` would use.
- Every other tool takes an optional `repo`: a repository name, folder name, or full path. `[it.20]` It also matches the end of a repository's path on whole segments, such as `packages/a/lib`, when no name matches. A trailing separator is ignored. A name two repositories share is refused with the full paths to choose from.
- Without `repo`, a read (`get_diff`, `get_review`, `get_active_review`, `list_reviews`) uses the only repository, else the repository of the review panel focused most recently. Otherwise it errors with the list.
- With several repositories, a tool that changes the review (`post_comment`, `reply`, `resolve`, `react`, `edit_comment`, `delete_comment`) requires `repo`. The focus-based default can change between reading a diff and commenting on it, so it could put a comment on the wrong repository.
- With several repositories, every answer starts with `Repository: <name>`.

A repository can also be open in another VS Code window. Each window keeps its own reviews and runs its own MCP server, so an agent may be connected to a window the reviewer is not looking at. Each window writes a claim file per open repository into the extension's global storage and reads the others' claims, ignoring and removing those whose process has exited. When another window has the same repository open, VS Code shows a warning once, `list_repos` marks the repository, and every tool answer for it starts with a warning naming the other window.
