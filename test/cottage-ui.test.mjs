import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS } from '../src/config.js';
import { writeDay } from '../src/life/index.js';
import { validateLayoutSubmission } from '../src/cottage/catalog.js';
import {
  COTTAGE_CANVAS_SPEC, COTTAGE_ROOM_POLY, cottageBuildWalkPath, cottageCloneLayout, cottageMoveGroup, cottageResolveFishTarget,
  cottagePointInPoly, cottageReorderLayer, cottageScaleGroup, cottageStripLayout, cottageResolveTraceBoxes,
} from '../webui/cottage/geometry.js';
import { cottageBreathOffset, cottagePageTurnProgress, cottageDrawInteriorLighting, cottageSunPosition } from '../webui/cottage/effects.js';
import { cottageBodyFrame } from '../webui/cottage/motion.js';
import { createCottageRenderer } from '../webui/cottage/renderer.js';

const TMP_ROOT = join(dirname(fileURLToPath(import.meta.url)), '.tmp');
test('小屋动效支持起身、迈步与落座，关闭时保持静止，光照随时间变化', () => {
  const walk = { previous: 'reading', elapsed: 0, arrived: 0, dist: 0, total: 120 };
  assert.equal(cottageBodyFrame('watching', 0, walk, true).pose, 'reading');
  const step = cottageBodyFrame('watching', 1, { ...walk, elapsed: 1, dist: 60 }, true);
  assert.equal(step.pose, 'idle');
  assert.notEqual(step.step, 0);
  assert.equal(cottageBodyFrame('watching', 3, { ...walk, elapsed: 3, arrived: 0.4, dist: 120 }, true).pose, 'watching');
  assert.equal(cottageBodyFrame('idle', 8, null, true).reach, 1);
  assert.deepEqual(cottageBodyFrame('idle', 8, walk, false), { pose: 'idle', step: 0, lift: 0, reach: 0, blink: false, lean: 0 });
  assert.ok(cottageSunPosition(480).shift < 0 && cottageSunPosition(960).shift > 0);
  assert.ok(cottageSunPosition(720).intensity > cottageSunPosition(500).intensity);
});
const TZ = 'Asia/Shanghai';
const DAY = '2026-12-13';
const at = (hm) => Date.parse(`${DAY}T${hm}:00+08:00`);
const tick = () => new Promise((r) => setImmediate(r));
const makeDay = (items, extra = {}) => ({
  date: DAY, dayType: { id: 'restday', name: '休息日' }, work: false, title: '海边休息日', mood: '轻松',
  items, mealSlots: [], source: 'manual', by: 'owner', generatedAt: at('08:00'), changes: [], ...extra,
});

class DomNode {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.childNodes = []; this.className = ''; this._text = ''; this.style = {}; this.attributes = {};
    this._listeners = {}; this.value = ''; this.checked = false; this.disabled = false; this.hidden = false;
    this.placeholder = ''; this.dataset = {}; this.parentNode = null;
    this.scrollTop = 0; this.scrollHeight = 0; this.clientHeight = 0; this.selectionStart = 0; this.selectionEnd = 0;
    if (this.tagName === 'DETAILS') this.open = false;
  }
  contains(n) { return n === this || this.childNodes.some((c) => c.contains(n)); }
  get parentElement() { return this.parentNode; }
  get children() { return this.childNodes.filter((n) => n.tagName !== '#TEXT'); }
  get firstChild() { return this.childNodes[0] ?? null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  scrollIntoView() {}
  get textContent() { return this.childNodes.length ? this.childNodes.map((c) => c.textContent).join('') : this._text; }
  set textContent(v) { this.replaceChildren(); this._text = v == null ? '' : String(v); }
  static from(n) { return n instanceof DomNode ? n : Object.assign(new DomNode('#text'), { _text: String(n) }); }
  appendChild(n) { return this.insertBefore(n, null); }
  append(...ns) { ns.forEach((n) => this.appendChild(DomNode.from(n))); }
  prepend(...ns) { const f = this.firstChild; ns.forEach((n) => this.insertBefore(DomNode.from(n), f)); }
  insertBefore(n, ref) {
    if (n === ref) return n;
    n.remove();
    const i = ref ? this.childNodes.indexOf(ref) : this.childNodes.length;
    this.childNodes.splice(i, 0, n); n.parentNode = this; this._text = ''; return n;
  }
  replaceChildren(...ns) { for (const c of [...this.childNodes]) c.remove(); this._text = ''; this.append(...ns); }
  replaceChild(n, old) { if (n !== old) { this.insertBefore(n, old); old.remove(); } return old; }
  replaceWith(...ns) { if (!this.parentNode) return; for (const n of ns) this.parentNode.insertBefore(DomNode.from(n), this); if (!ns.includes(this)) this.remove(); }
  remove() {
    if (!this.parentNode) return;
    const i = this.parentNode.childNodes.indexOf(this);
    if (i >= 0) this.parentNode.childNodes.splice(i, 1);
    this.parentNode = null;
    if (globalThis.document?.activeElement && this.contains(globalThis.document.activeElement)) globalThis.document.activeElement = null;
  }
  get classList() {
    const s = this;
    return {
      add: (...ns) => { const set = new Set(s.className.split(' ').filter(Boolean)); ns.forEach((n) => set.add(n)); s.className = [...set].join(' '); },
      remove: (...ns) => { const drop = new Set(ns); s.className = s.className.split(' ').filter((n) => n && !drop.has(n)).join(' '); },
      contains: (n) => s.className.split(' ').includes(n),
    };
  }
  addEventListener(type, fn) { (this._listeners[type] ??= []).push(fn); }
  removeEventListener(type, fn) { this._listeners[type] = (this._listeners[type] ?? []).filter((f) => f !== fn); }
  setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'class') this.className = String(v); if (k === 'id') this.id = String(v); if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = String(v); }
  getAttribute(k) { return k === 'id' ? (this.id ?? null) : (this.attributes[k] ?? null); }
  removeAttribute(k) { delete this.attributes[k]; if (k === 'id') delete this.id; }
  focus() { if (globalThis.document) globalThis.document.activeElement = this; }
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
  click() { if (!this.disabled) this.fire('click'); }
  fire(type = 'click', init = {}) {
    const ev = { type, target: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...init };
    for (const fn of this._listeners[type] ?? []) fn(ev);
    if (typeof this[`on${type}`] === 'function') this[`on${type}`](ev);
  }
  *walk() { yield this; for (const c of this.childNodes) yield* c.walk(); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  querySelectorAll(sel) { return [...this.walk()].slice(1).filter((n) => n.matches(sel)); }
  matches(sel) {
    return sel.split(',').some((part) => {
      let ok = true;
      const plain = part.trim().replace(/\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/g, (_, k, q, sq, b) => {
        const val = q ?? sq ?? b; const cur = this.getAttribute(k);
        ok &&= cur !== null && (val === undefined || cur === val); return '';
      });
      const tag = /^[\w-]+/.exec(plain)?.[0];
      if (tag && tag.toUpperCase() !== this.tagName) return false;
      for (const [, p, tok] of plain.matchAll(/([.#])([\w-]+)/g)) if (p === '.' ? !this.classList.contains(tok) : this.id !== tok) return false;
      return ok;
    });
  }
  closest(sel) { return this.matches(sel) ? this : (this.parentElement?.closest(sel) ?? null); }
  findBtn(text) { return [...this.walk()].find((n) => n.tagName === 'BUTTON' && n.textContent === text) ?? null; }
}

async function waitFor(check, what, ms = 2500) {
  const start = performance.now();
  for (;;) {
    const v = check();
    if (v) return v;
    if (performance.now() - start > ms) throw new Error(`等待 ${what} 超时`);
    await new Promise((r) => setTimeout(r, 2));
  }
}

async function clickAndRefresh(btn, method, invocations) {
  assert.ok(btn, `缺少触发 ${method} 的按钮`);
  const calls = invocations.filter((c) => c.method === method && 'result' in c).length;
  const lists = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
  btn.click();
  await waitFor(() => invocations.filter((c) => c.method === method && 'result' in c).length > calls, method);
  await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > lists, `${method} list`);
  await tick();
}

const restoreProp = (k, d) => { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; };
async function withToday({ now = () => at('20:30'), cfg = {}, rawCfg = null, day = null, language = 'zh', dataDir: reuseDir = null, storage = null, canvas2d = false, readCollectibles = null }, fn) {
  const saved = ['document', 'window', 'getComputedStyle', 'localStorage'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const makeCtx2d = () => new Proxy({
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h) * 4) }),
  }, { get: (target, prop) => (prop in target ? target[prop] : () => {}) });
  const makeNode = (t) => {
    const node = new DomNode(t);
    if (canvas2d && String(t).toUpperCase() === 'CANVAS') {
      node.width = 0; node.height = 0;
      node.getContext = () => makeCtx2d();
      node.getBoundingClientRect = () => ({
        left: 0, top: 0, width: COTTAGE_CANVAS_SPEC.viewWidth, height: COTTAGE_CANVAS_SPEC.viewHeight,
        right: COTTAGE_CANVAS_SPEC.viewWidth, bottom: COTTAGE_CANVAS_SPEC.viewHeight,
      });
    }
    return node;
  };
  const doc = { createElement: makeNode, createElementNS: (ns, t) => Object.assign(makeNode(t), { namespaceURI: ns }), createTextNode: (t) => Object.assign(new DomNode('#text'), { _text: String(t) }), activeElement: null, hidden: false, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: doc });
  Object.defineProperty(globalThis, 'window', { configurable: true, writable: true, value: { addEventListener() {}, removeEventListener() {} } });
  Object.defineProperty(globalThis, 'getComputedStyle', { configurable: true, writable: true, value: (n) => n.style ?? {} });
  if (storage) Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: storage });
  let world = null, handle = null;
  const ac = new AbortController();
  const intervals = [];
  try {
    const dataDir = reuseDir ?? await tempDir('cottage-ui-', TMP_ROOT);
    if (day && !reuseDir) await writeDay(dataDir, day);
    const liveCfg = rawCfg ?? { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, ...cfg };
    world = new FeastWorld({
      cfg: liveCfg,
      dataDir, timezone: TZ, now, random: () => 0.5, timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
      ...(readCollectibles ? { readCollectibles } : {}),
    });
    await world.start({ log: { info() {}, warn() {}, debug() {} }, async pushEvent(e) { return { ...e, cursor: 1 }; } });
    const decl = world.webUi(language);
    const { default: bundle } = await import('../dist/webui.js');
    const root = new DomNode('div');
    const invocations = [];
    const ctx = {
      pageId: 'world:feast', panelId: 'today', language, root, signal: ac.signal,
      timeout: () => ({ dispose() {} }),
      interval: (cb, ms) => { const entry = { cb, ms, active: true }; intervals.push(entry); return { dispose() { entry.active = false; } }; },
      async invoke(method, args = []) {
        const rec = { method, args }; invocations.push(rec);
        rec.result = await decl.invoke('today', method, args); return rec.result;
      },
    };
    handle = await bundle.panels.today.mount(ctx);
    await tick();
    await fn({ root, decl, invocations, world, panels: handle, liveCfg, intervals, dataDir });
  } finally {
    try { handle?.dispose?.(); } finally { ac.abort(); }
    if (world) await world.stop();
    for (const [k, d] of saved) restoreProp(k, d);
  }
}

