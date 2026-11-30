/**
 * 生图工作室联动（wardrobe）测试：纯函数 + 临时目录里的库读取。
 *
 * 不写死工具数 / 事件数 / 面板数（不变式 3）。
 * 所有素材/配置使用由 harness 登记的独立临时目录，结束后仅清理本次创建的目录。
 */
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { tempDir, test, report } from './harness.mjs';
import {
  autoOutfit, clearWardrobeCache, emptyWardrobe, enrichItems, findWardrobeItem,
  loadWardrobe, readImggenRoot, resolveWardrobeDir, wardrobeDir, wardrobeHintLine, wardrobeText,
} from '../src/life/wardrobe.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const TMP_ROOT = join(HERE, '.tmp');

const entry = (o) => JSON.stringify(o);
const KINDS = ['characters', 'outfits', 'scenes', 'props'];
async function addEntry(root, kind, name, obj = { name }) {
  const dir = join(root, kind, name);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'entry.json'), entry(obj), 'utf8');
}
async function removeFixture(path) {
  const rel = relative(TMP_ROOT, path);
  assert.ok(rel && !rel.startsWith('..') && !isAbsolute(rel), '只删除本测试的隔离子路径');
  await rm(path, { recursive: true, force: true });
}
const config = (root, extra = {}) => entry({ worlds: { imggen: { libraryRoot: root, ...extra } } });
const ioError = (code) => Object.assign(new Error(code), { code });
function observe(read) {
  const calls = [], pauses = [];
  return {
    calls, pauses,
    readText: async (path, encoding) => {
      calls.push(path);
      assert.equal(encoding, 'utf8');
      return read(path, calls.length);
    },
    pause: async (ms) => { pauses.push(ms); },
  };
}
async function configFixture() {
  const dir = await tempDir('config-', TMP_ROOT);
  const dataDir = join(dir, 'custom-data'), botDir = join(dir, 'deployment');
  await mkdir(dataDir); await mkdir(botDir);
  return { dataDir, botDir, current: join(dataDir, 'config.json'), parent: join(dir, 'config.json'), authoritative: join(botDir, 'config.json') };
}

/** 建一个迷你素材库：1 人物（带情境穿搭 + 默认服饰）、3 衣服、2 场景、1 道具。 */
async function makeLib(extra = {}) {
  const root = await tempDir('ward-', TMP_ROOT);
  if (extra.empty) return root; // 先早退：不建任何条目，测空库降级
  const mk = async (kind, name, obj) => {
    const d = join(root, kind, name);
    await mkdir(d, { recursive: true });
    await writeFile(join(d, 'entry.json'), entry(obj), 'utf8');
  };
  await mk('characters', '青', {
    name: '青', aliases: ['深深', 'shenshen'], tags: ['蓝发', '女仆'],
    desc: '蓝发少女', defaultOutfit: '女仆裙',
    outfitByContext: extra.noCtx ? {} : { 睡前: '睡衣', 刚睡醒: '睡衣', 通勤: '通勤衬衫' },
  });
  await mk('outfits', '睡衣', { name: '睡衣', aliases: ['居家服'], tags: ['睡衣', '宽松'], desc: '白色T恤' });
  await mk('outfits', '通勤衬衫', { name: '通勤衬衫', aliases: ['衬衫'], tags: ['通勤'] });
  await mk('outfits', '女仆裙', { name: '女仆裙', aliases: ['女仆装'], tags: ['洛丽塔'] });
  await mk('scenes', '卧室', { name: '卧室', aliases: [], tags: [], desc: '日系卧室' });
  await mk('scenes', '公司', { name: '公司', aliases: ['办公室'], tags: [] });
  await mk('props', '手机', { name: '手机', aliases: [], tags: [] });
  if (extra.bad) {
    // 坏条目：目录建好，但 entry.json 是坏 JSON。
    const bd = join(root, 'outfits', '坏');
    await mkdir(bd, { recursive: true });
    await writeFile(join(bd, 'entry.json'), '{不是json', 'utf8');
  }
  if (extra.loose) {
    // 散图条目：直接在 outfits/ 下放一张图片文件（不是目录）；再放一个目录但没 entry.json。
    await writeFile(join(root, 'outfits', '散图.png'), 'fake-png-bytes', 'utf8');
    const noEntry = join(root, 'outfits', '无json目录');
    await mkdir(noEntry, { recursive: true });
    await writeFile(join(noEntry, '正面.jpg'), 'fake-jpg', 'utf8');
  }
  return root;
}

