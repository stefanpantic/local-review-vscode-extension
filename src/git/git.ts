// The one git access module (CLI via child_process). Plain functions — a thin, testable seam.
// The vscode.git API could augment discovery later; the CLI is the guaranteed path.
import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import * as vscode from 'vscode';
import type { DiffSource, PrRef, RepoInfo, DiffResult } from '../model/ReviewDiff';
import { diffArgs } from './diffSources';
import { normalize, synthesizeUntracked } from './normalize';
import { parseBranches, parseUntracked } from './parse';
import { git, gitAllowFail } from './run';
import { prRefs, retireLegacyPrRef } from './prRefs';
import { mergeRepoRoots, nameRepos, type FolderLookup } from './discover';

export { prRefs, prRefsPresent } from './prRefs';
export { prCommits } from './prCommits';
export { hasRelevantChange } from './ignore';

async function isUnbornHead(repoRoot: string): Promise<boolean> {
  try {
    await git(repoRoot, ['rev-parse', '--verify', 'HEAD']);
    return false;
  } catch {
    return true;
  }
}

/** The current branch name, or null when HEAD is detached. Works on an unborn HEAD (points at a not-yet-created branch). */
async function currentBranch(repoRoot: string): Promise<string | null> {
  try {
    const b = (await git(repoRoot, ['symbolic-ref', '--short', 'HEAD'])).trim();
    return b || null;
  } catch {
    return null;
  }
}

/** A discovered repository with the paths that lead to it, for routing paths back to it. */
export type DiscoveredRepo = RepoInfo & { folders: string[] };

interface GitExtensionApi {
  repositories: { rootUri?: vscode.Uri }[];
}

/**
 * The repositories VS Code's git extension has open, the ones Source Control lists. It finds repositories
 * and submodules below a folder, following the user's `git.*` scan settings. Empty while the extension is
 * missing, disabled, or not yet active; its open events trigger a rediscovery once it is.
 */
function gitExtensionRoots(): string[] {
  try {
    const ext = vscode.extensions.getExtension('vscode.git');
    if (!ext?.isActive) return [];
    const api = (ext.exports as { getAPI?: (v: number) => GitExtensionApi } | undefined)?.getAPI?.(1);
    return (api?.repositories ?? []).flatMap((r) => (r.rootUri ? [r.rootUri.fsPath] : []));
  } catch {
    return [];
  }
}

async function realPath(p: string): Promise<string> {
  try {
    return await fs.realpath(p);
  } catch {
    return p;
  }
}

/**
 * Discover the git repositories in the workspace: the one each workspace folder sits in, then the ones the
 * git extension found below a folder. Ordered by folder, deduped by top-level path, and named so no two
 * share a name when that can be helped. Each keeps the paths that lead to it: `--show-toplevel` resolves
 * symlinks, so a folder's own path can differ from the root it reports, and the router needs those paths to
 * map a file under one to its repository.
 */
export async function getRepositories(): Promise<DiscoveredRepo[]> {
  const folders = vscode.workspace.workspaceFolders ?? [];
  const lookups: FolderLookup[] = [];
  for (const folder of folders) {
    const p = folder.uri.fsPath;
    let root: string | undefined;
    try {
      root = (await git(p, ['rev-parse', '--show-toplevel'])).trim() || undefined;
    } catch {
      // not a git repository, though one may still sit below it
    }
    lookups.push({ path: p, real: await realPath(p), root });
  }
  const merged = mergeRepoRoots(lookups, gitExtensionRoots());
  const names = nameRepos(merged);
  const found: DiscoveredRepo[] = [];
  for (const m of merged) {
    const info = await getRepoInfo(m.repoRoot);
    if (info) found.push({ ...info, name: names.get(m.repoRoot) ?? info.name, folders: m.folders });
  }
  return found;
}

/** One repository's name, HEAD, and branch, re-read without rediscovering the workspace. Undefined when it is gone. */
export async function getRepoInfo(repoRoot: string): Promise<RepoInfo | undefined> {
  try {
    const headSha = (await isUnbornHead(repoRoot)) ? null : (await git(repoRoot, ['rev-parse', 'HEAD'])).trim();
    const branch = await currentBranch(repoRoot);
    return { repoRoot, name: path.basename(repoRoot), headSha, branch };
  } catch {
    return undefined;
  }
}

/** The configured git user name (for attributing comments), or undefined when unset. */
export async function getUserName(repoRoot: string): Promise<string | undefined> {
  try {
    const name = (await git(repoRoot, ['config', 'user.name'])).trim();
    return name || undefined;
  } catch {
    return undefined; // user.name not configured
  }
}