test('1. Geometry & pathfinder: rigid parent-child move/scale, backend validation & corridor walk', () => {
  const base = cottageCloneLayout(), byId = (arr) => Object.fromEntries(arr.map((it) => [it.id, it]));
  const bMap = byId(base);
  const movedTv = cottageMoveGroup(base, 'tv-cabinet', 12, -8);
  assert.equal(movedTv.ok, true);
  for (const id of ['tv-cabinet', 'television', 'game-console']) {
    assert.deepEqual([byId(movedTv.items)[id].x - bMap[id].x, byId(movedTv.items)[id].y - bMap[id].y], [12, -8]);
  }
  const movedTable = cottageMoveGroup(base, 'coffee-table', -10, 6);
  assert.equal(movedTable.ok, true);
  for (const id of ['coffee-table', 'controller']) {
    assert.deepEqual([byId(movedTable.items)[id].x - bMap[id].x, byId(movedTable.items)[id].y - bMap[id].y], [-10, 6]);
  }
  assert.equal(cottageMoveGroup(base, 'tv-cabinet', -500, -500).ok, false);
  const scaled = cottageScaleGroup(base, 'tv-cabinet', 1);
  assert.equal(scaled.ok, true);
  for (const id of ['tv-cabinet', 'television', 'game-console']) assert.ok(byId(scaled.items)[id].width > bMap[id].width);
  assert.equal(validateLayoutSubmission(cottageStripLayout(scaled.items)).length, 16);
  const path = cottageBuildWalkPath([364, 499], [960, 440]);
  assert.ok(path.length >= 3);
  for (const pt of path) assert.equal(cottagePointInPoly(pt.x, pt.y, COTTAGE_ROOM_POLY), true);
});

test('2. Module isolation: cottageEnabled=false hides host, skips cottage DOM & 0 asset calls', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  await withToday({ cfg: { cottageEnabled: false }, day }, ({ root, invocations }) => {
    assert.equal(root.querySelector('.feast-cottage-host')?.hidden, true);
    assert.equal(root.querySelector('.feast-cottage'), null);
    assert.equal(invocations.filter((c) => c.method === 'cottageAssets').length, 0);
    assert.ok(root.querySelector('.feast-today-content')?.textContent.includes('海边休息日'));
  });
});

test('3. Schedule sync, on-demand assets and temporary poses without scripted interactions or fake actuals', async () => {
  const day = makeDay([
    { start: '00:00', end: '20:00', activity: '在家读书', location: '家', detail: '' },
    { start: '20:00', end: '22:00', activity: '在家看剧', location: '家', detail: '' },
    { start: '22:00', end: '24:00', activity: '睡觉', location: '家', detail: '' },
  ]);
  await withToday({ cfg: { cottageEnabled: true }, day, now: () => at('20:30') }, async ({ root, decl, invocations }) => {
    const cottage = root.querySelector('.feast-cottage');
    assert.ok(cottage && !cottage.hidden);
    const pillsText = () => cottage.querySelectorAll('.feast-cottage-pill').map((n) => n.textContent).join('|');
    assert.ok(pillsText().includes('看剧') && pillsText().includes('跟随日程'));
    await waitFor(() => invocations.find((c) => c.method === 'cottageAssets' && 'result' in c), 'cottageAssets');
    const assetCalls = invocations.filter((c) => c.method === 'cottageAssets');
    assert.equal(assetCalls.length, 1);
    assert.ok(assetCalls[0].args[0].ids.includes('room-cutout') && assetCalls[0].args[0].ids.includes('chibi:watching'));
    assert.ok(!assetCalls[0].args[0].ids.includes('chibi:cooking'));

    const follow = cottage.findBtn('恢复跟随日程');
    assert.equal(follow.hidden, true);
    await clickAndRefresh(cottage.querySelector('.feast-cottage-activity-strip').findBtn('打游戏'), 'cottageTempActivity', invocations);
    assert.ok(pillsText().includes('临时活动'));
    assert.equal(follow.hidden, false);
    assert.equal(cottage.querySelector('.feast-cottage-companion'), null);
    assert.equal(cottage.findBtn('主机对战猜拳'), null);
    assert.equal(invocations.some(call => call.method === 'companion'), false);
    assert.equal((await decl.invoke('today', 'list', [])).actual.length, 0);

    await clickAndRefresh(follow, 'cottageTempActivity', invocations);
    assert.equal(follow.hidden, true);
    assert.equal((await decl.invoke('today', 'list', [])).actual.length, 0);
    assert.ok(pillsText().includes('跟随日程') && pillsText().includes('看剧'));
  });
});

test('点角色不触发陪玩或穿透到沙发，家具和手账仍可查看，浏览不添加经历', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家' }]);
  for (const language of ['zh', 'en']) {
    await withToday({ day, language, canvas2d: true, cfg: { cottageMotion: false } }, async ({ root, decl, invocations }) => {
      const cottage = root.querySelector('.feast-cottage');
      const canvas = cottage.querySelector('.feast-cottage-canvas');
      const panel = cottage.querySelector('.feast-cottage-context');
      assert.doesNotMatch(canvas.getAttribute('aria-label'), /点点鱼|Tap Fish|hang out/i);
      const target = cottageResolveFishTarget('watching');
      const point = { clientX: target.x - COTTAGE_CANVAS_SPEC.viewX, clientY: target.y - target.h / 2 - COTTAGE_CANVAS_SPEC.viewY };
      canvas.fire('pointermove', { ...point, clientX: point.clientX - 60 });
      assert.equal(canvas.classList.contains('is-clickable'), true);
      canvas.fire('pointermove', point);
      assert.equal(canvas.classList.contains('is-clickable'), false);
      canvas.fire('click', point);
      assert.equal(panel.hidden, true);
      for (const spot of ['sofa', 'bed', 'coffee-table', 'television', 'bookshelf']) {
        cottage.querySelector(`button[data-spot-id="${spot}"]`).click();
        assert.equal(panel.getAttribute('data-spot-id'), spot);
        assert.doesNotMatch(panel.textContent, /陪她|一起打游戏|一起看剧|Watch together|Play games together|Read together|Rest together|Hang out at table/);
        if (spot === 'sofa') assert.equal(panel.querySelector('.feast-cottage-context-actions').children.length, 0);
      }
      assert.equal(cottage.querySelectorAll('.feast-day-log').length, 1);
      assert.equal(invocations.some(call => ['companion', 'cottageTempActivity'].includes(call.method)), false);
      assert.equal((await decl.invoke('today', 'list', [])).actual.length, 0);
    });
  }
});