const libFor = (root) => loadWardrobe(root, { cfgDir: root });

test('loadWardrobe：读到四类条目，字段齐全', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const lib = await libFor(root);
  assert.equal(lib.empty, false);
  assert.equal(lib.characters.length, 1);
  assert.equal(lib.outfits.length, 3);
  assert.equal(lib.scenes.length, 2);
  assert.equal(lib.props.length, 1);
  const qing = lib.characters.find((c) => c.name === '青');
  assert.equal(qing.aliases[0], '深深');
  assert.deepEqual(qing.outfitByContext, { 睡前: '睡衣', 刚睡醒: '睡衣', 通勤: '通勤衬衫' });
  assert.equal(qing.defaultOutfit, '女仆裙');
  const pyjama = lib.outfits.find((o) => o.name === '睡衣');
  assert.deepEqual(pyjama.aliases, ['居家服']);
});

test('loadWardrobe：目录不存在/为空时静默降级成空库，不抛', async () => {
  clearWardrobeCache();
  const nowhere = join(TMP_ROOT, '不存在-' + Date.now());
  const lib = await loadWardrobe(nowhere);
  assert.equal(lib.empty, true);
  assert.deepEqual(lib.characters, []);
  assert.deepEqual(lib.outfits, []);
  // 空目录（四类都没有条目）也降级
  const root = await makeLib({ empty: true });
  const lib2 = await libFor(root);
  assert.equal(lib2.empty, true, `root=${root} 应降级为空库，实际 empty=${lib2.empty} outfits=${lib2.outfits.length}`);
});

test('loadWardrobe：坏 entry.json 跳过，不拖垮整个库', async () => {
  clearWardrobeCache();
  const root = await makeLib({ bad: true });
  const lib = await libFor(root);
  assert.equal(lib.empty, false);
  assert.equal(lib.outfits.length, 3); // 3 个好的 + 1 个坏的被跳过
});

test('loadWardrobe：散图条目（图片文件 / 无 entry.json 的目录）跳过，不崩库', async () => {
  clearWardrobeCache();
  const root = await makeLib({ loose: true });
  const lib = await libFor(root);
  assert.equal(lib.empty, false);
  // 3 个标准条目；散图.png（文件）和无json目录（目录但没 entry.json）都跳过
  assert.equal(lib.outfits.length, 3);
  assert.ok(!lib.outfits.find((o) => o.name === '散图' || o.name === '无json目录'), '散图条目不该进库');
});

test('loadWardrobe：五个目录签名没变时缓存命中，force 强制重扫', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const a = await libFor(root);
  const b = await libFor(root);
  assert.strictEqual(a, b, '同一 mtime 返回同一个对象引用');
  // 强制重扫拿到新对象
  const c = await loadWardrobe(root, { cfgDir: root, force: true });
  assert.notStrictEqual(a, c);
  assert.equal(c.outfits.length, a.outfits.length);
});

for (const kind of KINDS) {
  test(`loadWardrobe：${kind} 增删条目，根 mtime 不变也在下次调用刷新`, async () => {
    clearWardrobeCache();
    const root = await makeLib();
    const rootBefore = (await stat(root)).mtimeMs;
    const kindDir = join(root, kind);
    const before = await libFor(root);
    await addEntry(root, kind, '新增条目');
    // 明确改变所属类的时间戳，不靠 sleep 或磁盘时钟分辨率。
    await utimes(kindDir, 1700000000, 1700000001);
    assert.equal((await stat(root)).mtimeMs, rootBefore);
    const added = await libFor(root);
    assert.notStrictEqual(added, before);
    assert.equal(added[kind].length, before[kind].length + 1);
    assert.ok(findWardrobeItem(added, kind, '新增条目'));
    await removeFixture(join(kindDir, '新增条目'));
    await utimes(kindDir, 1700000000, 1700000002);
    assert.equal((await stat(root)).mtimeMs, rootBefore);
    const removed = await libFor(root);
    assert.equal(removed[kind].length, before[kind].length);
    assert.equal(findWardrobeItem(removed, kind, '新增条目'), null);
    assert.strictEqual(await libFor(root), removed);
  });
}

