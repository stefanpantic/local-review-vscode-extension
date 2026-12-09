// Turning a tool's optional `repo` argument into one repository. Pure: no vscode, no controller.
import type { RepoCandidate } from '../review/repoResolve';

const trimSep = (p: string): string => p.replace(/[\\/]+$/, '');

const baseName = (p: string): string => trimSep(p).split(/[\\/]/).pop() ?? p;

/** Whether a root ends in the given path on whole segments, such as `packages/lib` for `/w/packages/lib`. */
const endsWithPath = (root: string, lowerTail: string): boolean => {
  const r = trimSep(root).replace(/\\/g, '/').toLowerCase();
  const t = lowerTail.replace(/\\/g, '/').replace(/^\/+/, '');
  return t.length > 0 && (r === t || r.endsWith(`/${t}`));
};

const listing = (repos: readonly RepoCandidate[]): string => repos.map((r) => `${r.name} (${r.repoRoot})`).join(', ');

/**
 * Resolve the repository a tool call targets. An argument matches a full root exactly, or a name or folder
 * name ignoring case, or else the end of a root's path, such as a path below the workspace folder, with any trailing separator ignored. The function refuses a name two repositories share,
 * because a guess would put comments on the wrong review. Without an argument the function picks the only
 * repository, else the most recently focused review panel that is still open. Otherwise the error lists the
 * valid arguments.
 */
export function resolveMcpRepo(
  arg: string | undefined,
  repos: readonly RepoCandidate[],
  lastFocused?: string,
): RepoCandidate {
  if (!repos.length) throw new Error('No git repository is open in this workspace.');
  const wanted = arg?.trim();
  if (wanted) {
    const exact = repos.find((r) => trimSep(r.repoRoot) === trimSep(wanted));
    if (exact) return exact;
    const lower = trimSep(wanted).toLowerCase();
    const named = repos.filter((r) => r.name.toLowerCase() === lower || baseName(r.repoRoot).toLowerCase() === lower);
    const matches = named.length ? named : repos.filter((r) => endsWithPath(r.repoRoot, lower));
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) {
      throw new Error(`"${wanted}" matches more than one repository. Pass the full path: ${listing(matches)}.`);
    }
    throw new Error(`No repository "${wanted}" in this workspace. Open repositories: ${listing(repos)}.`);
  }
  if (repos.length === 1) return repos[0];
  const focused = repos.find((r) => r.repoRoot === lastFocused);
  if (focused) return focused;
  throw new Error(`This workspace has several repositories. Pass \`repo\` as one of: ${listing(repos)}.`);
}