test('居家空档和未配立绘的活动不会冒充发呆，重启后追剧仍在沙发，收起展开共用同一条记录', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家', location: '家' }]);
  for (const language of ['zh', 'en']) {
    const english = language === 'en';
    let directory;
    await withToday({ day, language }, async ({ root, world, intervals, dataDir }) => {
      directory = dataDir;
      const header = root.querySelector('.feast-cottage-title-row');
      assert.ok(header.textContent.includes(english ? 'At home' : '在家'));
      assert.doesNotMatch(header.textContent, /发呆|客厅地板|Relaxing|Living floor/);
      const tools = Object.fromEntries(world.tools().map(tool => [tool.name, tool.handler]));
      const activity = '整理贝壳';
      assert.ok(!(await tools.feast_life_start({ activity })).failed);
      intervals.find(timer => timer.ms === 60000 && timer.active).cb();
      await waitFor(() => header.textContent.includes(activity), '居家活动名称');
      assert.doesNotMatch(header.textContent, /发呆|客厅地板|Relaxing|Living floor/);
      assert.ok(!(await tools.feast_life_start({ activity: '窝沙发追剧' })).failed);
    });
    await withToday({ dataDir: directory, language, now: () => at('20:34'), canvas2d: true }, async ({ root, invocations }) => {
      const header = root.querySelector('.feast-cottage-title-row');
      assert.ok(header.textContent.includes(english ? 'Watching TV · On the sofa' : '看剧 · 双人沙发'));
      assert.ok(invocations.some(call => call.method === 'cottageAssets' && call.args[0].ids.includes('chibi:watching')));
      const toggle = root.querySelector('.feast-cottage-collapse');
      for (const selector of ['.feast-cottage-moment', '.feast-today-actual', '.feast-cottage-moment']) {
        assert.equal(root.querySelectorAll('.feast-moment').length, 1);
        assert.ok(root.querySelector(selector).querySelector('.feast-moment').textContent.includes('窝沙发追剧'));
        toggle.click();
      }
    });
  }
});

test('4. Away state: outing block shows 外出安排 and disables quick activity strip', async () => {
  const day = makeDay([{ start: '09:00', end: '12:00', activity: '上班', location: '公司', category: 'work', detail: '' }], {
    dayType: { id: 'workday', name: '工作日' }, work: true,
  });
  await withToday({ cfg: { cottageEnabled: true }, day, now: () => at('10:30') }, ({ root }) => {
    const cottage = root.querySelector('.feast-cottage');
    assert.ok(cottage.querySelectorAll('.feast-cottage-pill').some((p) => p.textContent.includes('外出安排')));
    assert.equal(cottage.findBtn('恢复跟随日程').hidden, true);
    assert.equal(cottage.querySelector('.feast-cottage-poses').hidden, true);
    const stripBtns = cottage.querySelector('.feast-cottage-activity-strip').querySelectorAll('button');
    assert.ok(stripBtns.length > 0 && stripBtns.every((b) => b.disabled === true));
  });
});

test('5. Furniture editor, notes/wishes, legacy fun-world migration & English locale', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  await withToday({ cfg: { cottageEnabled: true }, day }, async ({ root, decl, invocations }) => {
    const cottage = root.querySelector('.feast-cottage');
    cottage.findBtn('布置家具').click();
    const editor = cottage.querySelector('.feast-cottage-editor');
    assert.equal(editor.hidden, false);
    assert.ok(editor.findBtn('退出布置') && !editor.findBtn('取消'));
    editor.findBtn('放大').click();
    await clickAndRefresh(editor.findBtn('保存布置'), 'cottageSaveLayout', invocations);
    const saveCall = invocations.find((c) => c.method === 'cottageSaveLayout');
    assert.equal(saveCall.args[0].items.length, 16);
    assert.equal((await decl.invoke('today', 'list', [])).cottage.layout.custom, true);

    cottage.findBtn('布置家具').click();
    await clickAndRefresh(editor.findBtn('恢复默认'), 'cottageSaveLayout', invocations);
    assert.equal((await decl.invoke('today', 'list', [])).cottage.layout.custom, false);

    const drawer = cottage.querySelector('.feast-cottage-drawer');
    const [noteIn, wishIn] = drawer.querySelectorAll('input[type="text"]');
    noteIn.value = '海风很舒服'; noteIn.fire('input');
    wishIn.value = '想去听浪'; wishIn.fire('input');
    await clickAndRefresh(drawer.findBtn('保存备注与心愿'), 'cottageUpdateMeta', invocations);
    assert.equal((await decl.invoke('today', 'list', [])).cottage.note, '海风很舒服');

    drawer.querySelector('textarea').value = JSON.stringify({ format: 1, room: { version: 2, room: { note: '旧屋备注' }, wish: '想去海边', art: {} } });
    drawer.querySelector('input[type="checkbox"]').checked = true;
    await clickAndRefresh(drawer.findBtn('导入 / 迁移'), 'cottageImport', invocations);
    const after = (await decl.invoke('today', 'list', [])).cottage;
    assert.equal(after.note, '旧屋备注');
    assert.equal(after.wish, '想去海边');
  });

  await withToday({ cfg: { cottageEnabled: true }, day, language: 'en' }, ({ root }) => {
    const cottage = root.querySelector('.feast-cottage');
    assert.equal(cottage.querySelector('.feast-cottage-title')?.textContent, "Fish's Cottage");
    assert.ok(cottage.findBtn('Arrange') && cottage.findBtn('Save note & wish') && cottage.findBtn('Import / Migrate'));
    assert.ok(cottage.findBtn('Collapse'));
  });
});

test('6. Hot-toggling cottageEnabled on host ctx.cfg immediately hides and tears down cottage', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  const hostCfg = { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, cottageEnabled: true };
  await withToday({ rawCfg: hostCfg, day }, async ({ root, decl, intervals, invocations }) => {
    assert.ok(root.querySelector('.feast-cottage'), '开启时应渲染鱼的家');
    assert.equal(root.querySelector('.feast-cottage-host').hidden, false);

    // 模拟 Coo 设置页热关闭 x-hot 开关（原地修改传入的 ctx.cfg）
    hostCfg.cottageEnabled = false;
    assert.equal((await decl.invoke('today', 'list', [])).cottage.enabled, false);
    const beforeLists = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
    intervals.find((i) => i.active)?.cb();
    await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > beforeLists, 'passive off');
    await tick();
    assert.equal(root.querySelector('.feast-cottage-host').hidden, true);
    assert.equal(root.querySelector('.feast-cottage'), null, '关闭开关后应销毁小屋节点');

    // 重新热开启后恢复
    hostCfg.cottageEnabled = true;
    const beforeReopen = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
    intervals.find((i) => i.active)?.cb();
    await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > beforeReopen, 'passive on');
    await tick();
    assert.equal(root.querySelector('.feast-cottage-host').hidden, false);
    assert.ok(root.querySelector('.feast-cottage'), '重新开启开关后应恢复小屋');
  });
});

test('7. Collapsible Fish Cottage remembers state and skips asset loading while collapsed', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  const store = new Map();
  const memStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };
  let sharedDir = null;
  await withToday({ cfg: { cottageEnabled: true }, day, storage: memStorage }, ({ root, dataDir }) => {
    sharedDir = dataDir;
    const cottage = root.querySelector('.feast-cottage');
    const body = cottage.querySelector('.feast-cottage-body');
    const toggle = cottage.querySelector('.feast-cottage-collapse');
    assert.equal(body.hidden, false);
    assert.equal(toggle.textContent, '收起');
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');

    // 点收起：仅保留标题与状态栏，隐藏正文与编辑/底板按钮
    toggle.click();
    assert.equal(body.hidden, true);
    assert.equal(cottage.classList.contains('is-collapsed'), true);
    assert.equal(toggle.textContent, '展开小屋');
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(cottage.findBtn('布置家具').hidden, true);
    assert.equal(cottage.findBtn('深色底板').hidden, true);
    assert.ok(cottage.querySelectorAll('.feast-cottage-pill').some((p) => p.textContent.includes('看剧')));
  });

  // 重开面板：自动保持折叠态，且折叠期间不发起 cottageAssets 请求，点展开后才按需加载
  await withToday({ cfg: { cottageEnabled: true }, dataDir: sharedDir, storage: memStorage }, async ({ root, invocations }) => {
    const cottage = root.querySelector('.feast-cottage');
    const body = cottage.querySelector('.feast-cottage-body');
    const toggle = cottage.querySelector('.feast-cottage-collapse');
    assert.equal(body.hidden, true);
    assert.equal(toggle.textContent, '展开小屋');
    assert.equal(invocations.filter((c) => c.method === 'cottageAssets').length, 0, '折叠态不应预加载小屋素材');

    toggle.click();
    await waitFor(() => invocations.some((c) => c.method === 'cottageAssets' && 'result' in c), 'expand loads assets');
    assert.equal(body.hidden, false);
    assert.equal(toggle.textContent, '收起');
  });
});