test('loadWardrobe：其他类的较大 mtime 不能掩盖低 mtime 类的变化', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const rootBefore = (await stat(root)).mtimeMs;
  await utimes(join(root, 'characters'), 2000000000, 2000000000);
  await utimes(join(root, 'outfits'), 1600000000, 1600000000);
  const a = await libFor(root);
  await addEntry(root, 'outfits', '新外套');
  await utimes(join(root, 'outfits'), 1600000001, 1600000001);
  assert.equal((await stat(root)).mtimeMs, rootBefore);
  assert.ok((await stat(join(root, 'characters'))).mtimeMs > (await stat(join(root, 'outfits'))).mtimeMs);
  const b = await libFor(root);
  assert.notStrictEqual(a, b);
  assert.ok(findWardrobeItem(b, 'outfits', '新外套'));
});

test('loadWardrobe：缺失类/非目录/删除重建独立处理，空库也命中缓存', async () => {
  clearWardrobeCache();
  const root = await makeLib({ empty: true });
  const empty = await libFor(root);
  assert.equal(empty.empty, true);
  assert.strictEqual(await libFor(root), empty);
  await writeFile(join(root, 'props'), '不是目录');
  const fileKind = await libFor(root);
  assert.equal(fileKind.empty, true);
  assert.strictEqual(await libFor(root), fileKind);
  await removeFixture(join(root, 'props'));
  await addEntry(root, 'props', '书');
  const withProps = await libFor(root);
  assert.equal(withProps.props[0].name, '书');
  assert.deepEqual(withProps.characters, []);
  await removeFixture(join(root, 'props'));
  const deleted = await libFor(root);
  assert.equal(deleted.empty, true);
  assert.strictEqual(await libFor(root), deleted);
  await addEntry(root, 'props', '伞');
  assert.equal((await libFor(root)).props[0].name, '伞');
});

test('loadWardrobe：删掉一个类不丢其他类，根目录消失清缓存后可重建', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const before = await libFor(root);
  await removeFixture(join(root, 'outfits'));
  const noOutfits = await libFor(root);
  assert.deepEqual(noOutfits.outfits, []);
  assert.deepEqual(noOutfits.characters, before.characters);
  await removeFixture(root);
  assert.equal((await libFor(root)).empty, true);
  await writeFile(root, '不是素材目录');
  assert.equal((await libFor(root)).empty, true);
  await removeFixture(root);
  await addEntry(root, 'characters', '重建角色');
  const rebuilt = await libFor(root);
  assert.equal(rebuilt.characters[0].name, '重建角色');
  assert.notStrictEqual(before, rebuilt);
});

test('loadWardrobe：不同素材根目录的缓存互不覆盖', async () => {
  clearWardrobeCache();
  const first = await makeLib(), second = await makeLib();
  const a = await libFor(first), b = await libFor(second);
  assert.notStrictEqual(a, b);
  await addEntry(first, 'scenes', '公园');
  await utimes(join(first, 'scenes'), 1700000000, 1700000003);
  assert.ok(findWardrobeItem(await libFor(first), 'scenes', '公园'));
  assert.strictEqual(await libFor(second), b);
});

test('loadWardrobe：force 保证重读已有 entry.json 的内容（普通命中不承诺内容监控）', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const before = await libFor(root);
  await writeFile(join(root, 'characters', '青', 'entry.json'), entry({ name: '青', defaultOutfit: '新服饰' }));
  const refreshed = await loadWardrobe(root, { cfgDir: root, force: true });
  assert.equal(refreshed.characters[0].defaultOutfit, '新服饰');
  assert.equal(before.characters[0].defaultOutfit, '女仆裙');
  assert.notStrictEqual(before, refreshed);
});

test('wardrobeDir：cfgDir 留空用默认 <dataDir>/imggen-library（同步版，只处理手动+默认）', () => {
  assert.equal(wardrobeDir('/data', ''), join('/data', 'imggen-library'));
  assert.equal(wardrobeDir('/data', '/custom/lib'), '/custom/lib');
  assert.equal(wardrobeDir('/data', '  '), join('/data', 'imggen-library'));
});

