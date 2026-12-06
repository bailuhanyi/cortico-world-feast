/**
 * 生图工作室联动（wardrobe）测试：纯函数 + 临时目录里的库读取。
 *
 * 不写死工具数 / 事件数 / 面板数（不变式 3）。
 * 所有素材/配置使用由 harness 登记的独立临时目录，结束后仅清理本次创建的目录。
 */
import assert from 'node:assert/strict';
import { mkdir, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { tempDir, test, report } from './harness.mjs';
import {
  autoOutfit, clearWardrobeCache, emptyWardrobe, enrichItems, findWardrobeItem,
  loadWardrobe, resolveWardrobeDir, wardrobeDir, wardrobeHintLine, wardrobeText,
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

test('resolveWardrobeDir：仅手填目录优先，否则默认，不受三处外部配置影响', async () => {
  const f = await configFixture();
  for (const path of [f.current, f.parent, f.authoritative]) await writeFile(path, config('外部素材库'));
  const options = { botDir: f.botDir, readText: () => assert.fail('不得读取配置'), pause: () => assert.fail('不得重试配置') };
  for (const cfgDir of [undefined, null, '', '  ', false, 12]) {
    assert.equal(await resolveWardrobeDir(f.dataDir, cfgDir, options), join(f.dataDir, 'imggen-library'));
    assert.equal(wardrobeDir(f.dataDir, cfgDir), join(f.dataDir, 'imggen-library'));
  }
  assert.equal(await resolveWardrobeDir(f.dataDir, '  /manual  ', options), '/manual');
  assert.equal(wardrobeDir(f.dataDir, '  /manual  '), '/manual');
});

test('loadWardrobe：忽略外部 libraryRoot，读取默认库或手填目录', async () => {
  clearWardrobeCache();
  const f = await configFixture();
  const foreignLib = await makeLib();
  const defaultLib = join(f.dataDir, 'imggen-library');
  await addEntry(defaultLib, 'characters', '默认人物');
  for (const path of [f.current, f.parent, f.authoritative]) await writeFile(path, config(foreignLib));
  const options = { botDir: f.botDir, readText: () => assert.fail('不得读取配置') };
  assert.equal((await loadWardrobe(f.dataDir)).characters[0].name, '默认人物');
  assert.equal((await loadWardrobe(f.dataDir, options)).characters[0].name, '默认人物');
  const manual = await loadWardrobe(f.dataDir, { ...options, cfgDir: `  ${foreignLib}  ` });
  assert.equal(manual.characters[0].name, '青');
});

test('loadWardrobe：外部配置改动和损坏不切换默认库，手填目录可切换', async () => {
  clearWardrobeCache();
  const f = await configFixture();
  const first = await makeLib({ empty: true }), second = await makeLib({ empty: true });
  await addEntry(first, 'characters', 'A');
  await addEntry(second, 'characters', 'B');
  const defaultLib = join(f.dataDir, 'imggen-library');
  await addEntry(defaultLib, 'characters', '默认人物');
  for (const content of [config(first), config(second), '{损坏', '{}']) {
    for (const path of [f.current, f.parent, f.authoritative]) await writeFile(path, content);
    assert.equal((await loadWardrobe(f.dataDir, { botDir: f.botDir, force: true })).characters[0].name, '默认人物');
  }
  assert.equal((await loadWardrobe(f.dataDir, { cfgDir: first })).characters[0].name, 'A');
  assert.equal((await loadWardrobe(f.dataDir, { cfgDir: second })).characters[0].name, 'B');
});

test('loadWardrobe：外部库存在也不代替缺失的默认库或无效手填目录', async () => {
  const f = await configFixture();
  const foreignLib = await makeLib();
  for (const path of [f.current, f.parent, f.authoritative]) await writeFile(path, config(foreignLib));
  assert.equal((await loadWardrobe(f.dataDir, { botDir: f.botDir })).empty, true);
  assert.equal((await loadWardrobe(f.dataDir, { cfgDir: join(f.dataDir, 'missing') })).empty, true);
  assert.equal((await loadWardrobe(undefined)).empty, true);
  assert.equal((await loadWardrobe(null)).empty, true);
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

test('wardrobeHintLine：保留人物名与生图日程约束', async () => {
  clearWardrobeCache();
  const lib = await libFor(await makeLib());
  const line = wardrobeHintLine(lib);
  assert.ok(line.includes('发图穿着/地点/情境按日程'));
  assert.ok(line.includes('青'));
  assert.ok(line.includes('imggen_draw'));
  assert.ok(line.includes('outfits/scene/props/situation 填日程名'));
});

try {
  await report();
} finally {
  clearWardrobeCache();
}