test('实际活动在小屋和手账间移动，局部更新保留输入，中英文都只显示一份', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '自己的时间', location: '家' }]);
  for (const language of ['zh', 'en']) {
    await withToday({ day, language }, async ({ root, world, intervals }) => {
      const tools = Object.fromEntries(world.tools().map(tool => [tool.name, tool.handler]));
      const refresh = () => intervals.find(timer => timer.ms === 60000 && timer.active).cb();
      const toggle = root.querySelector('.feast-cottage-collapse');
      const studio = root.querySelector('.feast-cottage-moment');
      const journal = root.querySelector('.feast-today-actual');
      const draft = root.querySelector('.feast-thread-form').querySelector('input');
      draft.value = '明天想去看看';
      draft.oninput();
      draft.focus();
      assert.equal(root.querySelector('.feast-moment').hidden, true);
      assert.ok(!(await tools.feast_life_start({ activity: '画画' })).failed);
      refresh();
      await waitFor(() => studio.textContent.includes('画画'), '小屋接到活动');
      const first = studio.querySelector('.feast-moment');
      assert.equal(root.querySelectorAll('.feast-moment').length, 1);
      assert.equal(root.querySelectorAll('.feast-actual-row').length, 0);
      toggle.click();
      assert.equal(journal.querySelector('.feast-moment'), first);
      toggle.click();
      assert.equal(studio.querySelector('.feast-moment'), first);
      await tools.feast_life_start({ activity: '读书' });
      refresh();
      await waitFor(() => studio.textContent.includes('读书'), '修改后的此刻');
      assert.equal(root.querySelectorAll('.feast-moment').length, 1);
      const entry = root.querySelector('.feast-actual-row');
      assert.equal(entry.querySelector('.feast-category').textContent, language === 'en' ? 'Started' : '开始');
      assert.match(entry.textContent, /画画/);
      assert.equal(document.activeElement, draft);
      assert.equal(draft.value, '明天想去看看');
      await tools.feast_life_play({ activity: '读书', note: '停在第三章' });
      refresh();
      await waitFor(() => journal.textContent.includes('停在第三章'), '真实进展回到手账');
      assert.equal(studio.children.length, 0);
      assert.equal(journal.querySelector('.feast-moment').hidden, true);
      assert.equal(journal.querySelectorAll('.feast-actual-row').length, 3);
      assert.equal(journal.querySelector('.feast-moment-earlier').open, false);
    });
  }
});

test('8. Trace geometry follows move/scale/layer, avoids coffee-table controller & stays out of saved layout', () => {
  const base = cottageCloneLayout();
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const traces = [
    { id: 'note:fridge', kind: 'note', furnitureId: 'kitchenette', slot: 'counter', label: '纸条', action: { type: 'open-note', id: 'n1' }, meta: { place: 'fridge' } },
    { id: 'food:cake', kind: 'food', furnitureId: 'kitchenette', slot: 'counter', label: '留食', action: { type: 'open-food', id: 'f1' }, meta: { name: '黑森林蛋糕', parts: 2 } },
    { id: 'note:table', kind: 'note', furnitureId: 'coffee-table', slot: 'table', label: '纸条', action: { type: 'open-note', id: 'n2' }, meta: { place: 'table' } },
    { id: 'plate:1', kind: 'plate', furnitureId: 'coffee-table', slot: 'table', label: '桌上的菜', action: { type: 'open-table', foodId: 'f1' }, meta: { name: '黑森林蛋糕', parts: 4 } },
    { id: 'plate:2', kind: 'plate', furnitureId: 'coffee-table', slot: 'table', label: '桌上的菜', action: { type: 'open-table', dish: 'tea' }, meta: { name: '红茶', parts: 1 } },
    { id: 'plate:3', kind: 'plate', furnitureId: 'coffee-table', slot: 'table', label: '桌上的菜', action: { type: 'open-table', dish: 'toast' }, meta: { name: '吐司', parts: 1 } },
    { id: 'note:win', kind: 'note', furnitureId: 'window', slot: 'window', label: '纸条', action: { type: 'open-note', id: 'n3' }, meta: { place: 'window' } },
    { id: 'book:1', kind: 'book', furnitureId: 'bookshelf', slot: 'book', label: '正在读的书', action: { type: 'open-journal' }, meta: { resumed: true } },
    { id: 'cup:1', kind: 'cup', furnitureId: 'coffee-table', slot: 'cup', label: '喝过的杯子', action: { type: 'open-journal' }, meta: { opacity: 0.8 } },
  ];
  const boxes = cottageResolveTraceBoxes(traces, base);
  assert.equal(boxes.length, traces.length);
  const ctrl = base.find((it) => it.id === 'controller');
  const obs = { x: ctrl.x - 4, y: ctrl.y - 4, w: ctrl.width + 8, h: ctrl.height + 8 };
  for (const box of boxes) {
    assert.ok(Math.round(box.hitW) >= 36 && Math.round(box.hitH) >= 36);
    assert.ok(box.hitX >= COTTAGE_CANVAS_SPEC.roomBounds.minX && box.hitY >= COTTAGE_CANVAS_SPEC.roomBounds.minY);
    if (box.anchorId === 'coffee-table') assert.equal(overlap(box, obs), 0, `${box.trace.id} 不应覆盖手柄`);
  }
  const movedK = cottageMoveGroup(base, 'kitchenette', -15, 10);
  assert.equal(movedK.ok, true);
  const movedBoxes = cottageResolveTraceBoxes(traces, movedK.items);
  const beforeNote = boxes.find((b) => b.trace.id === 'note:fridge');
  const afterNote = movedBoxes.find((b) => b.trace.id === 'note:fridge');
  assert.equal(Math.round(afterNote.x - beforeNote.x), -15);
  assert.equal(Math.round(afterNote.y - beforeNote.y), 10);

  const scaledK = cottageScaleGroup(base, 'kitchenette', 1);
  assert.equal(scaledK.ok, true);
  const scaledNote = cottageResolveTraceBoxes(traces, scaledK.items).find((b) => b.trace.id === 'note:fridge');
  assert.ok(scaledNote.w > beforeNote.w && scaledNote.h > beforeNote.h);

  const reordered = cottageReorderLayer(base, 'kitchenette', 1);
  assert.equal(reordered.ok, true);
  const reorderedNote = cottageResolveTraceBoxes(traces, reordered.items).find((b) => b.trace.id === 'note:fridge');
  assert.equal(reorderedNote.zOrder, reordered.items.find((it) => it.id === 'kitchenette').zIndex);

  // 缺少锚点安全跳过、不抛错；window 纸条仍可解析
  const missing = cottageResolveTraceBoxes([
    { id: 'note:missing', kind: 'note', furnitureId: 'unknown-anchor' },
    { id: 'note:win', kind: 'note', furnitureId: 'window' },
  ], []);
  assert.deepEqual(missing.map((b) => b.trace.id), ['note:win']);

  // 布置存档剥离后依然严格只有 16 件家具，绝不含任何痕迹
  assert.equal(cottageStripLayout([...base, ...boxes.map((b) => ({ id: b.trace.id, x: b.x, y: b.y, width: b.w, height: b.h }))]).length, 16);
});

test('9. Clicking cottage trace opens the same note in homeSlot with zero duplicate foodRow across fold/collapse/disable', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  let nowMs = at('20:30');
  const liveCfg = { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, cottageEnabled: true };
  await withToday({ rawCfg: liveCfg, day, now: () => nowMs, canvas2d: true }, async ({ root, world, invocations, intervals }) => {
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    const passiveRefresh = () => intervals.find((timer) => timer.ms === 60000 && timer.active).cb();
    const kept = await tools.feast_together({
      action: 'keep', dish: '黑森林蛋糕', half: true,
      note: '冰箱里留了半块黑森林蛋糕，晚点一起吃。', when: `${DAY} 21:00`,
    });
    assert.ok(!kept.failed, kept.text);

    // 定时揭晓前：小屋痕迹与 homeSlot 均不剧透
    passiveRefresh();
    await tick();
    assert.equal(root.querySelectorAll('.feast-paper').length, 0);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 0);

    // 到达揭晓时间：出现 1 张纸条 + 1 份留食，纸条默认合起
    nowMs = at('21:05');
    passiveRefresh();
    await waitFor(() => root.querySelectorAll('.feast-paper').length === 1, 'timed note revealed');
    const homeSlot = root.querySelector('.feast-cottage-home');
    const paper = homeSlot.querySelector('.feast-paper');
    assert.ok(paper && paper.open === false);
    const noteId = paper.getAttribute('data-note-id');
    assert.ok(noteId);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);

    // 用真实 Canvas 命中坐标点击小屋内的纸条：原位展开同一张纸条，且不触发家具切换活动
    const latestList = [...invocations].reverse().find((c) => c.method === 'list' && c.result)?.result;
    const noteTrace = latestList.cottage.traces.find((tr) => tr.kind === 'note' && tr.sourceId === noteId);
    assert.ok(noteTrace, '应存在对应纸条痕迹');
    const boxes = cottageResolveTraceBoxes(latestList.cottage.traces, latestList.cottage.layout.items);
    const noteBox = boxes.find((b) => b.trace.id === noteTrace.id);
    assert.ok(noteBox);
    const canvas = root.querySelector('.feast-cottage-canvas');
    const tempBefore = invocations.filter((c) => c.method === 'cottageTempActivity').length;
    canvas.fire('click', {
      clientX: (noteBox.hitX + noteBox.hitW / 2) - COTTAGE_CANVAS_SPEC.viewX,
      clientY: (noteBox.hitY + noteBox.hitH / 2) - COTTAGE_CANVAS_SPEC.viewY,
    });
    assert.equal(paper.open, true, '点击小屋纸条应在 homeSlot 原位展开同一张纸条');
    assert.equal(paper.classList.contains('is-focused'), true);
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, tempBefore, '点击痕迹不应误触家具活动');
    assert.equal(root.querySelectorAll('.feast-paper').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);

    // 再次点击与局部刷新后仍保持唯一展开，不重复渲染
    canvas.fire('click', {
      clientX: (noteBox.hitX + noteBox.hitW / 2) - COTTAGE_CANVAS_SPEC.viewX,
      clientY: (noteBox.hitY + noteBox.hitH / 2) - COTTAGE_CANVAS_SPEC.viewY,
    });
    const listsBeforePassive = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
    passiveRefresh();
    await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > listsBeforePassive, 'passive list');
    await tick();
    assert.equal(root.querySelectorAll('.feast-paper').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.equal(root.querySelector('.feast-paper').open, true);

    // 收起纸条后：归档纸条内不再重复渲染 foodRow，该留食仅在「冰箱与零食柜」出现 1 次
    await clickAndRefresh(root.findBtn('收起来'), 'home', invocations);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1, '收起纸条后留食只能出现 1 次');
    assert.equal(root.querySelector('.feast-notes-away').querySelectorAll('.feast-food-row').length, 0);
    assert.equal(root.querySelector('.feast-pantry').querySelectorAll('.feast-food-row').length, 1);

    // 折叠小屋后文字入口仍保留且仅 1 份
    root.querySelector('.feast-cottage-collapse').click();
    assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);

    // 停用小屋后文字入口平滑回落到主体区域且仅 1 份
    liveCfg.cottageEnabled = false;
    passiveRefresh();
    await waitFor(() => root.querySelector('.feast-cottage-host').hidden === true, 'disable cottage');
    assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.ok(root.querySelector('.feast-today-content').querySelector('.feast-home-details'));
  });
});