test('readImggenRoot：从 <dataDir>/../config.json 读 worlds.imggen.libraryRoot', async () => {
  clearWardrobeCache();
  const parent = await tempDir('cfgparent-', TMP_ROOT);
  const child = join(parent, 'data');
  await mkdir(child, { recursive: true });
  await writeFile(join(parent, 'config.json'), JSON.stringify({
    worlds: { imggen: { libraryRoot: 'H:\\大肥鱼桌宠\\生图文件' } },
  }), 'utf8');
  const root = await readImggenRoot(child);
  assert.equal(root, 'H:\\大肥鱼桌宠\\生图文件');
  // config 不存在 / 没有 imggen 段 / libraryRoot 空：都返回空串
  assert.equal(await readImggenRoot(await tempDir('nocfg-', TMP_ROOT)), '');
  const empty2 = await tempDir('cfgparent2-', TMP_ROOT);
  const child2 = join(empty2, 'data');
  await mkdir(child2, { recursive: true });
  await writeFile(join(empty2, 'config.json'), JSON.stringify({ worlds: { imggen: {} } }), 'utf8');
  assert.equal(await readImggenRoot(child2), '');
});

test('resolveWardrobeDir：手动覆盖 > imggen libraryRoot > 默认路径', async () => {
  clearWardrobeCache();
  const parent = await tempDir('resparent-', TMP_ROOT);
  const dataDir = join(parent, 'data');
  await mkdir(dataDir, { recursive: true });
  await writeFile(join(parent, 'config.json'), JSON.stringify({
    worlds: { imggen: { libraryRoot: 'H:\\大肥鱼桌宠\\生图文件' } },
  }), 'utf8');
  // 1. 手动覆盖优先
  assert.equal(await resolveWardrobeDir(dataDir, '/manual'), '/manual');
  // 2. 无手动 → imggen libraryRoot
  assert.equal(await resolveWardrobeDir(dataDir, ''), 'H:\\大肥鱼桌宠\\生图文件');
  assert.equal(await resolveWardrobeDir(dataDir), 'H:\\大肥鱼桌宠\\生图文件');
  // 3. 无 imggen config → 默认路径
  const bare = await tempDir('resbare-', TMP_ROOT);
  assert.equal(await resolveWardrobeDir(bare, ''), join(bare, 'imggen-library'));
});

test('readImggenRoot：无 botDir 时同级配置优先，只有 ENOENT 才兼容父目录', async () => {
  const f = await configFixture();
  await writeFile(f.current, config('  同级素材库  '));
  await writeFile(f.parent, config('旧素材库'));
  const io = observe((path) => readFile(path, 'utf8'));
  assert.equal(await readImggenRoot(f.dataDir, io), '同级素材库');
  assert.deepEqual(io.calls, [f.current]);
  assert.deepEqual(io.pauses, []);
  await removeFixture(f.current);
  const fallback = observe((path) => readFile(path, 'utf8'));
  assert.equal(await readImggenRoot(f.dataDir, fallback), '旧素材库');
  assert.deepEqual(fallback.calls, [f.current, f.parent]);
  assert.deepEqual(fallback.pauses, []);
});

test('readImggenRoot：有效但空/缺段/坏字段的权威配置不回退旧库', async () => {
  const f = await configFixture();
  await writeFile(f.parent, config('旧素材库'));
  for (const raw of ['{}', 'null', '[]', entry({ worlds: { other: {} } }),
    config(''), config('  '), config(null), config(false), config(12)]) {
    await writeFile(f.current, raw);
    const io = observe((path) => readFile(path, 'utf8'));
    assert.equal(await readImggenRoot(f.dataDir, io), '', raw);
    assert.equal(await resolveWardrobeDir(f.dataDir, '', io), join(f.dataDir, 'imggen-library'), raw);
    assert.deepEqual(io.calls, [f.current, f.current], raw); // 两次独立解析，各只读一次
    assert.deepEqual(io.pauses, [], raw);
  }
});

test('readImggenRoot：botDir 是唯一来源，自定义 dataDir 的两份旧配置不能覆盖', async () => {
  const f = await configFixture();
  await writeFile(f.current, config('同级旧库'));
  await writeFile(f.parent, config('父级旧库'));
  await writeFile(f.authoritative, config('权威素材库'));
  const io = observe((path) => readFile(path, 'utf8'));
  assert.equal(await readImggenRoot(f.dataDir, { ...io, botDir: f.botDir }), '权威素材库');
  assert.deepEqual(io.calls, [f.authoritative]);
  assert.deepEqual(io.pauses, []);
});