/** The fetch URL of a remote (`origin` when unspecified), for detecting the review host. Undefined when absent. */
export async function getRemoteUrl(repoRoot: string, remote?: string): Promise<string | undefined> {
  try {
    const url = (await git(repoRoot, ['remote', 'get-url', remote ?? 'origin'])).trim();
    return url || undefined;
  } catch {
    return undefined; // no such remote
  }
}

/** Local branch names, for the vs-base picker. */
export async function listBranches(repoRoot: string): Promise<string[]> {
  try {
    return parseBranches(await git(repoRoot, ['for-each-ref', '--format=%(refname:short)', 'refs/heads']));
  } catch {
    return [];
  }
}

/** Synthesized diff of untracked files (opt-in), rendered as all-additions. Read-only (no index mutation). */
async function untrackedDiff(repoRoot: string): Promise<string> {
  const listing = await gitAllowFail(repoRoot, ['ls-files', '--others', '--exclude-standard', '-z']);
  const files = parseUntracked(listing);
  const parts: string[] = [];
  for (const f of files) {
    const d = await gitAllowFail(repoRoot, ['diff', '--no-index', '--no-color', '--', '/dev/null', f]);
    if (d.trim()) parts.push(d);
  }
  return parts.join('');
}

/** Compute the normalized diff for a repo + source, resolving the top-level state. */
export async function getDiff(req: {
  repoRoot: string;
  source: DiffSource;
  baseRef?: string;
  includeUntracked?: boolean;
  whitespace?: boolean;
  pr?: PrRef;
}): Promise<DiffResult> {
  const { repoRoot, source, baseRef, includeUntracked, whitespace, pr } = req;
  try {
    if (source === 'pr') {
      if (!pr) return { state: 'error', repoRoot, message: 'No pull request loaded.' };
      const raw = await git(repoRoot, diffArgs('pr', { unbornHead: false, baseRef, whitespace, pr }));
      const diff = normalize(raw, { repoRoot, source, headSha: pr.headSha, baseRef: pr.baseRef, pr });
      return diff.files.length === 0 ? { state: 'no-changes', repoRoot } : { state: 'ok', repoRoot, diff };
    }
    const unbornHead = await isUnbornHead(repoRoot);
    const raw = await git(repoRoot, diffArgs(source, { unbornHead, baseRef, whitespace }));
    const headSha = unbornHead ? null : (await git(repoRoot, ['rev-parse', 'HEAD'])).trim();
    const diff = normalize(raw, { repoRoot, source, headSha, baseRef });

    if (includeUntracked && (source === 'worktree-vs-head' || source === 'unstaged')) {
      const uraw = await untrackedDiff(repoRoot);
      if (uraw.trim()) diff.files.push(...synthesizeUntracked(uraw, { repoRoot, source, headSha, baseRef }));
    }

    if (diff.files.length === 0) {
      return { state: unbornHead ? 'unborn-head' : 'no-changes', repoRoot };
    }
    return { state: 'ok', repoRoot, diff };
  } catch (err) {
    return { state: 'error', repoRoot, message: err instanceof Error ? err.message : String(err) };
  }
}

// The subset of the vscode.git extension API we use: find a repository and fetch through it (so VS Code
// supplies credentials for private remotes). Untyped export, narrowed here.
interface GitRepositoryLike {
  readonly rootUri: vscode.Uri;
  fetch(options?: { remote?: string; ref?: string; depth?: number; prune?: boolean }): Promise<void>;
}
interface GitApiLike {
  readonly repositories: GitRepositoryLike[];
}

async function vscodeGitRepo(repoRoot: string): Promise<GitRepositoryLike | undefined> {
  const ext = vscode.extensions.getExtension('vscode.git');
  if (!ext) return undefined;
  await ext.activate();
  const api = ext.exports?.getAPI?.(1) as GitApiLike | undefined;
  return api?.repositories.find((r) => r.rootUri.fsPath === repoRoot);
}

/**
 * How long one fetch of a pull request ref may take. Opening a pull request fetches while it holds the pull
 * request's lock, so a fetch with no answer would block every Sync and Submit until the window reloads.
 */
const FETCH_TIMEOUT_MS = 120_000;

/**
 * Reject with `message` once `ms` pass. The work itself goes on: the VS Code git API offers no way to cancel a
 * fetch, so this bounds only how long the caller waits for it.
 */
export function withDeadline<T>(work: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
}