test('10. R3-03: clicking furniture & window inspects in-place first without firing cottageTempActivity or mutating schedule/actuals', async () => {
  const day = makeDay([
    { start: '19:00', end: '22:00', activity: '在家休息', location: '家', detail: '' },
  ]);
  await withToday({ day, canvas2d: true }, async ({ root, decl, invocations }) => {
    // 准备一份冰箱留食（无纸条），验证料理台展开 pantryFold 且绝不复制 foodRow
    await decl.invoke('menu', 'leaveFood', [{ dish: '番茄炒蛋', place: 'fridge', parts: 2 }]);
    const passiveRefresh = () => {
      const entry = [...root.walk()];
      assert.ok(entry.length > 0);
    };
    passiveRefresh();
    const listBefore = await decl.invoke('today', 'list', []);
    const actualBefore = listBefore.actual.length;
    const planBefore = JSON.stringify(listBefore.today.items);
    const canvas = root.querySelector('.feast-cottage-canvas');
    const clickLogical = (x, y) => canvas.fire('click', {
      clientX: x - COTTAGE_CANVAS_SPEC.viewX,
      clientY: y - COTTAGE_CANVAS_SPEC.viewY,
    });

    // 点击料理台：先展开 .feast-cottage-context，绝不直接调用 cottageTempActivity
    clickLogical(1030, 440);
    const ctxPanel = root.querySelector('.feast-cottage-context');
    assert.equal(ctxPanel.hidden, false);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'kitchenette');
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, 0);
    assert.equal(ctxPanel.querySelectorAll('.feast-food-row').length, 0, '上下文面板绝不能复制第二份 foodRow');

    // 主动点击上下文面板里的「去料理台做饭」才调用 cottageTempActivity('cooking')
    const cookBtn = ctxPanel.findBtn('去料理台做饭');
    assert.ok(cookBtn);
    await clickAndRefresh(cookBtn, 'cottageTempActivity', invocations);
    const lastTemp = invocations.filter((c) => c.method === 'cottageTempActivity').at(-1);
    assert.equal(lastTemp.args[0].activity, 'cooking');

    // 点击圆茶几与沙发：先查看上下文，不直接触发 cottageTempActivity
    const tempCountAfterCook = invocations.filter((c) => c.method === 'cottageTempActivity').length;
    clickLogical(815, 495);
    assert.equal(ctxPanel.hidden, false);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'coffee-table');
    clickLogical(840, 380);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'sofa');
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, tempCountAfterCook);

    // 点击海景窗：显示真实无天气提示（不编造天气），不直接触发 cottageTempActivity
    clickLogical(355, 320);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'window');
    assert.match(ctxPanel.textContent, /天气未开启或暂无数据/);
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, tempCountAfterCook);

    // 再次点击海景窗可收起上下文面板
    clickLogical(355, 320);
    assert.equal(ctxPanel.hidden, true);

    // 确认未改动日程也未伪造手账记录
    const listAfter = await decl.invoke('today', 'list', []);
    assert.equal(listAfter.actual.length, actualBefore);
    assert.equal(JSON.stringify(listAfter.today.items), planBefore);
  });
});

test('11. R3-03: bookshelf moves the single .feast-day-log in-place and restores it & scroll on close', async () => {
  const day = makeDay([
    { start: '19:00', end: '22:00', activity: '在家看书', location: '家', detail: '' },
  ]);
  await withToday({ day, canvas2d: true }, async ({ root, intervals, invocations }) => {
    const wrap = root.querySelector('.feast-today-content');
    wrap.scrollTop = 180;
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1);
    assert.ok(wrap.querySelector('.feast-today-actual').querySelector('.feast-day-log'));

    const canvas = root.querySelector('.feast-cottage-canvas');
    // 点击书柜
    canvas.fire('click', {
      clientX: 740 - COTTAGE_CANVAS_SPEC.viewX,
      clientY: 280 - COTTAGE_CANVAS_SPEC.viewY,
    });
    const ctxPanel = root.querySelector('.feast-cottage-context');
    assert.equal(ctxPanel.hidden, false);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'bookshelf');
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1, '全页只能存在唯一一份 .feast-day-log');
    assert.ok(ctxPanel.querySelector('.feast-cottage-journal-host').querySelector('.feast-day-log'));

    // 局部刷新期间仍保持唯一一份 .feast-day-log 在书柜中
    const listsBefore = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
    intervals.find((i) => i.active)?.cb();
    await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > listsBefore, 'passive list');
    await tick();
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1);
    assert.ok(ctxPanel.querySelector('.feast-cottage-journal-host').querySelector('.feast-day-log'));

    // 模拟用户在书柜浏览后滚动偏移，关闭书柜后手账回到原位并恢复滚动位置
    wrap.scrollTop = 40;
    ctxPanel.querySelector('.feast-cottage-context-close').click();
    assert.equal(ctxPanel.hidden, true);
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1);
    assert.ok(wrap.querySelector('.feast-today-actual').querySelector('.feast-day-log'));
    assert.equal(wrap.scrollTop, 180, '关闭书柜后应恢复原阅读滚动位置');
  });
});

test('12. R3-03: editing blocks context panel; saved moved/scaled/layered layout hits accurately after restart', async () => {
  const day = makeDay([
    { start: '19:00', end: '22:00', activity: '在家休息', location: '家', detail: '' },
  ]);
  let savedDir = null;
  let movedWhale = null;
  await withToday({ day, canvas2d: true }, async ({ root, decl, invocations, dataDir }) => {
    savedDir = dataDir;
    const canvas = root.querySelector('.feast-cottage-canvas');
    // 先打开一个上下文面板，再进入布置模式 -> 应自动关闭上下文且隐藏等价入口条
    root.querySelector('[data-spot-id="bookshelf"]').click();
    assert.equal(root.querySelector('.feast-cottage-context').hidden, false);
    root.findBtn('布置家具').click();
    assert.equal(root.querySelector('.feast-cottage-context').hidden, true);
    assert.equal(root.querySelector('.feast-cottage-spots').hidden, true);

    // 编辑模式下点击画布绝不弹出上下文或切换活动
    const tempBefore = invocations.filter((c) => c.method === 'cottageTempActivity').length;
    canvas.fire('click', {
      clientX: 530 - COTTAGE_CANVAS_SPEC.viewX,
      clientY: 245 - COTTAGE_CANVAS_SPEC.viewY,
    });
    assert.equal(root.querySelector('.feast-cottage-context').hidden, true);
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, tempBefore);

    // 选择鲸鱼画并移动、放大、调层后保存
    const editor = root.querySelector('.feast-cottage-editor');
    const select = editor.querySelector('select');
    select.value = 'wall-whale-art';
    select.fire('change');
    canvas.fire('pointerdown', { pointerId: 1, clientX: 530 - COTTAGE_CANVAS_SPEC.viewX, clientY: 245 - COTTAGE_CANVAS_SPEC.viewY });
    canvas.fire('pointermove', { pointerId: 1, clientX: 590 - COTTAGE_CANVAS_SPEC.viewX, clientY: 255 - COTTAGE_CANVAS_SPEC.viewY });
    canvas.fire('pointerup', { pointerId: 1 });
    editor.findBtn('放大').click();
    editor.findBtn('上移一层').click();
    await clickAndRefresh(editor.findBtn('保存布置'), 'cottageSaveLayout', invocations);
    const listAfter = await decl.invoke('today', 'list', []);
    movedWhale = listAfter.cottage.layout.items.find((it) => it.id === 'wall-whale-art');
    assert.ok(movedWhale.x > 496 && movedWhale.width > 78);
  });

  // 重启（重新挂载同一 dataDir）后按新位置点击依然准确命中鲸鱼画
  await withToday({ day, canvas2d: true, dataDir: savedDir }, async ({ root }) => {
    const canvas = root.querySelector('.feast-cottage-canvas');
    canvas.fire('click', {
      clientX: (movedWhale.x + movedWhale.width / 2) - COTTAGE_CANVAS_SPEC.viewX,
      clientY: (movedWhale.y + movedWhale.height / 2) - COTTAGE_CANVAS_SPEC.viewY,
    });
    const ctxPanel = root.querySelector('.feast-cottage-context');
    assert.equal(ctxPanel.hidden, false);
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'wall-whale-art');
  });
});