test('readImggenRoot：botDir 缺文件、缺段或坏 JSON 也不猜 dataDir 路径', async () => {
  const f = await configFixture();
  for (const raw of ['missing', '{}', '{写到一半']) {
    const io = observe(async (path) => {
      if (path !== f.authoritative) return config('旧素材库');
      if (raw === 'missing') throw ioError('ENOENT');
      return raw;
    });
    assert.equal(await readImggenRoot(f.dataDir, { ...io, botDir: f.botDir }), '');
    assert.deepEqual(io.calls, raw.startsWith('{写') ? [f.authoritative, f.authoritative] : [f.authoritative]);
    assert.deepEqual(io.pauses, raw.startsWith('{写') ? [200] : []);
  }
});

for (const source of ['legacy', 'botDir']) {
  test(`readImggenRoot：${source} 坏 JSON 或读失败只同文件重试一次`, async () => {
    const f = await configFixture();
    const path = source === 'botDir' ? f.authoritative : f.current;
    const options = source === 'botDir' ? { botDir: f.botDir } : {};
    for (const code of ['JSON', 'EACCES', 'EPERM', 'EISDIR', 'ENOTDIR']) {
      const io = observe(async (candidate) => {
        if (candidate !== path) return config('旧素材库');
        if (code === 'JSON') return '{';
        throw ioError(code);
      });
      assert.equal(await readImggenRoot(f.dataDir, { ...options, ...io }), '', code);
      assert.deepEqual(io.calls, [path, path], code);
      assert.deepEqual(io.pauses, [200], code);
    }
  });
}

test('readImggenRoot：半写 JSON 恢复后取新值，重试 ENOENT 不转父目录', async () => {
  const f = await configFixture();
  for (const recovered of [true, false]) {
    const io = observe(async (path, count) => {
      if (path !== f.current) return config('旧素材库');
      if (count === 1) return '{';
      if (recovered) return config('恢复后的素材库');
      throw ioError('ENOENT');
    });
    assert.equal(await readImggenRoot(f.dataDir, io), recovered ? '恢复后的素材库' : '');
    assert.deepEqual(io.calls, [f.current, f.current]);
    assert.deepEqual(io.pauses, [200]);
  }
});

test('readImggenRoot：所有候选 ENOENT 立即降级，不等待、不创建配置', async () => {
  const f = await configFixture();
  const io = observe(async () => { throw ioError('ENOENT'); });
  assert.equal(await readImggenRoot(f.dataDir, io), '');
  assert.deepEqual(io.calls, [f.current, f.parent]);
  assert.deepEqual(io.pauses, []);
  for (const path of [f.current, f.parent, f.authoritative]) await assert.rejects(stat(path), { code: 'ENOENT' });
  assert.equal(await readImggenRoot(undefined), '');
  assert.equal(await readImggenRoot(null), '');
  assert.equal((await loadWardrobe(undefined)).empty, true);
});

test('loadWardrobe：botDir 传到解析器，显式素材路径优先且不读取配置', async () => {
  clearWardrobeCache();
  const f = await configFixture();
  const authoritativeLib = await makeLib({ empty: true });
  await addEntry(authoritativeLib, 'characters', '权威人物');
  const manualLib = await makeLib();
  await writeFile(f.authoritative, config(authoritativeLib));
  await writeFile(f.current, config(manualLib));
  await writeFile(f.parent, config(manualLib));
  assert.equal(await resolveWardrobeDir(f.dataDir, '', { botDir: f.botDir }), authoritativeLib);
  assert.equal((await loadWardrobe(f.dataDir, { botDir: f.botDir })).characters[0].name, '权威人物');
  const io = observe(() => { throw new Error('手动素材路径不应读配置'); });
  const manual = await loadWardrobe(f.dataDir, { ...io, botDir: f.botDir, cfgDir: `  ${manualLib}  ` });
  assert.equal(manual.characters[0].name, '青');
  assert.deepEqual(io.calls, []);
  assert.deepEqual(io.pauses, []);
});

test('loadWardrobe：无 opts 的旧调用支持同级和父级布局，配置更新不被素材缓存挡住', async () => {
  clearWardrobeCache();
  const f = await configFixture();
  const a = await makeLib({ empty: true }), b = await makeLib({ empty: true });
  await addEntry(a, 'characters', 'A'); await addEntry(b, 'characters', 'B');
  await writeFile(f.parent, config(a));
  assert.equal((await loadWardrobe(f.dataDir)).characters[0].name, 'A');
  await writeFile(f.current, config(b));
  assert.equal((await loadWardrobe(f.dataDir)).characters[0].name, 'B');
  await writeFile(f.current, config(a));
  assert.equal((await loadWardrobe(f.dataDir)).characters[0].name, 'A');
  await writeFile(f.current, config(''));
  assert.equal((await loadWardrobe(f.dataDir)).empty, true);
});

