// Which repositories a workspace holds, in what order, and what each is called. Pure: no vscode, no git,
// so the rules can be tested directly.

/** A workspace folder, its real path, and the repository `rev-parse --show-toplevel` found for it, if any. */
export interface FolderLookup {
  path: string; // the folder as VS Code lists it
  real: string; // the same folder with symlinks resolved, the way git reports roots
  root?: string; // the repository the folder is in
}

/** A repository root and the paths that reach it from outside, for routing a path back to it. */
export interface MergedRepo {
  repoRoot: string;
  folders: string[]; // workspace folders, or a nested root as seen through a symlinked folder
  base?: string; // the real path of the workspace folder it was found under, for naming
}

const trimSep = (p: string): string => p.replace(/[\\/]+$/, '');
const sep = (p: string): string => (p.includes('\\') && !p.includes('/') ? '\\' : '/');

function within(child: string, parent: string): boolean {
  const c = trimSep(child);
  const p = trimSep(parent);
  return c === p || c.startsWith(`${p}/`) || c.startsWith(`${p}\\`);
}

/** The part of `child` below `parent`, with `/` separators. Empty when they are the same path. */
function relative(child: string, parent: string): string {
  const c = trimSep(child);
  const p = trimSep(parent);
  return c === p ? '' : c.slice(p.length + 1).replace(/\\/g, '/');
}

/**
 * Merge the repository each workspace folder sits in with the repositories the git extension found. The
 * extension's roots are kept only when they lie in a workspace folder. Order is folder order: a folder's
 * own repository first, then the repositories below it by path. A root found twice is listed once.
 */
export function mergeRepoRoots(folders: readonly FolderLookup[], extensionRoots: readonly string[]): MergedRepo[] {
  const byRoot = new Map<string, MergedRepo>();
  const claimed = new Set<string>();
  for (const folder of folders) {
    if (folder.root) {
      const known = byRoot.get(folder.root);
      if (known) known.folders.push(folder.path);
      else byRoot.set(folder.root, { repoRoot: folder.root, folders: [folder.path], base: folder.real });
    }
    const nested = extensionRoots
      .filter((r) => !claimed.has(r) && !byRoot.has(r) && (within(r, folder.real) || within(r, folder.path)))
      .sort((a, b) => a.localeCompare(b));
    for (const root of nested) {
      claimed.add(root);
      const viaReal = within(root, folder.real);
      const base = viaReal ? folder.real : folder.path;
      // Seen through a symlinked folder, the nested root has a second path that file events arrive on.
      const alias = viaReal && folder.real !== folder.path ? joinRel(folder.path, relative(root, folder.real)) : root;
      byRoot.set(root, { repoRoot: root, folders: alias === root ? [] : [alias], base });
    }
  }
  return [...byRoot.values()];
}

function joinRel(parent: string, rel: string): string {
  if (!rel) return trimSep(parent);
  const s = sep(parent);
  return `${trimSep(parent)}${s}${rel.split('/').join(s)}`;
}

const baseName = (p: string): string => trimSep(p).split(/[\\/]/).pop() ?? p;

/**
 * A display name for each repository: its folder name, or, when another repository has the same folder
 * name, its path below the workspace folder it was found in. A workspace folder's own repository has no
 * such path and keeps its folder name.
 */
export function nameRepos(repos: readonly MergedRepo[]): Map<string, string> {
  const counts = new Map<string, number>();
  for (const r of repos) counts.set(baseName(r.repoRoot), (counts.get(baseName(r.repoRoot)) ?? 0) + 1);
  const names = new Map<string, string>();
  for (const r of repos) {
    const plain = baseName(r.repoRoot);
    const rel = r.base && within(r.repoRoot, r.base) ? relative(r.repoRoot, r.base) : '';
    names.set(r.repoRoot, (counts.get(plain) ?? 0) > 1 && rel ? rel : plain);
  }
  return names;
}