test('13. R3-03: away state allows inspecting kitchen/bookshelf/window/art with zero companion or tempActivity actions', async () => {
  const day = makeDay([
    { start: '09:00', end: '12:00', activity: '上班', location: '公司', category: 'work', detail: '' },
  ], { dayType: { id: 'workday', name: '工作日' }, work: true });
  await withToday({ day, now: () => at('10:30'), canvas2d: true }, async ({ root, invocations }) => {
    const ctxPanel = root.querySelector('.feast-cottage-context');
    const spots = root.querySelector('.feast-cottage-spots');
    for (const spotId of ['kitchenette', 'bookshelf', 'window', 'wall-whale-art', 'sofa', 'bed']) {
      spots.querySelector(`[data-spot-id="${spotId}"]`).click();
      assert.equal(ctxPanel.hidden, false, `外出时应仍可查看 ${spotId}`);
      assert.equal(ctxPanel.getAttribute('data-spot-id'), spotId);
      assert.match(ctxPanel.textContent, /外出中/);
      const actionLabels = [...ctxPanel.querySelector('.feast-cottage-context-actions').querySelectorAll('button')].map((b) => b.textContent);
      for (const forbidden of ['去料理台做饭', '在书柜旁读书', '去窗边看海', '陪她看剧', '去沙发看剧', '陪她歇会儿', '去小床休息', '在画前画画']) {
        assert.equal(actionLabels.includes(forbidden), false, `外出时不应出现 ${forbidden}`);
      }
    }
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, 0);
  });
});

test('14. R3-06 UI & keyboard spots: painting provenance, conditional collectibles, dismiss invalid item & equivalent trace buttons', async () => {
  const day = makeDay([
    { start: '19:00', end: '22:00', activity: '在家休息', location: '家', detail: '' },
  ]);
  // (a) 无外部藏品提供方时：默认挂画不标为桌宠作品、无「回到那一天」、完全隐藏外部藏品区
  await withToday({ day, canvas2d: true }, async ({ root }) => {
    const artSpotBtn = root.querySelector('.feast-cottage-spots').querySelector('[data-spot-id="wall-whale-art"]');
    artSpotBtn.click();
    const ctxPanel = root.querySelector('.feast-cottage-context');
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'wall-whale-art');
    assert.match(ctxPanel.textContent, /默认装饰画/);
    assert.match(ctxPanel.textContent, /并非桌宠作品/);
    assert.equal(ctxPanel.findBtn('恢复默认挂画'), null);
    assert.equal(ctxPanel.findBtn('回到那一天'), null);
    assert.equal(ctxPanel.querySelector('.feast-cottage-collectibles'), null, '无外部藏品接口时应完全隐藏藏品区');
  });

  // (b) 有外部藏品提供方时：小范围展示、可收起失效项、不自动替换挂画，且等价痕迹按钮与点击画布一致
  const sampleImg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const readCollectibles = async () => ({
    available: true,
    status: 'ready',
    items: [
      { id: 'art-1', kind: 'artwork', title: '海边夕阳水彩', source: 'external-art', date: '2026-12-10', experience: '傍晚在礁石边画的', imageUrl: sampleImg },
      { id: 'broken-1', kind: 'artwork', title: '丢失的旧画', source: 'external-art', date: '2026-12-09', broken: true },
      { id: 'keep-1', kind: 'keepsake', title: '贝壳风铃', source: 'external-trip', date: '2026-12-11', experience: '散步捡回来的' },
    ],
  });
  await withToday({ day, canvas2d: true, readCollectibles }, async ({ root, world, invocations, intervals }) => {
    // 先留一份带纸条的菜，以便验证等价痕迹按钮
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    const kept = await tools.feast_together({ action: 'keep', dish: '黑森林蛋糕', half: true, note: '放冰箱上层' });
    assert.ok(!kept.failed, kept.text);
    const listsBefore = invocations.filter((c) => c.method === 'list' && 'result' in c).length;
    intervals.find((i) => i.active)?.cb();
    await waitFor(() => invocations.filter((c) => c.method === 'list' && 'result' in c).length > listsBefore, 'passive trace list');
    await tick();

    // 点鲸鱼画等价按钮：展示外部藏品且不自动替换用户默认挂画
    const spots = root.querySelector('.feast-cottage-spots');
    spots.querySelector('[data-spot-id="wall-whale-art"]').click();
    const ctxPanel = root.querySelector('.feast-cottage-context');
    assert.equal(ctxPanel.getAttribute('data-spot-id'), 'wall-whale-art');
    assert.match(ctxPanel.textContent, /默认装饰画/, '外部藏品绝不自动替换墙面挂画');
    assert.ok(ctxPanel.querySelector('.feast-cottage-collectibles'));
    assert.match(ctxPanel.textContent, /海边夕阳水彩/);
    assert.match(ctxPanel.textContent, /丢失的旧画/);

    // 点击失效项的「收起」调用 cottageDismissCollectible 并持久化隐藏
    const dismissBtn = ctxPanel.querySelector('.feast-cottage-collectible-item.is-invalid').querySelector('button');
    assert.ok(dismissBtn);
    await clickAndRefresh(dismissBtn, 'cottageDismissCollectible', invocations);
    assert.doesNotMatch(root.querySelector('.feast-cottage-context').textContent, /丢失的旧画/);
    assert.match(root.querySelector('.feast-cottage-context').textContent, /海边夕阳水彩/);

    // 点击书柜也能小范围看到已核验的 keepsake 物件
    spots.querySelector('[data-spot-id="bookshelf"]').click();
    assert.match(root.querySelector('.feast-cottage-context').textContent, /贝壳风铃/);

    // 点击等价痕迹按钮：关闭上下文并展开唯一纸条，无重复 foodRow 且无 cottageTempActivity
    const traceBtn = spots.querySelector('[data-trace-id]');
    assert.ok(traceBtn, '应渲染可见痕迹的键盘/触屏等价按钮');
    const tempBefore = invocations.filter((c) => c.method === 'cottageTempActivity').length;
    traceBtn.click();
    assert.equal(root.querySelector('.feast-cottage-context').hidden, true);
    assert.equal(root.querySelectorAll('.feast-paper').length, 1);
    assert.equal(root.querySelector('.feast-paper').open, true);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.equal(invocations.filter((c) => c.method === 'cottageTempActivity').length, tempBefore);
  });
});

await test('15. R3-04: natural motion helpers (cottageBreathOffset & cottagePageTurnProgress)', async () => {
  // Breath offset: gentle ±1.1px on resting activities, 0 when off or non-resting
  for (const act of ['sleeping', 'idle', 'watching', 'looking_outside']) {
    const v = cottageBreathOffset(act, 1.0, 1, true);
    assert.ok(Math.abs(v) > 0 && Math.abs(v) <= 1.15, `${act} 呼吸位移应在合理范围内`);
    assert.equal(cottageBreathOffset(act, 1.0, 1, false), 0, `${act} 关闭动效时应返回 0`);
  }
  assert.notEqual(cottageBreathOffset('idle', 1.2, 0.7, true), cottageBreathOffset('idle', 1.2, 1.4, true), 'tempo 应调节呼吸节奏');
  for (const act of ['cooking', 'gaming', 'reading', 'painting']) {
    assert.equal(cottageBreathOffset(act, 1.0, 1, true), 0, `${act} 非休息态应返回 0`);
  }

  // Page-turn progress: 5.4s period, active only during last 0.65s, 0 when motion off
  assert.equal(cottagePageTurnProgress(0, true), 0);
  assert.equal(cottagePageTurnProgress(4.5, true), 0);
  const mid = cottagePageTurnProgress(5.075, true);
  assert.ok(mid > 0.45 && mid < 0.55, `翻页中段进度应接近 0.5，实际 ${mid}`);
  const midNext = cottagePageTurnProgress(5.4 + 5.075, true);
  assert.ok(Math.abs(mid - midNext) < 1e-6, '翻页节拍应周期稳定');
  assert.equal(cottagePageTurnProgress(5.075, false), 0, '关闭动效时翻页进度恒为 0');
});

