import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS } from '../src/config.js';
import { writeDay } from '../src/life/index.js';
import { validateLayoutSubmission } from '../src/cottage/catalog.js';
import {
  COTTAGE_ROOM_POLY, cottageBuildWalkPath, cottageCloneLayout, cottageMoveGroup,
  cottagePointInPoly, cottageScaleGroup, cottageStripLayout,
} from '../webui/cottage/geometry.js';

const TMP_ROOT = join(dirname(fileURLToPath(import.meta.url)), '.tmp');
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
async function withToday({ now = () => at('20:30'), cfg = {}, rawCfg = null, day = null, language = 'zh', dataDir: reuseDir = null, storage = null }, fn) {
  const saved = ['document', 'window', 'getComputedStyle', 'localStorage'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const doc = { createElement: (t) => new DomNode(t), createElementNS: (ns, t) => Object.assign(new DomNode(t), { namespaceURI: ns }), createTextNode: (t) => Object.assign(new DomNode('#text'), { _text: String(t) }), activeElement: null, hidden: false, addEventListener() {}, removeEventListener() {} };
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

test('3. Schedule sync, on-demand assets, temp activity, companion priority & zero fake actuals', async () => {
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

    await clickAndRefresh(cottage.querySelector('.feast-cottage-activity-strip').findBtn('打游戏'), 'cottageTempActivity', invocations);
    assert.ok(pillsText().includes('临时活动'));
    assert.ok(cottage.querySelector('.feast-cottage-companion').findBtn('恢复跟随日程'));
    assert.equal((await decl.invoke('today', 'list', [])).actual.length, 0);

    const comp = cottage.querySelector('.feast-cottage-companion');
    comp.querySelector('.feast-cottage-companion-choices').querySelector('button').click();
    assert.ok(pillsText().includes('陪伴中'));
    comp.querySelector('.feast-cottage-companion-choices').querySelector('button.feast-btn-primary').click();
    comp.findBtn('结束陪伴').click();
    assert.equal((await decl.invoke('today', 'list', [])).actual.length, 0);

    await clickAndRefresh(comp.findBtn('恢复跟随日程'), 'cottageTempActivity', invocations);
    assert.ok(pillsText().includes('跟随日程') && pillsText().includes('看剧'));
  });
});

test('4. Away state: outing block shows 外出中, hides companion & disables quick activity strip', async () => {
  const day = makeDay([{ start: '09:00', end: '12:00', activity: '上班', location: '公司', category: 'work', detail: '' }], {
    dayType: { id: 'workday', name: '工作日' }, work: true,
  });
  await withToday({ cfg: { cottageEnabled: true }, day, now: () => at('10:30') }, ({ root }) => {
    const cottage = root.querySelector('.feast-cottage');
    assert.ok(cottage.querySelectorAll('.feast-cottage-pill').some((p) => p.textContent.includes('外出中')));
    assert.equal(cottage.querySelector('.feast-cottage-companion').hidden, true);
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

await report();