test('readImggenRoot：imggen 禁用/未写 enabled 仍遵循共享文件库约定，不读父级旧库', async () => {
  const f = await configFixture();
  const root = await makeLib();
  await writeFile(f.parent, config('旧素材库', { enabled: true }));
  for (const extra of [{ enabled: false }, {}]) {
    await writeFile(f.current, config(root, extra));
    const io = observe((path) => readFile(path, 'utf8'));
    assert.equal(await readImggenRoot(f.dataDir, io), root);
    assert.deepEqual(io.calls, [f.current]);
    assert.equal((await loadWardrobe(f.dataDir)).empty, false);
  }
});

test('findWardrobeItem：精确名 / 别名 / 唯一包含 / 歧义不取', async () => {
  clearWardrobeCache();
  const root = await makeLib();
  const lib = await libFor(root);
  assert.equal(findWardrobeItem(lib, 'outfits', '睡衣').name, '睡衣'); // 精确名
  assert.equal(findWardrobeItem(lib, 'outfits', '居家服').name, '睡衣'); // 别名
  assert.equal(findWardrobeItem(lib, 'scenes', '办公室').name, '公司'); // 别名
  assert.equal(findWardrobeItem(lib, 'outfits', '睡衣').name, '睡衣'); // 唯一包含「睡衣」→睡衣
  // 空名 / 不存在
  assert.equal(findWardrobeItem(lib, 'outfits', ''), null);
  assert.equal(findWardrobeItem(lib, 'outfits', '不存在的名字'), null);
});

// --------------------------------------------------------------------------
// autoOutfit 六级优先级
// --------------------------------------------------------------------------

test('autoOutfit：库空时不补，原样返回 outfit', () => {
  const lib = emptyWardrobe();
  const r = autoOutfit({ activity: '在家', outfit: '随便穿' }, lib);
  assert.equal(r.outfit, '随便穿');
  assert.equal(r.source, 'model');
  const r2 = autoOutfit({ activity: '在家' }, lib);
  assert.equal(r2.outfit, '');
});

test('autoOutfit：① 模型填的优先，能对上库就归一成正名', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const r = autoOutfit({ activity: '睡觉', outfit: '居家服' }, lib); // 别名→正名
  assert.equal(r.outfit, '睡衣');
  assert.equal(r.source, 'model');
  // 对不上库也保留原值
  const r2 = autoOutfit({ activity: '出门', outfit: '运动服' }, lib);
  assert.equal(r2.outfit, '运动服');
  assert.equal(r2.source, 'model');
});

test('autoOutfit：② 延续上一段（context miss 时 carry；睡觉不延续）', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  // 起床标了 situation=刚睡醒→context 命中睡衣（情境优先，不是 carry）
  const r0 = autoOutfit({ activity: '起床洗漱', situation: '刚睡醒' }, lib, '随便');
  assert.equal(r0.outfit, '睡衣');
  assert.equal(r0.source, 'context');
  // situation=休闲：context miss → 情境默认表命中居家针织服，但库里没有 → 跳过 → carry 睡衣
  const r = autoOutfit({ activity: '起床', situation: '休闲' }, lib, '睡衣');
  assert.equal(r.outfit, '睡衣');
  assert.equal(r.source, 'carry');
  // 睡觉那一段不延续（哪怕有 prevOutfit），且没标情境→空
  const r2 = autoOutfit({ activity: '睡觉' }, lib, '女仆裙');
  assert.equal(r2.outfit, '');
});