await test('16. R3-04: renderer RAF lifecycle, motion-off trace clicks & furniture-following lighting', async () => {
  const saved = ['document', 'window', 'requestAnimationFrame', 'cancelAnimationFrame'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const visListeners = [];
  let nextRaf = 1;
  const activeRafs = new Map();
  const makeCtx2d = (grads = null) => new Proxy({
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: (x0, y0, r0, x1, y1, r1) => {
      if (grads) grads.push({ x0, y0, r0, x1, y1, r1 });
      return { addColorStop() {} };
    },
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h) * 4) }),
  }, { get: (target, prop) => (prop in target ? target[prop] : () => {}) });
  const makeCanvas = () => {
    const node = new DomNode('canvas');
    node.width = 0; node.height = 0;
    node.getContext = () => makeCtx2d();
    node.getBoundingClientRect = () => ({
      left: 0, top: 0, width: COTTAGE_CANVAS_SPEC.viewWidth, height: COTTAGE_CANVAS_SPEC.viewHeight,
      right: COTTAGE_CANVAS_SPEC.viewWidth, bottom: COTTAGE_CANVAS_SPEC.viewHeight,
    });
    return node;
  };
  const doc = {
    hidden: false,
    createElement: (t) => (String(t).toUpperCase() === 'CANVAS' ? makeCanvas() : new DomNode(t)),
    addEventListener: (ev, fn) => { if (ev === 'visibilitychange') visListeners.push(fn); },
    removeEventListener: (ev, fn) => {
      if (ev === 'visibilitychange') {
        const idx = visListeners.indexOf(fn);
        if (idx >= 0) visListeners.splice(idx, 1);
      }
    },
  };
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: doc });
  Object.defineProperty(globalThis, 'window', { configurable: true, writable: true, value: { devicePixelRatio: 1 } });
  Object.defineProperty(globalThis, 'requestAnimationFrame', {
    configurable: true, writable: true,
    value: (cb) => { const id = nextRaf++; activeRafs.set(id, cb); return id; },
  });
  Object.defineProperty(globalThis, 'cancelAnimationFrame', {
    configurable: true, writable: true,
    value: (id) => { activeRafs.delete(id); },
  });

  try {
    const canvas = makeCanvas();
    const clickedTraces = [];
    const renderer = createCottageRenderer(canvas, { onClickTrace: (tr) => clickedTraces.push(tr) });
    assert.equal(renderer.supported, true);

    const traces = [
      { id: 'book-1', kind: 'book', furnitureId: 'bookshelf', label: '海边笔记', meta: { resumed: true } },
      { id: 'cup-1', kind: 'cup', furnitureId: 'coffee-table', label: '热可可', meta: { opacity: 0.72 } },
      { id: 'note-1', kind: 'note', furnitureId: 'window', label: '窗边纸条', meta: { place: 'window', favorite: true } },
    ];
    const baseLayout = cottageCloneLayout();

    // 雨夜 + 读书：启动且仅启动 1 条 RAF
    renderer.update({
      layout: baseLayout,
      activity: 'reading',
      away: false,
      motion: true,
      traces,
      environment: { timeOfDay: 'night', windowWeather: 'rain', lampsOn: true, tvOn: true, consoleOn: true },
      expression: { cue: 'none', tempo: 1 },
    });
    assert.equal(renderer.isLoopRunning(), true);
    assert.equal(activeRafs.size, 1);

    // 折叠/隐藏组件：立即停止并取消 RAF
    renderer.setVisible(false);
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);

    // 重新显示：只启动 1 条 RAF，重复调用不叠加
    renderer.setVisible(true);
    renderer.setVisible(true);
    assert.equal(renderer.isLoopRunning(), true);
    assert.equal(activeRafs.size, 1);

    // 页面隐藏 document.hidden：立即停止并取消 RAF
    doc.hidden = true;
    for (const fn of [...visListeners]) fn();
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);

    // 页面恢复可见：只启动 1 条 RAF
    doc.hidden = false;
    for (const fn of [...visListeners]) fn();
    assert.equal(renderer.isLoopRunning(), true);
    assert.equal(activeRafs.size, 1);

    // 关闭动效：立即停循环，但全部痕迹命中与点击能力完整保留
    renderer.update({ motion: false });
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);
    const boxes = renderer.getTraceBoxes();
    assert.equal(boxes.length, 3, '关闭动效后应完整保留全部可见痕迹');
    const bookBox = boxes.find((b) => b.trace.id === 'book-1');
    assert.ok(bookBox);
    const hit = renderer.hitTest({ x: bookBox.x + bookBox.w / 2, y: bookBox.y + bookBox.h / 2 });
    assert.equal(hit?.type, 'trace');
    assert.equal(hit?.trace?.id, 'book-1');
    canvas.fire('click', {
      clientX: (bookBox.x + bookBox.w / 2) - COTTAGE_CANVAS_SPEC.viewX,
      clientY: (bookBox.y + bookBox.h / 2) - COTTAGE_CANVAS_SPEC.viewY,
    });
    assert.equal(clickedTraces.length, 1);
    assert.equal(clickedTraces[0].id, 'book-1');

    // 外出 + 晴天白天关灯：不空转
    renderer.update({
      motion: true,
      away: true,
      activity: 'idle',
      environment: { timeOfDay: 'day', windowWeather: 'sun', lampsOn: false, tvOn: false, consoleOn: false },
    });
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);

    // 编辑态无拖拽：不空转
    renderer.update({ away: false, editing: true, environment: { timeOfDay: 'night', windowWeather: 'rain', lampsOn: true } });
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);

    // 移动/缩放落地灯与电视后光源坐标与半径同步跟随且不抛错
    const gradsBefore = [];
    cottageDrawInteriorLighting(makeCtx2d(gradsBefore), {
      timeOfDay: 'night', windowWeather: 'rain', lampsOn: true, tvOn: true, consoleOn: true, items: baseLayout, nowSec: 1.5,
    });
    const movedLamp = cottageMoveGroup(baseLayout, 'floor-lamp', -30, 15);
    assert.equal(movedLamp.ok, true);
    const movedTv = cottageMoveGroup(movedLamp.items, 'tv-cabinet', 24, -12);
    assert.equal(movedTv.ok, true);
    const scaledLamp = cottageScaleGroup(movedTv.items, 'floor-lamp', 1);
    const nextItems = scaledLamp.ok ? scaledLamp.items : movedTv.items;
    const gradsAfter = [];
    cottageDrawInteriorLighting(makeCtx2d(gradsAfter), {
      timeOfDay: 'night', windowWeather: 'rain', lampsOn: true, tvOn: true, consoleOn: true, items: nextItems, nowSec: 1.5,
    });
    assert.ok(gradsBefore.length >= 6 && gradsAfter.length === gradsBefore.length);
    const lampBefore = baseLayout.find((it) => it.id === 'floor-lamp');
    const lampAfter = nextItems.find((it) => it.id === 'floor-lamp');
    const lampGlowBefore = gradsBefore.find((g) => Math.abs(g.x1 - (lampBefore.x + lampBefore.width * 0.5)) < 1);
    const lampGlowAfter = gradsAfter.find((g) => Math.abs(g.x1 - (lampAfter.x + lampAfter.width * 0.5)) < 1);
    assert.ok(lampGlowBefore && lampGlowAfter, '落地灯光晕中心应随家具位置更新');
    assert.notEqual(lampGlowBefore.x1, lampGlowAfter.x1);
    if (scaledLamp.ok) assert.ok(lampGlowAfter.r1 > lampGlowBefore.r1, '放大落地灯后光晕半径应同步放大');

    // dispose 立即停循环并清理监听
    renderer.update({ editing: false, away: false, activity: 'reading', environment: { timeOfDay: 'night', windowWeather: 'rain', lampsOn: true } });
    assert.equal(renderer.isLoopRunning(), true);
    renderer.dispose();
    assert.equal(renderer.isLoopRunning(), false);
    assert.equal(activeRafs.size, 0);
    assert.equal(visListeners.length, 0);
  } finally {
    for (const [k, d] of saved) restoreProp(k, d);
  }
});

