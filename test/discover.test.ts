import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeRepoRoots, nameRepos } from '../src/git/discover';

const folder = (path: string, root?: string, real = path) => ({ path, real, root });

test('a workspace with no nested repositories is one repository per folder, in folder order', () => {
  const merged = mergeRepoRoots([folder('/w/b', '/w/b'), folder('/w/a', '/w/a')], []);
  assert.deepEqual(
    merged.map((m) => [m.repoRoot, m.folders]),
    [
      ['/w/b', ['/w/b']],
      ['/w/a', ['/w/a']],
    ],
  );
});

test("a folder's own repository comes first, then the ones below it by path", () => {
  const merged = mergeRepoRoots([folder('/w/a', '/w/a'), folder('/w/b', '/w/b')], ['/w/b/x', '/w/a/z', '/w/a/m']);
  assert.deepEqual(
    merged.map((m) => m.repoRoot),
    ['/w/a', '/w/a/m', '/w/a/z', '/w/b', '/w/b/x'],
  );
  assert.deepEqual(merged[1].folders, []);
});

test('a root found by both sources is listed once', () => {
  const merged = mergeRepoRoots([folder('/w/a', '/w/a')], ['/w/a', '/w/a/sub']);
  assert.deepEqual(
    merged.map((m) => m.repoRoot),
    ['/w/a', '/w/a/sub'],
  );
});

test('a git extension root outside every folder is dropped', () => {
  const merged = mergeRepoRoots([folder('/w/a', '/w/a')], ['/elsewhere/repo', '/w/ab']);
  assert.deepEqual(
    merged.map((m) => m.repoRoot),
    ['/w/a'],
  );
});

test('a folder that is no repository can still hold nested ones', () => {
  const merged = mergeRepoRoots([folder('/w/mono')], ['/w/mono/api', '/w/mono/web']);
  assert.deepEqual(
    merged.map((m) => m.repoRoot),
    ['/w/mono/api', '/w/mono/web'],
  );
});

test('two folders on one repository share it', () => {
  const merged = mergeRepoRoots([folder('/r/one', '/r'), folder('/r/two', '/r')], []);
  assert.deepEqual(merged, [{ repoRoot: '/r', folders: ['/r/one', '/r/two'], base: '/r/one' }]);
});

test('a nested root under a symlinked folder keeps the path file events arrive on', () => {
  const merged = mergeRepoRoots([folder('/link', '/real', '/real')], ['/real/sub']);
  assert.deepEqual(merged[1], { repoRoot: '/real/sub', folders: ['/link/sub'], base: '/real' });
});

test('names are folder names, and a shared one becomes the path below the workspace folder', () => {
  const merged = mergeRepoRoots([folder('/w/mono', '/w/mono')], ['/w/mono/a/lib', '/w/mono/b/lib', '/w/mono/web']);
  const names = nameRepos(merged);
  assert.equal(names.get('/w/mono'), 'mono');
  assert.equal(names.get('/w/mono/a/lib'), 'a/lib');
  assert.equal(names.get('/w/mono/b/lib'), 'b/lib');
  assert.equal(names.get('/w/mono/web'), 'web');
});

test("a workspace folder's own repository keeps its folder name even when it collides", () => {
  const merged = mergeRepoRoots([folder('/w/lib', '/w/lib'), folder('/w/app', '/w/app')], ['/w/app/lib']);
  const names = nameRepos(merged);
  assert.equal(names.get('/w/lib'), 'lib');
  assert.equal(names.get('/w/app/lib'), 'lib');
});

test('Windows paths name with forward slashes', () => {
  const merged = mergeRepoRoots([folder('C:\\w', 'C:\\w')], ['C:\\w\\a\\lib', 'C:\\w\\b\\lib']);
  const names = nameRepos(merged);
  assert.equal(names.get('C:\\w\\a\\lib'), 'a/lib');
});