test('autoOutfit：③ 情境默认（没配 outfitByContext 时，situation 关键词自带默认）', async () => {
  clearWardrobeCache();
  // 人物没配 outfitByContext——靠内置常识表：睡前→睡衣、通勤→通勤衬衫
  const lib = await libFor(await makeLib({ noCtx: true }));
  assert.deepEqual(lib.characters[0].outfitByContext, {}, '人物没配情境穿搭');
  // situation=睡前：context miss → 情境默认表命中睡衣，库里有睡衣→补睡衣
  const r = autoOutfit({ activity: '准备睡觉', situation: '睡前' }, lib, '');
  assert.equal(r.outfit, '睡衣');
  assert.equal(r.source, 'situation-default');
  // situation=通勤：情境默认表命中通勤衬衫
  const r2 = autoOutfit({ activity: '上班', situation: '通勤' }, lib, '');
  assert.equal(r2.outfit, '通勤衬衫');
  assert.equal(r2.source, 'situation-default');
  // 情境默认表命中的 outfit 库里没有（删掉居家针织服就 find 不到）→跳过，往下走
  const r3 = autoOutfit({ activity: '在家', situation: '休闲' }, lib, '女仆裙');
  // 休闲→居家针织服，库里没有居家针织服 → find 不到 → 跳过 → carry 女仆裙
  assert.equal(r3.outfit, '女仆裙');
  assert.equal(r3.source, 'carry');
});

test('autoOutfit：④ 情境穿搭 outfitByContext[睡前→睡衣]', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const r = autoOutfit({ activity: '准备睡觉', situation: '睡前' }, lib, '');
  assert.equal(r.outfit, '睡衣');
  assert.equal(r.source, 'context');
  // 情境对不上就往下走
  const r2 = autoOutfit({ activity: '看电视', situation: '休闲' }, lib, '');
  assert.ok(r2.source !== 'context');
});

test('autoOutfit：⑤ defaultOutfit 兜底（无情境无场景时）', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const r = autoOutfit({ activity: '在家玩' }, lib, ''); // 无 situation、无 scene
  assert.equal(r.outfit, '女仆裙');
  assert.equal(r.source, 'default');
});

// --------------------------------------------------------------------------
// enrichItems
// --------------------------------------------------------------------------

test('enrichItems：库空时原样返回（不改）', async () => {
  const items = [{ start: '00:00', end: '08:00', activity: '睡觉' }];
  assert.strictEqual(enrichItems(items, emptyWardrobe()), items);
});

test('enrichItems：补 outfit + 延续 + scene 正名归一，不覆盖模型填的', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const items = [
    { start: '00:00', end: '08:00', activity: '睡觉', situation: '睡前' },
    { start: '08:00', end: '09:00', activity: '起床洗漱', situation: '刚睡醒' },
    { start: '09:00', end: '18:00', activity: '上班', scene: '办公室', situation: '通勤' }, // scene 别名→公司，情境→通勤衬衫
    { start: '18:00', end: '24:00', activity: '回家', outfit: '运动服' }, // 模型填的，保留
  ];
  const out = enrichItems(items, lib);
  assert.equal(out[0].outfit, '睡衣'); // 睡前→睡衣（context）
  assert.equal(out[0].outfitSource, 'context');
  assert.equal(out[1].outfit, '睡衣'); // 刚睡醒→睡衣（context，情境优先于 carry）
  assert.equal(out[1].outfitSource, 'context');
  assert.equal(out[2].scene, '公司'); // 别名归一
  assert.equal(out[2].outfit, '通勤衬衫'); // 通勤→通勤衬衫（context）
  assert.equal(out[2].outfitSource, 'context');
  assert.equal(out[3].outfit, '运动服'); // 模型填的保留
  assert.ok(!out[3].outfitSource || out[3].outfitSource === undefined);
});

// --------------------------------------------------------------------------
// 文本
// --------------------------------------------------------------------------

test('wardrobeText / wardrobeHintLine：库空返回空串', () => {
  assert.equal(wardrobeText(emptyWardrobe()), '');
  assert.equal(wardrobeHintLine(emptyWardrobe()), '');
});

test('wardrobeText：库非空列出人物/衣柜/场景/道具 + 情境穿搭', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const t = wardrobeText(lib);
  assert.ok(t.includes('青'));
  assert.ok(t.includes('睡衣'));
  assert.ok(t.includes('卧室'));
  assert.ok(t.includes('手机'));
  assert.ok(t.includes('睡前→睡衣'), '列出情境穿搭');
  assert.ok(t.includes('平时穿：女仆裙'), '列出默认服饰');
});

test('wardrobeHintLine：指向鱼的生图包 + 人物名', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const line = wardrobeHintLine(lib);
  assert.ok(line.includes('鱼的生图包'));
  assert.ok(line.includes('青'));
  assert.ok(line.includes('imggen_draw'));
});

try {
  await report();
} finally {
  clearWardrobeCache();
}
