import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'webui/index.js');
const output = path.join(root, 'dist/webui.js');
const check = process.argv.includes('--check');
const visited = new Set();
const modules = [];

async function visit(file) {
  const resolved = path.resolve(path.dirname(file), file === entry ? path.basename(file) : file);
  if (visited.has(resolved)) return;
  visited.add(resolved);
  const source = await readFile(resolved, 'utf8');
  const imports = [...source.matchAll(/^import\s+(?:[^'";]+\s+from\s+)?['"](.+?)['"];?\s*$/gm)];
  for (const match of imports) await visit(path.resolve(path.dirname(resolved), match[1]));
  modules.push(source.replace(/^import\s+(?:[^'";]+\s+from\s+)?['"].+?['"];?\s*\r?\n/gm, '')
    .replace(/^export\s+default\s+/gm, '__WEBUI_DEFAULT__ ')
    .replace(/^export\s+/gm, '')
    .replace(/^__WEBUI_DEFAULT__ /gm, 'export default '));
}

await visit(entry);
const bundled = modules.join('\n');
if (check) {
  const current = await readFile(output, 'utf8');
  if (current !== bundled) {
    console.error('dist/webui.js is out of date; run npm run build:webui');
    process.exitCode = 1;
  }
} else {
  await writeFile(output, bundled, 'utf8');
}