test('17. R3-05B: unified journal merges shared meal by mealId, shows diary only with facts, persists favorites & drops cleared sources', async () => {
  const prevDay = '2026-12-12';
  const prevAt = (hm) => Date.parse(`${prevDay}T${hm}:00+08:00`);
  const dayPrev = makeDay([{ start: '00:00', end: '24:00', activity: '在家看书', location: '家', detail: '' }], { date: prevDay, generatedAt: prevAt('08:00') });
  const dayCur = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  let sharedDir = null;
  let sharedMealId = '';

  // Day 1: create shared meal + independent saved food/note + completed thread, verify single merged timeline row & favorite
  await withToday({ cfg: { cottageEnabled: true }, day: dayPrev, now: () => prevAt('19:30') }, async ({ root, world, decl, invocations, dataDir }) => {
    sharedDir = dataDir;
    // Quiet day initially: diary card must be absent
    assert.equal(root.querySelector('.feast-diary-card'), null, '无事实记录时不渲染假日记');

    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    await tools.feast_together({ action: 'keep', dish: '提拉米苏', half: true, note: '另一份留到明天吃。', place: 'fridge' });
    await decl.invoke('together', 'invite', [{ scene: 'tea' }]);
    await decl.invoke('together', 'feed', ['mapo-tofu']);
    await decl.invoke('together', 'take', [{ note: '白米饭' }]);
    await tools.feast_eat({ dish: '麻婆豆腐' });
    await decl.invoke('together', 'end', []);

    // Trigger refresh and inspect merged shared row
    const list1 = await decl.invoke('today', 'list', []);
    assert.equal(list1.shared.length, 1);
    sharedMealId = list1.shared[0].id;
    assert.ok(sharedMealId);
    await decl.invoke('today', 'list', []);
  });

  // Reopen same day to verify UI rendering: 1 merged shared block (no duplicate), diary summary, favorite toggle persists
  await withToday({ cfg: { cottageEnabled: true }, dataDir: sharedDir, now: () => prevAt('20:00') }, async ({ root, invocations }) => {
    assert.ok(root.querySelector('.feast-diary-card'), '有真实记录时应渲染本地事实日记');
    assert.equal(root.querySelectorAll('.feast-shared-history').length, 1, '同一顿同桌餐在同一时间线只能渲染 1 份');
    const favBtn = root.querySelector('.feast-shared-inline')?.querySelector('.feast-fav-btn');
    assert.ok(favBtn, '可溯源同桌记录应提供收藏按钮');
    assert.equal(favBtn.getAttribute('aria-pressed'), 'false');
    await clickAndRefresh(favBtn, 'journalFavorite', invocations);
    assert.equal(root.querySelector('.feast-shared-inline')?.querySelector('.feast-fav-btn')?.getAttribute('aria-pressed'), 'true');
  });

  // Next day (DAY = 2026-12-13): today has its own fresh note; open favorites drawer -> jump back to prevDay -> no leakage of today's note/cottage
  await writeDay(sharedDir, dayCur);
  await withToday({ cfg: { cottageEnabled: true }, dataDir: sharedDir, now: () => at('10:00') }, async ({ root, world, decl, invocations }) => {
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    await tools.feast_together({ action: 'note', note: '今天的专属新纸条。', place: 'window' });
    const favToggle = root.querySelector('.feast-journal-favs-toggle');
    assert.ok(favToggle);
    assert.match(favToggle.textContent, /1/);
    favToggle.click();
    const jumpBtn = root.querySelector('.feast-journal-fav-jump');
    assert.ok(jumpBtn && jumpBtn.textContent.includes(prevDay), '重启后收藏夹应找回前一天记录');
    jumpBtn.click();
    await waitFor(() => root.querySelector('.feast-seen')?.textContent.includes(prevDay), 'open prevDay from favs');
    assert.equal(root.querySelector('.feast-cottage-host').hidden, true, '查看往期时隐藏小屋');
    assert.doesNotMatch(root.querySelector('.feast-seen').textContent, /今天的专属新纸条/, '翻到昨天绝不泄露今天刚写的纸条');
    assert.equal(root.querySelectorAll('.feast-shared-history').length, 1, '往期回看同桌记录仅渲染 1 份');

    // Clear eaten state -> stale shared favorite disappears while independent saved food/notes stay intact
    await decl.storage.find((item) => item.key === 'state').clear();
    const afterClear = await decl.invoke('today', 'journalFavorites', []);
    assert.equal(afterClear.items.length, 0, '清除源记录后收藏自动失效');
    const todayAfter = await decl.invoke('today', 'list', []);
    assert.ok(todayAfter.home.foods.some((f) => f.name.includes('提拉米苏')), '独立留食不受清吃过记录影响');
    assert.ok(todayAfter.home.notes.length >= 2, '独立纸条不受清吃过记录影响');
  });
});

test('18. R3-07: five states (expanded/collapsed/disabled/history/editing) + canvas-unavailable keep single copy of moment/home/journal & zero dup buttons', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '自己的时间', location: '家', detail: '' }]);
  const liveCfg = { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, cottageEnabled: true };
  await withToday({ rawCfg: liveCfg, day, now: () => at('20:30'), canvas2d: true }, async ({ root, world, intervals }) => {
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    const passiveRefresh = () => intervals.find((timer) => timer.ms === 60000 && timer.active).cb();
    await tools.feast_together({ action: 'keep', dish: '黑森林蛋糕', half: true, note: '蛋糕在冰箱里。' });
    await tools.feast_life_start({ activity: '读书' });
    passiveRefresh();
    await waitFor(() => root.querySelectorAll('.feast-paper').length === 1 && root.querySelector('.feast-cottage-moment')?.textContent.includes('读书'), 'expanded state ready');

    // 1. Expanded: 1 moment (in cottage), 1 home-details (in homeSlot), 1 day-log, 1 foodRow
    assert.equal(root.classList.contains('is-cottage-expanded'), true);
    assert.equal(root.querySelectorAll('.feast-moment').length, 1);
    assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.ok(root.querySelector('.feast-cottage-home').querySelector('.feast-home-details'));

    // 2. Editing: closes context/spots cleanly, keeps single copies
    root.findBtn('布置家具').click();
    assert.equal(root.querySelector('.feast-cottage-spots').hidden, true);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    root.findBtn('退出布置').click();

    // 3. Collapsed: home-details & moment return to main wrap, still strictly 1 copy each
    root.querySelector('.feast-cottage-collapse').click();
    assert.equal(root.classList.contains('is-cottage-expanded'), false);
    assert.equal(root.querySelectorAll('.feast-moment').length, 1);
    assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.ok(root.querySelector('.feast-today-content').querySelector('.feast-home-details'), '折叠小屋后留食/纸条应回到主页面');
    assert.equal(root.querySelector('.feast-cottage-home').querySelector('.feast-home-details'), null);

    // Re-expand -> returns to cottage
    root.querySelector('.feast-cottage-collapse').click();
    assert.ok(root.querySelector('.feast-cottage-home').querySelector('.feast-home-details'));

    // 4. History: hides cottage and today's actions, single journal
    root.querySelector('.feast-journal-step').click();
    await waitFor(() => root.querySelector('.feast-seen') !== null, 'history state');
    assert.equal(root.querySelector('.feast-cottage-host').hidden, true);
    assert.equal(root.querySelectorAll('.feast-day-log').length, 1);
    root.querySelector('.feast-journal-today').click();
    await waitFor(() => root.querySelector('.feast-seen') === null, 'back to today');

    // 5. Disabled: destroys cottage, returns single home-details & moment to main wrap
    liveCfg.cottageEnabled = false;
    passiveRefresh();
    await waitFor(() => root.querySelector('.feast-cottage-host').hidden === true, 'disabled state');
    assert.equal(root.querySelectorAll('.feast-moment').length, 1);
    assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
    assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
    assert.ok(root.querySelector('.feast-today-content').querySelector('.feast-home-details'));
  });

  // 6. Simulated browser where HTMLCanvasElement exists but getContext('2d') returns null -> returns details to main page with zero dup buttons
  const savedCanvas = Object.getOwnPropertyDescriptor(globalThis, 'HTMLCanvasElement');
  Object.defineProperty(globalThis, 'HTMLCanvasElement', { configurable: true, writable: true, value: class HTMLCanvasElement {} });
  try {
    await withToday({ cfg: { cottageEnabled: true }, day, now: () => at('20:30'), canvas2d: false }, async ({ root, world, intervals }) => {
      const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
      await tools.feast_together({ action: 'keep', dish: '黑森林蛋糕', half: true, note: '无画布回退测试。' });
      intervals.find((timer) => timer.ms === 60000 && timer.active).cb();
      await waitFor(() => root.querySelectorAll('.feast-paper').length === 1, 'canvas-unavailable paper');
      assert.equal(root.classList.contains('is-cottage-expanded'), false);
      assert.equal(root.querySelectorAll('.feast-home-details').length, 1);
      assert.equal(root.querySelectorAll('.feast-food-row').length, 1);
      assert.ok(root.querySelector('.feast-today-content').querySelector('.feast-home-details'), 'Canvas 不可用时详情回到主页面');
    });
  } finally {
    restoreProp('HTMLCanvasElement', savedCanvas);
  }
});

test('19. R3-07: passive refresh preserves thread draft and focus while updating diary and cottage', async () => {
  const day = makeDay([{ start: '00:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' }]);
  await withToday({ cfg: { cottageEnabled: true }, day, now: () => at('20:30'), canvas2d: true }, async ({ root, world, intervals }) => {
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    const passiveRefresh = () => intervals.find((timer) => timer.ms === 60000 && timer.active).cb();

    root.querySelector('button[data-spot-id="sofa"]').click();
    const draft = root.querySelector('.feast-thread-form').querySelector('input');
    draft.value = '周末一起去海边散步';
    draft.oninput();
    draft.focus();

    await tools.feast_life_play({ activity: '泡了一壶洋甘菊茶', note: '暖暖的' });
    passiveRefresh();
    await waitFor(() => root.querySelector('.feast-diary-card')?.textContent.includes('洋甘菊茶'), 'diary updated via passive refresh');
    assert.equal(document.activeElement, draft, '局部刷新不应丢失输入焦点');
    assert.equal(draft.value, '周末一起去海边散步', '局部刷新不应丢失未提交草稿');
    assert.equal(root.querySelector('.feast-cottage-context').getAttribute('data-spot-id'), 'sofa');
    assert.equal(root.querySelector('.feast-cottage-companion'), null);
  });
});

await report();
