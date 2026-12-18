/**
 * Run the package's test files in the same order as the former `npm test` chain.
 * Each file gets a fresh Node process so failures are attributable per file, but
 * the loop continues until every requested file has an exit code.
 */
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const TEST_FILES = [
  'test/storage.test.mjs',
  'test/presets.test.mjs',
  'test/calendar.test.mjs',
  'test/ux-backend.test.mjs',
  'test/experience.test.mjs',
  'test/threads.test.mjs',
  'test/moments.test.mjs',
  'test/household.test.mjs',
  'test/journal.test.mjs',
  'test/dishes.test.mjs',
  'test/eat.test.mjs',
  'test/insights.test.mjs',
  'test/state.test.mjs',
  'test/combos.test.mjs',
  'test/together.test.mjs',
  'test/life.test.mjs',
  'test/rhythm.test.mjs',
  'test/wardrobe.test.mjs',
  'test/life-world.test.mjs',
  'test/weather.test.mjs',
  'test/linked-config.test.mjs',
  'test/funlink.test.mjs',
  'test/storylink.test.mjs',
  'test/cottage.test.mjs',
  'test/collectibles.test.mjs',
  'test/cottage-ui.test.mjs',
  'test/world.test.mjs',
  'test/panels.test.mjs',
];

function runNode(label, args, env = process.env) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const child = spawn(process.execPath, args, { cwd: ROOT, env, stdio: 'inherit', windowsHide: true });
    child.once('error', (error) => {
      console.error(`[runner] could not start ${label}: ${error.message}`);
      finish({ code: 1, error });
    });
    child.once('close', (code, signal) => {
      finish({ code: Number.isInteger(code) ? code : 1, signal });
    });
  });
}

async function runCases(cases, heading) {
  const started = performance.now();
  const results = [];
  console.log(`${heading}: ${cases.length} 个文件，按序执行；单项失败不会跳过后续项。`);
  for (const item of cases) {
    console.log(`\n[test] ${item.label}`);
    const result = await runNode(item.label, item.args, item.env ?? process.env);
    results.push({ ...item, ...result });
    console.log(`[exit] ${item.label}: ${result.code}`);
  }
  const elapsedMs = Math.round(performance.now() - started);
  const failures = results.filter(({ code }) => code !== 0);
  console.log('\n[test summary]');
  for (const { label, code } of results) console.log(`  ${code === 0 ? 'PASS' : 'FAIL'} ${label}: exit ${code}`);
  console.log(`Files: ${results.length}; passed: ${results.length - failures.length}; failed: ${failures.length}`);
  console.log(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);
  console.log(`Runner exit code: ${failures.length ? 1 : 0}`);
  return { exitCode: failures.length ? 1 : 0, results };
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--self-test-failure') {
  // One child reports a controlled assertion failure; both its later assertion
  // and the runner's next child must execute, and the harness-owned temp dir
  // must be gone after report() returns despite the failure.
  const probeDir = await mkdtemp(join(tmpdir(), 'feed-world-runner-probe-'));
  const marker = join(probeDir, 'harness-temp-path.txt');
  const harnessUrl = pathToFileURL(join(ROOT, 'test', 'harness.mjs')).href;
  const fixture = [
    "import { appendFile, writeFile } from 'node:fs/promises';",
    `const { tempDir, test, report } = await import(${JSON.stringify(harnessUrl)});`,
    "const dir = await tempDir('feed-world-harness-probe-');",
    "await writeFile(process.env.FEAST_HARNESS_PROBE_MARKER, dir, 'utf8');",
    "test('controlled assertion failure', () => { throw new Error('intentional controlled failure'); });",
    "test('later assertion after failure', async () => { console.log('HARNESS_CONTINUATION_PASSED'); await appendFile(process.env.FEAST_HARNESS_PROBE_MARKER, '\\nHARNESS_CONTINUATION_PASSED', 'utf8'); });",
    'await report();',
  ].join('\n');
  const env = { ...process.env, FEAST_HARNESS_PROBE_MARKER: marker };
  const probe = [
    { label: 'controlled-failure-test-file', args: ['--input-type=module', '-e', fixture], env },
    { label: 'continuation-after-failed-file', args: ['-e', "console.log('RUNNER_CONTINUATION_PASSED');"], env },
  ];
  try {
    const { results } = await runCases(probe, 'Runner self-test');
    let markerText = '';
    let managedTempDir = '';
    try {
      markerText = await readFile(marker, 'utf8');
      managedTempDir = markerText.split(/\r?\n/, 1)[0];
    } catch (error) {
      console.error(`Self-test could not read harness cleanup marker: ${error.message}`);
    }
    let tempWasRemoved = false;
    if (managedTempDir) {
      try { await stat(managedTempDir); }
      catch (error) { if (error?.code === 'ENOENT') tempWasRemoved = true; else throw error; }
    }
    const verified = results[0]?.code === 1
      && results[1]?.code === 0
      && markerText.includes('HARNESS_CONTINUATION_PASSED')
      && tempWasRemoved;
    console.log(`Self-test verification: ${verified ? 'PASS' : 'FAIL'}; harness cleanup=${tempWasRemoved ? 'removed' : 'not removed'}, assertion/file continuation=${markerText.includes('HARNESS_CONTINUATION_PASSED') && results[1]?.code === 0 ? 'ran' : 'missing'}.`);
    process.exitCode = verified ? 1 : 2; // Exit 1 is expected: the controlled failure must propagate.
  } finally {
    await rm(probeDir, { recursive: true, force: true });
  }
} else if (args.length === 0) {
  const result = await runCases(TEST_FILES.map((file) => ({ label: file, args: [file] })), 'Full test suite');
  process.exitCode = result.exitCode;
} else {
  console.error('Usage: node test/runner.mjs [--self-test-failure]');
  process.exitCode = 2;
}