/**
 * Fetch a PR's head + base commit into the local object store, then pin both under hidden refs, without
 * touching the working tree or any branch. The network fetch goes through the vscode.git API so VS Code
 * supplies credentials for private remotes; the pins are local (no-network) update-refs. The CLI fetch is a
 * fallback only when the git extension is unavailable. Pinning the base as well as the head is what lets a
 * review survive a restart and a `git gc`: the three-dot diff needs both ends to still exist.
 * Returns the head sha + pinned head ref.
 */
export async function fetchPr(req: {
  repoRoot: string;
  remote: string;
  number: number;
  baseSha: string;
  headSha: string;
  baseRef?: string; // base branch name — fetched so the base sha (its ancestor) is present for the diff
  headRefspec?: string; // the remote ref that yields the head, e.g. `pull/<n>/head` (GitHub default)
}): Promise<{ headSha: string; headRef: string }> {
  const refs = prRefs(req.number);
  const headSpec = req.headRefspec ?? `pull/${req.number}/head`;
  // Fetching the base by branch name is reliable; a bare-sha fetch is the fallback (servers often refuse it).
  const baseSpecs = [req.baseRef, req.baseSha].filter((s): s is string => !!s);
  const repo = await vscodeGitRepo(req.repoRoot);
  const fetchOne = (ref: string): Promise<void> =>
    withDeadline<unknown>(
      repo ? repo.fetch({ remote: req.remote, ref }) : git(req.repoRoot, ['fetch', '--no-tags', req.remote, ref]),
      FETCH_TIMEOUT_MS,
      `git fetch of ${ref} did not finish within ${FETCH_TIMEOUT_MS / 1000} seconds.`,
    ).then(() => undefined);
  await fetchOne(headSpec);
  for (const spec of baseSpecs) {
    try {
      await fetchOne(spec);
      break; // one success is enough to bring the base commit into the object store
    } catch {
      // try the next form; the base may also already be present locally
    }
  }
  await retireLegacyPrRef(req.repoRoot, req.number); // an older version's ref would block the pin below
  await git(req.repoRoot, ['update-ref', refs.head, req.headSha]);
  // The base may still be missing if every fetch form failed and it was not already local; pin what we can.
  try {
    await git(req.repoRoot, ['update-ref', refs.base, req.baseSha]);
  } catch {
    // the diff will surface the missing base as an error state, which is more useful than failing here
  }
  return { headSha: req.headSha, headRef: refs.head };
}

// --- Whole-file text (for syntax highlighting: tokenize the file, then clip to the diff) ---

type SideSpec = { worktree: true } | { rev: string }; // rev '' means the index (`git show :path`)

/** The (old, new) content sources for a diff source. */
function sidesFor(source: DiffSource, baseRef?: string, pr?: PrRef): { old: SideSpec; new: SideSpec } {
  switch (source) {
    case 'unstaged':
      return { old: { rev: '' }, new: { worktree: true } }; // index → working tree
    case 'staged':
      return { old: { rev: 'HEAD' }, new: { rev: '' } }; // HEAD → index
    case 'vs-base':
      return { old: { rev: baseRef ?? 'HEAD' }, new: { rev: 'HEAD' } };
    case 'pr':
      return { old: { rev: pr?.baseSha ?? 'HEAD' }, new: { rev: pr?.headSha ?? 'HEAD' } };
    case 'worktree-vs-head':
    default:
      return { old: { rev: 'HEAD' }, new: { worktree: true } };
  }
}

async function readSide(repoRoot: string, spec: SideSpec, filePath: string): Promise<string> {
  try {
    if ('worktree' in spec) return await fs.readFile(path.join(repoRoot, filePath), 'utf8');
    return await git(repoRoot, ['show', `${spec.rev}:${filePath}`]); // rev '' → `:path` (the index)
  } catch {
    return ''; // absent on this side (added/deleted), binary, or unreadable — highlighter falls back
  }
}

/** Full old/new text for each requested file, resolved per side from fs (working tree) or `git show` (rev/index). */
export async function getFileTexts(req: {
  repoRoot: string;
  source: DiffSource;
  baseRef?: string;
  pr?: PrRef;
  files: { path: string; oldPath?: string }[];
}): Promise<Record<string, { old: string; new: string }>> {
  const sides = sidesFor(req.source, req.baseRef, req.pr);
  const out: Record<string, { old: string; new: string }> = {};
  await Promise.all(
    req.files.map(async (f) => {
      const [oldText, newText] = await Promise.all([
        readSide(req.repoRoot, sides.old, f.oldPath ?? f.path),
        readSide(req.repoRoot, sides.new, f.path),
      ]);
      out[f.path] = { old: oldText, new: newText };
    }),
  );
  return out;
}
