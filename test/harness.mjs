/**
 * Small dependency-free test harness with run-owned temporary directory cleanup.
 * Test failures are collected instead of aborting the file, so every assertion
 * and the final cleanup still run before the process reports a nonzero status.
 */
import { mkdir, mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, toNamespacedPath } from 'node:path';

const tests = [];
const ownedTempDirs = new Set();
const ownedTempParents = new Set();

/** Create and register exactly one directory owned by this test-file process. */
export async function tempDir(prefix = 'feed-world-test-', parent = tmpdir()) {
  parent = resolve(parent);
  // mkdir returns the first directory actually created by this call. Unlike a
  // stat-then-mkdir check, this cannot claim a parent another process created.
  const firstCreated = await mkdir(parent, { recursive: true });
  if (firstCreated) {
    const createdParents = [];
    const firstParent = toNamespacedPath(resolve(firstCreated));
    for (let dir = parent; ; dir = dirname(dir)) {
      createdParents.push(dir);
      // Windows mkdir may return a \\?\ path even for an ordinary input path.
      if (toNamespacedPath(dir) === firstParent) break;
      if (dirname(dir) === dir) throw new Error(`Unexpected mkdir parent: ${firstCreated}`);
    }
    for (const dir of createdParents.reverse()) ownedTempParents.add(dir);
  }
  const dir = await mkdtemp(join(parent, prefix));
  ownedTempDirs.add(dir);
  return dir;
}

export function test(name, fn) {
  tests.push({ name, fn });
}

async function cleanupTempDirs() {
  const failures = [];
  const created = [...ownedTempDirs];
  let cleanedDirs = 0;
  for (const dir of created.reverse()) {
    try {
      await rm(dir, { recursive: true, force: true });
      ownedTempDirs.delete(dir);
      cleanedDirs += 1;
    } catch (err) {
      failures.push({ dir, err });
      console.error(`  ✗ 清理本次测试创建的临时目录失败：${dir}`);
      console.error(`      ${err?.message ?? err}`);
    }
  }
  let removedParents = 0;
  let preservedParents = 0;
  for (const parent of [...ownedTempParents].reverse()) {
    try {
      await rmdir(parent); // Only remove a parent this process created, and only if still empty.
      ownedTempParents.delete(parent);
      removedParents += 1;
    } catch (err) {
      if (err?.code === 'ENOTEMPTY' || err?.code === 'EEXIST' || err?.code === 'ENOENT') {
        ownedTempParents.delete(parent);
        preservedParents += 1;
        continue;
      }
      failures.push({ dir: parent, err });
      console.error(`  ✗ 清理本次创建且仍为空的临时父目录失败：${parent}`);
      console.error(`      ${err?.message ?? err}`);
    }
  }
  console.log(`Temp cleanup: ${cleanedDirs}/${created.length} 本次创建目录已清理；空父目录移除 ${removedParents}，非空父目录保留 ${preservedParents}；未扫描或删除共享目录。`);
  return failures;
}

export async function report() {
  let passed = 0;
  const failed = [];
  for (const t of tests) {
    try {
      await t.fn();
      passed += 1;
      console.log(`  ✓ ${t.name}`);
    } catch (err) {
      failed.push({ name: t.name, err });
      console.log(`  ✗ ${t.name}`);
      console.log(`      ${err?.message ?? err}`);
    }
  }
  const cleanupFailures = await cleanupTempDirs();
  console.log(`\n${passed}/${tests.length} 通过；失败 ${failed.length}，临时目录清理失败 ${cleanupFailures.length}`);
  if (failed.length || cleanupFailures.length) process.exitCode = 1;
}
