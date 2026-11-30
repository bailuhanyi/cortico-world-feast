/** Focused subprocess regressions; deliberately outside the original suite list. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const harnessUrl = new URL('./harness.mjs', import.meta.url).href;
const sandbox = await mkdtemp(join(tmpdir(), 'feed-world-hygiene-regression-'));
const workers = [];

function worker(source, extraEnv) {
  const child = spawn(process.execPath, ['--input-type=module', '-e', source], {
    env: { ...process.env, ...extraEnv }, stdio: 'inherit', windowsHide: true,
  });
  const result = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code) => resolve(code));
  });
  // Attach a rejection handler immediately, including when waiting for markers.
  result.catch(() => {});
  const deadline = setTimeout(() => child.kill(), 15000);
  result.finally(() => clearTimeout(deadline)).catch(() => {});
  const entry = { child, result };
  workers.push(entry);
  return entry;
}

async function marker(path) {
  for (let attempt = 0; attempt < 400; attempt += 1) {
    try { return await readFile(path, 'utf8'); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    await delay(25);
  }
  throw new Error(`Timed out waiting for fixture marker: ${path}`);
}

async function absent(path) {
  await assert.rejects(access(path), { code: 'ENOENT' });
}

const common = `
import { writeFile, access } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
const { tempDir, test, report } = await import(${JSON.stringify(harnessUrl)});
const dir = await tempDir('same-prefix-', process.env.HYGIENE_PARENT);
await writeFile(process.env.HYGIENE_MARKER, dir, 'utf8');
`;

async function concurrentScenario(name, historical, fail) {
  const root = join(sandbox, name);
  const parent = join(root, 'nested', 'shared');
  await mkdir(root);
  const historyFile = join(parent, 'same-prefix-historical', 'keep.txt');
  if (historical) {
    await mkdir(join(parent, 'same-prefix-historical'), { recursive: true });
    await writeFile(historyFile, 'historical bytes must survive', 'utf8');
  }
  const heldMarker = join(root, 'held.txt');
  const release = join(root, 'release');
  const held = worker(common + `
for (let attempt = 0; ; attempt += 1) {
  try { await access(process.env.HYGIENE_RELEASE); break; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (attempt >= 400) throw new Error('Timed out waiting for release');
  await delay(25);
}
test('concurrent process still owns its fixture', () => {});
await report();
`, { HYGIENE_PARENT: parent, HYGIENE_MARKER: heldMarker, HYGIENE_RELEASE: release });
  const heldDir = await marker(heldMarker);
  const ownMarker = join(root, 'own.txt');
  const own = worker(common + `
test('controlled ${fail ? 'failure' : 'success'}', () => {
  ${fail ? "throw new Error('expected hygiene regression failure');" : ''}
});
test('later case is still executed', async () => {
  await writeFile(process.env.HYGIENE_MARKER + '.continued', 'yes', 'utf8');
});
await report();
`, { HYGIENE_PARENT: parent, HYGIENE_MARKER: ownMarker });
  const ownDir = await marker(ownMarker);
  assert.equal(await own.result, fail ? 1 : 0);
  assert.equal(await readFile(ownMarker + '.continued', 'utf8'), 'yes');
  await absent(ownDir);
  await access(heldDir);
  if (historical) assert.equal(await readFile(historyFile, 'utf8'), 'historical bytes must survive');
  await writeFile(release, 'release', 'utf8');
  assert.equal(await held.result, 0);
  await absent(heldDir);
  if (historical) {
    assert.equal(await readFile(historyFile, 'utf8'), 'historical bytes must survive');
  } else {
    // The creator may remove only the empty parents returned by its mkdir call.
    await absent(join(root, 'nested'));
  }
  console.log(`PASS ${name}: own fixture removed; concurrent fixture preserved until release; historical=${historical}; child exit=${fail ? 1 : 0}`);
}

try {
  await concurrentScenario('success-with-history', true, false);
  await concurrentScenario('failure-with-history', true, true);
  await concurrentScenario('new-parent-with-concurrent-owner', false, false);
  console.log('Hygiene regression: 3/3 scenarios passed.');
} finally {
  for (const { child } of workers) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
  await Promise.allSettled(workers.map(({ result }) => result));
  await rm(sandbox, { recursive: true, force: true });
}
