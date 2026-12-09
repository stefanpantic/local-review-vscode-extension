// Pure parsers for git CLI output (no vscode dependency → unit-testable).

/** Parse `git for-each-ref --format=%(refname:short) refs/heads` output into branch names. */
export function parseBranches(out: string): string[] {
  return out
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * The untracked files in a `git ls-files --others -z` listing. A nested repository is listed as one
 * directory entry ending in a slash. Its files belong to it, so it is skipped.
 */
export function parseUntracked(listing: string): string[] {
  return listing.split('\0').filter((f) => f && !f.endsWith('/'));
}
