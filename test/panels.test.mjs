/**
 * 用真实数据面挂载 dist 中的四个面板，验证 invoke、DOM 节点和交互契约。
 * DOM 桩不模拟布局、绘制或原生输入法；这些断言不代表 GUI 视觉验收。
 */
import assert from 'node:assert/strict';
import { test as registerTest, report } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { loadDishes } from '../src/dishes.js';
import { DEFAULTS } from '../src/config.js';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { templateDay, writeDay, readDay, newPlay, writePlay } from '../src/life/index.js';
import { parseSlots } from '../src/state.js';
import { CSS, INSIGHT_CSS, VISUAL_CSS } from '../webui/styles.js';
import { weeklyCompanionSummary, weeklySummaryCard } from '../webui/insights.js';
import { groupMealEntries, toast as showToast } from '../webui/shared.js';
import { DAY_DINING_CSS } from '../webui/day-dining-styles.js';
import { actualForDate } from '../src/life/actual.js';

const lib = await loadDishes();

// --------------------------------------------------------------------------
// 极简 DOM
// --------------------------------------------------------------------------

class Node {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.childNodes = [];
    this.className = '';
    this._text = '';
    this.style = {};
    this.attributes = {};
    this._listeners = {};
    // 真 DOM 的 <input>/<select> 一律有 value（默认 ''）。桩里不给的话，
    // 面板里 `input.value.trim()` 会炸，而那是面板的正常写法。
    this.value = '';
    this.placeholder = '';
    this.disabled = false;
    this.parentNode = null;
    // 真 <input> 的光标位：面板恢复焦点时读它、setSelectionRange 写它。
    this.selectionStart = 0;
    this.selectionEnd = 0;
    this.dataset = {};
    this.scrollTop = 0;
    this.scrollHeight = 0;
    this.clientHeight = 0;
    if (this.tagName === 'DETAILS') this.open = false;
  }

  contains(node) { return node === this || this.childNodes.some((child) => child.contains(node)); }
  get parentElement() { return this.parentNode; }
  get children() { return this.childNodes.filter((node) => node.tagName !== '#TEXT'); }
  get firstChild() { return this.childNodes[0] ?? null; }
  getBoundingClientRect() {
    const { top = 0, bottom = top } = this.rect ?? {};
    return { top, bottom, left: 0, right: 0, width: 0, height: bottom - top };
  }
  scrollIntoView() {}

  get textContent() {
    if (this.childNodes.length) return this.childNodes.map((c) => c.textContent).join('');
    return this._text;
  }

  set textContent(v) {
    this.replaceChildren();
    this._text = v === null || v === undefined ? '' : String(v);
  }

  appendChild(node) {
    this.insertBefore(node, null);
    return node;
  }

  append(...nodes) { nodes.forEach((node) => this.appendChild(Node.from(node))); }
  prepend(...nodes) { const first = this.firstChild; nodes.forEach((node) => this.insertBefore(Node.from(node), first)); }
  static from(node) { return node instanceof Node ? node : Object.assign(new Node('#text'), { _text: String(node) }); }

  insertBefore(node, reference) {
    if (node === reference) return node;
    if (reference && reference.parentNode !== this) throw new Error('NotFoundError');
    node.remove();
    const index = reference ? this.childNodes.indexOf(reference) : this.childNodes.length;
    this.childNodes.splice(index, 0, node);
    node.parentNode = this;
    this._text = '';
    return node;
  }

  replaceChildren(...nodes) {
    for (const child of [...this.childNodes]) child.remove();
    this._text = '';
    this.append(...nodes);
  }

  replaceChild(node, old) {
    if (node !== old) { this.insertBefore(node, old); old.remove(); }
    return old;
  }

  replaceWith(...nodes) {
    const parent = this.parentNode;
    if (!parent) return;
    for (const node of nodes) parent.insertBefore(Node.from(node), this);
    if (!nodes.includes(this)) this.remove();
  }

  remove() {
    if (!this.parentNode) return;
    const i = this.parentNode.childNodes.indexOf(this);
    if (i >= 0) this.parentNode.childNodes.splice(i, 1);
    this.parentNode = null;
    if (document.activeElement && this.contains(document.activeElement)) document.activeElement = null;
  }

  get classList() {
    const self = this;
    return {
      add: (...names) => {
        const set = new Set(self.className.split(' ').filter(Boolean));
        for (const n of names) set.add(n);
        self.className = [...set].join(' ');
      },
      remove: (...names) => {
        const drop = new Set(names);
        self.className = self.className.split(' ').filter((n) => n && !drop.has(n)).join(' ');
      },
      contains: (n) => self.className.split(' ').includes(n),
    };
  }

  addEventListener(type, fn) {
    (this._listeners[type] ??= []).push(fn);
  }

  removeEventListener(type, fn) {
    this._listeners[type] = (this._listeners[type] ?? []).filter((listener) => listener !== fn);
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
    if (name === 'class') this.className = String(value);
    if (name === 'id') this.id = String(value);
    if (name.startsWith('data-')) this.dataset[Node.dataKey(name)] = String(value);
  }
  getAttribute(name) {
    if (name.startsWith('data-')) return this.dataset[Node.dataKey(name)] ?? null;
    if (name === 'id') return this.id ?? null;
    return this.attributes[name] ?? null;
  }
  removeAttribute(name) {
    delete this.attributes[name];
    if (name === 'id') delete this.id;
    if (name.startsWith('data-')) delete this.dataset[Node.dataKey(name)];
  }
  static dataKey(name) { return name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()); }

  /** 面板重画后会调它恢复焦点：真 DOM 里 focus() 会把 activeElement 指过来。 */
  focus() {
    document.activeElement = this;
  }

  setSelectionRange(start, end) {
    this.selectionStart = start;
    this.selectionEnd = end;
  }

  click() { if (!this.disabled) this.fire('click'); }

  /** 触发一个事件（onclick 这类属性也一并触发）。 */
  fire(type = 'click', init = {}) {
    const event = { type, target: this, defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...init };
    for (const fn of this._listeners[type] ?? []) fn(event);
    const prop = this[`on${type}`];
    if (typeof prop === 'function') prop(event);
  }

  /** 先序遍历找节点。 */
  *walk() {
    yield this;
    for (const c of this.childNodes) yield* c.walk();
  }

  querySelector(sel) {
    const n = this.querySelectorAll(sel);
    return n[0] ?? null;
  }

  querySelectorAll(sel) { return [...this.walk()].slice(1).filter((n) => n.matches(sel)); }

  matches(sel) {
    return sel.split(',').some((part) => {
      let ok = true;
      const plain = part.trim().replace(/\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/g, (_, name, quoted, single, bare) => {
        const value = quoted ?? single ?? bare;
        const actual = this.getAttribute(name);
        ok &&= actual !== null && (value === undefined || value === actual);
        return '';
      });
      const tag = /^[\w-]+/.exec(plain)?.[0];
      if (tag && tag.toUpperCase() !== this.tagName) return false;
      for (const [, prefix, token] of plain.matchAll(/([.#])([\w-]+)/g)) {
        if (prefix === '.' ? !this.classList.contains(token) : this.id !== token) return false;
      }
      return ok;
    });
  }

  closest(sel) { return this.matches(sel) ? this : this.parentElement?.closest(sel) ?? null; }

  /** 测试用：按 class 收集所有文本。 */
  texts(cls) {
    return this.querySelectorAll(`.${cls}`).map((n) => n.textContent);
  }

  findAll(pred) {
    return [...this.walk()].filter(pred);
  }

  findByText(text) {
    return [...this.walk()].find((n) => n.tagName === 'BUTTON' && n.textContent === text) ?? null;
  }
}

const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const originalComputedStyle = Object.getOwnPropertyDescriptor(globalThis, 'getComputedStyle');
Object.defineProperty(globalThis, 'getComputedStyle', { configurable: true, writable: true, value: (node) => node.style ?? {} });
globalThis.document = {
  createElement: (tag) => new Node(tag),
  createElementNS: (namespace, tag) => Object.assign(new Node(tag), { namespaceURI: namespace }),
  createTextNode: (t) => Object.assign(new Node('#text'), { _text: String(t) }),
  activeElement: null,
};

/**
 * 等某个条件成立，而不是「等 0 毫秒若干次」。
 *
 * 面板里一次点击往往要跨好几轮 microtask 和 timer（invoke → 重绘 → 再 invoke），
 * 固定次数的 setTimeout(0) 是竞态：机器快就过、机器慢就挂。真正要等的是「结果出现了」。
 */
async function waitFor(check, what = '条件', timeoutMs = 2000) {
  // 用 performance.now 计时：有的用例把 Date.now 换成假钟，用它计时会永远等下去。
  const start = performance.now();
  for (;;) {
    const value = check();
    if (value) return value;
    if (performance.now() - start > timeoutMs) throw new Error(`等 ${what} 超时（${timeoutMs}ms）`);
    await new Promise((r) => setTimeout(r, 2));
  }
}

/**
 * 在菜单面板上点开某道菜的详情卡。
 *
 * 0.7.2 起菜单首屏只画 MENU_PAGE 张，「麻婆豆腐」不再保证一开始就在页面上——
 * 所以先搜一下把它筛出来，再点。搜不到就直接失败，别让后面的断言拿到 undefined.fire。
 */
async function openDishCard(root, name) {
  if (root.querySelector('.feast-detail-n')?.textContent.includes(name)) return;
  const find = () => root.querySelectorAll('.feast-card').find((c) => c.textContent.includes(name));
  if (!find()) {
    const search = root.findAll((n) => n.tagName === 'INPUT').find((i) => String(i.placeholder ?? '').includes('搜菜名'));
    assert.ok(search, '缺搜索框，没法把菜筛出来');
    search.value = name;
    search.fire('input');
    await waitFor(find, `搜出 ${name}`);
  }
  const card = find();
  assert.ok(card, `没找到 ${name} 那张卡`);
  card.fire('click');
  await waitFor(() => root.querySelector('.feast-detail-n')?.textContent.includes(name), `${name}详情就绪`);
}

// --------------------------------------------------------------------------
// 夹具
// --------------------------------------------------------------------------

// 各用例独立目录，并在用例失败时也卸载面板和恢复全局桩。
let panelSeq = 0;
const panelRun = await mkdtemp(join(tmpdir(), 'feed-world-panels-'));
const panelWorlds = [];
const activePanels = new Set();
const globals = ['window', 'localStorage'];
const restoreGlobal = (name, descriptor) => {
  if (descriptor) Object.defineProperty(globalThis, name, descriptor);
  else delete globalThis[name];
};
const setGlobal = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
const endTurn = () => new Promise((resolve) => setImmediate(resolve));

function test(name, run) {
  registerTest(name, async () => {
    const previous = globals.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
    try { await run(); }
    finally {
      for (const panel of activePanels) panel.dispose();
      document.activeElement = null;
      Date.now = realTime;
      for (const [key, descriptor] of previous) restoreGlobal(key, descriptor);
    }
  });
}

function memoryStorage() {
  const values = new Map();
  const writes = [];
  return {
    values, writes,
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.get(String(key)) ?? null; },
    setItem(key, value) { writes.push([String(key), String(value)]); values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); },
  };
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

/** 给异步响应设置关卡，让测试明确控制先后顺序而不依赖 I/O 快慢。 */
function deferInvocations(matches) {
  const queue = [];
  return {
    queue,
    hook(call, next) {
      if (!matches(call)) return next();
      const gate = deferred();
      queue.push({ call, ...gate, next });
      return gate.promise;
    },
    async take(predicate, description) { return waitFor(() => queue.find(({ call }) => predicate(call)), description); },
  };
}

/**
 * 假钟：把 Date.now 接到一个可推进的 `{ now }` 上（面板每次走表都现读一次 Date.now，
 * 冻结成固定值的话，钟拨了它也不知道）。用完必须换回来。
 */
const realTime = Date.now;
function fakeClock(clock) {
  Date.now = () => clock.now;
  return () => { Date.now = realTime; };
}

async function mountPanels({ language = 'zh', failList = false, clock = null, cfg = {}, todayList = null, workHandler = null, workPolicyHandler = null, fillFreeHandler = null, persist = null, invokeHook = null, storage, weatherFetch = null } = {}) {
  // 每个用例一个目录，整次运行还有 mkdtemp 隔离；最后统一清理。
  const dataDir = join(panelRun, String(panelSeq += 1));
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, lifePlaceSource: 'legacy', enabled: true, ...cfg },
    dataDir,
    persist,
    weatherFetch,
    timezone: 'Asia/Shanghai',
    now: clock ? () => clock.now : () => Date.parse('2026-11-05T12:05:00+08:00'),
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
  });
  panelWorlds.push(world);
  await world.start({
    log: { info() {}, warn() {} },
    async pushEvent(e) { return { ...e, cursor: 1 }; },
  });
  const decl = world.webUi(language);

  const importBundle = () => import('../dist/webui.js?' + Math.random());
  const bundle = await importBundle();
  const root = new Node('div');
  Object.assign(root.style, { overflowY: 'auto' });
  Object.assign(root, { clientHeight: 400, scrollHeight: 2000 });
  const timeouts = [];
  const intervals = [];
  const invocations = [];
  const panels = { lastHandle: null };
  const configureStorage = () => {
    if (storage === undefined) return;
    setGlobal('localStorage', storage);
    setGlobal('window', { ...globalThis.window, localStorage: storage });
  };

  async function defaultInvoke(panelId, method, args) {
    if (failList && method === 'list') throw new Error('boom');
    if (panelId === 'today') {
      if (method === 'list' && todayList) {
        const result = await decl.invoke(panelId, method, args);
        return typeof todayList === 'function' ? todayList(result) : { ...result, ...todayList };
      }
      if (method === 'work' && workHandler) return workHandler(args[0] ?? {});
      if (method === 'workPolicy' && workPolicyHandler) return workPolicyHandler(args[0] ?? {});
      if (method === 'fillFree' && fillFreeHandler) return fillFreeHandler(args[0] ?? []);
      if (method === 'plan' && args[0]?.retry) return { ok: true };
      if (['thread', 'recovery'].includes(method)) return { ok: true };
    }
    return decl.invoke(panelId, method, args);
  }

  async function mount(panelId, { freshBundle = false, stream } = {}) {
    panels.lastHandle?.dispose?.();
    configureStorage();
    root.replaceChildren();
    root.scrollTop = 0;
    document.activeElement = null;
    invocations.length = 0;
    const unsubscribed = new AbortController();
    const ctx = {
      pageId: 'world:feast', panelId, language, root, signal: unsubscribed.signal,
      stream,
      timeout(fn, ms) {
        const entry = () => { if (!entry.disposed) { entry.disposed = true; return fn(); } };
        Object.assign(entry, { ms, disposed: false });
        timeouts.push(entry);
        return { dispose() { entry.disposed = true; } };
      },
      interval(fn, ms) {
        const entry = { fn, ms, disposed: false };
        intervals.push(entry);
        return { dispose() { entry.disposed = true; } };
      },
      async invoke(method, args = []) {
        const record = { panelId, method, args };
        invocations.push(record);
        const next = () => defaultInvoke(panelId, method, args);
        try {
          record.result = await (invokeHook ? invokeHook(record, next) : next());
          return record.result;
        } catch (error) {
          record.error = error;
          throw error;
        }
      },
    };
    const module = freshBundle ? await importBundle() : bundle;
    const handle = await module.default.panels[panelId].mount(ctx);
    const tracked = { dispose() {
      if (!activePanels.delete(tracked)) return;
      // 先调用面板自己的 dispose，随后才模拟宿主发出的 abort。
      try { handle?.dispose?.(); } finally { unsubscribed.abort(); }
    } };
    activePanels.add(tracked);
    panels.lastHandle = tracked;
    return root;
  }

  return { world, bundle, decl, mount, root, invocations, timeouts, intervals, panels };
}

// UI page/selection limits are interaction contracts, not cuisine data counts.
const MENU_INITIAL_ROWS = 24;
const COMBO_PICK_LIMIT = 12;

async function openSets(mount, page = 'presets') {
  const root = await mount('menu');
  root.querySelector(`[data-menu-tab="${page}"]`).click();
  await waitFor(() => root.querySelector('.feast-set') && !root.querySelector('.feast-set-acts').querySelector('button').disabled, '加载菜单里的餐单');
  return root;
}

async function findMenuPick(root, name) {
  const find = () => root.querySelectorAll('.feast-menu-entry').map((entry) => entry.querySelector('.feast-tray-toggle'))
    .find((button) => button.getAttribute('data-tray-name') === name);
  if (!find()) setInput(root.querySelector('.feast-search'), name);
  return waitFor(find, `菜单搜索${name}`);
}

function expandTray(root) {
  const fold = root.querySelector('.feast-tray-fold');
  if (fold?.getAttribute('aria-expanded') === 'false') fold.click();
  return root.querySelector('.feast-tray');
}

async function showMenuAll(root) {
  for (let guard = 0; guard < 40; guard += 1) {
    const more = root.findAll((node) => node.tagName === 'BUTTON' && /再看 \d+ 道/.test(node.textContent))[0];
    if (!more) return;
    more.fire('click');
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error('菜单分页未能到达末页');
}

function changeFormOf(root) {
  const form = root.querySelector('.feast-today-controls')?.querySelectorAll('.feast-form')
    .find((node) => node.querySelectorAll('.feast-time').length === 2);
  assert.ok(form, '缺包含起止时间的改主意表单');
  return form;
}

function threadInputOf(root) {
  const block = root.querySelectorAll('.feast-block')
    .find((node) => node.querySelector('.feast-block-t')?.textContent === '还想继续的小事');
  const input = block?.querySelector('input.feast-activity');
  assert.ok(input, '缺线索区的想法输入框');
  return input;
}

// --------------------------------------------------------------------------

test('bundle 形状对：面板 id 与服务端声明一一对上，mount 都是函数', async () => {
  const b = await import('../dist/webui.js');
  // 不写死面板数（不变式 3）：webUi() 声明了几个就要求客户端导出几个。
  // 面板 id 对不上不会报错，只会在宿主里点进去是一片空白——所以这条必须钉住。
  const { mount: _mount, decl } = await mountPanels();
  const declared = decl.panels.map((p) => p.id).sort();
  assert.deepEqual(Object.keys(b.default.panels).sort(), declared,
    `客户端导出的面板 ${Object.keys(b.default.panels).sort().join('、')} 与服务端声明的 ${declared.join('、')} 对不上`);
  for (const id of declared) {
    assert.equal(typeof b.default.panels[id].mount, 'function', `${id} 缺 mount`);
  }
  assert.ok(!Array.isArray(b.default.panels));
  assert.equal(b.default.panels.today, b.default.panels['today'], '按 panel id 取菜单导出，避免依赖列表位置');
});

test('菜单面板：挂载后拉到菜、画出首屏卡片、注入了样式', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  assert.ok(invocations.some((call) => call.method === 'list' && call.result), '挂载后应读取列表并收到回执');
  assert.ok(root.querySelector('style'), '没注入样式');
  const cards = root.querySelectorAll('.feast-card');
  // 紧凑列表首屏只画 24 道；详情里仍保留标签和长描写，首屏不再重复堆叠。
  assert.ok(cards.length > 0, '一张卡都没画');
  assert.equal(cards.length, MENU_INITIAL_ROWS, '首屏候选需限制为 24 道');
  assert.ok(cards.length < lib.dishes.length, `首屏不该把 ${lib.dishes.length} 道全画出来`);
  assert.ok(root.texts('feast-count')[0].includes(`共 ${lib.dishes.length} 道`));
  assert.equal(root.querySelectorAll('.feast-menu-row').length, cards.length, '菜品以紧凑行呈现');
  assert.ok(root.querySelector('.feast-menu-mark'), '菜单装饰使用本地自绘标记');
  await world.stop();
});

test('菜单面板：首屏之后「再看 N 道」能把剩下的翻出来，翻到底按钮就没了', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    const first = root.querySelectorAll('.feast-card').length;
    assert.ok(first > 0 && first < lib.dishes.length);

    // 一路点到底。每点一次卡片只会变多，不会重拉（数据已经在手里）。
    for (let guard = 0; guard < 40; guard += 1) {
      const more = root.findAll((n) => n.tagName === 'BUTTON' && /再看 \d+ 道/.test(n.textContent));
      if (!more.length) break;
      more[0].fire('click');
      await new Promise((r) => setTimeout(r, 0));
    }
    assert.equal(root.querySelectorAll('.feast-card').length, lib.dishes.length,
      '翻到底应该把整库都画出来');
    assert.ok(!root.findAll((n) => n.tagName === 'BUTTON' && /再看 \d+ 道/.test(n.textContent)).length,
      '画完了就不该再留「再看」');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单面板：换筛选会回到第一页', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    // 先翻一页
    root.findAll((n) => n.tagName === 'BUTTON' && /再看 \d+ 道/.test(n.textContent))[0].fire('click');
    await new Promise((r) => setTimeout(r, 0));
    const grown = root.querySelectorAll('.feast-card').length;

    // 再筛一个条件：应回到紧凑首屏，而不是带着上一次的分页位置。
    const selects = root.findAll((n) => n.tagName === 'SELECT');
    selects[1].focus();
    selects[1].value = '川菜';
    selects[1].fire('change');
    const chuanCount = lib.dishes.filter((d) => d.cuisine === '川菜').length;
    await waitFor(() => root.querySelectorAll('.feast-card').length === Math.min(MENU_INITIAL_ROWS, chuanCount), '筛出川菜首屏');
    assert.equal(document.activeElement?.getAttribute('data-menu-control'), 'cuisine', '筛选响应后键盘焦点仍在菜系');
    assert.ok(grown > 0);
    if (chuanCount > MENU_INITIAL_ROWS) assert.ok(root.findAll((n) => n.tagName === 'BUTTON' && /再看 \d+ 道/.test(n.textContent)).length);
    await showMenuAll(root);
    assert.equal(root.querySelectorAll('.feast-card').length, chuanCount);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单面板：点一张卡进详情，九维条、食材、实吃描写都在', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  // 麻婆豆腐不一定落在首屏那 60 张里：先筛出来再点（openDishCard 会搜）。
  await openDishCard(root, '麻婆豆腐');
  await waitFor(() => root.querySelector('.feast-detail'), '详情画出来');

  assert.ok(invocations.some((i) => i.method === 'dish'), '没请求单道详情');
  assert.ok(root.texts('feast-detail-n')[0].includes('麻婆豆腐'));
  const bars = root.querySelectorAll('.feast-taste-bar');
  assert.equal(bars.length, 9, `九维应该画 9 条，画了 ${bars.length}`);
  const widths = root.findAll((n) => n.tagName === 'I').map((n) => parseFloat(n.style.width ?? '0'));
  assert.ok(widths.some((w) => w >= 70), '分值没有反映到条上');
  assert.ok(root.querySelectorAll('.feast-ing').length > 0, '缺食材');
  assert.ok(root.texts('feast-prose')[0].length > 40, '缺实吃描写');
  await world.stop();
});

test('菜单面板：点「端给她」会真的推到世界，并回到菜单带上等待条', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  await openDishCard(root, '麻婆豆腐');
  await new Promise((r) => setTimeout(r, 0));

  const serve = root.findByText('端给她');
  assert.ok(serve, '没找到「端给她」按钮');
  serve.fire('click');
  await waitFor(() => root.querySelector('.feast-strip'), '端菜后出现等待条');

  assert.ok(invocations.some((i) => i.method === 'feed'), '没调 feed');
  assert.ok(root.querySelector('.feast-strip'), '没出现「还在她面前」那条');
  assert.ok(root.querySelectorAll('.feast-card').length > 0, '端完该回到菜单');
  await world.stop();
});

test('菜单面板：先选类别，菜系下拉跟着收窄，换类别会清掉对不上的菜系', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  const [cat, cuisine] = root.findAll((n) => n.tagName === 'SELECT');
  assert.ok(cat && cuisine, '应该有类别和菜系两个下拉');

  // 一上来菜系列的是全部菜系
  assert.ok(root.findAll((n) => n.tagName === 'OPTION').length > 20);

  // 选「汤羹」→ 菜系下拉只剩汤羹里真有的那几个。
  // 两个数都从库里算：菜系总数会随加菜变（0.6.0 就从 24 涨到 28），
  // 「汤羹里的菜系数」更是会变——写死 20 这种上限，加两个菜系就红一次。
  const soupCuisines = new Set(
    lib.dishes.filter((d) => d.category === '汤羹').map((d) => d.cuisine),
  );
  assert.ok(soupCuisines.size < lib.cuisines.length, '汤羹不该覆盖全部菜系，否则这条测不出收窄');
  cat.value = '汤羹';
  cat.fire('change');
  await waitFor(() => invocations.filter((i) => i.method === 'list').pop()?.args[0]?.category === '汤羹',
    '请求带上类别');
  const last = invocations.filter((i) => i.method === 'list').pop();
  assert.equal(last.args[0].category, '汤羹');

  // 再选一个菜系，两个条件一起带上
  // 后续读取保留旧控件；要等新回执和菜系同步，不是只等下拉存在。
  await waitFor(() => last.result && root.findAll((n) => n.tagName === 'SELECT')[1]?.childNodes.filter((n) => n.tagName === 'OPTION' && n.value).length === soupCuisines.size, '最终筛选回执和菜系同步');
  const after = root.findAll((n) => n.tagName === 'SELECT')[1];
  const opts = after.childNodes.filter((n) => n.tagName === 'OPTION').map((n) => n.value).filter(Boolean);
  assert.equal(opts.length, soupCuisines.size,
    `汤羹下的菜系应该只剩汤羹里真有的那 ${soupCuisines.size} 个，现在是 ${opts.length} 个`);
  assert.ok(opts.every((o) => soupCuisines.has(o)), `汤羹下拉里混进了没有汤羹的菜系：${opts.filter((o) => !soupCuisines.has(o)).join('、')}`);
  after.value = opts[0];
  after.fire('change');
  await waitFor(() => {
    const l = invocations.filter((i) => i.method === 'list').pop()?.args[0];
    return l?.category === '汤羹' && l?.cuisine === opts[0];
  }, '类别和菜系一起带上');
  await world.stop();
});

test('菜单面板：筛选下拉真的会带上条件再请求', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  const selects = root.findAll((n) => n.tagName === 'SELECT');
  assert.equal(selects.length, 2, '应该有类别和菜系两个下拉');
  // 顺序是「先类别、后菜系」，所以菜系是第二个
  selects[1].value = '川菜';
  selects[1].fire('change');
  // 不写死道数：菜会一直加，跟库里实际数对上就行。
  const chuanCount = lib.dishes.filter((d) => d.cuisine === '川菜').length;
  await waitFor(() => root.querySelectorAll('.feast-card').length === Math.min(MENU_INITIAL_ROWS, chuanCount), `筛出川菜紧凑首屏`);
  const last = invocations.filter((i) => i.method === 'list').pop();
  assert.equal(last.args[0].cuisine, '川菜');
  await showMenuAll(root);
  assert.equal(root.querySelectorAll('.feast-card').length, chuanCount);
  await world.stop();
});

test('菜单面板：搜索框防抖后带上 query', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  const search = root.querySelector('.feast-search');
  search.value = '花椒';
  search.fire('input');
  // 面板里有 260ms 防抖，等请求真的带上 query 再断言
  await waitFor(
    () => invocations.filter((i) => i.method === 'list').pop()?.args[0]?.query === '花椒',
    '搜索请求带上 query',
    3000,
  );
  const last = invocations.filter((i) => i.method === 'list').pop();
  assert.equal(last.args[0].query, '花椒');
  await world.stop();
});

test('菜单面板：「随机一道」直接开详情', async () => {
  const { mount, invocations, world } = await mountPanels();
  const root = await mount('menu');
  root.findByText('随机一道').fire('click');
  await waitFor(() => root.querySelector('.feast-detail'), '随机出的详情');
  assert.ok(invocations.some((i) => i.method === 'random'));
  assert.ok(root.querySelector('.feast-detail'), '没进详情');
  await world.stop();
});

test('菜单面板：取不到数据时给错误卡，不炸', async () => {
  const { mount, world } = await mountPanels({ failList: true });
  const root = await mount('menu');
  assert.ok(root.querySelector('.feast-empty'), '没有错误卡');
  assert.ok(root.querySelector('.feast-empty').textContent.includes('取不到数据'));
  await world.stop();
});

test('历史面板：统计、口味画像、最近几口都画得出来', async () => {
  const { mount, world } = await mountPanels();
  await world.tools().find((t) => t.name === 'feast_eat').handler({ dish: '麻婆豆腐' });
  await world.tools().find((t) => t.name === 'feast_reaction').handler({ action: 'like', note: '麻得正好' });

  const root = await mount('history');
  const values = root.texts('feast-stat-v');
  assert.ok(values.includes('1'), '吃过 1 回没显示');
  assert.equal(root.querySelectorAll('.feast-taste-bar').length, 9, '画像的九维没画');
  assert.ok(root.texts('feast-item-n').some((s) => s.includes('麻婆豆腐')), '最近几口里没有麻婆豆腐');
  assert.ok(root.texts('feast-item-n').some((s) => s.includes('麻得正好')), '反应没显示');
  await world.stop();
});

test('历史面板：「尝过的菜」是真实道数，不是「吃得最多的前 12 道」', async () => {
  const { mount, world } = await mountPanels();
  // 吃 20 道不重复的菜。服务端 top 被 slice(0, 12) 截过，
  // 面板要是拿 top.length 当计数，这里就会显示 12 而不是 20。
  const eat = world.tools().find((t) => t.name === 'feast_eat');
  const picks = lib.dishes.slice(0, 20);
  for (const d of picks) await eat.handler({ dish: d.name });

  const root = await mount('history');
  const values = root.texts('feast-stat-v');
  assert.ok(values.includes('20'), `尝过的菜该是 20，实际显示：${values.join(' / ')}`);
  assert.ok(!values.includes('12'), '别拿被截断的 top.length 当计数');
  // 「吃得最多」那一块还是最多 12 条（那是列表，不是计数）
  await world.stop();
});

test('英文界面：文案切过去，数据还是同一份', async () => {
  const { mount, world } = await mountPanels({ language: 'en' });
  const root = await mount('menu');
  assert.equal(root.findByText('Surprise me')?.textContent, 'Surprise me');
  assert.ok(root.texts('feast-count')[0].includes(`${lib.dishes.length} dishes`));
  await world.stop();
});

test('面板只往 ctx.root 里写，没碰 document.body', async () => {
  const { mount, world } = await mountPanels();
  const root = await mount('menu');
  assert.ok(root.childNodes.some((node) => node.tagName !== 'STYLE'), '应该有内容容器');
  assert.equal(root.childNodes[0].tagName, 'STYLE');
  await world.stop();
});

test('菜单面板：端来的那道写着还剩多久，钟走一格就变小，到点自己收走', async () => {
  // 世界那边的表和面板看表用同一个钟（真实环境里两端也是一致的），
  // 所以端上来的那一瞬间该显示"还剩 30 分钟"。
  const T0 = Date.parse('2026-11-05T11:35:10+08:00');
  const clock = { now: T0 };
  const restore = fakeClock(clock);
  const { mount, world, invocations, intervals, panels } = await mountPanels({ clock });
  try {
    const root = await mount('menu');

    // 从面板上端：端完它会自己回菜单并重拉一次，等待条这时就该出现
    await openDishCard(root, '麻婆豆腐');
    await waitFor(() => root.querySelector('.feast-detail'), '详情画出来', 4000);
    root.findByText('端给她').fire('click');
    await waitFor(() => root.querySelector('.feast-left'), '等待条上出现倒计时', 4000);

    assert.ok(root.texts('feast-left')[0].includes('还剩约 30 分钟'), `端上来该显示 30 分钟：${root.texts('feast-left')[0]}`);

    const ticker = intervals.find((i) => i.ms === 30_000);
    assert.ok(ticker, '面板没登记 30 秒走一次的定时器');

    // 拨 16 分钟：不重拉数据，那一行字自己变小
    clock.now = T0 + 16 * 60_000;
    ticker.fn();
    assert.ok(root.texts('feast-left')[0].includes('还剩约 14 分钟'), `该变成 14 分钟：${root.texts('feast-left')[0]}`);

    // 拨过保质期：再走一格，等待条该自己消失
    clock.now = T0 + 31 * 60_000;
    const before = invocations.filter((i) => i.method === 'list').length;
    ticker.fn();
    await waitFor(() => !root.querySelector('.feast-strip'), '过期后等待条消失', 4000);
    assert.ok(invocations.filter((i) => i.method === 'list').length > before, '到点该重拉一次数据');
  } finally {
    panels.lastHandle?.dispose?.();
    restore();
  }
  await world.stop();
});

test('菜单面板：别处端来的菜、别人吃掉了，重开面板时等待条跟着服务端走', async () => {
  const T0 = Date.parse('2026-11-05T11:35:10+08:00');
  const clock = { now: T0 };
  const restore = fakeClock(clock);
  const { mount, world, panels } = await mountPanels({ clock });
  try {
    await world.feedDish('mapo-tofu'); // 这一次不是从面板上端的
    const root = await mount('menu');
    assert.ok(root.querySelector('.feast-strip'), '重开面板该看到还在她面前的那道');
    assert.ok(root.texts('feast-left')[0].includes('还剩约 30 分钟'), root.texts('feast-left')[0]);

    // 她吃掉了：服务端已经收走，面板重开必须跟着没有
    await world.tools().find((t) => t.name === 'feast_eat').handler({});
    const again = await mount('menu');
    assert.ok(!again.querySelector('.feast-strip'), '吃掉了还挂着等待条，那是在骗主人');
  } finally {
    panels.lastHandle?.dispose?.();
    restore();
  }
  await world.stop();
});

test('英文界面：等待条上的倒计时也是英文', async () => {
  const T0 = Date.parse('2026-11-05T11:35:10+08:00');
  const clock = { now: T0 };
  const restore = fakeClock(clock);
  const { mount, world, panels } = await mountPanels({ language: 'en', clock });
  try {
    await world.feedDish('mapo-tofu'); // 先端上：面板一挂载就该看到这条
    const root = await mount('menu');
    await waitFor(() => root.querySelector('.feast-left'), '出现倒计时', 4000);
    assert.ok(root.texts('feast-left')[0].includes('about 30 min left'), root.texts('feast-left')[0]);
  } finally {
    panels.lastHandle?.dispose?.();
    restore();
  }
  await world.stop();
});

// --------------------------------------------------------------------------
// 一起吃饭（会话条挂在菜单面板顶部，没有新面板）
// --------------------------------------------------------------------------

/** 她那边动一下（回喂 / 收摊），走的是她自己的工具。 */
function herTool(world, args) {
  const t = world.tools().find((x) => x.name === 'feast_together');
  assert.ok(t, '没找到 feast_together');
  return t.handler(args);
}

test('菜单面板不再有一起吃饭的会话条：入口只在「一起吃饭」页签', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    await world.inviteTogether();
    const root = await mount('menu');
    assert.equal(root.querySelector('.feast-together'), null, '菜单顶部不该再有会话条');
    assert.equal(root.querySelector('.feast-invite-note'), null, '菜单顶部不该再有邀请输入框');
    assert.ok(!root.findByText('散桌'), '菜单顶部不该再有散桌');
    assert.ok(!root.findByText('喂她一口'), '菜品详情里也不放一起吃饭的按钮');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('一起吃饭页：她挂着邀请时给出「好，一起吃」和「今天不了」', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    await herTool(world, { action: 'invite' });
    const root = await mount('together');
    assert.ok(root.textContent.includes('想和你一起'), `页面该说她想一起吃：${root.textContent.slice(0, 120)}`);

    root.findByText('好，一起吃').fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'accept'), '调 accept');
    await waitFor(() => root.textContent.includes('这一桌'), '接住邀请后开桌');
    assert.equal(root.querySelector('.feast-meal-notes'), null);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('一起吃饭页：没开席时能邀请，开席后能喂一口、散桌', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await mount('together');
    assert.ok(root.textContent.includes('要一起坐坐吗？'), root.textContent.slice(0, 120));
    assert.ok(!root.findByText('散桌'), '还没开席，不该有散桌');

    root.findByText('🍽 一起吃').fire('click');
    await waitFor(() => root.findByText('散桌'), '开席后出现散桌');
    assert.ok(invocations.some((i) => i.method === 'invite'), '没调 invite');

    const bite = root.findByText('喂她一口');
    assert.ok(bite, `页面该有喂一口按钮：${root.textContent.slice(0, 160)}`);
    bite.fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'bite'), '没调 bite');

    await waitFor(() => root.findByText('散桌')?.disabled === false, '喂一口后读取完成');
    root.findByText('散桌').fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'end'), '没调 end');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('一起吃饭页：默认六道推荐，可换批，并能切全部菜单搜索和翻页', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await mount('together');
    assert.equal(root.querySelectorAll('.feast-together-preview').length, 1, '未开席保留三道邀约预览');
    assert.equal(root.querySelectorAll('.feast-together-tabs').length, 1, '未开席也能进入想端清单');
    root.findByText('🍽 一起吃').fire('click');
    await waitFor(() => root.querySelectorAll('.feast-together-dish').length === 6, '开席后出现六道推荐');
    assert.ok(root.findByText('↻ 换一批'));
    assert.equal(root.querySelectorAll('.feast-together-dish').filter((card) => card.findByText('喂她一口')).length, 6,
      '六道推荐都保留喂一口');
    const suggestCount = () => invocations.filter((call) => call.method === 'suggest').length;
    const beforeReroll = suggestCount();
    root.findByText('↻ 换一批').fire('click');
    await waitFor(() => suggestCount() > beforeReroll, '换一批重新取推荐');
    const reroll = invocations.filter((call) => call.method === 'suggest').at(-1);
    assert.equal(reroll.args[0].count, 6);
    assert.equal(reroll.args[0].exclude.length, 6, '换一批排除刚显示的六道');

    await waitFor(() => invocations.filter((call) => call.method === 'suggest').at(-1)?.result, '换批读取完成');
    root.findByText(`全部菜单 · ${lib.dishes.length}`).fire('click');
    await waitFor(() => root.querySelectorAll('.feast-together-menu-item').length > 0, '全部菜单首屏显示菜品');
    const firstPageCount = invocations.filter((call) => call.method === 'list').at(-1).result.items.length;
    assert.ok(firstPageCount > 0);
    assert.equal(root.querySelectorAll('.feast-together-menu-item').length, firstPageCount);
    const search = root.querySelectorAll('input').find((input) => input.placeholder === '搜菜名 / 食材 / 口味');
    assert.ok(search, '全部菜单提供名称/食材搜索');
    search.value = '麻婆豆腐';
    search.fire('keydown', { key: 'Enter' });
    await waitFor(() => root.querySelectorAll('.feast-together-menu-item').length === 1, '搜索结果按 query 筛选');
    assert.ok(root.textContent.includes('麻婆豆腐'));
    search.value = '';
    search.fire('keydown', { key: 'Enter' });
    await waitFor(() => root.querySelectorAll('.feast-together-menu-item').length === firstPageCount, '清空后恢复全菜单');
    root.findByText(`再看 ${firstPageCount} 道`).fire('click');
    await waitFor(() => root.querySelectorAll('.feast-together-menu-item').length === firstPageCount * 2, '按需加载下一页');
    assert.equal(invocations.filter((call) => call.method === 'list').at(-1).args[0].offset, firstPageCount);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('一起吃饭页：她那份吃完后不立刻收桌，页面给出加菜提示并能端进这桌', async () => {
  const T0 = Date.parse('2026-11-05T12:00:00+08:00');
  const clock = { now: T0 };
  const restore = fakeClock(clock);
  const { mount, invocations, world, panels } = await mountPanels({ clock, cfg: { togetherEmptyGraceMin: 15 } });
  try {
    await world.inviteTogether();
    await world.feedDish(lib.dishes[0].id);
    await world.tools().find((t) => t.name === 'feast_eat').handler({});
    clock.now = T0 + 60_000;

    const root = await mount('together');
    await waitFor(() => root.findAll((n) => n.textContent.includes('还能再加一道')).length > 0,
      `空桌后该提示还能加菜：${root.textContent.slice(0, 200)}`);
    assert.ok(root.findByText('散桌'), '空桌宽限内这一顿还在');

    // 加菜：沿用列表里第一道「端进这桌」。
    const feed = root.findAll((n) => n.tagName === 'BUTTON' && n.textContent === '端进这桌')[0];
    assert.ok(feed, '页面该有「端进这桌」按钮');
    feed.fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'feed'), '没调 feed');
    await waitFor(() => !root.findAll((n) => n.textContent.includes('还能再加一道')).length,
      '加菜后不该还挂着空桌提示');
  } finally {
    panels.lastHandle?.dispose?.();
    restore();
  }
  await world.stop();
});

test('菜单面板：菜品详情里不再放「喂她一口」和「我也吃这道」（都在一起吃饭页）', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    await openDishCard(root, '麻婆豆腐');
    await waitFor(() => root.querySelector('.feast-detail'), '详情画出来');
    assert.ok(!root.findByText('我也吃这道'));
    assert.ok(!root.findByText('喂她一口'));

    await world.inviteTogether();
    await mount('menu');
    await openDishCard(root, '麻婆豆腐');
    await waitFor(() => root.querySelector('.feast-detail'), '详情又画出来');
    assert.ok(!root.findByText('喂她一口'), '正一起吃时也只在页面里喂');
    assert.ok(!root.findByText('我也吃这道'), '记我在吃也只在页面里');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单套餐：切到推荐才读取预设，每张卡带着现配出来的菜名', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    assert.ok(!invocations.some((call) => call.method === 'mealSets'));
    root.querySelector('[data-menu-tab="presets"]').click();
    await waitFor(() => root.querySelector('.feast-set'), '打开推荐套餐');
    assert.equal(latestCall(invocations, 'mealSets').result.items, undefined);
    const cards = root.querySelectorAll('.feast-set');
    assert.ok(cards.length >= 8, `预设该画出 8 张：${cards.length}`);
    const text = cards.map((c) => c.textContent).join('\n');
    assert.ok(text.includes('四菜一汤'), '缺四菜一汤那张');
    assert.ok(text.includes('清爽一餐'), '缺清爽一餐那张');
    // 每张卡都该有「端这一桌」和「换一桌」。
    assert.ok(root.findByText('端这一桌'), '缺端这一桌按钮');
    assert.ok(root.findByText('换一桌'), '缺换一桌按钮');
    // 预设是槽位现配的，端之前必须看得到具体是哪几道。
    assert.ok(root.querySelectorAll('.feast-set-dishes').length >= 8, '每张卡都该列出具体菜名');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单套餐：按共享顺序注入洞察和视觉样式，真实套餐按汇总主味挂色带', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    const root = await openSets(setup.mount);
    const styles = root.querySelectorAll('style');
    assert.equal(styles.length, 1);
    assert.equal(styles[0].textContent, INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS);
    assert.match(styles[0].textContent, /\.feast-insight-tag\{/);
    assert.match(styles[0].textContent, /\.feast \.feast-flavor-band\{border-inline-start:2px solid var\(--fe-line\)\}/);
    assert.match(styles[0].textContent, /\.feast-card,\.feast-block,\.feast-set,\.feast-build\{padding:11px 12px\}/);
    const presets = latestCall(setup.invocations, 'mealSets').result.presets;
    for (const [index, card] of root.querySelectorAll('.feast-set').entries()) {
      assert.ok(card.classList.contains('feast-flavor-band'));
      const [expected] = Object.entries(presets[index].taste).sort((left, right) => right[1] - left[1])[0];
      assert.equal(card.getAttribute('data-flavor'), expected);
    }
    assert.ok(setup.invocations.every((call) => ['viewState', 'list', 'recommend', 'mealSets'].includes(call.method)));
  }
});

test('菜单套餐：汇总 taste 优先并回退到已解析菜品，缺失或无效口味不强加色带', async () => {
  const variants = [
    { taste: { 咸: 80, 辣: 20 }, dishes: [{ name: '汇总优先', tasteTags: ['辣'] }] },
    { dishes: [{ name: '数值主味', taste: { 辣: 30, 甜: 80 }, tasteTags: ['辣'] }] },
    { dishes: [{ name: '主味标签', tasteTags: ['未知', '酸', '甜'] }] },
    { dishes: [{ name: '无口味' }, { name: '下一道有口味', tasteTags: ['鲜'] }] },
    { dishes: [{ name: '首道主味', tasteTags: ['麻'] }, { name: '次道主味', taste: { 甜: 100 } }] },
    { dishes: [{ name: '无效值', taste: { 辣: NaN, 甜: -2, 酸: Infinity }, tasteTags: ['未知'] }] },
    { dishes: [] },
    { missing: ['missing-dish'] },
  ];
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId !== 'menu' || call.method !== 'mealSets') return result;
    const cards = variants.map((fields, index) => ({ id: `flavor-${index}`, name: `套餐 ${index}`, size: 2, ...fields }));
    return { ...result, presets: cards.slice(0, 3), custom: cards.slice(3) };
  } });
  const root = await openSets(setup.mount);
  const cards = root.querySelectorAll('.feast-set');
  assert.deepEqual(cards.map((card) => card.getAttribute('data-flavor')), ['咸', '甜', '酸', '鲜', '麻', null, null, null]);
  assert.deepEqual(cards.map((card) => card.classList.contains('feast-flavor-band')), [true, true, true, true, true, false, false, false]);
  assert.ok(cards.slice(3).every((card) => card.querySelectorAll('button').some((button) => button.dataset.comboAction.startsWith('edit:'))));
  assert.ok(setup.invocations.every((call) => ['viewState', 'list', 'recommend', 'mealSets'].includes(call.method)));
});

test('菜单套餐：点「端这一桌」会真的推过去，并带上等待条', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await openSets(mount);
    const card = root.querySelectorAll('.feast-set').find((c) => c.textContent.includes('四菜一汤'));
    assert.ok(card, '没找到四菜一汤');
    const serve = card.findAll((n) => n.tagName === 'BUTTON').find((b) => b.textContent.includes('端这一桌'));
    assert.ok(serve, '那张卡上没找到端这一桌');
    serve.fire('click');
    await waitFor(() => invocations.some((call) => call.method === 'serveSelection'), '端上套餐');
    await waitFor(() => root.querySelector('.feast-strip'), '出现等待条');

    const strip = root.querySelector('.feast-strip').textContent;
    assert.ok(strip.includes('四菜一汤'), `等待条应显示原套餐名：${strip}`);
    assert.ok(/还剩 \d+ \/ \d+ 道/.test(strip), `该写还剩几道：${strip}`);
    const current = root.querySelectorAll('.feast-set').filter((node) => node.classList.contains('is-cur'));
    assert.equal(current.length, 1);
    assert.ok(current[0].textContent.includes('四菜一汤'));
    assert.ok(current[0].classList.contains('feast-flavor-band'));
    assert.equal(current[0].getAttribute('data-flavor'), card.getAttribute('data-flavor'));
    const css = root.querySelector('style').textContent;
    const selectedRule = '.feast .feast-set.is-cur{border-color:var(--fe-accent);border-inline-start-color:var(--fe-accent);box-shadow:0 0 0 1px var(--fe-accent)}';
    assert.ok(css.includes(selectedRule), '选中态保护整圈及逻辑起始边框，并增加外框强调');
    assert.ok(css.indexOf(selectedRule) > css.lastIndexOf('.feast .feast-flavor-band[data-flavor='), '同等优先级的选中态规则必须在所有主味色带之后');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单套餐：不先点「换一桌」，直接端也是卡上列的那几道', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await openSets(mount);
    const card = () => root.querySelectorAll('.feast-set').find((c) => c.textContent.includes('四菜一汤'));
    const row = card().querySelectorAll('.feast-set-dishes')[0];
    assert.ok(row, '卡上该列出具体菜名');
    const shown = row.querySelectorAll('span').map((n) => n.textContent);
    assert.ok(shown.length >= 2, `卡上该列出具体菜名：${shown.join('、')}`);

    const serve = card().findAll((n) => n.tagName === 'BUTTON').find((b) => b.textContent.includes('端这一桌'));
    serve.fire('click');
    const call = await waitFor(() => invocations.find((entry) => entry.method === 'serveSelection' && entry.result), '摆桌回执');

    const served = (call.result.dishes ?? []).map((d) => d.name);
    assert.deepEqual(served, shown,
      `卡上列的和端过去的不是同一桌：卡上「${shown.join('、')}」/ 端过去「${served.join('、')}」`);
    assert.equal(call.args[0].setId, 'four-dishes-soup');
    assert.deepEqual(call.args[0].dishes, call.result.dishes.map((dish) => dish.id));
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单套餐：点过「换一桌」之后再端，端的是重配后卡上显示的那一桌', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await openSets(mount);
    const card = () => root.querySelectorAll('.feast-set').find((c) => c.textContent.includes('清爽一餐'));
    const withSeeds = () => invocations.filter((entry) => entry.method === 'mealSets' && entry.args?.[0]?.seeds).length;
    const before = withSeeds();
    assert.ok(before > 0, '一挂载就该带种子拉过一次数据');

    card().findByText('换一桌').click();
    await waitFor(() => {
      const latest = latestCall(invocations, 'mealSets')?.result;
      const expected = latest?.presets?.find((entry) => entry.id === 'light-meal')?.dishes?.map((dish) => dish.name);
      const rendered = card()?.querySelector('.feast-set-dishes')?.querySelectorAll('span').map((node) => node.textContent);
      return withSeeds() > before && expected?.length && JSON.stringify(rendered) === JSON.stringify(expected)
        && card().findByText('换一桌')?.disabled === false;
    }, '按新种子画出预览后的卡');

    const shown = card().querySelectorAll('.feast-set-dishes')[0].querySelectorAll('span').map((n) => n.textContent);
    const preview = latestCall(invocations, 'mealSets');
    assert.equal(typeof preview.args[0].seeds['light-meal'], 'string');

    const serve = card().findAll((n) => n.tagName === 'BUTTON').find((b) => b.textContent.includes('端这一桌'));
    serve.fire('click');
    const call = await waitFor(() => invocations.find((entry) => entry.method === 'serveSelection' && entry.result), '摆桌回执');
    assert.deepEqual(call.args[0].dishes, preview.result.presets.find((card) => card.id === 'light-meal').dishes.map((dish) => dish.id));
    const served = (call.result.dishes ?? []).map((d) => d.name);
    assert.deepEqual(served, shown,
      `预览之后端的该是重配的那一桌：卡上「${shown.join('、')}」/ 端过去「${served.join('、')}」`);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单选菜栏：跨搜索选三道，防双击并且按原顺序端上', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    assert.equal(lib.dishes.length, 824, '长列表测量应使用真实菜库');
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS);
    const want = ['麻婆豆腐', '东坡肉', '腌笃鲜'];
    for (const name of want) {
      const chip = await findMenuPick(root, name);
      assert.ok(chip, `候选搜索里没找到${name}`);
      chip.focus();
      chip.fire('click');
      assert.equal(document.activeElement, chip, '勾选后键盘焦点仍在候选上');
    }
    assert.equal(root.querySelector('.feast-tray-fold').getAttribute('aria-expanded'), 'false');
    const card = expandTray(root);
    assert.deepEqual(card.querySelectorAll('.feast-tray-item').map((item) => item.querySelector('b').textContent), want);
    assert.ok(card.textContent.includes('已选 3'), `该显示已选 3 道：${card.textContent.slice(-80)}`);

    const serve = card.querySelector('.feast-tray-serve');
    assert.ok(serve, '动作条里没找到端这一桌');
    serve.fire('click');
    serve.fire('click');
    const call = await waitFor(() => invocations.find((entry) => entry.method === 'serveSelection' && entry.result), '摆桌回执');
    assert.equal(invocations.filter((entry) => entry.method === 'serveSelection').length, 1);
    assert.deepEqual(call.result.dishes.map((dish) => dish.name), want);
    await waitFor(() => root.querySelector('.feast-strip'), '出现等待条');
    assert.ok(root.querySelector('.feast-strip').textContent.includes('3'), '等待条该说三道');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('我的餐单：保存后重新打开菜单，仍显示同一份菜品', async () => {
  const { mount, invocations, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    (await findMenuPick(root, '麻婆豆腐')).click();
    (await findMenuPick(root, '东坡肉')).click();
    expandTray(root);

    const input = root.findAll((n) => n.tagName === 'INPUT').find((i) => i.placeholder.includes('名字'));
    assert.ok(input, '缺起名字的输入框');
    input.value = '我的两菜桌';
    input.fire('input');

    const save = root.querySelector('.feast-tray-store');
    assert.ok(save, '缺存下来按钮');
    save.fire('click');
    await waitFor(() => invocations.some((entry) => entry.method === 'saveSet'), '保存餐单');
    await waitFor(() => root.querySelector('#feast-menu-panel-custom').textContent.includes('我的两菜桌'), '存下来的桌出现在列表里', 3000);
    const again = await openSets(mount, 'custom');
    await waitFor(() => again.textContent.includes('我的两菜桌'), '重开面板后自定义桌还在');
    assert.ok(again.querySelectorAll('.feast-set').length >= 9, '预设 8 + 自定义 1');
    assert.deepEqual(again.querySelector('#feast-menu-panel-custom').querySelector('.feast-set-dishes').querySelectorAll('span').map((dish) => dish.textContent), ['麻婆豆腐', '东坡肉']);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单面板：搜索框打完字重拉，焦点和光标还在输入框里（组词中不重拉）', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    const allCount = root.querySelectorAll('.feast-card').length;
    // 0.7.2 起首屏只画 MENU_PAGE 张，所以这里不再是 800；要断言的是「一页正经的卡」。
    assert.ok(allCount > 10, '先确认首屏卡片在');

    const search = root.findAll((n) => n.tagName === 'INPUT').find((i) => i.placeholder.includes('搜菜名'));
    assert.ok(search, '缺搜索框');
    search.focus();
    search.value = '豆腐';
    // 输入法组词中：不该触发重拉（树一摘，组了一半的词就散了）
    search.oninput({ isComposing: true });
    await new Promise((r) => setTimeout(r, 350));
    assert.equal(root.querySelectorAll('.feast-card').length, allCount, '组词中不该重拉');

    search.selectionStart = 2;
    search.selectionEnd = 2; // 光标在词尾
    search.fire('compositionend'); // 组词结束才真正去搜
    await waitFor(() => !root.contains(search) && document.activeElement?.value === '豆腐', '按词筛出结果');

    const active = document.activeElement;
    assert.ok(active, '重画后焦点还在');
    assert.equal(active.tagName, 'INPUT', '焦点回到了输入框');
    assert.equal(active.value, '豆腐', '重画后搜索词还在');
    assert.equal(active.selectionStart, 2, '光标位置也放回去了');
    assert.equal(root.findAll((n) => n === active).length, 1, '拿到焦点的输入框在面板里');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('一起吃饭页：记「我在吃」的草稿在同会话重开页面后还在', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    await world.inviteTogether();
    let root = await mount('together');
    const noteOf = () => root.findAll((n) => n.tagName === 'INPUT').find((i) => i.placeholder.includes('我在吃'));
    const note = noteOf();
    assert.ok(note, '缺记一笔的输入框');
    note.value = '我在吃一碗';
    note.fire('input');

    root = await mount('together');
    const next = noteOf();
    assert.ok(next, '重开页面后缺记一笔的输入框');
    assert.equal(next.value, '我在吃一碗', '打了一半的字没被吞');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('选菜栏：复用菜单首屏，触控目标、窄屏和底部悬浮规则在 bundle 中', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    assert.equal(lib.dishes.length, 824, '应使用真实菜品 bundle 数据');
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS);
    assert.equal(root.querySelector('.feast-build'), null);
    const css = root.querySelector('style').textContent;
    assert.match(css, /\.feast-tray\{position:sticky;bottom:/);
    assert.match(css, /\.feast-set-acts button\{min-width:44px;min-height:44px\}/, '套餐主动作触控目标不少于 44px');
    assert.match(css, /\.feast-menu-row\{[^}]*min-height:44px/, '菜单行触控目标不少于 44px');
    assert.match(css, /@media\(max-width:480px\)/, 'bundle 包含窄屏布局');
    assert.match(css, /\.feast-menu-row\{grid-template-columns:16px minmax\(0,1fr\)/, '窄屏菜单行切成单一信息列');

    const candidate = await findMenuPick(root, '麻婆豆腐');
    assert.ok(candidate, '可用本地菜名搜索到真实菜');
    candidate.focus();
    candidate.fire('click');
    const remove = expandTray(root).querySelector('.feast-tray-remove');
    assert.ok(remove?.getAttribute('aria-label')?.includes('麻婆豆腐'), '移除操作有菜名可读标签');
    remove.focus();
    remove.fire('click');
    assert.equal(root.querySelectorAll('.feast-tray-item').length, 0, '移除后选中清空');
    assert.equal(document.activeElement, root.querySelector('.feast-tray-pair'));
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单翻页恢复：查看套餐后返回保留候选数量、位置和选菜栏', async () => {
  const setup = await mountPanels();
  try {
    const root = await setup.mount('menu');
    root.querySelector('[data-menu-control="more"]').click();
    root.querySelector('[data-menu-control="more"]').click();
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS * 3);
    root.querySelector('.feast-tray-toggle').click();
    root.scrollTop = 320;
    root.querySelector('[data-menu-tab="presets"]').click();
    await waitFor(() => root.querySelector('.feast-set'));
    root.querySelector('[data-menu-tab="browse"]').click();
    assert.equal(root.scrollTop, 320);
    assert.equal(root.querySelectorAll('.feast-tray-item').length, 1);
    await setup.mount('today');
    await setup.mount('menu');
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS * 3);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('选菜栏：筛选和分页保留键盘焦点，输入法与已选项独立，12 道上限不丢草稿', async () => {
  const setup = await mountPanels();
  try {
    const root = await setup.mount('menu');
    const category = root.querySelectorAll('select')[0];
    category.focus(); category.value = '汤羹'; category.fire('change');
    await waitFor(() => root.querySelectorAll('select')[0] !== category);
    assert.equal(document.activeElement?.getAttribute('data-menu-control'), 'category', '筛选重绘后焦点留在类别');
    const reset = root.querySelectorAll('select')[0];
    reset.focus(); reset.value = ''; reset.fire('change');
    await waitFor(() => root.querySelectorAll('select')[0] !== reset);
    const more = root.querySelector('[data-menu-control="more"]');
    more.focus(); more.click();
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS * 2);
    assert.equal(document.activeElement?.getAttribute('data-menu-control'), 'more');
    const search = root.querySelector('.feast-search');
    search.focus(); search.value = '豆腐'; search.oninput({ isComposing: true });
    assert.equal(root.querySelectorAll('.feast-menu-entry').length, MENU_INITIAL_ROWS * 2, '组词中保留当前 DOM');
    const picks = root.querySelectorAll('.feast-menu-entry').map((entry) => entry.querySelector('.feast-tray-toggle'));
    for (const button of picks.slice(0, COMBO_PICK_LIMIT)) button.click();
    assert.equal(root.querySelectorAll('.feast-tray-item').length, COMBO_PICK_LIMIT);
    assert.equal(picks[COMBO_PICK_LIMIT].disabled, true);
    picks[COMBO_PICK_LIMIT].click();
    assert.equal(root.querySelectorAll('.feast-tray-item').length, COMBO_PICK_LIMIT);
    search.fire('compositionend');
    await waitFor(() => root.querySelector('.feast-search') !== search);
    assert.equal(document.activeElement, root.querySelector('.feast-search'));
    assert.match(root.querySelector('.feast-tray-status').textContent, /选满/);
    expandTray(root);
    const first = root.querySelectorAll('[data-combo-remove-id]')[0];
    const nextId = root.querySelectorAll('[data-combo-remove-id]')[1].getAttribute('data-combo-remove-id');
    first.focus(); first.click();
    assert.equal(document.activeElement?.getAttribute('data-combo-remove-id'), nextId, '移除后转到下一个已选项');
    const savedQuery = search.value;
    await setup.mount('history');
    await setup.mount('menu');
    assert.equal(root.querySelectorAll('.feast-tray-item').length, COMBO_PICK_LIMIT - 1, '同会话重开保留已选草稿');
    const restored = root.querySelector('.feast-search');
    assert.equal(restored.value, savedQuery, '重开保留候选搜索');
    assert.ok(!setup.invocations.some((call) => ['saveSet', 'serveSelection', 'removeSet'].includes(call.method)));
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('选菜栏：搜索打字不丢焦点，选中菜品后滚动位置不跳顶', async () => {
  const { mount, world, panels } = await mountPanels();
  try {
    const root = await mount('menu');
    const search = root.findAll((n) => n.tagName === 'INPUT').find((i) => i.placeholder.includes('搜菜名'));
    assert.ok(search, '缺攒桌搜索框');
    search.focus();
    search.value = '豆腐';
    search.selectionStart = 2;
    search.selectionEnd = 2;
    search.fire('input');
    await waitFor(() => root.querySelector('.feast-search') !== search);
    assert.equal(document.activeElement, root.querySelector('.feast-search'));
    assert.equal(document.activeElement.selectionStart, 2);
    const chip = await findMenuPick(root, '麻婆豆腐');
    root.scrollTop = 250;
    assert.ok(chip, '搜索结果里该有麻婆豆腐');
    chip.focus();
    chip.fire('click');
    assert.equal(root.scrollTop, 250, '勾选后候选区不该跳回顶');
    assert.ok(document.activeElement?.getAttribute('aria-pressed') === 'true', '勾选后键盘焦点仍在按钮上');
    assert.ok(expandTray(root).textContent.includes('麻婆豆腐'), '选中菜在单独区域可见');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('我的餐单：旧版保存的桌带入选菜栏，更新时保留原编号和描述', async () => {
  const { mount, invocations, world, panels, decl } = await mountPanels();
  try {
    const original = await decl.invoke('combo', 'save', [{ name: '改前桌', dishes: ['mapo-tofu', 'dongpo-pork'], desc: '留给周末' }]);
    const root = await openSets(mount, 'custom');
    root.querySelector(`[data-combo-action="edit:${original.combo.id}"]`).click();
    assert.equal(root.querySelector('.feast-tray-name').value, '改前桌');
    assert.equal(root.querySelector('.feast-tray-fold').getAttribute('aria-expanded'), 'true');
    const selected = root.querySelector('.feast-tray-picks');
    assert.ok(selected.textContent.includes('麻婆豆腐') && selected.textContent.includes('东坡肉'), '原来选的菜独立于当前搜索展示');
    assert.equal((await findMenuPick(root, '麻婆豆腐')).getAttribute('aria-pressed'), 'true');
    (await findMenuPick(root, '腌笃鲜')).click();
    setInput(root.querySelector('.feast-tray-name'), '周末晚餐');
    root.querySelector('.feast-tray-store').click();
    await waitFor(() => latestCall(invocations, 'saveSet')?.result?.ok && !root.querySelector('.feast-tray-item'));
    assert.equal(latestCall(invocations, 'saveSet').args[0].id, original.combo.id);
    const { custom } = await decl.invoke('menu', 'mealSets', []);
    assert.equal(custom.length, 1);
    assert.equal(custom[0].name, '周末晚餐');
    assert.equal(custom[0].desc, '留给周末');
    assert.deepEqual(custom[0].dishes.map((dish) => dish.name), ['麻婆豆腐', '东坡肉', '腌笃鲜']);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('我的餐单：删除需要二次确认，删除后保留推荐套餐', async () => {
  const { mount, invocations, world, panels, decl } = await mountPanels();
  try {
    await decl.invoke('menu', 'saveSet', [{ name: '待删桌', dishes: ['mapo-tofu'] }]);
    const root = await openSets(mount, 'custom');

    const myCard = () => root.querySelectorAll('.feast-set').find((c) => c.textContent.includes('待删桌'));
    const delOf = (card) => card.findByText('删除');
    delOf(myCard()).fire('click');
    await new Promise((r) => setTimeout(r, 0));
    assert.ok(!invocations.some((entry) => entry.method === 'removeSet'), '第一次点没真删');
    assert.ok(myCard().textContent.includes('再点一次就删掉'), '该变成确认话术');

    // 确认态下按钮文案变了，按新文案找到它再点
    const confirmOf = (card) => card.findAll((n) => n.tagName === 'BUTTON')
      .find((b) => b.textContent.trim() === '再点一次就删掉');
    confirmOf(myCard()).fire('click');
    await waitFor(() => invocations.some((entry) => entry.method === 'removeSet'), '第二次点才调 removeSet');
    await waitFor(() => !root.textContent.includes('待删桌'), '删完列表里没了');
    assert.equal(root.querySelectorAll('.feast-set').length, 8);
    assert.ok(root.querySelector('.feast-sets-empty'));
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('菜单套餐：英文界面的按钮和标题是英文', async () => {
  const { mount, world, panels } = await mountPanels({ language: 'en' });
  try {
    const root = await openSets(mount);
    const text = root.textContent;
    assert.ok(text.includes('Suggested sets') && text.includes('My meals'));
    assert.ok(text.includes('Serve this table'), '缺英文按钮');
    assert.ok(text.includes('Customize'));
    // 套餐名、菜名是数据，跟整个菜品库一样是中文——英文界面不译数据。
    // 这一条把那个界线钉住：证明确实是"内容中文、界面英文"，不是漏翻了界面。
    assert.ok(text.includes('四菜一汤'), '套餐名属于内容，仍应是中文');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

// --------------------------------------------------------------------------
// 今天面板（她的一天）
// --------------------------------------------------------------------------

/**
 * 今天面板要靠服务端已经有今天的日程。启动时 #lifeEnsure 会用模板兜底落一天，
 * 但这条路径依赖「今天没有文件」；每个用例一个独立目录，所以天然满足。
 */
test('今天首页：摘要区分计划与事实，线程和存储操作调用新契约', async () => {
  const { mount, world, panels, root, invocations } = await mountPanels({ todayList: {
    actual: [{ at: 1, hm: '11:30', kind: 'meal', text: '午饭', note: '一起吃' }],
    upcoming: [{ start: '13:00', activity: '散步' }],
    pending: { name: '水果' }, together: { invite: { at: 1 } },
    planRetryAvailable: false,
    storageIssues: [{ key: 'state', label: '状态文件', status: 'error', message: '读取失败', backupAvailable: true }],
    threads: { items: [{ id: 'th-1', text: '买花', sourceDate: '2026-11-05', sourceActivity: '路过花店', source: 'coo', status: 'active' }] },
  } });
  try {
    await mount('today');
    assert.ok(root.textContent.includes('今天留下的事'));
    assert.ok(root.textContent.includes('午饭') && root.textContent.includes('一起吃'));
    assert.ok(root.textContent.includes('她说想和你一起吃饭'));
    assert.ok(root.textContent.includes('这是计划，不代表事情已经发生'));
    assert.ok(root.textContent.includes('水果') || root.textContent.includes('有一份餐点'));
    assert.ok(root.querySelector('[data-ux-island="thread-list"]').textContent.includes('买花'));
    assert.ok(root.findAll(n=>n.getAttribute('aria-label')?.includes('她留下')&&n.getAttribute('aria-label').includes('路过花店')).length,'小事来源在可访问上下文中保留');
    const threadInput = threadInputOf(root);
    assert.ok(threadInput && threadInput.tagName === 'INPUT', '缺想法输入框');
    assert.equal(threadInput.maxLength, 120, '想法输入框仍须保留 120 字上限');
    threadInput.value = '周末买花'; threadInput.fire('input');
    root.findByText('记下想法').fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'thread'), '新增 thread 调用');
    assert.deepEqual(invocations.find((i) => i.method === 'thread').args, [{ text: '周末买花' }]);
    await waitFor(() => invocations.filter((i) => i.method === 'list').length >= 2 && latestCall(invocations, 'list')?.result, '新增 thread 后刷新回执');
    await endTurn();
    const reload = root.findByText('重新读取');
    reload.fire('click');
    await waitFor(() => latestCall(invocations, 'recovery')?.result?.ok && invocations.filter((i) => i.method === 'list').length >= 3 && latestCall(invocations, 'list')?.result, '重新读取最终回执');
    await endTurn();
    assert.deepEqual(invocations.find((i) => i.method === 'recovery').args, [{ key: 'state', action: 'reload' }]);
    const restore = root.findByText('从备份恢复');
    assert.ok(restore, '有备份时应显示恢复按钮');
    const savedWindow = globalThis.window;
    globalThis.window = { ...(savedWindow ?? {}), confirm: () => true };
    restore.fire('click');
    await waitFor(() => invocations.filter((i) => i.method === 'recovery').length > 1, '备份恢复调用');
    assert.deepEqual(invocations.filter((i) => i.method === 'recovery').at(-1).args, [{ key: 'state', action: 'restore' }]);
    if (savedWindow) globalThis.window = savedWindow; else delete globalThis.window;
  } finally { panels.lastHandle?.dispose?.(); }
  await world.stop();
});

test('今天面板：thread 完成与搁下、pending 重发走正确动作', async () => {
  const { mount, world, panels, root, invocations } = await mountPanels({ todayList: {
    tomorrow: { date: '2026-11-06', source: 'pending', items: [] },
    planRetryAvailable: true,
    threads: { items: [
      { id: 'a', text: '读书', sourceDate: '2026-11-05', source: 'owner', status: 'active' },
      { id: 'b', text: '散步', sourceDate: '2026-11-05', source: 'coo', status: 'active' },
    ] },
  } });
  const savedWindow = globalThis.window;
  globalThis.window = { ...(savedWindow ?? {}), confirm: () => true };
  try {
    await mount('today');
    assert.ok(root.findAll((n) => n.tagName === 'BUTTON' && n.textContent.includes('已经跟她说了')).length, '空 items 的 pending 仍应被识别');
    assert.ok(root.findByText('重新发送'), '10 分钟后才有的重发动作应显示');
    root.findByText('重新发送').fire('click');
    await waitFor(() => invocations.find((i) => i.method === 'plan' && i.args[0]?.retry)?.result?.ok
      && invocations.filter((i) => i.method === 'list').length >= 2 && latestCall(invocations, 'list')?.result, 'plan retry 和刷新回执');
    await endTurn();
    assert.deepEqual(invocations.find((i) => i.method === 'plan' && i.args[0]?.retry).args, [{ retry: true }]);
    root.findByText('做过了').fire('click');
    await waitFor(() => invocations.find((i) => i.method === 'thread' && i.args[0]?.status === 'done')?.result?.ok
      && invocations.filter((i) => i.method === 'list').length >= 3 && latestCall(invocations, 'list')?.result, 'thread done 与刷新回执');
    await endTurn();
    const drop = root.findByText('先放下');
    assert.ok(drop, '第二条活跃 thread 应仍可操作');
    drop.fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'thread' && i.args[0]?.status === 'dropped'), 'thread dropped 调用');
  } finally {
    if (savedWindow) globalThis.window = savedWindow; else delete globalThis.window;
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：画出今天的时间线和「此刻」，此刻那一段被点亮', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    assert.ok(invocations.some((i) => i.method === 'list'), '没拉 list');
    assert.ok(root.querySelector('style'), '没注入样式');

    // 时间线展开后覆盖到 00:00 和 24:00（模板一天的首尾）。
    expandTimeline(root);
    const rows = root.querySelectorAll('.feast-tl-row');
    assert.ok(rows.length > 2, `时间线只有 ${rows.length} 段`);
    assert.ok(rows.some((r) => r.textContent.includes('00:00')));
    assert.ok(rows.some((r) => r.textContent.includes('24:00')));

    // 「此刻」那一条：12:05 落在吃午饭（模板上班日 12:00–13:00）。
    const current = root.querySelectorAll('.feast-stat-v')[0];
    assert.ok(current, '缺「此刻」摘要');
    assert.ok(current.textContent.includes('12:05'), `此刻摘要没报当前时刻：${current.textContent}`);
    assert.ok(current.textContent.includes('吃午饭'), `此刻摘要没落到午饭那段：${current.textContent}`);

    // 点亮的是那一段，且只有一段。
    const lit = root.querySelectorAll('.feast-tl-row.is-now');
    assert.equal(lit.length, 1, `该点亮一段，点亮了 ${lit.length} 段`);
    assert.ok(lit[0].textContent.includes('吃午饭'));
    // 早于此刻的段被压暗。
    assert.ok(root.querySelectorAll('.feast-tl-row.is-past').length > 0, '过去的段没压暗');

    // 今天和明天各有独立标题；标题不依赖折叠时间线内的日程详情。
    assert.equal(root.querySelector('[data-ux-island="timeline"]').querySelector('.feast-combo-h').textContent, '今天');
    assert.equal(root.querySelector('[data-ux-island="tomorrow"]').querySelector('.feast-combo-h').textContent, '明天');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：她已经写好明天时，按钮变成「请她重新想想」而不是抹掉重来', async () => {
  const clock = { now: Date.parse('2026-11-05T21:30:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    // 先让她真写好明天（走工具，和服务端那条路一致）。
    const plan = world.tools().find((tool) => tool.name === 'feast_life_plan');
    await plan.handler({
      date: 'tomorrow',
      title: '写好的明天',
      items: [
        { start: '00:00', end: '08:00', activity: '睡觉' },
        { start: '08:00', end: '12:00', activity: '她认真写的上午' },
        { start: '12:00', end: '24:00', activity: '她认真写的下午' },
      ],
    });

    const root = await mount('today');
    assert.ok(root.textContent.includes('她认真写的上午'), '面板上该能看到她写的明天');
    // 0.7.2：这时候不能再挂「请她写明天」——那一下会把写好的明天清空（服务端已修，
    // 面板这一层也不该再让人误以为可以随便点）。
    assert.ok(!root.findByText('请她写明天'), '已经写好了就不该还是「请她写明天」');
    assert.ok(root.findByText('请她重新想想'), '该换成「请她重新想想」');

    // 点它：要二次确认（测试里 window.confirm 默认没有，所以这里先补一个）
    const calls = [];
    const realConfirm = globalThis.window?.confirm;
    globalThis.window = { ...(globalThis.window ?? {}), confirm: (msg) => { calls.push(msg); return true; } };
    try {
      root.findByText('请她重新想想').fire('click');
      await waitFor(() => invocations.some((i) => i.method === 'plan'), '调了 plan');
      assert.equal(calls.length, 1, '该先问一句再动手');
    } finally {
      if (realConfirm) globalThis.window.confirm = realConfirm;
      else delete globalThis.window;
    }
    // 她写好的内容不能因为点了一下就没了。
    await waitFor(() => root.textContent.includes('她认真写的上午'), '她的明天还在', 3000);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：点时间线某一段，起止和活动名自动填进改主意表单', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    expandTimeline(root);
    const rows = root.querySelectorAll('.feast-tl-row');
    assert.ok(rows.length > 0, '缺时间线');
    // 找一行不是「此刻」的，免得和点亮那条混在一起
    const row = rows.find((r) => !r.classList.contains('is-past')) ?? rows[0];
    const label = row.querySelector('.feast-tl-t').textContent;
    const activity = row.querySelector('.feast-tl-a').textContent;
    row.fire('click');

    const form = changeFormOf(root);
    const inputs = form.findAll((n) => n.tagName === 'INPUT');
    const [startIn, endIn] = inputs;
    const actIn = inputs.at(-1);
    const [s, e] = label.split('–');
    assert.equal(startIn.value, s, '起始时间该填进去');
    assert.equal(endIn.value, e, '结束时间该填进去');
    assert.ok(actIn.value && activity.includes(actIn.value), `活动名该填进去：${actIn.value}`);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：时间线使用 displayCategory，调整表单可清除分类且不推断分类', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels, invocations } = await mountPanels({ clock, todayList: (base) => ({
    ...base,
    today: { ...base.today, items: base.today.items.map((item, i) => ({ ...item, category: i === 0 ? 'manual-original' : undefined, displayCategory: i === 0 ? 'work' : undefined })) },
  }) });
  try {
    const root = await mount('today');
    expandTimeline(root);
    const row = root.querySelectorAll('.feast-tl-row').find((r) => r.getAttribute('data-category') === 'work');
    assert.ok(row, '应从服务端 displayCategory 标记分类');
    assert.equal(root.querySelectorAll('.feast-tl-row').some((r) => r.attributes['data-category'] === 'sleep'), false,
      'displayCategory 缺失时不应从 activity/category 推断');
    row.fire('click');
    const form = changeFormOf(root);
    const select = form.findAll((n) => n.tagName === 'SELECT')[0];
    assert.ok(select, '编辑表单缺分类选择');
    assert.equal(select.value, 'manual-original', '编辑仍使用原 category 而不是 displayCategory');
    select.value = '';
    form.findAll((n) => n.tagName === 'BUTTON')[0].fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'adjust'), 'adjust 调用');
    assert.equal(invocations.filter((i) => i.method === 'adjust').at(-1).args[0].category, '', '空分类应传空值清除');
  } finally { panels.lastHandle?.dispose?.(); }
  await world.stop();
});

test('今天面板：饭点画进了时间线（到点的段上挂着「饭点 HH:MM」）', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    expandTimeline(root);
    const marks = root.texts('feast-meal');
    const slots = parseSlots(DEFAULTS.mealSlots).map((s) => s.hm);
    assert.ok(marks.length >= slots.length,
      `三顿饭应该各挂一个标，现在只有 ${marks.length} 个：${marks.join('、')}`);
    for (const hm of slots) {
      assert.ok(marks.some((m) => m.includes(hm)), `时间线上找不到 ${hm} 这一档：${marks.join('、')}`);
    }
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：明天标题始终在状态之前，折叠、刷新和中英文都不混入今天', async () => {
  for (const language of ['zh', 'en']) {
    let tomorrow = null;
    const setup = await mountPanels({ language, todayList: (base) => ({ ...base, tomorrow }) });
    const label = language === 'en' ? 'Tomorrow' : '明天';
    const expand = language === 'en' ? 'Expand tomorrow’s timeline' : '展开明天的时间线';
    const collapse = language === 'en' ? 'Collapse tomorrow’s timeline' : '收起明天的时间线';
    try {
      const root = await setup.mount('today');
      const verify = () => {
        const section = root.querySelector('[data-ux-island="tomorrow"]');
        const heading = section.firstChild;
        const status = section.querySelector('.feast-tomorrow-state');
        const body = section.childNodes.at(-1);
        assert.equal(heading.textContent, label, '状态前应有独立的明天标题');
        if (tomorrow) {
          assert.ok(status);
          assert.ok(section.childNodes.indexOf(heading) < section.childNodes.indexOf(status));
        } else {
          assert.ok(!status, '未邀请时不应出现整行状态条');
          assert.ok(section.findByText(language === 'en' ? 'Ask her to write tomorrow' : '请她写明天'));
        }
        assert.equal(body.hidden, true, '时间线默认折叠');
        assert.equal(body.contains(heading), false, '折叠不能把明天标题藏起来');
        section.findByText(expand).click();
        assert.equal(body.hidden, false);
        assert.equal(section.findAll((node) => node.textContent === label).length, 1, '展开后不重复明天标题');
        section.findByText(collapse).click();
        assert.equal(body.hidden, true);
        assert.equal(section.firstChild, heading);
        if (tomorrow) assert.ok(status.querySelector('.feast-flag').textContent);
      };
      verify();
      for (const next of [
        { ...templateDay('2026-11-06'), source: 'pending', items: [] },
        templateDay('2026-11-06'),
      ]) {
        tomorrow = next;
        const previous = root.querySelector('[data-ux-island="tomorrow"]');
        setup.intervals.find(({ ms }) => ms === 60_000).fn();
        await waitFor(() => root.querySelector('[data-ux-island="tomorrow"]') !== previous, '明天来源变化后局部刷新');
        verify();
      }
      assert.equal(setup.invocations.some(({ method }) => method === 'plan'), false, '展开与收起不触发写计划');
    } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
  }
});

test('今天面板：点「请她写明天」会调 plan，并把明天的来源变成「等她写」', async () => {
  const clock = { now: Date.parse('2026-11-05T21:30:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    // 21:30 已经过了 lifeGenerateAt（22:00 之前，所以启动不会自动推）——
    // 先确认没有明天，再手点，免得测的是自动流程而不是这个按钮。
    const ask = root.findByText('请她写明天');
    assert.ok(ask, '缺「请她写明天」按钮');
    ask.fire('click');

    await waitFor(() => invocations.some((i) => i.method === 'plan'), '调了 plan');
    // 推完会 refresh 一次，明天的来源该显示成「等她写」。
    await waitFor(() => root.querySelectorAll('.feast-flag')
      .some((f) => f.textContent.includes('等她写')), '明天的来源变成等她写', 3000);
    // 「等她写」是空壳，别有 items——空壳下面不该画时间线。
    assert.ok(root.textContent.includes('这一天她还没想好怎么过'), '空壳没给说明');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：临时改主意会带上日期和时间段调 adjust，改完时间线跟着变', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    const form = changeFormOf(root);
    assert.ok(form, '缺改主意表单');
    const [startIn, endIn] = form.findAll((n) => n.tagName === 'INPUT');
    const actIn = form.findAll((n) => n.tagName === 'INPUT').at(-1);
    startIn.value = '20:00';
    endIn.value = '21:00';
    actIn.value = '下楼买布丁';
    form.findAll((n) => n.tagName === 'BUTTON')[0].fire('click');

    await waitFor(() => invocations.some((i) => i.method === 'adjust'), '调了 adjust');
    const call = invocations.filter((i) => i.method === 'adjust').pop();
    assert.equal(call.args[0].start, '20:00');
    assert.equal(call.args[0].end, '21:00');
    assert.equal(call.args[0].activity, '下楼买布丁');
    assert.equal(call.args[0].date, '2026-11-05', '得带上改的是哪一天');

    expandTimeline(root);
    // 「下楼买布丁」这句话在 toast 里就已经有了，等它等于测了个假的——
    // 要等的是**时间线里**多出这一段。
    await waitFor(() => root.querySelectorAll('.feast-tl-row')
      .some((r) => r.textContent.includes('下楼买布丁')), '改完时间线里出现新安排', 3000);
    assert.equal(invocations.filter((i) => i.method === 'list').length >= 2, true, '改完没重拉 list');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：「做什么」留空 = 不做了，真的会把那一段取消掉', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    expandTimeline(root);
    // 取消 20:00–23:00：「自己的时间」那一段被吃掉，时间线里不该再有一个横跨 20 点后的它。
    const before = root.querySelectorAll('.feast-tl-row')
      .filter((r) => r.textContent.includes('自己的时间'));
    assert.ok(before.length, '模板上班日里没有「自己的时间」，这条测试的前提变了');

    const form = changeFormOf(root);
    const inputs = form.findAll((n) => n.tagName === 'INPUT');
    inputs[0].value = '20:00';
    inputs[1].value = '23:00';
    // 最后一格（做什么）故意留空
    form.findAll((n) => n.tagName === 'BUTTON')[0].fire('click');

    await waitFor(() => invocations.some((i) => i.method === 'adjust'), '调了 adjust');
    // 空 activity 要原样传过去，不能在前端就被拦下或被替换成占位字。
    assert.equal(invocations.filter((i) => i.method === 'adjust').pop().args[0].activity, '');

    // 别用「段数变少」判断：取消会把一段截短，截出来的残余段和吃掉的那段数量可能正好抵消
    // （19:45–23:00 的「自己的时间」被挖掉 20:00–23:00 后剩 19:45–20:00）。
    await waitFor(() => !root.querySelectorAll('.feast-tl-row')
      .some((r) => r.textContent.includes('自己的时间') && r.textContent.includes('23:00')),
    '取消后那一段不该再横到 23:00', 3000);

    const rows = root.querySelectorAll('.feast-tl-row');
    assert.ok(rows.length > 0);
    assert.ok(rows[0].textContent.includes('00:00'), '取消后没从 00:00 开始');
    assert.ok(rows.at(-1).textContent.includes('24:00'), '取消后没排到 24:00');
    // 取消后时间线仍然首尾相接，不能留空档。
    const spans = rows.map((r) => r.textContent);
    assert.ok(spans.some((s) => s.includes('20:00')), '20:00 之后应该由后一段接上');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：关掉 lifeEnabled 时给一句说明，不硬画时间线', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock, cfg: { lifeEnabled: false } });
  try {
    const view = await world.webUi('zh').invoke('today', 'list', []);
    assert.equal(view.free.manualAvailable, false, 'life master 关闭时不可手动开始');
    const root = await mount('today');
    assert.ok(root.textContent.includes('关着'), `关掉时该有说明：${root.textContent.slice(0, 120)}`);
    assert.equal(root.querySelectorAll('.feast-tl-row').length, 0, '关掉时不该画时间线');
    assert.equal(root.findByText('现在就想动'), null, 'life master 关闭时不显示手动开始');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：往期调用 review，计划与实际记录分区展示，收起可用', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, invocations, world, panels } = await mountPanels({ clock });
  try {
    const day = templateDay('2026-11-03', { now: clock.now, dayTypeId: 'restday' });
    day.title = '往期计划标题';
    day.items[0].activity = '计划去看海';
    await writeDay(world.dataDir, day);
    await writePlay(world.dataDir, { ...newPlay(day.date), done: [
      { at: Date.parse('2026-11-03T10:00:00+08:00'), activity: '实际在窗边读书', note: '读到第三章' },
    ] });
    const root = await mount('today');
    const past = root.querySelectorAll('.feast-item.is-click');
    assert.equal(past.length, 1, '独立夹具中写入的往期必须出现，不能跳过断言');
    past[0].fire('click');
    await waitFor(() => root.querySelector('.feast-seen')?.querySelector('.feast-journal'), '往期回顾展开');
    assert.deepEqual(invocations.find((i) => i.method === 'review').args, ['2026-11-03']);
    assert.ok(!invocations.some((i) => i.method === 'day'), '新回顾不应调用旧 day 接口');
    const seen = root.querySelector('.feast-seen');
    const actual = seen.querySelector('.feast-journal');
    assert.ok(seen.querySelectorAll('.feast-tl-row').some((row) => row.textContent.includes('计划去看海')));
    assert.ok(seen.querySelector('.feast-day').textContent.includes('往期计划标题'));
    assert.equal(actual.querySelectorAll('.feast-actual-row').length, 1);
    assert.equal(actual.querySelector('.feast-actual-stream').children.length, 1);
    assert.equal(actual.querySelector('.feast-actual-stream').children[0].className, 'feast-actual-row');
    assert.ok(actual.textContent.includes('实际在窗边读书') && actual.textContent.includes('读到第三章'));
    assert.ok(!actual.textContent.includes('计划去看海'), '不能把日程安排冒充实际记录');
    assert.ok(actual.textContent.includes('日程只是打算'));
    returnToday(root);
    await waitFor(() => root.querySelector('.feast-seen') === null && root.querySelector('.feast-current-plan'), '收起历史并回今天');
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('今天面板：画出「她自己的时间」那一块（记了几件、下一档、做过什么）', async () => {
  const clock = { now: Date.parse('2026-11-05T21:02:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock, cfg: { lifeFreeSlots: '21:00,22:00' } });
  try {
    // 先记一笔，面板才该显示出今天做过什么。
    const tools = Object.fromEntries(world.tools().map((x) => [x.name, x.handler]));
    await tools.feast_life_play({ activity: '出去走走', note: '看见一只三花猫' });

    const root = await mount('today');
    const block = root.querySelectorAll('.feast-block').find((b) => b.textContent.includes('她自己的时间'));
    assert.ok(block, '没有「她自己的时间」那一块');
    assert.ok(/今天记了 1 件/.test(block.textContent), `没显示记了几件：${block.textContent.slice(0, 120)}`);
    // 0.8.0 删了「记到几件就不再叫」：面板不该再有那条线，也不该有「在等她记」。
    assert.ok(!/不再按点叫|已到数|在等她记/.test(block.textContent), `还在画配额那一套：${block.textContent.slice(0, 200)}`);
    assert.ok(!/还差 \d+ 件/.test(block.textContent), `面板写成了任务额度：${block.textContent.slice(0, 160)}`);
    assert.ok(block.textContent.includes('下一档'), '没显示下一档');
    assert.ok(block.textContent.includes('出去走走'), '没显示她做过什么');
    assert.ok(block.textContent.includes('看见一只三花猫'), '没显示那笔的细节');
    // 提示语要说清单只是举例。
    assert.ok(/只是例子/.test(block.textContent), '没说明单子只是举例');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：只在有可填空档时显示主动补充，点击仅调用 fillFree', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  let requestCount = 0;
  const { mount, world, panels, invocations } = await mountPanels({ clock,
    todayList: { freePlanSlots: [], fillFreeAvailable: false, fillFreePending: false },
    fillFreeHandler: async (args) => { requestCount += 1; return { ok: true }; },
  });
  try {
    let root = await mount('today');
    assert.ok(!root.findByText('请她想想空出来的时间'), '无时段时不要显示误导按钮');
    await mount('today');
  } finally { panels.lastHandle?.dispose?.(); }
  await world.stop();

  const available = await mountPanels({ clock,
    todayList: { freePlanSlots: [{ start: '13:00', end: '14:00' }], fillFreeAvailable: true, fillFreePending: false },
    fillFreeHandler: async (args) => { requestCount += 1; assert.deepEqual(args, []); return { ok: true }; },
  });
  try {
    const root = await available.mount('today');
    const button = root.findByText('请她想想空出来的时间');
    assert.ok(button, '有可填时段应显示主动补充');
    button.fire('click');
    await waitFor(() => available.invocations.some((i) => i.method === 'fillFree'), '调用 fillFree');
    assert.deepEqual(available.invocations.filter((i) => i.method === 'fillFree')[0].args, []);
    assert.equal(requestCount, 1, '只有用户点击后才能请求');
  } finally { available.panels.lastHandle?.dispose?.(); await available.world.stop(); }
});

test('今天面板：关闭自动提醒后仍可手动开始，但没有可跳过的提醒', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels, invocations } = await mountPanels({ clock, cfg: { lifeFreeEnabled: false } });
  try {
    const view = await world.webUi('zh').invoke('today', 'list', []);
    assert.equal(view.free.enabled, false, '自动提醒应保持关闭');
    assert.equal(view.free.manualAvailable, true, 'life master 开着且记录可读时，手动动作仍可用');
    const root = await mount('today');
    const block = root.querySelectorAll('.feast-block').find((b) => b.textContent.includes('她自己的时间'));
    assert.ok(block, '缺自由时间那一块');
    assert.ok(block.textContent.includes('关着'), `关着时该有说明：${block.textContent.slice(0, 100)}`);
    const start = root.findByText('现在就想动');
    assert.ok(start, '提醒关闭不应隐藏手动开始');
    assert.equal(root.findByText('今天先别叫了'), null, '自动提醒关闭时没有可跳过的提醒');
    start.fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'freeStart'), '手动开始调用 freeStart');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：关闭上班先显示对照，确认时提交预览版本并支持撤销', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels, invocations } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    const block = root.querySelector('.feast-today-status');
    assert.ok(block, '没有长期工作排程那一块');
    // 长期控制与日期作用域不同：今天的调整藏在 details 中。
    const daily = block.querySelector('.feast-work-daily');
    assert.ok(daily, '缺「仅修改今天的安排」折叠区');
    daily.open = true; // 简易 DOM 不模拟原生 details 展开，测试显式打开
    daily.fire('toggle');
    const onBtn = daily.findByText('今天照原安排上班');
    const offBtn = daily.findByText('今天不上班（仅今天）');
    assert.ok(onBtn && offBtn, `两个按日按钮没画全：${daily.textContent.slice(0, 120)}`);
    assert.equal(onBtn.disabled, true, '当前状态那个键该是禁用的（不然点了没变化，像没反应）');
    offBtn.fire('click');
    await waitFor(() => root.querySelector('.feast-work-preview'), '面板内显示预览对照');
    assert.ok(root.querySelector('.feast-work-preview').textContent.includes('当前安排'));
    assert.ok(root.querySelector('.feast-work-preview').textContent.includes('家'), '自由安排应显示居家地点而不是公司');
    assert.equal(invocations.filter((i) => i.method === 'work').length, 1, '预览阶段不应提交修改');
    root.findByText('取消').fire('click');
    assert.ok(!root.querySelector('.feast-work-preview'), '取消应关闭预览');
    const reopenedDaily = root.querySelector('.feast-work-daily');
    assert.ok(reopenedDaily?.open, '预览取消后按日详情仍应展开');
    reopenedDaily.findByText('今天不上班（仅今天）').fire('click');
    await waitFor(() => root.querySelector('.feast-work-preview'), '重新打开预览');
    root.findByText('确认今天不上班').fire('click');
    await waitFor(() => invocations.filter((i) => i.method === 'work').length >= 2, '确认后提交');
    const calls = invocations.filter((i) => i.method === 'work');
    const previews = calls.filter((i) => i.args[0].action === 'preview');
    const submit = calls.find((i) => i.args[0].action !== 'preview' && i.args[0].action !== 'undo');
    assert.equal(previews.length, 2, '取消后重开应重新预览');
    assert.equal(submit.args[0].revision, previews.at(-1).result.revision, '提交必须携带最近预览返回的 revision');
    await waitFor(() => Boolean(root.findByText('撤销关闭上班')), '显示撤销');
    root.findByText('撤销关闭上班').fire('click');
    await waitFor(() => invocations.some((i) => i.method === 'work' && i.args[0].action === 'undo'), '执行撤销');
  } finally {
    panels.lastHandle?.dispose?.();
    await world.stop();
  }
});

test('今天面板：预览后日程变化时 revision 拒绝关闭并清除旧预览', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels, invocations } = await mountPanels({ clock });
  try {
    const root = await mount('today');
    const ui = world.webUi('zh');
    const daily = root.querySelector('.feast-work-daily'); daily.open = true; daily.fire('toggle');
    daily.findByText('今天不上班（仅今天）').fire('click');
    await waitFor(() => root.querySelector('.feast-work-preview'), '预览显示');
    await ui.invoke('today', 'adjust', [{ date: '2026-11-05', start: '19:00', end: '20:00', activity: '后来新增' }]);
    root.findByText('确认今天不上班').fire('click');
    await waitFor(() => invocations.filter((i) => i.method === 'work').some((i) => i.args[0].action !== 'preview' && i.args[0].action !== 'undo'), '过期 revision 提交被拒绝');
    await waitFor(() => !root.querySelector('.feast-work-preview'), '过期预览清除');
    const calls = invocations.filter((i) => i.method === 'work');
    const preview = calls.find((i) => i.args[0].action === 'preview');
    const submit = calls.find((i) => i.args[0].action !== 'preview' && i.args[0].action !== 'undo');
    assert.equal(calls.length, 2);
    assert.equal(submit.args[0].revision, preview.result.revision);
    assert.ok(root.querySelector('.feast-view-status')?.textContent.includes('日程已经变化'));
    const latest = await (await world.webUi('zh')).invoke('today', 'list', []);
    assert.equal(latest.work, true, '并发修改后仍保持上班状态');
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('今天面板：不上班的日子，按钮翻到「不上班」那一侧', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock });
  try {
    await writeDay(world.dataDir, templateDay('2026-11-05', { now: clock.now, work: false, dayTypeId: 'restday' }));
    const root = await mount('today');
    const block = root.querySelector('.feast-today-status');
    assert.ok(block, '没有「今天上不上班」那一块');
    const daily = block.querySelector('.feast-work-daily');
    assert.equal(daily.findByText('今天不上班（仅今天）').disabled, true);
    assert.equal(daily.findByText('今天照原安排上班').disabled, false);
    assert.equal(block.querySelector('.feast-work-toggle').getAttribute('aria-checked'), 'true', '单日不上班不改变长期排程规则');
    assert.equal(block.querySelector('.feast-work-toggle').disabled, false);
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('今天面板：说明今天是「她定的饭点」还是「配置的饭点」', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const first = await mountPanels({ clock });
  try {
    await writeDay(first.world.dataDir, templateDay('2026-11-05', {
      now: clock.now, dayTypeId: 'workday', mealSlots: ['12:30', '19:40'],
    }));
    const root = await first.mount('today');
    const block = root.querySelector('.feast-today-status');
    assert.ok(block, '没有那一块');
    assert.ok(block.textContent.includes('饭点由她定'), `没说她定过饭点：${block.textContent.slice(0, 160)}`);
    assert.ok(block.textContent.includes('12:30'), '没把她定的档位写出来');
    assert.ok(block.textContent.includes('19:40'));
  } finally {
    first.panels.lastHandle?.dispose?.();
  }
  await first.world.stop();

  // 她没定的日子：说清是配置那组，不是她定的。
  const second = await mountPanels({ clock });
  try {
    const root = await second.mount('today');
    const block = root.querySelector('.feast-today-status');
    assert.ok(block.textContent.includes('饭点走配置'), `没说清这组是配置来的：${block.textContent.slice(0, 160)}`);
  } finally {
    second.panels.lastHandle?.dispose?.();
  }
  await second.world.stop();
});

test('今天面板：无当天日程也可保存长期工作设置，重开面板保留', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const { mount, world, panels } = await mountPanels({ clock });
  try {
    // 删掉今天的日程 = 还没想好这一天怎么过。
    const { rm } = await import('node:fs/promises');
    const { join } = await import('node:path');
    await rm(join(world.dataDir, 'feast', 'life', '2026-11-05.json'), { force: true });
    const root = await mount('today');
    const block = root.querySelector('.feast-today-status');
    assert.ok(block, '没有那一块');
    assert.ok(block.textContent.includes('还没有可修改的日程'));
    assert.equal(root.querySelector('.feast-work-pill').textContent, '还没安排');
    assert.ok(block.textContent.includes('已有日程保持不变'));
    const toggle = block.querySelector('.feast-work-toggle');
    assert.equal(toggle.disabled, false);
    assert.equal(toggle.getAttribute('aria-checked'), 'true');
    toggle.fire('click');
    await waitFor(() => root.querySelector('.feast-work-toggle')?.getAttribute('aria-checked') === 'false', '关闭长期工作');
    const again = await mount('today');
    const reopened = again.querySelector('.feast-work-toggle');
    assert.equal(reopened.getAttribute('aria-checked'), 'false', '重开面板仍为关闭');
    assert.equal(reopened.disabled, false);
    reopened.fire('click');
    await waitFor(() => again.querySelector('.feast-work-toggle')?.getAttribute('aria-checked') === 'true', '恢复长期工作');
  } finally {
    panels.lastHandle?.dispose?.();
  }
  await world.stop();
});

test('长期排程开关：关闭不触碰当日日程，仍可单独清理今天；失败不伪装成功', async () => {
  const { mount, world, panels, invocations } = await mountPanels();
  try {
    const date = '2026-11-06';
    await writeDay(world.dataDir, templateDay(date, { dayTypeId: 'workday', work: true }));
    const root = await mount('today');
    assert.equal(root.querySelectorAll('.feast-work-retained').length, 0);
    root.querySelector('.feast-work-toggle').fire('click');
    await waitFor(() => root.querySelector('.feast-work-toggle')?.getAttribute('aria-checked') === 'false', '长期关闭完成');
    assert.equal(invocations.filter((i) => i.method === 'workPolicy').length, 1);
    assert.equal(invocations.filter((i) => i.method === 'work').length, 0);
    assert.equal(invocations.filter((i) => i.method === 'plan').length, 0);
    assert.equal(root.querySelector('.feast-work-pill').textContent, '今天上班');
    const tomorrowNotice = root.querySelectorAll('.feast-work-retained')
      .find((notice) => notice.textContent === '已关闭后续排班，明天的工作安排仍保留。');
    assert.ok(tomorrowNotice, '显示明天保留的工作安排');
    assert.ok(tomorrowNotice.parentNode.findByText('请她重新想想'));
    const daily = root.querySelector('.feast-work-daily');
    assert.equal(daily.findByText('今天不上班（仅今天）').disabled, false, '已有工作仍可清理');
    assert.ok(!root.findByText('调整今天'));
    assert.equal(daily.querySelector('summary').textContent, '仅修改今天的安排');
    assert.ok(root.querySelector('.feast-today-status').textContent.includes('今天原定的工作仍保留'));
    daily.open = true;
    daily.fire('toggle');
    daily.findByText('今天不上班（仅今天）').fire('click');
    await waitFor(() => root.querySelector('.feast-work-preview'), '保留单日清理');
    assert.equal(root.querySelector('.feast-work-daily').open, true);
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
  const failed = await mountPanels({ workPolicyHandler: async () => ({ok:false,message:'保存失败'}) });
  try {
    const root = await failed.mount('today');
    root.querySelector('.feast-work-toggle').fire('click');
    await waitFor(() => latestCall(failed.invocations, 'workPolicy')?.result?.ok === false && toastMatching(root, /保存失败/), '失败回执与提示');
    await waitFor(() => root.querySelector('.feast-work-toggle')?.disabled === false, '失败后可重试');
    assert.equal(root.querySelector('.feast-work-toggle').getAttribute('aria-checked'), 'true');
    assert.ok(root.querySelector('.feast-view-status')?.textContent.includes('保存失败'));
  } finally { failed.panels.lastHandle?.dispose?.(); await failed.world.stop(); }
});

test('长期排程在另一处切换时同步明天的提示，保留今天和输入中的草稿', async () => {
  const setup = await mountPanels();
  const { world, panels, intervals, decl } = setup;
  try {
    await writeDay(world.dataDir, templateDay('2026-11-06', { dayTypeId: 'workday', work: true }));
    const root = await setup.mount('today');
    const header = root.querySelector('.feast-today-top');
    const input = root.querySelector('.feast-activity');
    setInput(input, '晚饭后去散步');
    input.focus();
    const timer = intervals.find(item => item.ms === 60_000 && !item.disposed);
    for (const enabled of [false, true]) {
      assert.ok((await decl.invoke('today', 'workPolicy', [{ enabled }])).ok);
      timer.fn();
      await waitFor(() => root.querySelector('.feast-work-toggle')?.getAttribute('aria-checked') === String(enabled), '同步长期工作排程');
      assert.equal(root.querySelectorAll('.feast-work-toggle').length, 1);
      assert.equal(root.textContent.includes('明天的工作安排仍保留'), !enabled);
      assert.equal(root.textContent.includes('今天原定的工作仍保留'), !enabled);
      assert.equal(root.querySelector('.feast-today-top'), header);
      assert.equal(root.querySelector('.feast-work-pill').textContent, '今天上班');
      assert.equal(document.activeElement, input);
      assert.equal(input.value, '晚饭后去散步');
    }
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('长期工作规则读取失败时隐藏开关并显示原因，不把错误显示成关闭', async () => {
  const { mount, world, panels } = await mountPanels({ todayList: { workSchedulingError:true } });
  try {
    const root = await mount('today');
    assert.equal(root.querySelector('.feast-work-toggle'), null);
    assert.ok(!root.querySelector('.feast-work-policy').textContent.includes('已关闭'));
    assert.ok(root.textContent.includes('工作排程规则读取或保存失败'));
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('今天面板在接下来显示提醒时间和来源，同一分钟暂停后刷新说明', async () => {
  const { mount, world, panels, intervals } = await mountPanels({ cfg: { lifeFreeSlots: '17:00', mealSlots: '18:00' } });
  try {
    const root = await mount('today');
    const reminderText = () => root.querySelector('.feast-reminders').textContent;
    assert.match(reminderText(), /饭点提醒 18:00 · 来自设置/);
    assert.match(reminderText(), /自由时间提醒 17:00 · 按当前安排，这一档忙时不提醒/);
    const tools = Object.fromEntries(world.tools().map(({ name, handler }) => [name, handler]));
    await tools.feast_skip({});
    await tools.feast_life_skip({});
    intervals.find(({ ms }) => ms === 60_000).fn();
    await waitFor(() => reminderText().includes('今天先别叫了'), '刷新反映暂停');
    assert.match(reminderText(), /饭点提醒 18:00 · 她说今天不吃了/);
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('英文首页也显示待补提醒及饭点来源，不把补档当作时间', async () => {
  const setup = await mountPanels({ language: 'en', clock: { now: Date.parse('2026-11-05T12:25:00+08:00') },
    cfg: { lifeDayType: 'restday', mealSlots: '11:30', lifeFreeSlots: '11:30,13:00' } });
  try {
    const root = await setup.mount('today');
    const text = root.querySelector('.feast-reminders').textContent;
    assert.match(text, /Meal reminder 11:30 · Catch-up reminder due · From settings/);
    assert.match(text, /Free-time reminder catch-up · Catch-up reminder due/);
    assert.ok(!text.includes('补'));
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

// --------------------------------------------------------------------------
// 本轮 UI 回归：真实后端 + 极简 DOM 行为冒烟，不代表浏览器渲染验收。
// --------------------------------------------------------------------------

const latestCall = (calls, method) => calls.filter((call) => call.method === method).at(-1);
const setInput = (node, value) => { assert.ok(node, '缺输入控件'); node.value = value; node.fire('input'); };

async function seedActual(world) {
  await world.tools().find((tool) => tool.name === 'feast_eat').handler({ dish: '麻婆豆腐' });
  await writePlay(world.dataDir, { ...newPlay('2026-11-05'), done: [
    { at: Date.parse('2026-11-05T10:00:00+08:00'), activity: '读了一章书', note: '窗边读完' },
    { at: Date.parse('2026-11-05T11:00:00+08:00'), activity: '散步回来', note: '看见小猫' },
    { at: Date.parse('2026-11-05T23:00:00+08:00'), activity: '未来记录不得选择', note: '' },
  ] });
}

function presetChoice(root, id) {
  const select = root.querySelector('.feast-today-controls').querySelectorAll('select')
    .find((node) => node.getAttribute('aria-label') === '生活提醒预设');
  assert.ok(select, '缺预设选择'); select.value = id; select.fire('change');
}

  function draftInputs(root) {
    setInput(threadInputOf(root), '周末买花的想法');
    const form = changeFormOf(root);
    const [start, end] = form.querySelectorAll('.feast-time');
    setInput(start, '20:00'); setInput(end, '21:00');
    setInput(form.querySelector('input.feast-activity'), '尚未提交的调整');
  }

  function assertDrafts(root) {
    assert.equal(threadInputOf(root).value, '周末买花的想法');
    const form = changeFormOf(root);
    assert.deepEqual(form.querySelectorAll('.feast-time').map((node) => node.value), ['20:00', '21:00']);
    assert.equal(form.querySelector('input.feast-activity').value, '尚未提交的调整');
  }

test('菜单快捷：liked/untried/recent 与类别、菜系、搜索求交并保留其他 filter', async () => {
  const setup = await mountPanels();
  const { world, panels, invocations } = setup;
  try {
    await world.tools().find((tool) => tool.name === 'feast_eat').handler({ dish: '麻婆豆腐' });
    await world.tools().find((tool) => tool.name === 'feast_reaction').handler({ action: 'like', note: '喜欢' });
    const root = await setup.mount('menu');
    const dish = lib.dishes.find((entry) => entry.id === 'mapo-tofu');
    for (const [index, value] of [[0, dish.category], [1, dish.cuisine]]) {
      const before = invocations.length;
      const select = root.querySelectorAll('select')[index]; select.value = value; select.fire('change');
      await waitFor(() => invocations.length > before && latestCall(invocations, 'list')?.result, '筛选刷新');
    }
    setInput(root.querySelector('.feast-search'), '豆腐');
    await waitFor(() => latestCall(invocations, 'list')?.result && latestCall(invocations, 'list').args[0].query === '豆腐', '搜索刷新');
    for (const [label, quick] of [['她喜欢的', 'liked'], ['还没尝过', 'untried'], ['最近吃过', 'recent']]) {
      root.findByText(label).click();
      const call = await waitFor(() => {
        const call = latestCall(invocations, 'list'); return call?.result && call.args[0].quick === quick && call;
      }, `${quick} 筛选刷新`);
      assert.deepEqual(call.args[0], { category: dish.category, cuisine: dish.cuisine, query: '豆腐', quick });
      assert.equal(root.findByText(label).getAttribute('aria-pressed'), 'true');
      assert.ok(call.result.items.every((entry) => entry.category === dish.category && entry.cuisine === dish.cuisine));
      const ids = call.result.items.map((entry) => entry.id);
      assert.equal(ids.includes(dish.id), quick !== 'untried', '喜欢/最近应保留吃过喜欢的菜，未尝应排除');
      assert.equal(root.querySelectorAll('.feast-card').length, call.result.items.length);
    }
  } finally { panels.lastHandle?.dispose?.(); await world.stop(); }
});

test('菜单换口味：最多三道可开详情，推荐和查看都不 feed、不记吃', async () => {
  const setup = await mountPanels();
  try {
    const root = await setup.mount('menu');
    const before = await setup.decl.invoke('history', 'list', []);
    assert.equal(root.querySelector('.feast-discovery').querySelectorAll('.feast-chip').length, 3, '进入菜单主动推荐三道');
    const previous = latestCall(setup.invocations, 'recommend');
    root.findByText('换一批').click();
    await waitFor(() => latestCall(setup.invocations, 'recommend') !== previous && latestCall(setup.invocations, 'recommend')?.result, '换一批推荐回执');
    await waitFor(() => root.querySelector('.feast-discovery'), '候选出现');
    const picks = root.querySelector('.feast-discovery').querySelectorAll('.feast-chip');
    const call = latestCall(setup.invocations, 'recommend');
    assert.equal(picks.length, 3, '整库足够时展示三道，且不得超过三道');
    assert.equal(new Set(call.result.items.map((item) => item.id)).size, 3);
    assert.deepEqual(picks.map((node) => node.textContent), call.result.items.map((item) => `${item.name} · ${item.cuisine}`));
    picks[0].click();
    await waitFor(() => root.querySelector('.feast-detail'), '候选详情');
    assert.deepEqual(latestCall(setup.invocations, 'dish').args, [call.result.items[0].id]);
    assert.ok(!setup.invocations.some((entry) => ['feed', 'bite', 'take'].includes(entry.method)));
    assert.deepEqual(await setup.decl.invoke('history', 'list', []), before, '推荐和详情不能变更吃过历史');
    assert.equal(root.querySelector('.feast-strip'), null);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('预设无persist：只能预览逐项差异，确认禁用，取消不改且草稿保留', async () => {
  const setup = await mountPanels({ cfg: { mealReminder: false, mealMaxRetries: 3, lifeFreeSlots: '' } });
  try {
    const root = await setup.mount('today'); const before = structuredClone(setup.world.cfg);
    draftInputs(root); presetChoice(root, 'lively'); assertDrafts(root);
    root.findByText('预览修改').click();
    await waitFor(() => root.querySelector('.feast-preset-preview'), '只读预览');
    assert.equal(root.findByText('确认应用这套设置').disabled, true);
    assert.match(root.textContent, /未提供保存配置接口，只能预览/);
    const preview = latestCall(setup.invocations, 'style');
    assert.deepEqual(preview.args, [{ action: 'preview', preset: 'lively' }]); assert.equal(preview.result.canApply, false);
    assert.equal(root.querySelector('.feast-preset-preview').querySelectorAll('.feast-note').length, preview.result.changes.length);
    assert.match(root.querySelector('.feast-preset-preview').textContent, /当前 关闭 → 应用后 开启/);
    assert.match(root.querySelector('.feast-preset-preview').textContent, /当前 3 → 应用后 0/);
    assert.match(root.querySelector('.feast-preset-preview').textContent, /当前 未设置 → 应用后 10:00,14:00,21:00/);
    root.findByText('确认应用这套设置').click();
    assert.equal(setup.invocations.filter((call) => call.method === 'style').length, 1, '禁用确认不得调用apply');
    root.findByText('取消预览').click(); assert.equal(root.querySelector('.feast-preset-preview'), null);
    assert.deepEqual(setup.world.cfg, before); assertDrafts(root);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('预设确认：先逐项预览和取消，确认携带revision后才persist真实差量', async () => {
  const patches = [];
  const setup = await mountPanels({ persist: async (patch) => { patches.push(structuredClone(patch)); },
    cfg: { mealReminder: false, mealMaxRetries: 3, lifeFreeEnabled: false, lifeFreeSlots: '', lifeFreeBusyCall: true, lifeMomentEvents: true, lifeFreeAskReport: true } });
  try {
    await seedActual(setup.world);
    const plan = await readDay(setup.world.dataDir, '2026-11-05');
    const root = await setup.mount('today'); patches.length = 0;
    const before = structuredClone(setup.world.cfg); draftInputs(root);
    presetChoice(root, 'lively'); root.findByText('预览修改').click();
    await waitFor(() => root.querySelector('.feast-preset-preview'), '七项预览');
    const preview = latestCall(setup.invocations, 'style').result;
    const expected = [
      '饭点提醒: 当前 关闭 → 应用后 开启', '每顿最多再催几次: 当前 3 → 应用后 0',
      '自由时间提醒: 当前 关闭 → 应用后 开启', '自由时间档位: 当前 未设置 → 应用后 10:00,14:00,21:00',
      '忙着的时候也叫: 当前 开启 → 应用后 关闭', '时段切换事件: 当前 开启 → 应用后 关闭', '提醒她报备: 当前 开启 → 应用后 关闭',
    ];
    assert.deepEqual(root.querySelector('.feast-preset-preview').texts('feast-note'), expected);
    assert.equal(preview.changes.length, 7); assert.equal(patches.length, 0); assert.deepEqual(setup.world.cfg, before);
    root.findByText('取消预览').click(); assert.equal(patches.length, 0); assert.deepEqual(setup.world.cfg, before); assertDrafts(root);
    root.findByText('预览修改').click(); await waitFor(() => root.querySelector('.feast-preset-preview'), '重新预览');
    const confirmed = latestCall(setup.invocations, 'style').result;
    root.findByText('确认应用这套设置').click();
    await waitFor(() => !root.querySelector('.feast-preset-preview') && latestCall(setup.invocations, 'style')?.result?.ok && toastMatching(root, /(?:应用|保存)/), '预设确认成功回执');
    assert.deepEqual(latestCall(setup.invocations, 'style').args, [{ action: 'apply', preset: 'lively', revision: confirmed.revision }]);
    assert.deepEqual(patches, [confirmed.patch]);
    for (const [key, value] of Object.entries(confirmed.patch)) assert.equal(setup.world.cfg[key], value);
    assert.deepEqual(await readDay(setup.world.dataDir, '2026-11-05'), plan);
    assertDrafts(root);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('预设保存错误与过期显式提示，失败不改配置、草稿与选择仍保留', async () => {
  let fail = true; const patches = [];
  const setup = await mountPanels({ persist: async (patch) => { patches.push(patch); if (fail) throw new Error('磁盘写入失败'); } });
  try {
    await seedActual(setup.world); const root = await setup.mount('today'); patches.length = 0;
    draftInputs(root); presetChoice(root, 'quiet');
    const preview = async () => { root.findByText('预览修改').click(); await waitFor(() => root.querySelector('.feast-preset-preview'), '准备预览'); };
    await preview(); const before = structuredClone(setup.world.cfg);
    root.findByText('确认应用这套设置').click();
    await waitFor(() => root.querySelectorAll('.feast-feedback.is-bad').some((node) => node.textContent.includes('磁盘写入失败')), '持久化失败提示');
    assert.deepEqual(setup.world.cfg, before); assert.equal(patches.length, 1); assertDrafts(root);
    assert.equal(root.findByText('确认应用这套设置').disabled, false, '失败可重试');
    root.findByText('取消预览').click(); fail = false; await preview();
    setup.world.cfg.mealMaxRetries = 2; // 模拟预览后宿主配置变化，apply仍走真实revision检查。
    root.findByText('确认应用这套设置').click();
    await waitFor(() => !root.querySelector('.feast-preset-preview') && root.querySelectorAll('.feast-feedback.is-bad').some((node) => /stale|过期/i.test(node.textContent)), '过期提示');
    assert.equal(latestCall(setup.invocations, 'style').result.stale, true);
    assert.equal(patches.length, 1, '过期不得调用persist'); assert.equal(setup.world.cfg.lifeFreeEnabled, true);
    assertDrafts(root);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('关闭日程仍能查看往期实际记录，首页不硬画当日时间线', async () => {
  const setup = await mountPanels({ cfg: { lifeEnabled: false } });
  try {
    await seedActual(setup.world);
    await writeDay(setup.world.dataDir, templateDay('2026-11-03', { dayTypeId: 'restday' }));
    await writePlay(setup.world.dataDir, { ...newPlay('2026-11-03'), done: [
      { at: Date.parse('2026-11-03T10:00:00+08:00'), activity: '关闭前留下的散步', note: '' },
    ] });
    const root = await setup.mount('today');
    assert.match(root.textContent, /关着/); assert.equal(root.querySelectorAll('.feast-tl-row').length, 0);
    assert.equal(root.querySelectorAll('.feast-actual-row').length, 3);
    root.querySelector('.feast-item.is-click').click();
    await waitFor(() => root.querySelector('.feast-seen')?.querySelector('.feast-actual-row'), '关闭日程仍能往期review');
    assert.match(root.querySelector('.feast-seen').querySelector('.feast-journal').textContent, /关闭前留下的散步/);
    assert.deepEqual(latestCall(setup.invocations, 'review').args, ['2026-11-03']);
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

test('首页顺序与样式静态契约：当前计划在长期控制之前，焦点及减弱动画规则存在', async () => {
  const setup = await mountPanels();
  try {
    const root = await setup.mount('today'); const nodes = [...root.walk()];
    const current = root.querySelector('.feast-current-plan'); const controls = root.querySelector('.feast-today-controls');
    const work = root.querySelector('.feast-today-status');
    assert.ok(current && controls && work); assert.ok(nodes.indexOf(current) < nodes.indexOf(controls));
    assert.ok(nodes.indexOf(current) < nodes.indexOf(work)); assert.ok([...controls.walk()].includes(work));
    assert.equal(controls.tagName, 'DETAILS'); assert.equal(controls.open, false);
    assert.match(current.textContent, /这是计划，不代表事情已经发生/);
    const css = root.querySelector('style').textContent;
    assert.match(css, /:is\(button,input,select,summary,textarea,\[role="button"\],a\[href\]\):focus-visible\{[^}]*outline:2px solid/);
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(css, /animation:none!important;transition:none!important;transform:none!important;scroll-behavior:auto!important/);
    // 仅静态CSS与节点顺序断言；这个Node桩没有布局、原生焦点环或动画渲染能力。
  } finally { setup.panels.lastHandle?.dispose?.(); await setup.world.stop(); }
});

// --------------------------------------------------------------------------
// 本轮日期工作台、浏览/草稿分离与异步行为。所有时间都使用明确的测试时区。
// --------------------------------------------------------------------------

const todayDate = '2026-11-05';
const day3 = '2026-11-03';
const day4 = '2026-11-04';
const testClock = () => ({ now: Date.parse('2026-11-05T12:05:00+08:00') });
const labeledButton = (root, label) => root.findAll((n) => n.tagName === 'BUTTON')
  .find((node) => [node.textContent.trim(), node.getAttribute('aria-label'), node.title].some((text) => label.test(text ?? '')));
function clickButton(root, label) {
  const node = labeledButton(root, label);
  assert.ok(node && !node.disabled, `缺可点击按钮 ${label}`);
  node.click();
  return node;
}
const previousDay = (root) => clickButton(root, /上一日|前一[日天]|上一天/);
const nextDay = (root) => clickButton(root, /下一[日天]|后一[日天]/);
const returnToday = (root) => clickButton(root, /回到今天|返回今天|回今天/);
const dateControl = (root, date) => {
  const bar = root.querySelector('.feast-date-navigation') ?? root.querySelector('.feast-datebar');
  const node = bar?.querySelector('button[aria-label="选择日期"]');
  return node && (!date || node.title === date || bar.textContent.includes(date)) ? node : null;
};
const calendarCell = (root, date) => root.querySelector(`button[data-date="${date}"]`)
  ?? labeledButton(root, new RegExp(`^${date}`));
const toastMatching = (root, pattern) => root.findAll((node) => node !== root
  && (node.classList.contains('feast-feedback') || node.classList.contains('feast-toast')
    || ['status', 'alert'].includes(node.getAttribute('role')))
  && pattern.test(node.textContent)).find((node) => !node.children.some((child) => pattern.test(child.textContent)
    && ['status', 'alert'].includes(child.getAttribute('role'))));
const readPosition = (node, y) => { node.scrollTop = y; node.fire('scroll'); };
const nodeSnapshot = (root) => ({ nodes: [...root.walk()], text: root.textContent });
function assertUnchanged(root, before, reason) {
  assert.equal(root.textContent, before.text, reason);
  const nodes = [...root.walk()];
  assert.equal(nodes.length, before.nodes.length, reason);
  assert.ok(nodes.every((node, i) => node === before.nodes[i]), reason);
}

async function seedPast(setup, date, text) {
  const day = templateDay(date, { dayTypeId: 'restday' });
  day.title = `${text}的计划`;
  day.items[0].activity = `${text}的安排`;
  await writeDay(setup.world.dataDir, day);
  await writePlay(setup.world.dataDir, { ...newPlay(date), done: [
    { at: Date.parse(`${date}T10:00:00+08:00`), activity: `${text}的实录`, note: `${text}的备注` },
  ] });
}

function expandTimeline(root) {
  const toggle = root.querySelector('[data-ux-island="timeline"]')?.querySelector('.feast-timeline-toggle');
  assert.ok(toggle, '缺完整时间线开关');
  if (/展开/.test(toggle.textContent)) toggle.click();
}

function openCalendar(root, date = todayDate) {
  const control = dateControl(root, date);
  assert.ok(control && !control.disabled, '日期条应可展开月历');
  control.click();
  return control;
}

test('所有面板读 viewState：同数据目录跨挂载稳定，换目录隔离，日期取服务端时区', async () => {
  const clock = { now: Date.parse('2026-11-04T16:01:00Z') };
  const a = await mountPanels({ clock });
  const b = await mountPanels({ clock });
  let scope;
  for (const { id } of a.decl.panels) {
    await a.mount(id);
    const call = latestCall(a.invocations, 'viewState');
    assert.ok(call, `${id} 挂载没有请求 viewState`);
    assert.deepEqual(call.args, []);
    scope ??= call.result.scope;
    assert.equal(typeof scope, 'string');
    assert.ok(scope && !scope.includes(a.world.dataDir), 'scope 不暴露数据目录');
    for (const key of ['ok', 'scope', 'date', 'timezone']) assert.ok(Object.hasOwn(call.result, key), `viewState 缺 ${key}`);
    assert.deepEqual([call.result.ok, call.result.scope, call.result.date, call.result.timezone], [true, scope, todayDate, 'Asia/Shanghai']);
  }
  assert.equal((await a.world.webUi('en').invoke('menu', 'viewState', [])).scope, scope);
  assert.notEqual((await b.decl.invoke('menu', 'viewState', [])).scope, scope, '不同 dataDir 的 scope 不能串');
  clock.now += 86_400_000;
  const tomorrow = await a.decl.invoke('today', 'viewState', []);
  assert.equal(tomorrow.date, '2026-11-06');
  assert.equal(tomorrow.scope, scope, '跨天不应丢失同一数据目录的身份');
});

test('菜单链：按搜索及分类浏览→进详情→返回→跨面板回来，恢复过滤、滚动和卡片焦点', async () => {
  const setup = await mountPanels();
  const root = await setup.mount('menu');
  const dishButton = () => root.querySelector('[data-dish-id="mapo-tofu"]');
  const select = root.querySelectorAll('select')[1];
  select.value = '川菜'; select.fire('change');
  await waitFor(() => root.querySelectorAll('.feast-card').length === Math.min(MENU_INITIAL_ROWS, lib.dishes.filter((d) => d.cuisine === '川菜').length), '川菜列表落地');
  setInput(root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名')), '麻婆豆腐');
  await waitFor(() => latestCall(setup.invocations, 'list')?.result && root.querySelectorAll('.feast-card').length === 1 && dishButton(), '搜出目标菜');
  root.clientHeight = 400; root.scrollHeight = 1000;
  readPosition(root, 136);
  dishButton().focus(); dishButton().click();
  await waitFor(() => root.querySelector('.feast-detail-n')?.textContent === '麻婆豆腐', '指定详情');
  root.scrollTop = 0; // 详情与列表的阅读位置不同。
  clickButton(root, /回菜单|返回菜单/);
  await waitFor(() => dishButton() && !root.querySelector('.feast-detail'), '回到来时的搜索列表');
  assert.equal(root.scrollTop, 136);
  assert.equal(document.activeElement, dishButton(), '详情回到原菜卡，而不是页顶或搜索框');
  await setup.mount('history');
  await setup.mount('menu');
  assert.equal(latestCall(setup.invocations, 'list').args[0].query, '麻婆豆腐');
  assert.equal(latestCall(setup.invocations, 'list').args[0].cuisine, '川菜');
  assert.equal(root.scrollTop, 136);
  assert.ok(document.activeElement === dishButton(), '跨面板回来仍落在原卡片锚点');
});

test('仅浏览状态可落盘：fresh bundle 恢复同 scope 菜单筛选，不串他人；草稿、确认、回执和 revision 不落盘', async () => {
  const storage = memoryStorage();
  const setup = await mountPanels({ storage, persist: async () => {} });
  const second = await mountPanels({ storage });
  await setup.decl.invoke('combo', 'save', [{ name: '确认状态测试桌', dishes: ['mapo-tofu'] }]);
  const root = await setup.mount('menu');
  setInput(root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名')), '豆腐');
  await waitFor(() => latestCall(setup.invocations, 'list')?.args[0]?.query === '豆腐' && latestCall(setup.invocations, 'list').result, '菜单浏览状态已更新');
  root.querySelector('[data-menu-control="more"]').click();
  (await findMenuPick(root, '麻婆豆腐')).click();
  expandTray(root);
  setInput(root.findAll((n) => n.tagName === 'INPUT').find((n) => n.placeholder.includes('名字')), '私人套餐草稿！');
  const ownTable = () => root.querySelectorAll('.feast-set').find((node) => node.textContent.includes('确认状态测试桌'));
  root.querySelector('[data-menu-tab="custom"]').click();
  await waitFor(ownTable);
  ownTable().findByText('删除').click();
  assert.ok(ownTable().findByText('再点一次就删掉'));
  await setup.mount('today');
  draftInputs(root); presetChoice(root, 'quiet');
  root.findByText('预览修改').click();
  const preview = await waitFor(() => latestCall(setup.invocations, 'style')?.result?.revision && root.querySelector('.feast-preset-preview')
    && latestCall(setup.invocations, 'style').result, '生成真实预览 revision');
  const persisted = JSON.stringify(storage.writes);
  assert.ok(storage.writes.length && persisted.includes('豆腐'), '菜单浏览 filter 应写 localStorage');
  for (const marker of ['私人邀请草稿！', '私人套餐草稿！', '还没保存的小标题', '还没保存的卡标题', '周末买花的想法', '尚未提交的调整', preview.revision]) {
    assert.equal(persisted.includes(marker), false, `操作内容不应进入 localStorage: ${marker}`);
  }
  for (const [, value] of storage.writes) {
    assert.doesNotMatch(value, /"(?:revision|confirmId|receipt|feedback|drafts|presetPreview)"/i);
  }
  await openSets(setup.mount, 'custom');
  assert.equal(root.findAll((n) => n.tagName === 'INPUT').find((n) => n.placeholder.includes('名字')).value, '私人套餐草稿！', '同会话重挂保留套餐编辑');
  assert.ok(ownTable().findByText('删除'), '未确认删除不能跨 mount 恢复');
  await setup.mount('together');
  setInput(root.querySelector('.feast-invite-note'), '私人邀请草稿！');
  await setup.mount('together');
  assert.equal(root.querySelector('.feast-invite-note').value, '私人邀请草稿！', '同会话重挂保留邀请草稿');
  await setup.mount('today');
  assertDrafts(root);
  assert.equal(root.querySelector('.feast-preset-preview'), null, '提交确认与 revision 不跨 mount 恢复');
  await setup.mount('menu', { freshBundle: true });
  assert.equal(latestCall(setup.invocations, 'list').args[0].query, '豆腐', '仅凭落盘状态可恢复浏览');
  assert.equal(root.querySelector('.feast-tray-name'), null);
  assert.equal(root.querySelector('.feast-tray-item'), null);
  await setup.mount('together', { freshBundle: true });
  assert.equal(root.querySelector('.feast-invite-note').value, '', '新入口不得从 localStorage 恢复私人草稿');
  const otherRoot = await second.mount('together');
  assert.ok(latestCall(second.invocations, 'suggest')?.result, '另一个 scope 也从推荐页开始');
  assert.equal(otherRoot.querySelector('.feast-invite-note').value, '', '不同 scope 不共享邀请草稿');
  otherRoot.findByText('🍽 一起吃').fire('click');
  await waitFor(() => otherRoot.findByText('散桌') && !otherRoot.findByText(`全部菜单 · ${lib.dishes.length}`)?.disabled, '另一个 scope 开席并回读完成');
  otherRoot.findByText(`全部菜单 · ${lib.dishes.length}`).fire('click');
  await waitFor(() => latestCall(second.invocations, 'list')?.result, '另一个 scope 打开全菜单');
  assert.ok(!latestCall(second.invocations, 'list').args[0]?.query, '不同 scope 不共享筛选');
  assert.equal(otherRoot.textContent.includes('私人邀请草稿！'), false, '不同 scope 也看不到别人的邀请草稿');
});

test('菜单后续列表更新保留旧 DOM；快速切筛选、IME 与卸载后的旧响应不得覆盖', async () => {
  const read = deferInvocations((call) => call.method === 'list' && Boolean(call.args[0]?.cuisine));
  const setup = await mountPanels({ invokeHook: read.hook });
  const root = await setup.mount('menu');
  const sentinel = root.querySelector('.feast-card');
  const changeCuisine = (value) => { const n = root.querySelectorAll('select')[1]; n.value = value; n.fire('change'); };
  changeCuisine('川菜');
  const older = await read.take((call) => call.args[0]?.cuisine === '川菜', '旧筛选正在等响应');
  assert.equal(root.querySelector('.feast-card'), sentinel, '不是首次加载，不应拆掉旧列表');
  changeCuisine('粤菜');
  const newer = await read.take((call) => call.args[0]?.cuisine === '粤菜', '新筛选已发出');
  const oldResult = await older.next();
  const newResult = await newer.next();
  newer.resolve(newResult);
  await waitFor(() => root.querySelector('.feast-card') !== sentinel && root.querySelectorAll('select')[1]?.value === '粤菜', '新筛选已渲染');
  const shown = nodeSnapshot(root);
  older.resolve(oldResult);
  await endTurn();
  assertUnchanged(root, shown, '晚到的旧列表不能回写 DOM');
  const search = root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名'));
  changeCuisine('北京菜');
  const pending = await read.take((call) => call.args[0]?.cuisine === '北京菜', '开始输入前已有后台列表请求');
  search.focus(); search.value = '豆'; search.setSelectionRange(1, 1);
  search.fire('compositionstart'); search.fire('input', { isComposing: true });
  pending.resolve(await pending.next());
  await endTurn();
  assert.ok(root.contains(search)); assert.equal(document.activeElement, search); assert.equal(search.value, '豆');
  assert.equal(search.selectionStart, 1);
  assert.ok(!setup.invocations.some((call) => call.args[0]?.query === '豆'), '组词中的输入不能发搜索请求');
  search.value = '豆腐'; search.fire('compositionend');
  const requestPending = await read.take((call) => call.args[0]?.query === '豆腐', '组词结束才有搜索请求');
  const timer = setup.intervals.at(-1);
  setup.panels.lastHandle.dispose();
  assert.equal(timer.disposed, true, '卸载必须取消轮询');
  const detached = nodeSnapshot(root);
  requestPending.resolve(await requestPending.next());
  await endTurn();
  assertUnchanged(root, detached, '卸载后晚到的列表不能回写 DOM');
});

test('套餐重配保留旧 DOM 且防重复操作；跨面板较新读取与卸载不受旧响应污染', async () => {
  let delay = false;
  const requests = deferInvocations((call) => delay && call.panelId === 'menu' && call.method === 'mealSets' && Boolean(call.args[0]?.seeds));
  const setup = await mountPanels({ invokeHook: requests.hook });
  const root = await openSets(setup.mount);
  const cards = () => root.querySelectorAll('.feast-set');
  const snapshot = cards();
  delay = true;
  cards()[0].findByText('换一桌').click();
  const older = await waitFor(() => requests.queue[0], '第一桌重配请求');
  assert.equal(cards()[0], snapshot[0], '后续 loading 不摘除旧套餐卡');
  assert.equal(cards()[1].findByText('换一桌').disabled, true, '读取期间不能重复操作另一桌');
  cards()[1].findByText('换一桌').click();
  assert.equal(requests.queue.length, 1, '禁用入口不得产生额外重配');
  const oldResult = await older.next();
  delay = false;
  await setup.mount('history');
  await openSets(setup.mount);
  const shown = nodeSnapshot(root);
  older.resolve({ ...oldResult, presets: oldResult.presets.map((entry) => ({ ...entry, name: '过期预览结果' })) });
  await endTurn();
  assertUnchanged(root, shown, '旧挂载的预览不能覆盖当前套餐');
  delay = true;
  cards()[0].findByText('换一桌').click();
  const pending = await waitFor(() => requests.queue[1], '卸载前的套餐读取');
  const snapshotResult = await pending.next();
  setup.panels.lastHandle.dispose();
  assert.ok(setup.intervals.length && setup.intervals.every((timer) => timer.disposed));
  const detached = nodeSnapshot(root);
  pending.resolve(snapshotResult);
  await endTurn();
  assertUnchanged(root, detached, '卸载后的套餐回执不得写入页面');
});

test('日期月历：按需读取、实际记录单标记、未知不当作无、未来不可选、关闭后不轮询', async () => {
  const setup = await mountPanels();
  await seedPast(setup, day3, '只有实录');
  await seedPast(setup, day4, '实录及卡片');
  const { writeFile } = await import('node:fs/promises');
  const { playPath } = await import('../src/life/store.js');
  const unknown = '2026-11-02';
  const future = '2026-11-06';
  // 同样的损坏，历史应暴露为未知，未来应跳过读文件、不报告损坏。
  for (const date of [unknown, future]) {
    await writePlay(setup.world.dataDir, newPlay(date));
    await writeFile(playPath(setup.world.dataDir, date), '{损坏');
  }
  const root = await setup.mount('today');
  assert.ok(dateControl(root, todayDate), '默认浏览今天');
  assert.ok(!setup.invocations.some((call) => call.method === 'calendar'), '日期未展开时不取整月数据');
  const toggle = root.querySelector('.feast-timeline-toggle');
  assert.ok(toggle && /展开/.test(toggle.textContent), '完整时间线初始折叠');
  openCalendar(root);
  const cardCell = await waitFor(() => latestCall(setup.invocations, 'calendar')?.result
    && calendarCell(root, day4)?.getAttribute('aria-label')?.includes('有可用实际记录') && calendarCell(root, day4), '月历当前月标记就绪');
  assert.ok(root.querySelector('.feast-calendar')?.querySelector('.feast-calendar-grid'), '日期条展开真实月历网格');
  assert.equal(calendarCell(root, todayDate).getAttribute('aria-pressed'), 'true', '初次打开月历选中今天');
  assert.equal(cardCell.getAttribute('aria-pressed'), 'false');
  const call = latestCall(setup.invocations, 'calendar');
  assert.deepEqual(call.args, ['2026-11']);
  assert.equal(call.result.ok, true); assert.equal(call.result.month, '2026-11'); assert.equal(call.result.today, todayDate);
  const [calendarYear, calendarMonth] = call.args[0].split('-').map(Number);
  const expectedMonthDays = new Date(Date.UTC(calendarYear, calendarMonth, 0)).getUTCDate();
  assert.equal(call.result.days.length, expectedMonthDays);
  const day = (date) => call.result.days.find((item) => item.date === date);
  assert.equal(day(day3).hasActual, true);
  assert.equal(day(day4).hasActual, true);
  assert.equal(day(unknown).hasActual, null);
  assert.ok(day(unknown).issues.length >= 1);
  assert.deepEqual(day(future), { date: future, hasActual: null, issues: [] });
  const cellCopy = (cell) => cell.findAll(() => true).map((n) => `${n.textContent} ${n.title ?? ''} ${n.getAttribute('aria-label') ?? ''}`).join(' ');
  assert.match(cellCopy(calendarCell(root, day3)), /实际|实录/);
  assert.doesNotMatch(cellCopy(calendarCell(root, day3)), /纪念卡/);
  assert.match(cellCopy(calendarCell(root, unknown)), /未知|不可读|读取失败|损坏|部分记录暂时无法读取/);
  const disabled = calendarCell(root, future);
  assert.equal(disabled.disabled, true); disabled.click();
  assert.ok(!setup.invocations.some((call) => call.method === 'review' && call.args[0] === future));
  openCalendar(root);
  const requests = setup.invocations.filter((entry) => entry.method === 'calendar').length;
  const timer = setup.intervals.find((entry) => entry.ms === 60_000);
  assert.ok(timer); timer.fn();
  await waitFor(() => setup.invocations.filter((entry) => entry.method === 'list').length >= 2 && latestCall(setup.invocations, 'list')?.result, '关闭月历后今天快照走一拍');
  await endTurn();
  assert.equal(setup.invocations.filter((entry) => entry.method === 'calendar').length, requests, '关闭后不轮询月历');
});

test('日期快速切换：晚到的 review、list、calendar 不能覆盖较新的日期选择', async () => {
  let delay = false;
  const reads = deferInvocations((call) => delay && ['review', 'list', 'calendar'].includes(call.method));
  const setup = await mountPanels({ invokeHook: reads.hook });
  await seedPast(setup, day3, '第三天'); await seedPast(setup, day4, '第四天');
  const root = await setup.mount('today');
  delay = true;
  const timer = setup.intervals.find((entry) => entry.ms === 60_000);
  timer.fn();
  const background = await reads.take((call) => call.method === 'list', '今天后台读正在等待');
  openCalendar(root);
  const november = await reads.take((call) => call.method === 'calendar' && call.args[0] === '2026-11', '11 月月历正在等待');
  clickButton(root, /上一月|上一个月|上个月/);
  const october = await reads.take((call) => call.method === 'calendar' && call.args[0] === '2026-10', '已切至 10 月');
  october.resolve(await october.next());
  await waitFor(() => calendarCell(root, '2026-10-31'), '最新月历显示');
  november.resolve(await november.next());
  await endTurn();
  assert.ok(calendarCell(root, '2026-10-31'), '晚到的 11 月月历不能覆盖 10 月');
  assert.ok(!calendarCell(root, day3));
  openCalendar(root);
  // calendar 关上后用日期条启动旧 review，再用日历点选另一日，以免依赖相对日期计算的实现。
  previousDay(root);
  const older = await reads.take((call) => call.method === 'review' && call.args[0] === day4, '旧日期 review 正在等待');
  delay = false;
  openCalendar(root);
  if (!calendarCell(root, day3)) clickButton(root, /下一月|下一个月|下个月/);
  const cell = await waitFor(() => calendarCell(root, day3), '切换到包含目标日期的月历');
  cell.click();
  await waitFor(() => root.querySelector('.feast-journal')?.textContent.includes('第三天的实录'), '新日期 review 显示');
  const shown = nodeSnapshot(root);
  older.resolve(await older.next()); background.resolve(await background.next());
  await endTurn();
  assertUnchanged(root, shown, '旧 review/list 都不能覆盖新选中的历史日期');
});

test('Today 卸载时取消定时器，晚到的日期响应与快照不再写回 DOM', async () => {
  let delay = false;
  const reads = deferInvocations((call) => delay && ['list', 'review'].includes(call.method));
  const setup = await mountPanels({ invokeHook: reads.hook });
  await seedPast(setup, day4, '卸载前的历史');
  const root = await setup.mount('today');
  delay = true;
  setup.intervals.find((entry) => entry.ms === 60_000).fn();
  previousDay(root);
  const snapshot = await reads.take((call) => call.method === 'list', '卸载前 list 信号');
  const review = await reads.take((call) => call.method === 'review', '卸载前 review 信号');
  setup.panels.lastHandle.dispose();
  assert.ok(setup.intervals.every((entry) => entry.disposed));
  const detached = nodeSnapshot(root);
  snapshot.resolve(await snapshot.next()); review.resolve(await review.next());
  await endTurn();
  assertUnchanged(root, detached, '卸载后的 list/review 不能改写宿主树');
});

test('动作回执链：端菜和预设各有具体反馈，不能统一报「已保存」', async () => {
  const setup = await mountPanels({ persist: async () => {} });
  const menuRoot = await setup.mount('menu');
  await openDishCard(menuRoot, '麻婆豆腐');
  await waitFor(() => menuRoot.findByText('端给她'), '端菜按钮');
  menuRoot.findByText('端给她').click();
  await waitFor(() => latestCall(setup.invocations, 'feed')?.result?.ok && toastMatching(menuRoot, /端.*麻婆豆腐|麻婆豆腐.*(?:端|上桌)/), '端菜反馈点名菜品');
  const root = await setup.mount('today');
  presetChoice(root, 'quiet'); root.findByText('预览修改').click();
  await waitFor(() => root.findByText('确认应用这套设置'), '预设预览');
  root.findByText('确认应用这套设置').click();
  await waitFor(() => latestCall(setup.invocations, 'style')?.args[0]?.action === 'apply' && latestCall(setup.invocations, 'style').result?.ok
    && toastMatching(root, /已应用安静陪伴|安静陪伴.*(?:已应用|已保存)/), '明确反馈应用的是预设');
});

test('菜单端菜已完成但列表读取失败：明确显示暂未更新，重试只能读取不能重复投喂', async () => {
  let rejectRead = false;
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    if (rejectRead && call.method === 'list') throw new Error('列表暂不可读');
    const result = await next();
    if (call.method === 'feed' && result.ok) rejectRead = true;
    return result;
  } });
  const root = await setup.mount('menu');
  await openDishCard(root, '麻婆豆腐');
  await waitFor(() => root.findByText('端给她'), '详情可端菜');
  root.findByText('端给她').click();
  const receipt = await waitFor(() => toastMatching(root, /已完成.*暂未更新/), '端菜完成且显示暂未更新');
  assert.doesNotMatch(receipt.textContent, /端菜失败|保存失败/);
  assert.equal((await setup.decl.invoke('menu', 'list', [{}])).pending.name, '麻婆豆腐');
  rejectRead = false;
  clickButton(receipt, /重试|刷新|重新读取/);
  await waitFor(() => root.querySelector('.feast-strip')?.textContent.includes('麻婆豆腐'), '只重读出已端菜品');
  assert.equal(setup.invocations.filter((call) => call.method === 'feed').length, 1);
});

test('套餐保存失败保留名字与勾选；成功后读失败明确已完成且仅重试读取', async () => {
  let failure = 'write';
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    if (call.method === 'saveSet' && failure === 'write') return { ok: false, message: '套餐写入失败，请保留草稿' };
    if (call.method === 'mealSets' && failure === 'read') throw new Error('套餐列表暂不可读');
    const result = await next();
    if (call.method === 'saveSet' && result.ok) failure = 'read';
    return result;
  } });
  const root = await setup.mount('menu');
  (await findMenuPick(root, '麻婆豆腐')).click();
  expandTray(root);
  const nameInput = () => root.findAll((n) => n.tagName === 'INPUT').find((n) => n.placeholder.includes('名字'));
  const save = () => root.querySelector('.feast-tray-store');
  setInput(nameInput(), '失败也留住的一桌');
  save().click();
  await waitFor(() => latestCall(setup.invocations, 'saveSet')?.result?.ok === false && root.querySelector('.feast-tray-status')?.textContent.includes('套餐写入失败'), '真实失败反馈');
  assert.equal(nameInput().value, '失败也留住的一桌');
  assert.ok(root.querySelector('.feast-tray-picks').textContent.includes('麻婆豆腐'));
  failure = null;
  save().click();
  const receipt = await waitFor(() => root.querySelector('.feast-sets-status').textContent.includes('暂未更新') && root.querySelector('.feast-sets-status'), '写入已完成但显示暂未更新');
  assert.doesNotMatch(receipt.textContent, /保存失败|写入失败/);
  const stored = await setup.decl.invoke('combo', 'list', [{ resolve: false }]);
  assert.equal(stored.custom.filter((card) => card.name === '失败也留住的一桌').length, 1);
  failure = null;
  clickButton(receipt, /重试|刷新|重新读取/);
  await waitFor(() => root.querySelectorAll('.feast-set').some((card) => card.textContent.includes('失败也留住的一桌')), '刷新显示保存完成的套餐');
  assert.equal(setup.invocations.filter((call) => call.method === 'saveSet').length, 2, '一次失败、一次成功，后续刷新不得重复写入');
});

test('菜单详情读取失败：保留原 grid、筛选与滚动，重试读取成功才切换详情', async () => {
  let failDish = true;
  const setup = await mountPanels({ invokeHook: (call, next) => {
    if (call.method === 'dish' && failDish) throw new Error('详情服务暂时不可用');
    return next();
  } });
  const root = await setup.mount('menu');
  const cuisine = root.querySelectorAll('select')[1];
  cuisine.value = '川菜'; cuisine.fire('change');
  await waitFor(() => latestCall(setup.invocations, 'list')?.result
    && root.querySelectorAll('.feast-card').length === Math.min(MENU_INITIAL_ROWS, lib.dishes.filter((dish) => dish.cuisine === '川菜').length), '分类列表就绪');
  setInput(root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名')), '麻婆豆腐');
  await waitFor(() => latestCall(setup.invocations, 'list')?.args[0]?.query === '麻婆豆腐'
    && latestCall(setup.invocations, 'list')?.result && root.querySelectorAll('.feast-card').length === 1, '搜索最终结果就绪');
  const grid = root.querySelector('.feast-grid');
  const originalCards = nodeSnapshot(grid);
  const search = root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名'));
  const selectedCuisine = root.querySelectorAll('select')[1];
  readPosition(root, 118);
  grid.querySelector('.feast-card').click();
  const failure = await waitFor(() => latestCall(setup.invocations, 'dish')?.error
    && toastMatching(root, /详情服务暂时不可用/), '详情读取失败反馈');
  assert.ok(root.querySelector('.feast-grid') === grid, '读取失败不摘除正在浏览的 grid');
  assertUnchanged(grid, originalCards, '原菜卡节点与内容均保留');
  assert.ok(root.contains(search) && root.contains(selectedCuisine), '失败后保留原筛选节点');
  assert.equal(search.value, '麻婆豆腐'); assert.equal(selectedCuisine.value, '川菜');
  assert.equal(root.scrollTop, 118); assert.equal(root.querySelector('.feast-detail'), null);
  const lists = setup.invocations.filter((call) => call.method === 'list').length;
  failDish = false;
  clickButton(failure, /重试|重新读取/);
  await waitFor(() => latestCall(setup.invocations, 'dish')?.result?.ok
    && root.querySelector('.feast-detail-n')?.textContent === '麻婆豆腐', '只读重试成功后打开详情');
  assert.equal(setup.invocations.filter((call) => call.method === 'dish').length, 2);
  assert.equal(setup.invocations.filter((call) => call.method === 'list').length, lists, '重试详情不重拉和重置列表');
  assert.ok(!setup.invocations.some((call) => ['feed', 'bite', 'take'].includes(call.method)), '读取失败或重试不触发投喂');
  clickButton(root, /回菜单|返回菜单/);
  await waitFor(() => root.querySelector('.feast-grid') && !root.querySelector('.feast-detail'), '详情返回原筛选');
  assert.equal(root.querySelectorAll('select')[1].value, '川菜');
  assert.equal(root.findAll((node) => node.tagName === 'INPUT').find((node) => node.placeholder.includes('搜菜名')).value, '麻婆豆腐');
  assert.equal(root.scrollTop, 118);
});


// Daily/history/invitation feedback regressions: real invoke contract, isolated data.
test('今天首次读取失败只有一个重试，没有虚构保留内容；已有内容失败保留原节点', async () => {
  let fail=true;
  const setup=await mountPanels({invokeHook:(call,next)=>{if(call.panelId==='today'&&call.method==='list'&&fail)throw Error('暂不可读');return next();}});
  const root=await setup.mount('today');
  const status=root.querySelector('.feast-view-status');
  assert.match(status.textContent,/暂时无法读取/);
  assert.doesNotMatch(root.textContent,/原内容已保留/);
  assert.equal(root.findAll(n=>n.tagName==='BUTTON'&&n.textContent==='重试读取').length,1);
  fail=false;status.querySelector('button').click();
  await waitFor(()=>root.querySelector('[data-ux-island="current"]'),'重试读出今天');
  const current=root.querySelector('[data-ux-island="current"]');
  fail=true;setup.intervals.find(i=>i.ms===60_000).fn();
  await waitFor(()=>/原内容已保留/.test(status.textContent),'刷新失败保留提示');
  assert.equal(root.querySelector('[data-ux-island="current"]'),current);
  assert.equal(root.findAll(n=>n.tagName==='BUTTON'&&n.textContent==='重试读取').length,1);
});

test('今天写明天成功但读取失败：禁止重复写入，单一重试只读取', async () => {
  let fail=false;
  const setup=await mountPanels({invokeHook:async(call,next)=>{
    if(call.panelId==='today'&&call.method==='list'&&fail)throw Error('回读失败');
    const result=await next();if(call.method==='plan'&&result?.ok)fail=true;return result;
  }});
  const root=await setup.mount('today');
  root.findByText('请她写明天').click();
  const status=root.querySelector('.feast-view-status');
  await waitFor(()=>/已完成.*暂未更新/.test(status.textContent),'完成而未回读');
  const ask=root.findByText('已经跟她说了…');
  assert.ok(ask && ask.disabled,'旧动作锁定');ask.click();
  assert.equal(setup.invocations.filter(c=>c.method==='plan').length,1);
  assert.equal(status.querySelectorAll('button').length,1);
  fail=false;status.querySelector('button').click();
  await waitFor(()=>root.querySelector('[data-ux-island="tomorrow"]').textContent.includes('等她写'),'只读取待回应状态');
  assert.equal(setup.invocations.filter(c=>c.method==='plan').length,1);
  assert.ok(!status.querySelector('button'),'恢复后撤掉重试');
});

test('一起吃饭邀请失败留草稿，成功后回读失败只重读，回读成功清除错误', async () => {
  let phase='write';
  const setup=await mountPanels({invokeHook:async(call,next)=>{
    if(call.panelId==='together'&&call.method==='invite'&&phase==='write')return {ok:false,message:'邀请未完成'};
    if(call.panelId==='together'&&['list','suggest'].includes(call.method)&&phase==='read')throw Error('列表不可读');
    const result=await next();if(call.method==='invite'&&result?.ok)phase='read';return result;
  }});
  const root=await setup.mount('together');
  const input=()=>root.querySelector('input');setInput(input(),'想一起尝一口');
  root.findByText('🍽 一起吃').click();
  await waitFor(()=>/邀请未完成/.test(root.querySelector('.feast-view-status').textContent)&&!root.findByText('🍽 一起吃').disabled,'真实失败');
  assert.equal(input().value,'想一起尝一口');
  phase='success';root.findByText('🍽 一起吃').click();
  const status=root.querySelector('.feast-view-status');
  await waitFor(()=>/已完成.*暂未更新/.test(status.textContent),'邀请成功而回读失败');
  assert.ok(root.findByText('🍽 一起吃').disabled);
  assert.equal(status.querySelectorAll('button').length,1);
  phase='recovered';status.querySelector('button').click();
  await waitFor(()=>root.findByText('散桌')&&!root.findByText('散桌').disabled,'回读恢复');
  assert.equal(setup.invocations.filter(c=>c.method==='invite').length,2,'一次失败一次成功');
  assert.doesNotMatch(status.textContent,/暂未更新|失败/);
  assert.ok(!status.querySelector('button'));
});

test('一起吃饭邀请倒计时和过期回读准确，拒绝不通知说明明确，卸载取消定时器', async () => {
  const clock={now:Date.parse('2026-11-05T12:00:00+08:00')};
  const setup=await mountPanels({clock,cfg:{togetherInviteMin:5}});
  await setup.world.tools().find(t=>t.name==='feast_together').handler({action:'invite'});
  const root=await setup.mount('together');
  assert.doesNotMatch(root.textContent,/现在没在一起吃/);
  assert.match(root.textContent,/不会通知她/);
  assert.match(root.textContent,/还剩约 5 分钟/);
  const timer=setup.intervals.find(i=>i.ms===60_000);assert.ok(timer);
  clock.now+=60_000;timer.fn();
  await waitFor(()=>/还剩约 4 分钟/.test(root.textContent),'倒计时随真实后端时钟减少');
  clock.now+=6*60_000;timer.fn();
  await waitFor(()=>root.textContent.includes('要一起坐坐吗？'),'邀请到期自动收起');
  assert.equal(setup.invocations.filter(c=>['invite','accept','decline'].includes(c.method)).length,0,'过期只读取不替用户回应');
  setup.panels.lastHandle.dispose();assert.ok(timer.disposed);
});


test('邀请已提交但响应丢失不声称失败，先读状态且不重复邀请', async () => {
  let lost=true;
  const setup=await mountPanels({invokeHook:async(call,next)=>{
    const result=await next();
    if(call.method==='invite'&&lost){lost=false;throw Error('回执丢失');}
    return result;
  }});
  const root=await setup.mount('together');root.findByText('🍽 一起吃').click();
  const status=root.querySelector('.feast-view-status');
  await waitFor(()=>/暂未确认操作结果/.test(status.textContent),'结果不确定提示');
  assert.ok(root.findByText('🍽 一起吃').disabled);
  assert.doesNotMatch(status.textContent,/操作未完成/);
  status.querySelector('button').click();
  await waitFor(()=>root.findByText('散桌')&&!root.findByText('散桌').disabled,'重读已开桌状态');
  assert.equal(setup.invocations.filter(c=>c.method==='invite').length,1);
  assert.match(status.textContent,/显示已更新/);
});

test('B 档菜单：主动推荐、风味标签、行内端菜直达真实 feed，保留筛选和滚动', async () => {
  const setup = await mountPanels({ language: 'en' });
  const root = await setup.mount('menu');
  const recommendation = latestCall(setup.invocations, 'recommend');
  assert.equal(root.querySelector('.feast-discovery').querySelectorAll('.feast-quick-serve').length, 3);
  assert.equal(recommendation.result.items.length, 3);
  const entry = root.querySelector('.feast-menu-entry');
  const dishId = entry.querySelector('.feast-card').getAttribute('data-dish-id');
  const dish = latestCall(setup.invocations, 'list').result.items.find((item) => item.id === dishId);
  assert.equal(entry.querySelectorAll('.feast-tag').length, Math.min(2, dish.tasteTags.length));
  assert.ok(entry.textContent.includes(dish.name), '英文保留原菜名');
  const labels = { 辣: 'Heat', 麻: 'Numbing', 咸: 'Saltiness', 鲜: 'Umami', 甜: 'Sweetness', 酸: 'Sourness', 苦: 'Bitterness', 油: 'Oiliness', 香: 'Aroma' };
  assert.deepEqual(entry.querySelectorAll('.feast-tag').map((tag) => tag.textContent), dish.tasteTags.slice(0, 2).map((tag) => labels[tag]));
  readPosition(root, 143);
  entry.querySelector('.feast-quick-serve').click();
  await waitFor(() => root.querySelector('.feast-strip')?.textContent.includes(dish.name), '行内端菜回读');
  assert.deepEqual(latestCall(setup.invocations, 'feed').args, [dishId]);
  assert.equal(setup.invocations.filter((call) => call.method === 'dish').length, 0, '无需打开详情');
  assert.equal(root.scrollTop, 143);
  assert.equal(root.querySelectorAll('.feast-card').length, MENU_INITIAL_ROWS);
});

test('今天：名片只读显示工作状态，排程只在设置切换，快照保留表单', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const setup = await mountPanels({ clock });
  const root = await setup.mount('today');
  const identity = root.querySelector('.feast-today-identity');
  assert.ok(identity.querySelector('.feast-date-navigation'));
  assert.ok(identity.querySelector('.feast-work-pill'));
  assert.equal(identity.querySelector('.feast-work-toggle'), null);
  assert.equal(root.querySelectorAll('.feast-work-toggle').length, 1);
  assert.ok(root.querySelector('.feast-management').querySelector('.feast-work-toggle'));
  const card = root.querySelector('[data-today-island="timeline"]');
  assert.ok(card.querySelector('[data-ux-island="current"]'));
  assert.ok(card.querySelector('[data-ux-island="next"]'));
  assert.ok(card.querySelector('[data-ux-island="timeline"]'));
  expandTimeline(root);
  const row = card.querySelector('.feast-tl-row');
  row.click();
  const activity = root.querySelector('.feast-management').querySelector('.feast-activity');
  assert.ok(activity.value, '点计划仍填入改主意表单');
  const original = activity.value;
  const current = card.querySelector('[data-ux-island="current"]');
  clock.now += 60_000;
  setup.intervals.find((timer) => timer.ms === 60_000).fn();
  await waitFor(() => card.querySelector('[data-ux-island="current"]') !== current, '此刻局部刷新');
  assert.ok(root.contains(activity));
  assert.equal(activity.value, original);
  assert.ok(root.querySelector('.feast-today-identity').contains(identity.querySelector('.feast-date-navigation')));
  assert.equal(card.querySelector('[data-ux-island="timeline"]').querySelector('button').getAttribute('aria-expanded'), 'true');
});

test('B 档一起吃：空态三道可带原话邀请，开席六道不堆未尝标签', async () => {
  const setup = await mountPanels();
  const root = await setup.mount('together');
  const preview = root.querySelector('.feast-together-preview');
  assert.equal(preview.querySelectorAll('.feast-together-dish').length, 3);
  const name = preview.querySelector('.feast-card-n').textContent;
  setInput(root.querySelector('input'), '今天慢慢吃');
  preview.querySelector('button').click();
  await waitFor(() => root.findByText('散桌') && !root.findByText('散桌').disabled, '菜卡邀请开席');
  assert.match(latestCall(setup.invocations, 'invite').args[0].note, /今天慢慢吃/);
  assert.ok(latestCall(setup.invocations, 'invite').args[0].note.includes(name));
  const cards = root.querySelectorAll('.feast-together-dish');
  assert.equal(cards.length, 6);
  assert.doesNotMatch(cards.map((card) => card.textContent).join(''), /还没吃过，尝个新味道/);
  const items = latestCall(setup.invocations, 'suggest').result.items;
  cards.forEach((card, index) => assert.equal(card.querySelectorAll('.feast-tag').length, Math.min(items[index].tasteTags.length, 2) + (items[index].eaten > 0 ? 1 : 0)));
});

test('菜单三分页：键盘切换、替换确认、整桌换单道、保存编辑与草稿恢复', async () => {
  const setup = await mountPanels();
  let root = await setup.mount('menu');
  const visiblePanel = () => root.querySelectorAll('[role="tabpanel"]').filter((panel) => !panel.hidden);
  assert.equal(visiblePanel().length, 1);
  assert.equal(visiblePanel()[0].id, 'feast-menu-panel-browse');
  root.querySelector('.feast-tray-toggle').click();
  root.querySelector('[data-menu-tab="browse"]').fire('keydown', { key: 'End' });
  assert.equal(visiblePanel()[0].id, 'feast-menu-panel-custom');
  assert.equal(document.activeElement.getAttribute('data-menu-tab'), 'custom');
  document.activeElement.fire('keydown', { key: 'ArrowLeft' });
  assert.equal(visiblePanel()[0].id, 'feast-menu-panel-presets');
  await waitFor(() => visiblePanel()[0].querySelectorAll('.feast-set').length === 8);
  const edit = () => root.querySelector('[data-combo-action="edit:four-dishes-soup"]');
  edit().click();
  assert.match(edit().textContent, /确认替换/);
  assert.equal(root.querySelectorAll('.feast-tray-item').length, 1);
  edit().click();
  const ids = () => root.querySelectorAll('.feast-tray-remove').map((button) => button.dataset.comboRemoveId);
  const before = ids();
  assert.equal(before.length, 7);
  root.querySelectorAll('.feast-tray-swap')[3].click();
  await waitFor(() => ids()[3] !== before[3], '换掉第四道菜');
  const swapped = ids();
  assert.equal(new Set(swapped).size, 7);
  assert.deepEqual(swapped.filter((dish, index) => index !== 3), before.filter((dish, index) => index !== 3));
  setInput(root.querySelector('.feast-tray-name'), '亚页签的一桌');
  await setup.mount('history');
  root = await setup.mount('menu');
  assert.equal(visiblePanel()[0].id, 'feast-menu-panel-browse');
  assert.deepEqual(ids(), swapped);
  root.querySelector('[data-combo-action="save"]').click();
  await waitFor(() => visiblePanel()[0]?.id === 'feast-menu-panel-custom' && visiblePanel()[0].textContent.includes('亚页签的一桌'), '保存后可见我的餐单');
  visiblePanel()[0].findByText('编辑餐单').click();
  assert.equal(visiblePanel()[0].id, 'feast-menu-panel-browse');
  assert.deepEqual(ids(), swapped);
  assert.equal(setup.invocations.filter((entry) => entry.method === 'serveSelection').length, 0);
});

test('B 档历史：真实单次记录折叠前四道，SVG 九轴与数值同源且英文可读', async () => {
  const setup = await mountPanels({ language: 'en' });
  for (const dish of lib.dishes.slice(0, 7)) await setup.world.tools().find((tool) => tool.name === 'feast_eat').handler({ dish: dish.name });
  const root = await setup.mount('history');
  const radar = root.querySelector('.feast-radar');
  assert.ok(radar);
  assert.equal(radar.namespaceURI, 'http://www.w3.org/2000/svg');
  assert.equal(radar.querySelectorAll('text').length, 9);
  assert.equal(radar.querySelectorAll('line').length, 9);
  assert.equal(radar.querySelector('.feast-radar-area').getAttribute('points').split(' ').length, 9);
  assert.equal(root.querySelector('.feast-history-chart').children.length, 9);
  assert.match(radar.querySelector('title').textContent, /Umami:/);
  const toggle = root.querySelector('.feast-history-top-toggle');
  assert.ok(toggle);
  const rows = toggle.parentNode.querySelector('ul').children;
  assert.equal(rows.filter((row) => !row.hidden).length, 4);
  toggle.click();
  assert.equal(rows.filter((row) => !row.hidden).length, 7);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  toggle.click();
  assert.equal(rows.filter((row) => !row.hidden).length, 4);
});

test('B 档反馈：Toast 占独立文档流，可手动关闭，触屏与主题规则存在', async () => {
  const setup = await mountPanels({ language: 'en' });
  const root = await setup.mount('menu');
  showToast(root, { language: 'en' }, 'Test feedback', true);
  const toast = root.querySelector('.feast-toast');
  assert.ok(toast);
  assert.equal(toast.getAttribute('role'), 'alert');
  assert.equal(toast.querySelector('button').getAttribute('aria-label'), 'Dismiss feedback');
  const css = root.querySelector('style').textContent;
  assert.doesNotMatch(css.match(/\.feast-toast\{[^}]+\}/)[0], /sticky|fixed|absolute/);
  assert.match(css, /min-width:44px;min-height:44px/);
  assert.match(css, /\.feast-radar-area\{[^}]*var\(--fe-accent\)/);
  assert.match(css, /\.feast-history-chart\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  toast.querySelector('button').click();
  assert.equal(root.querySelector('.feast-toast'), null);
});

test('Batch 4 Today：节奏双语、计数与缺失兜底，走表不打断输入和滚动', async () => {
  for (const language of ['zh', 'en']) {
    let rhythm = { phaseLabel: '下午', energy: '平稳', vibe: '有件惦记的小事落了定，心里松快了一点。', mealCount: 2, actualCount: 3 };
    const setup = await mountPanels({ language, todayList: (base) => ({ ...base, rhythm }) });
    const root = await setup.mount('today');
    const strip = () => root.querySelector('.feast-rhythm');
    assert.ok(root.querySelector('.feast-today-identity').contains(strip()));
    assert.match(strip().textContent, language === 'zh' ? /下午/ : /Afternoon/);
    assert.doesNotMatch(strip().textContent, /精力|Energy|松快|settled/);
    assert.match(strip().textContent, language === 'zh' ? /已记 2 餐 · 3 件日常/ : /Meals recorded: 2 · Activities recorded: 3/);
    const input = changeFormOf(root).querySelector('.feast-activity');
    input.focus(); setInput(input, '保留正在输入的草稿'); input.setSelectionRange(2, 5);
    root.scrollTop = 216;
    const timer = setup.intervals.find((entry) => entry.ms === 60_000);
    rhythm = { ...rhythm, energy: '有点累', actualCount: 4 };
    timer.fn();
    await waitFor(() => strip().textContent.includes(language === 'zh' ? '4 件日常' : 'Activities recorded: 4'), '节奏独立更新');
    assert.equal(document.activeElement, input);
    assert.equal(input.value, '保留正在输入的草稿');
    assert.deepEqual([input.selectionStart, input.selectionEnd, root.scrollTop], [2, 5, 216]);
    rhythm = undefined;
    timer.fn();
    await waitFor(() => strip().textContent === '', '缺失节奏安全隐藏');
    assert.equal(document.activeElement, input);
    assert.doesNotMatch(root.textContent, /undefined|NaN/);
  }
});

test('Batch 4 Menu：场景透传、回到首页、详情与重挂载保存，洞察独立且最多两个', async () => {
  const storage = memoryStorage();
  const setup = await mountPanels({ storage, invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId === 'menu' && ['list', 'recommend'].includes(call.method)) {
      return { ...result, items: result.items.map((dish) => ({ ...dish, insightTags: ['暖胃', '应季', '她偏爱'] })) };
    }
    return result;
  } });
  let root = await setup.mount('menu');
  for (const node of [...root.querySelectorAll('.feast-card'), ...root.querySelector('.feast-menu-recommendations').children]) {
    assert.deepEqual(node.querySelectorAll('.feast-insight-tag').map((tag) => tag.textContent), ['暖胃', '应季']);
    assert.ok(node.querySelector('.feast-menu-flavors'));
  }
  root.querySelector('[data-menu-control="more"]').click();
  assert.ok(root.querySelectorAll('.feast-card').length > MENU_INITIAL_ROWS);
  root.querySelector('[data-menu-control="scene-warm"]').focus();
  root.querySelector('[data-menu-control="scene-warm"]').click();
  await waitFor(() => root.querySelector('[data-menu-control="scene-warm"]').getAttribute('aria-pressed') === 'true', '暖胃选中');
  assert.equal(latestCall(setup.invocations, 'list').args[0].quickFilter, 'warm');
  assert.ok(root.querySelectorAll('.feast-card').length <= MENU_INITIAL_ROWS);
  assert.equal(document.activeElement.getAttribute('data-menu-control'), 'scene-warm');
  root.querySelector('.feast-card').click();
  await waitFor(() => root.querySelector('.feast-menu-back'), '打开详情');
  root.querySelector('.feast-menu-back').click();
  await waitFor(() => root.querySelector('[data-menu-control="scene-warm"]'), '返回列表');
  assert.equal(root.querySelector('[data-menu-control="scene-warm"]').getAttribute('aria-pressed'), 'true');
  await setup.mount('history');
  root = await setup.mount('menu', { freshBundle: true });
  assert.equal(latestCall(setup.invocations, 'list').args[0].quickFilter, 'warm');
  assert.equal(root.querySelector('[data-menu-control="scene-warm"]').getAttribute('aria-pressed'), 'true');
  for (const value of ['seasonal', 'light', 'favorite', '']) {
    root.querySelector(`[data-menu-control="scene-${value || 'all'}"]`).click();
    await waitFor(() => root.querySelector(`[data-menu-control="scene-${value || 'all'}"]`).getAttribute('aria-pressed') === 'true', '切换场景');
    assert.equal(latestCall(setup.invocations, 'list').args[0].quickFilter, value);
  }
  const english = await mountPanels({ language: 'en', invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId === 'menu' && ['list', 'recommend'].includes(call.method)) {
      return { ...result, items: result.items.map((dish, index) => ({ ...dish, insightTags: index === 0 ? ['解腻', '她偏爱', '应季'] : undefined })) };
    }
    return result;
  } });
  root = await english.mount('menu');
  assert.match(root.querySelector('.feast-scene-filters').textContent, /AllSeasonalLight & freshWarmingHer favourites/);
  assert.deepEqual(root.querySelector('.feast-card').querySelectorAll('.feast-insight-tag').map((tag) => tag.textContent), ['Refreshing', 'Her favourites']);
  assert.equal(root.querySelectorAll('.feast-card')[1].querySelectorAll('.feast-insight-tag').length, 0);
});

test('Batch 4 Together：开席六道洞察双语且不新增未尝标签', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language, invokeHook: async (call, next) => {
      const result = await next();
      if (call.panelId === 'together' && call.method === 'suggest') {
        return { ...result, items: result.items.map((dish) => ({ ...dish, insightTags: ['暖胃', '应季', '她偏爱'] })) };
      }
      return result;
    } });
    const root = await setup.mount('together');
    root.querySelector('.feast-together-preview').querySelector('button').click();
    await waitFor(() => root.querySelectorAll('.feast-together-dish').length === 6, '六道推荐就绪');
    for (const card of root.querySelectorAll('.feast-together-dish')) {
      assert.deepEqual(card.querySelectorAll('.feast-insight-tag').map((tag) => tag.textContent), language === 'zh' ? ['暖胃', '应季'] : ['Warming', 'Seasonal']);
      assert.doesNotMatch(card.textContent, /还没吃过，尝个新味道|Not tried/);
    }
  }
});

test('Batch 4 History：均衡与季节双语呈现，部分及全部缺失安全兜底', async () => {
  for (const language of ['zh', 'en']) {
    let insights = { balance: { status: '偏重口', summary: '最近几口滋味比较浓，下顿搭点清淡的或热汤会更舒服。' }, season: { name: '冬', hint: '冬天里，热菜和汤羹端在手边很熨帖。' } };
    const setup = await mountPanels({ language, invokeHook: async (call, next) => {
      const result = await next();
      return call.panelId === 'history' && call.method === 'list' ? { ...result, ...insights } : result;
    } });
    const root = await setup.mount('history');
    const card = () => root.querySelector('.feast-history-insights');
    assert.match(card().textContent, language === 'zh' ? /近期饮食节奏 & 季节感.*偏重口.*下顿搭点清淡的.*冬.*热菜和汤羹/ : /Recent food rhythm & the season.*Rich flavours lately.*something light.*Winter.*Warm dishes and soups/);
    if (language === 'en') assert.doesNotMatch(card().textContent, /[\u4e00-\u9fff]/);
    insights = { balance: { status: '均衡' }, season: {} };
    root.querySelector('.feast-history-tools').querySelector('button').click();
    await waitFor(() => card().textContent.includes(language === 'zh' ? '按心情慢慢吃' : 'Enjoy meals at your own pace'), '部分字段缺失');
    insights = { balance: undefined, season: null };
    root.querySelector('.feast-history-tools').querySelector('button').click();
    await waitFor(() => card().querySelector('.feast-insight-tag') === null, '全部字段缺失');
    assert.match(card().textContent, language === 'zh' ? /季节的滋味/ : /discover the season/);
    assert.doesNotMatch(card().textContent, /undefined|null|NaN/);
    assert.equal(root.querySelector('.feast-history-status').classList.contains('is-bad'), false);
  }
});

test('P2-C 本周陪伴小结：固定时钟下第七个自然日计入，第八天、未来与非法时间过滤，输入不变', () => {
  const now = new Date(2026, 10, 5, 12).getTime();
  const firstDay = new Date(2026, 9, 30).getTime();
  fakeClock({ now: new Date(2026, 11, 5, 12).getTime() });
  const valid = [
    { at: firstDay, by: 'owner' },
    { at: now, by: 'self', bite: true },
    { at: now - 1, by: 'owner', bite: true },
    { at: firstDay + 1, by: 'self', bite: 'true' },
    { at: new Date(firstDay + 2).toISOString(), by: 'self' },
  ];
  const invalid = [firstDay - 1, now + 1, now + 86400000, null, undefined, false, true, {}, [], '', ' ', 'not-a-date', NaN, Infinity, -Infinity, 8640000000000001]
    .map((at) => ({ at, by: 'owner', bite: true }));
  const records = [...valid, ...invalid, null, {}];
  const freeze = (value) => {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  };
  for (const source of ['recent', 'heatmapDays']) {
    const data = source === 'recent' ? { recent: records } : {
      recent: Array.from({ length: 20 }, () => ({ at: now, by: 'owner' })),
      heatmapDays: [null, {}, { count: 999, meals: records, notes: [{ at: now }] }],
    };
    const before = structuredClone(data);
    freeze(data);
    assert.match(weeklyCompanionSummary(data, 'zh', now), /近 7 天记下了 1 餐，另尝了 2 口/);
    assert.match(weeklyCompanionSummary(data, 'en', now), /1 meal and 2 bites/);
    assert.equal(weeklyCompanionSummary(data, 'zh', now), weeklyCompanionSummary(data, 'zh', now));
    assert.match(weeklyCompanionSummary(data, 'en'), /No food recorded/);
    assert.deepEqual(data, before);
  }
});

test('P2-C 本周陪伴小结：按聚合时区跨年取自然日，非法时区退回本地日历', () => {
  const now = Date.parse('2027-01-01T00:30:00+08:00');
  const start = Date.parse('2026-12-26T00:00:00+08:00');
  const data = { recent: [
    { at: start, by: 'owner' },
    { at: now, by: 'self' },
    { at: start - 1, by: 'self' },
    { at: now + 1, by: 'owner' },
  ] };
  assert.match(weeklyCompanionSummary({ ...data, heatmapTimezone: 'Asia/Shanghai' }, 'en', now), /2 meals\./);
  assert.match(weeklyCompanionSummary({ ...data, heatmapTimezone: 'UTC' }, 'en', now), /2 meals\./);
  const identified = data.recent.map((entry, index) => ({ ...entry, mealId: `meal-${index}` }));
  assert.match(weeklyCompanionSummary({ recent: identified, heatmapTimezone: 'UTC' }, 'en', now), /3 meals\./);
  assert.match(weeklyCompanionSummary({ recent: identified, heatmapTimezone: 'Asia/Shanghai' }, 'en', now), /2 meals\./);
  assert.equal(weeklyCompanionSummary({ ...data, heatmapTimezone: 'not-a-timezone' }, 'en', now), weeklyCompanionSummary(data, 'en', now));
});

test('P2-C 本周陪伴小结：空聚合仍优先，缺聚合退回 recent，计数和感受不冒充用餐', () => {
  const now = new Date(2026, 10, 5, 12).getTime();
  const recent = [{ at: now, by: 'owner', bite: true }];
  for (const heatmapDays of [undefined, null, {}]) {
    assert.match(weeklyCompanionSummary({ heatmapDays, recent }, 'en', now), /1 bite\./);
  }
  for (const heatmapDays of [[], [null, {}, { count: 100, notes: recent, meals: [] }]]) {
    assert.match(weeklyCompanionSummary({ heatmapDays, recent }, 'en', now), /No food recorded/);
  }
  assert.match(weeklyCompanionSummary({ recent: [{ at: now, by: 'self', bite: 'true' }] }, 'en', now), /1 meal\./);
});

test('近七天只认实际同桌，尝一口与端菜不冒充同桌，餐次不靠菜名或时间猜测', () => {
  const now = Date.parse('2026-12-16T12:20:00+08:00');
  const recent = [{ at: now, mealId: 'one', by: 'owner' }, { at: now, mealId: 'one' }];
  const shared = [{ id: 'one', at: now, owner: [{ text: '米饭' }], pet: [{ text: '豆腐' }] }];
  assert.equal(weeklyCompanionSummary({ recent, shared }, 'zh', now), '近 7 天记下了 1 餐，其中 1 餐同桌。');
  assert.equal(weeklyCompanionSummary({ recent, shared: [{ ...shared[0], owner: [] }] }, 'zh', now), '近 7 天记下了 1 餐。');
  assert.equal(weeklyCompanionSummary({ recent: [{ at: now, mealId: 'one', bite: true }], shared }, 'zh', now), '近 7 天尝了 1 口。');
  assert.match(weeklyCompanionSummary({ recent: [...recent, { at: now, mealId: 'two' }], shared }, 'en', now), /2 meals \(1 together\)/);
});

test('P2-C 本周陪伴小结：简繁中英文只写实际偏爱，保持一至两句，不推测感受', () => {
  const now = new Date(2026, 10, 5, 12).getTime();
  const statuses = ['刚开吃', '均衡', '偏甜腻', '偏重口', '缺汤水'];
  const forbidden = /打分|评分|評分|得分|分数|分數|排名|达标|達標|不及格|必须|必須|应该|應該|务必|務必|禁止|不许|不許|不能吃|不准|少吃|忌口|建议|建議|控制|偏甜腻|偏重口|缺汤水|\b(?:scores?|ratings?|rankings?|must|should|need to|forbidden|prohibited|unhealthy|cut down|avoid|limit)\b/i;
  for (const language of ['zh', 'zh-Hant', 'en']) {
    const data = { recent: [{ at: now, by: 'owner' }], favorites: [{ name: 'Warm soup' }] };
    for (const status of statuses) {
      const summary = weeklyCompanionSummary({ ...data, balance: { status } }, language, now);
      assert.match(summary, /Warm soup/);
      assert.equal(summary, weeklyCompanionSummary(data, language, now));
      assert.doesNotMatch(summary, forbidden);
      assert.equal(summary.match(/[.!?。！？]/g).length, 2);
      if (language === 'en') assert.doesNotMatch(summary, /[\u4e00-\u9fff]/);
    }
    const base = weeklyCompanionSummary(data, language, now);
    for (const status of ['未知', 'must avoid food; score 0', '__proto__', 'constructor']) {
      assert.equal(weeklyCompanionSummary({ ...data, balance: { status } }, language, now), base);
    }
    for (const missing of [undefined, null, {}, { recent: null }, { recent: [{ at: now + 1 }] }, { heatmapDays: [], ...data, balance: { status: '偏重口' } }]) {
      const empty = weeklyCompanionSummary(missing, language, now);
      assert.match(empty, language === 'en' ? /No food recorded/ : /近 7 天/);
      assert.doesNotMatch(empty, /Warm soup|undefined|null|NaN/);
      assert.doesNotMatch(empty, forbidden);
      assert.equal(empty.match(/[.!?。！？]/g).length, 1);
    }
  }
});

test('P2-C 本周陪伴小结：卡片标题完整双语，内容使用安全文本节点和固定时钟', () => {
  const now = new Date(2026, 10, 5, 12).getTime();
  const data = { recent: [{ at: now }], favorites: [{ name: '<img src=x onerror=alert(1)>' }] };
  for (const [language, title] of [['zh', '这几天的餐桌'], ['zh-Hant', '這幾天的餐桌'], ['en', 'At the table']]) {
    const card = weeklySummaryCard(data, language, now);
    assert.equal(card.tagName, 'SECTION');
    assert.equal(card.className, 'feast-weekly-summary');
    assert.equal(card.querySelector('h3').textContent, title);
    assert.equal(card.querySelector('p').textContent, weeklyCompanionSummary(data, language, now));
    assert.match(card.querySelector('p').textContent, /<img src=x/);
    assert.equal(card.querySelectorAll('img,script').length, 0);
    assert.doesNotMatch(weeklySummaryCard(undefined, language, now).textContent, /undefined|null|NaN/);
  }
});

test('吃过什么先显示统计和日历入口，再显示本周小结，刷新保留展开状态并兼容空记录', async () => {
  const clock = { now: new Date(2026, 10, 5, 12).getTime() };
  fakeClock(clock);
  for (const [language, title] of [['zh', '这几天的餐桌'], ['zh-Hant', '這幾天的餐桌'], ['en', 'At the table']]) {
    const meals = [{ at: clock.now, by: 'owner', bite: true }, { at: clock.now - 1, by: 'self' }];
    let response = {
      total: 2, today: 2, known: 1,
      recent: Array.from({ length: 8 }, () => ({ at: clock.now, name: 'Soup', by: 'owner' })),
      heatmapDays: [{ count: 2, meals, notes: [] }],
      favorites: [{ id: 'soup', name: 'Warm soup', count: 2 }], balance: { status: '均衡' },
    };
    const setup = await mountPanels({ language, clock, invokeHook: async (call, next) => {
      if (call.panelId === 'history' && call.method === 'list') return response;
      return next();
    } });
    const root = await setup.mount('history');
    const card = () => root.querySelector('.feast-weekly-summary');
    const history = root.querySelector('.feast-history');
    const archive = history.querySelector('.feast-history-archive');
    assert.equal(history.children[0], archive);
    assert.equal(history.children[1], card());
    assert.equal(archive.open, false);
    assert.equal(archive.querySelector('summary').querySelectorAll('.feast-stat-v').length, 3);
    assert.equal(history.querySelectorAll('.feast-history-stats').length, 1);
    archive.open = true;
    assert.equal(card().querySelector('h3').textContent, title);
    assert.match(card().textContent, language === 'en' ? /1 meal and 1 bite/ : /1 餐，另[尝嘗]了 1 口/);
    assert.match(card().textContent, /Warm soup/);
    assert.ok(root.querySelector('style').textContent.includes(INSIGHT_CSS));
    const refresh = root.querySelector('.feast-history-tools').querySelector('button');
    response = { total: 1, today: 1, recent: [{ at: clock.now, name: 'Soup', bite: true }] };
    refresh.click();
    await waitFor(() => card().querySelector('p').textContent === weeklyCompanionSummary(response, language, clock.now) && !refresh.disabled, '老响应退回 recent');
    assert.equal(history.children[0].open, true);
    assert.deepEqual(root.texts('feast-stat-v'), ['1', '1', '0']);
    assert.match(card().textContent, language === 'en' ? /1 bite/ : /[尝嘗]了 1 口/);
    assert.doesNotMatch(card().textContent, /meal|同桌|一起吃/);
    response = { total: 0, today: 0, recent: [] };
    refresh.click();
    await waitFor(() => !card() && !refresh.disabled, '老响应温和空态');
    assert.ok(root.querySelector('.feast-history-steps'));
    assert.equal(root.querySelector('.feast-history-stats'), null);
    assert.equal(root.querySelector('.feast-history-status').classList.contains('is-bad'), false);
    assert.ok(setup.invocations.every((call) => ['list', 'viewState'].includes(call.method)));
  }
});

test('P2-C 本周陪伴小结 CSS：沿用洞察卡主题变量、边框和自动换行', () => {
  assert.match(INSIGHT_CSS, /\.feast-history-insights,\.feast-weekly-summary\{[^}]*color:var\(--foreground\)[^}]*background:color-mix\([^}]*var\(--surface\)[^}]*border:1px solid[^}]*var\(--border\)[^}]*overflow-wrap:anywhere/);
  assert.match(INSIGHT_CSS, /\.feast-weekly-summary p\{margin:6px 0 0\}/);
});

test('此刻氛围 RPC：仅返回有效天气快照，缺失或失败返回 null，未知天气文案为空', async () => {
  const cases = [
    [{ weatherEnabled: false, weatherCity: '杭州' }, null],
    [{ weatherEnabled: true, weatherCity: '' }, null],
    [{ weatherEnabled: true, weatherCity: '杭州' }, null, null],
    [{ weatherEnabled: true, weatherCity: '杭州' }, { kind: 'rain', text: '杭州 小雨 18°C' }, 61],
    [{ weatherEnabled: true, weatherCity: '杭州' }, { kind: 'mild', text: '' }, 999],
  ];
  for (const [cfg, expected, code] of cases) {
    let fetchCalls = 0;
    const setup = await mountPanels({ cfg, weatherFetch: async (url) => {
      fetchCalls += 1;
      if (code === null) throw new Error('天气接口不可用');
      assert.notEqual(code, undefined, '未启用或城市为空时不应请求天气');
      return { ok: true, json: async () => String(url).includes('/v1/search')
        ? { results: [{ name: '杭州', latitude: 30.25, longitude: 120.17 }] }
        : { current: { weather_code: code, temperature_2m: 18.4, is_day: 1 } } };
    } });
    const result = await setup.decl.invoke('today', 'list', []);
    assert.deepEqual(result.weather, expected);
    assert.equal(fetchCalls, code === undefined ? 0 : code === null ? 1 : 2);
    assert.equal(result.date, '2026-11-05');
    assert.equal(result.nowMinute, 725);
    assert.ok(result.rhythm.phase);
    assert.ok(Array.isArray(result.actual));
  }
});

test('此刻氛围 Today：双语渲染全部昼夜与天气属性，天气小标使用安全文本', async () => {
  const phases = ['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night', 'lateNight'];
  const kinds = ['clear', 'hot', 'cold', 'rain', 'snow', 'muggy', 'cloudy'];
  const weatherText = '<b>窗外小雨</b> 18°C';
  for (const language of ['zh', 'en']) {
    let phase, kind;
    const setup = await mountPanels({ language, todayList: (base) => ({
      ...base, rhythm: { ...base.rhythm, phase }, weather: { kind, text: weatherText },
    }) });
    for (const index of phases.keys()) {
      phase = phases[index]; kind = kinds[index];
      const root = await setup.mount('today');
      const cards = root.querySelectorAll('.feast-today-identity,.feast-current-plan');
      assert.equal(cards.length, 2);
      for (const card of cards) {
        assert.equal(card.getAttribute('data-phase'), phase);
        assert.equal(card.getAttribute('data-weather'), kind);
      }
      const pill = root.querySelector('.feast-weather-pill');
      assert.equal(pill.textContent, weatherText);
      assert.equal(pill.tagName, 'SPAN');
      assert.equal(pill.querySelector('b'), null);
      assert.ok(root.querySelector('.feast-today-top').contains(pill));
      assert.equal(root.querySelector('.feast-today-top').querySelector('button'), null);
      assert.equal(root.querySelectorAll('.feast-work-toggle').length, 1);
      const toggle = root.querySelector('.feast-management').querySelector('.feast-work-toggle');
      assert.equal(toggle.getAttribute('role'), 'switch');
      assert.equal(toggle.getAttribute('aria-label'), language === 'zh' ? '长期工作排程' : 'Ongoing work schedule');
      assert.ok(root.querySelector('style').textContent.includes(VISUAL_CSS));
    }
  }
});

test('此刻氛围 Today：无天气、空文案及缺失或非法 phase 安全省略', async () => {
  let rhythm, weather;
  const setup = await mountPanels({ todayList: (base) => ({ ...base, rhythm, weather }) });
  for (const missingWeather of [undefined, null, {}, { kind: '', text: '' }, { kind: '  ', text: '  ' }]) {
    rhythm = undefined; weather = missingWeather;
    const root = await setup.mount('today');
    for (const card of root.querySelectorAll('.feast-today-identity,.feast-current-plan')) {
      assert.equal(card.getAttribute('data-phase'), null);
      assert.equal(card.getAttribute('data-weather'), null);
    }
    assert.equal(root.querySelector('.feast-weather-pill'), null);
  }
  for (const missingPhase of [undefined, null, '', 'invalid', {}, 0]) {
    rhythm = { phase: missingPhase }; weather = { kind: 'rain', text: '  ' };
    const root = await setup.mount('today');
    for (const card of root.querySelectorAll('.feast-today-identity,.feast-current-plan')) {
      assert.equal(card.getAttribute('data-phase'), null);
      assert.equal(card.getAttribute('data-weather'), 'rain');
    }
    assert.equal(root.querySelector('.feast-weather-pill'), null);
  }
  rhythm = { phase: 'noon' }; weather = null;
  const root = await setup.mount('today');
  for (const card of root.querySelectorAll('.feast-today-identity,.feast-current-plan')) {
    assert.equal(card.getAttribute('data-phase'), 'noon');
    assert.equal(card.getAttribute('data-weather'), null);
  }
});

test('此刻氛围 Today：局部刷新独立同步昼夜、天气及小标，保留草稿焦点与滚动', async () => {
  for (const language of ['zh', 'en']) {
    let phase = 'morning', weather = { kind: 'clear', text: '晴 20°C' }, nowMinute = 725;
    const setup = await mountPanels({ language, todayList: (base) => ({
      ...base, nowMinute, rhythm: { ...base.rhythm, phase }, weather,
    }) });
    const root = await setup.mount('today');
    const identity = root.querySelector('.feast-today-identity');
    const current = root.querySelector('.feast-current-plan');
    const header = root.querySelector('.feast-today-top');
    const navigation = root.querySelector('.feast-date-navigation');
    const input = root.querySelector('.feast-activity');
    setInput(input, '保留未提交的心情'); input.focus(); input.setSelectionRange(2, 5);
    root.scrollTop = 137;
    const ticker = setup.intervals.find((timer) => timer.ms === 60_000 && !timer.disposed);
    const refreshUntil = async (check, description) => { ticker.fn(); await waitFor(check, description); };
    const cardsMatch = (expectedPhase, expectedKind) => root.querySelectorAll('.feast-today-identity,.feast-current-plan')
      .every((card) => card.getAttribute('data-phase') === expectedPhase && card.getAttribute('data-weather') === expectedKind);

    phase = 'night';
    await refreshUntil(() => cardsMatch('night', 'clear'), '仅昼夜变化同步');
    assert.equal(root.querySelector('.feast-current-plan'), current);
    weather = { ...weather, kind: 'rain' };
    await refreshUntil(() => cardsMatch('night', 'rain'), '仅天气类型变化同步');
    assert.equal(root.querySelector('.feast-current-plan'), current);
    assert.equal(root.querySelector('.feast-today-top'), header);
    weather = { ...weather, text: '小雨 18°C' };
    await refreshUntil(() => root.querySelector('.feast-weather-pill')?.textContent === '小雨 18°C', '仅天气文案变化同步');
    nowMinute += 1;
    await refreshUntil(() => root.querySelector('.feast-current-plan') !== current, '此刻卡局部替换');
    assert.ok(cardsMatch('night', 'rain'));
    phase = undefined; weather = null;
    await refreshUntil(() => cardsMatch(null, null) && !root.querySelector('.feast-weather-pill'), '移除旧天气与昼夜属性');
    phase = 'dawn'; weather = { kind: 'snow', text: '雪 0°C' };
    await refreshUntil(() => cardsMatch('dawn', 'snow') && root.querySelector('.feast-weather-pill')?.textContent === '雪 0°C', '恢复天气小标与属性');

    assert.equal(root.querySelector('.feast-today-identity'), identity);
    assert.equal(root.querySelector('.feast-date-navigation'), navigation);
    assert.equal(root.querySelectorAll('.feast-weather-pill').length, 1);
    assert.equal(root.querySelector('.feast-activity'), input);
    assert.equal(document.activeElement, input);
    assert.equal(input.value, '保留未提交的心情');
    assert.equal(input.selectionStart, 2);
    assert.equal(input.selectionEnd, 5);
    assert.equal(root.scrollTop, 137);
  }
});

test('此刻氛围 CSS：主题变量、5%–10% 渐变微光与静态减弱动画保护', () => {
  const scope = '.feast :is(.feast-today-identity,.feast-current-plan)';
  const ruleFor = (selector) => {
    const rule = VISUAL_CSS.split(selector + '{')[1]?.split('}')[0];
    assert.ok(rule, `缺少氛围规则：${selector}`);
    return rule;
  };
  for (const [attribute, values] of [
    ['phase', ['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night', 'lateNight']],
    ['weather', ['clear', 'hot', 'cold', 'rain', 'snow', 'muggy', 'cloudy']],
  ]) {
    for (const value of values) {
      const rule = ruleFor(`${scope}[data-${attribute}="${value}"]`);
      assert.match(rule, new RegExp(`--fe-${attribute}-tone:var\\(--fe-[a-z]+\\)`));
      assert.match(rule, new RegExp(`--fe-${attribute}-strength:(?:[5-9]|10)%`));
    }
  }
  const ambient = ruleFor(scope + ':is([data-phase],[data-weather])');
  assert.match(ambient, /color:var\(--fe-ink\)/);
  assert.match(ambient, /background:linear-gradient\(/);
  assert.match(ambient, /color-mix\(in srgb,var\(--fe-phase-tone\) var\(--fe-phase-strength\),var\(--fe-card\)\)/);
  assert.match(ambient, /color-mix\(in srgb,var\(--fe-weather-tone\) var\(--fe-weather-strength\),var\(--fe-card\)\)/);
  assert.match(ambient, /box-shadow:inset .*color-mix\(in srgb,var\(--fe-phase-tone\) 8%,transparent\)/);
  assert.match(ambient, /color-mix\(in srgb,var\(--fe-weather-tone\) 6%,transparent\)/);
  assert.match(ambient, /animation:feast-atmosphere 32s/);
  assert.doesNotMatch(ambient, /opacity:|filter:|transform:/);
  assert.match(ruleFor('.feast-weather-pill'), /color:var\(--fe-ink\)/);
  assert.ok(VISUAL_CSS.includes('@media(prefers-reduced-motion:reduce){' + scope + ':is([data-phase],[data-weather]){animation:none;transition:none;background-position:50% 50%}}'));
  assert.doesNotMatch(VISUAL_CSS, /#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test('视觉美化 Today：24h 分段、双语游标与状态徽章，走表保留输入及焦点', async () => {
  for (const language of ['zh', 'en']) {
    const items = [
      { start: '00:00', end: '06:00', activity: '睡觉', category: 'sleep' },
      { start: '06:00', end: '09:00', activity: '出门', category: 'commute' },
      { start: '09:00', end: '12:00', activity: '<工作>', category: 'work' },
      { start: '12:00', end: '13:00', activity: '午饭', category: 'meal' },
      { start: '13:00', end: '24:00', activity: '自己的时间', displayCategory: 'personal' },
      { start: '25:00', end: '26:00', activity: '坏时间' },
      { start: '14:00', end: '13:00', activity: '倒序' },
    ];
    let minute = 720;
    const setup = await mountPanels({ language, todayList: (base) => ({ ...base, nowMinute: minute, nowHm: '', nowItem: null, today: { ...base.today, items } }) });
    const root = await setup.mount('today');
    const ribbon = root.querySelector('.feast-daylight');
    assert.ok(root.querySelector('.feast-timeline-card').contains(ribbon));
    assert.match(ribbon.getAttribute('aria-label'), /00:00–24:00/);
    const segments = ribbon.querySelectorAll('.feast-daylight-segment');
    assert.deepEqual(segments.map((segment) => segment.dataset.category), ['sleep', 'commute', 'work', 'meal', 'personal']);
    assert.equal(segments[0].style.width, '25%');
    assert.equal(segments[2].title, '09:00–12:00 <工作>');
    assert.equal(root.querySelector('.feast-daylight-now').style.left, '50%');
    assert.match(root.querySelector('.feast-daylight-now').getAttribute('aria-label'), language === 'zh' ? /此刻/ : /Right now/);
    assert.equal(root.querySelector('.feast-current-badge').dataset.kind, 'cup');
    assert.equal(root.querySelector('.feast-current-badge').namespaceURI, 'http://www.w3.org/2000/svg');
    const input = root.querySelector('.feast-activity');
    setInput(input, '保留这段草稿');
    input.focus();
    root.scrollTop = 137;
    minute = 1080;
    setup.intervals.find((timer) => timer.ms === 60_000).fn();
    await waitFor(() => root.querySelector('.feast-daylight-now').style.left === '75%', '昼夜游标更新');
    assert.equal(root.querySelector('.feast-current-badge').dataset.kind, 'moon');
    assert.equal(document.activeElement, input);
    assert.equal(input.value, '保留这段草稿');
    assert.equal(root.scrollTop, 137);
    const previous = root.querySelector('[aria-label="' + (language === 'zh' ? '上一天' : 'Previous day') + '"]');
    previous.click();
    await waitFor(() => root.querySelector('.feast-seen'), '查看往期');
    assert.equal(root.querySelector('.feast-daylight-now'), null);
  }
});

test('手账时间轴 Today：双语实际流保留时间、分类和文本，空记录省略流且计划结构稳定', async () => {
  for (const language of ['zh', 'en']) {
    let actual = [
      { hm: '08:15', kind: 'activity', text: '<窗边读书>', note: '翻到第三章' },
      { hm: '12:00', kind: 'meal', text: '慢慢吃午饭' },
    ];
    const setup = await mountPanels({ language, todayList: (base) => ({ ...base, actual }) });
    let root = await setup.mount('today');
    const journal = root.querySelector('[data-ux-island="actual-list"]');
    assert.ok(journal.classList.contains('feast-journal'));
    const stream = journal.querySelector('.feast-actual-stream');
    assert.deepEqual(stream.children.map((row) => row.className), ['feast-actual-row', 'feast-actual-row']);
    assert.deepEqual(stream.children.map((row) => row.children.map((node) => node.className)), [
      ['feast-item-t', 'feast-category', 'feast-item-n'],
      ['feast-item-t', 'feast-category', 'feast-item-n'],
    ]);
    assert.deepEqual(stream.children.map((row) => row.querySelector('.feast-item-t').textContent), ['08:15', '12:00']);
    assert.deepEqual(stream.children.map((row) => row.querySelector('.feast-category').textContent), language === 'zh'
      ? ['活动', '餐食'] : ['Activity', 'Meal']);
    assert.equal(stream.children[0].querySelector('.feast-item-n').textContent, '<窗边读书> · 翻到第三章');
    assert.equal(stream.querySelector('input'), null);
    assert.equal(stream.querySelector('button'), null);
    assert.equal(stream.querySelector('b'), null);
    assert.equal(journal.children.at(-1).className, 'feast-note');
    assert.equal(stream.contains(journal.children.at(-1)), false);
    const timeline = root.querySelector('[data-ux-island="timeline"]').querySelector('.feast-tl');
    assert.ok(timeline.children.length > 0);
    for (const row of timeline.children) {
      assert.ok(row.classList.contains('feast-tl-row'));
      assert.equal(row.querySelector('.feast-tl-dot').getAttribute('aria-hidden'), 'true');
      assert.ok(row.querySelector('.feast-tl-t'));
      assert.ok(row.querySelector('.feast-tl-n').querySelector('.feast-tl-a'));
      assert.equal(row.getAttribute('role'), 'button');
      assert.equal(row.tabIndex, 0);
    }
    actual = [];
    root = await setup.mount('today');
    assert.equal(root.querySelector('.feast-actual-stream'), null);
    assert.ok(root.querySelector('[data-ux-island="actual-list"]').querySelector('.feast-empty'));
  }
});

test('手账时间轴 Today：走表仅替换实际岛并同步时段，保留草稿、选区、滚动和键盘填表', async () => {
  const items = [
    { start: '00:00', end: '12:00', activity: '上午读书', displayCategory: 'personal' },
    { start: '12:00', end: '13:00', activity: '午饭', displayCategory: 'meal' },
    { start: '13:00', end: '24:00', activity: '下午散步', displayCategory: 'personal' },
  ];
  let minute = 725, actual = [{ hm: '08:15', kind: 'activity', text: '窗边读书' }];
  const setup = await mountPanels({ todayList: (base) => ({ ...base, nowMinute: minute, actual,
    today: { ...base.today, items }, mealSlots: ['12:00'], eatenToday: [],
  }) });
  const root = await setup.mount('today');
  expandTimeline(root);
  const timeline = root.querySelector('[data-ux-island="timeline"]');
  const rows = timeline.querySelector('.feast-tl').children;
  assert.ok(rows[0].classList.contains('is-past'));
  assert.ok(rows[1].classList.contains('is-now'));
  assert.equal(rows[1].getAttribute('data-category'), 'meal');
  assert.match(rows[1].querySelector('.feast-meal').textContent, /12:00/);
  for (const key of ['Enter', ' ']) {
    rows[1].fire('keydown', { key });
    const form = changeFormOf(root);
    assert.deepEqual(form.querySelectorAll('input').map((input) => input.value), ['12:00', '13:00', '午饭']);
    assert.equal(document.activeElement, form.querySelector('.feast-activity'));
  }
  const form = changeFormOf(root);
  const input = form.querySelector('.feast-activity');
  setInput(input, '保留手账草稿'); input.focus(); input.setSelectionRange(2, 5);
  root.scrollTop = 149;
  const journal = root.querySelector('[data-ux-island="actual-list"]');
  const current = root.querySelector('.feast-current-plan');
  actual = [...actual, { hm: '12:00', kind: 'meal', text: '吃过午饭' }]; minute = 790;
  const ticker = setup.intervals.find((timer) => timer.ms === 60_000 && !timer.disposed);
  ticker.fn();
  await waitFor(() => root.querySelector('.feast-actual-stream')?.children.length === 2
    && root.querySelector('.feast-current-plan') !== current, '实际流与此刻局部刷新');
  assert.notEqual(root.querySelector('[data-ux-island="actual-list"]'), journal);
  assert.equal(root.querySelector('[data-ux-island="timeline"]'), timeline);
  assert.equal(timeline.querySelector('.feast-tl').children[1], rows[1]);
  assert.ok(rows[1].classList.contains('is-past'));
  assert.ok(!rows[1].classList.contains('is-now'));
  assert.ok(rows[2].classList.contains('is-now'));
  assert.equal(timeline.querySelector('.feast-timeline-toggle').getAttribute('aria-expanded'), 'true');
  assert.equal(changeFormOf(root), form);
  assert.equal(document.activeElement, input);
  assert.equal(input.value, '保留手账草稿');
  assert.deepEqual([input.selectionStart, input.selectionEnd, root.scrollTop], [2, 5, 149]);
  assert.equal(setup.invocations.some((call) => ['adjust', 'feed', 'thread', 'journal'].includes(call.method)), false);
  rows[2].fire('keydown', { key: 'Enter' });
  assert.equal(input.value, '下午散步');
  assert.equal(document.activeElement, input);
});

test('手账时间轴 CSS：共用虚线和圆印、温和层级、主题变量及原生勾选触控与静态保护', () => {
  const ruleFor = (selector) => {
    const rule = VISUAL_CSS.split(selector + '{')[1]?.split('}')[0];
    assert.ok(rule, `缺少手账规则：${selector}`);
    return rule;
  };
  const rail = ruleFor('.feast .feast-tl-row::before,.feast .feast-actual-row::after');
  assert.match(rail, /position:absolute;left:11px;top:0;bottom:0;width:0/);
  assert.match(rail, /border-left:1px dashed var\(--fe-journal-line\)/);
  assert.match(rail, /pointer-events:none/);
  assert.match(ruleFor('.feast .feast-tl-row:first-child::before,.feast .feast-actual-row:first-child::after'), /top:21px/);
  assert.match(ruleFor('.feast .feast-tl-row:last-child::before,.feast .feast-actual-row:last-child::after'), /bottom:calc\(100% - 21px\)/);
  assert.match(ruleFor('.feast .feast-tl-row:only-child::before,.feast .feast-actual-row:only-child::after'), /display:none/);
  const stamp = ruleFor('.feast .feast-actual-row::before');
  assert.match(stamp, /left:7.5px;top:17px;width:8px;height:8px/);
  assert.match(stamp, /border-radius:50%;background:var\(--fe-card\)/);
  assert.match(stamp, /pointer-events:none/);
  assert.match(ruleFor('.feast .feast-tl-row.is-past .feast-tl-a'), /color:color-mix\(in srgb,var\(--fe-ink\) 78%,var\(--fe-dim\)\)/);
  assert.doesNotMatch(ruleFor('.feast .feast-tl-row.is-past .feast-tl-a'), /opacity:/);
  assert.match(ruleFor('.feast .feast-tl-row.is-now'), /var\(--fe-accent\) 7%,var\(--fe-card\)/);
  assert.match(ruleFor('.feast :is(.feast-tl-row,.feast-actual-row)>:is(.feast-meal,.feast-category)'), /align-items:center;align-self:baseline;flex:0 1 auto;min-width:0;max-width:100%/);
  assert.match(VISUAL_CSS, /@media\(max-width:480px\)\{[^@]*flex-basis:100%;width:auto;min-width:0/);
  const checkbox = '.feast .feast-actual-row>input[type="checkbox"]';
  assert.ok(CSS.includes(checkbox + '{appearance:auto;-webkit-appearance:auto;flex:none;'));
  for (const media of ['max-width:480px', 'pointer:coarse']) {
    const rules = VISUAL_CSS.split(`@media(${media}){`)[1]?.split('@media')[0];
    assert.ok(rules?.includes(checkbox + '{min-width:44px;min-height:44px;width:44px;height:44px}'));
  }
  assert.match(CSS, /\.feast-tl-row\[role="button"\]:focus-visible[^}]*outline:2px solid var\(--fe-accent\)/);
  assert.ok(VISUAL_CSS.includes('@media(prefers-reduced-motion:reduce){.feast-tl-row.is-now .feast-tl-dot::after{animation:none;transition:none;transform:none;opacity:.18}}'));
  assert.doesNotMatch(VISUAL_CSS, /#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test('视觉美化 Today：空日程省略昼夜条，缺当前时间不画游标，坏分段安全跳过', async () => {
  let items = [];
  const setup = await mountPanels({ todayList: (base) => ({ ...base, nowMinute: null, nowHm: '', nowItem: null, today: { ...base.today, items } }) });
  let root = await setup.mount('today');
  assert.equal(root.querySelector('.feast-daylight'), null);
  assert.equal(root.querySelector('.feast-current-badge'), null);
  items = [{ start: 'bad', end: '24:00', activity: '无效时间' }];
  root = await setup.mount('today');
  assert.equal(root.querySelector('.feast-daylight'), null);
  items = [{ start: '06:00', end: '24:00', activity: '休息' }];
  root = await setup.mount('today');
  assert.ok(root.querySelector('.feast-daylight'));
  assert.equal(root.querySelector('.feast-daylight-now'), null);
  assert.equal(root.querySelector('.feast-daylight-segment').getAttribute('data-category'), null);
  assert.equal(root.querySelector('.feast-current-badge'), null);
});

test('视觉美化 History：14 个原生按钮、三档次数、跨月边界与 recent 双语兜底', async () => {
  const heatmapDays = 14;
  const clock = { now: new Date(2026, 10, 5, 12).getTime() };
  fakeClock(clock);
  for (const language of ['zh', 'en']) {
    let recent = [0, 0, 0, 1, 13, 14].map((days, index) => ({ id: String(index), name: '饭', at: new Date(2026, 10, 5 - days, 8).getTime() }));
    recent.push({ id: 'bad', at: 'invalid' }, { id: 'future', at: clock.now + 60_000 });
    const setup = await mountPanels({ language, clock, invokeHook: async (call, next) => {
      const result = await next();
      return call.panelId === 'history' && call.method === 'list' ? { ...result, recent, heatmapDays: undefined, heatmapTimezone: undefined } : result;
    } });
    let root = await setup.mount('history');
    const heat = root.querySelector('.feast-heatmap');
    assert.equal(heat.tagName, 'DIV');
    assert.equal(heat.getAttribute('role'), 'group');
    assert.ok(heat.getAttribute('aria-label'));
    assert.equal(heat.querySelectorAll('svg,rect').length, 0);
    const cells = heat.querySelectorAll('button.feast-heat-cell');
    assert.ok(cells.every((cell) => cell.type === 'button' && cell.getAttribute('aria-pressed') === 'false'));
    assert.equal(cells.length, heatmapDays);
    assert.equal(cells[0].dataset.date, '2026-10-23');
    assert.equal(cells[0].dataset.level, '1');
    assert.equal(cells[1].dataset.level, '0');
    assert.equal(cells[12].dataset.count, '1');
    assert.equal(cells[13].dataset.count, '3');
    assert.equal(cells[13].dataset.level, '2');
    assert.match(cells[13].title, language === 'zh' ? /2026-11-05 · 3 条记录/ : /2026-11-05 · 3 records/);
    assert.equal(cells[13].getAttribute('aria-label'), cells[13].title);
    cells[13].click();
    assert.equal(root.querySelector('.feast-heatmap-detail').querySelectorAll('li').length, 1);
    assert.equal(root.querySelector('.feast-heatmap-detail').querySelectorAll('.feast-meal-dish').length, 3);
    assert.match(root.querySelector('.feast-chart-legend').textContent, language === 'zh' ? /0 条.*1–2 条.*3\+ 条/ : /0 records.*1–2 records.*3\+ records/);
    recent = [];
    root = await setup.mount('history');
    assert.equal(root.querySelector('.feast-heatmap').querySelectorAll('button').length, heatmapDays);
    assert.ok(root.querySelectorAll('.feast-heat-cell').every((cell) => cell.dataset.level === '0'));
    assert.equal(root.querySelector('.feast-radar-recent'), null);
    assert.equal(root.querySelector('.feast-history-status').classList.contains('is-bad'), false);
  }
});

test('History 当日食记：聚合优先、双语点击和键盘切换、原话安全显示与刷新保留或重置', async () => {
  const clock = { now: Date.parse('2026-11-05T04:00:00Z') };
  fakeClock(clock);
  for (const language of ['zh', 'en']) {
    let heatmapDays = Array.from({ length: 14 }, (_, index) => ({
      date: new Date(Date.UTC(2026, 9, 23 + index)).toISOString().slice(0, 10), count: 0, meals: [], notes: [],
    }));
    const meal = { id: 'dish', name: '<img src=x onerror=alert(1)>', at: Date.parse('2026-11-04T16:30:00Z'), by: 'owner', bite: true, miss: false };
    heatmapDays[13] = { date: '2026-11-05', count: 2, meals: [meal, { ...meal, id: 'self', name: 'Soup', by: 'self', bite: false }],
      notes: [{ id: 'dish', name: meal.name, at: meal.at, liked: true, note: '<script>原样保留</script>\n第二行' }] };
    heatmapDays[12].notes = [{ id: 'note-only', name: 'Tea', at: clock.now - 86400000, liked: null, note: 'A quiet moment.' }];
    const setup = await mountPanels({ language, clock, invokeHook: async (call, next) => {
      const result = await next();
      return call.panelId === 'history' && call.method === 'list'
        ? { ...result, recent: [], heatmapDays, heatmapTimezone: 'Asia/Shanghai' } : result;
    } });
    const root = await setup.mount('history');
    const cell = (date) => root.querySelector(`button[data-date="${date}"]`);
    const detail = () => root.querySelector('.feast-heatmap-detail');
    const refresh = () => root.findByText(language === 'zh' ? '刷新记录' : 'Refresh records');
    assert.equal(detail().hidden, true);
    assert.equal(cell('2026-11-05').dataset.count, '2');
    cell('2026-11-05').click();
    assert.equal(cell('2026-11-05').getAttribute('aria-pressed'), 'true');
    assert.equal(detail().hidden, false);
    assert.match(detail().textContent, /2026-11-05/);
    assert.equal(detail().querySelector('time').textContent, '00:30');
    assert.equal(detail().querySelectorAll('li').length, 2);
    assert.match(detail().textContent, language === 'zh' ? /你端的.*共餐.*她自己选的.*她的感受/s : /Served by you.*Together.*Chosen by her.*Her thoughts/s);
    assert.equal(detail().querySelector('blockquote').textContent, '<script>原样保留</script>\n第二行');
    assert.equal(detail().querySelectorAll('img,script').length, 0);
    cell('2026-11-05').click();
    assert.equal(detail().hidden, true);
    assert.equal(cell('2026-11-05').getAttribute('aria-pressed'), 'false');
    cell('2026-11-05').focus();
    cell('2026-11-05').fire('keydown', { key: 'Enter' });
    assert.equal(detail().hidden, false);
    assert.equal(document.activeElement, cell('2026-11-05'));
    cell('2026-11-05').fire('keydown', { key: 'Enter', repeat: true });
    assert.equal(detail().hidden, false);
    cell('2026-11-05').fire('keydown', { key: ' ' });
    assert.equal(detail().hidden, true);
    cell('2026-10-23').focus();
    cell('2026-10-23').fire('keydown', { key: ' ' });
    assert.equal(detail().hidden, false);
    assert.equal(cell('2026-10-23').getAttribute('aria-pressed'), 'true');
    assert.match(detail().textContent, language === 'zh' ? /留一页空白也很好/ : /fine to leave a little space/);
    if (language === 'en') assert.doesNotMatch(detail().textContent, /[\u4e00-\u9fff]/);
    cell('2026-11-04').click();
    assert.equal(cell('2026-10-23').getAttribute('aria-pressed'), 'false');
    assert.match(detail().textContent, /A quiet moment/);
    assert.equal(detail().querySelectorAll('li').length, 0);
    cell('2026-11-05').click();
    heatmapDays[13].notes[0].note = 'Updated memory';
    refresh().click();
    await waitFor(() => detail().textContent.includes('Updated memory') && !refresh().disabled, '刷新仍展开同一天且显示新感受');
    assert.equal(cell('2026-11-05').getAttribute('aria-pressed'), 'true');
    cell('2026-10-23').click();
    heatmapDays = [...heatmapDays.slice(1), { date: '2026-11-06', count: 0, meals: [], notes: [] }];
    refresh().click();
    await waitFor(() => cell('2026-11-06') && !refresh().disabled, '跨日刷新移出窗口');
    assert.equal(detail().hidden, true);
    assert.ok(root.querySelectorAll('.feast-heat-cell').every((button) => button.getAttribute('aria-pressed') === 'false'));
    assert.ok(setup.invocations.filter((call) => call.panelId === 'history').every((call) => ['list', 'viewState'].includes(call.method)));
  }
});

test('视觉美化 History：七天内两条完整口味才叠加虚线，缺值与旧记录退回单层', async () => {
  const clock = { now: new Date(2026, 10, 5, 12).getTime() };
  fakeClock(clock);
  const taste = Object.fromEntries(['辣', '麻', '咸', '鲜', '甜', '酸', '苦', '油', '香'].map((axis) => [axis, 50]));
  for (const language of ['zh', 'en']) {
    const recentEntry = { id: 'recent', name: '饭', at: new Date(2026, 9, 30, 0).getTime(), taste };
    const currentEntry = { ...recentEntry, id: 'current', at: clock.now, taste: { ...taste, 辣: 100 } };
    let recent = [recentEntry, currentEntry, { ...recentEntry, at: new Date(2026, 9, 29, 23, 59).getTime(), taste: { ...taste, 辣: 0 } }];
    const setup = await mountPanels({ language, clock, invokeHook: async (call, next) => {
      const result = await next();
      return call.panelId === 'history' && call.method === 'list' ? { ...result, total: recent.length, recent, profile: { avg: taste } } : result;
    } });
    let root = await setup.mount('history');
    const radar = root.querySelector('.feast-radar');
    const original = radar.querySelector('.feast-radar-area').getAttribute('points');
    assert.equal(radar.querySelector('.feast-radar-recent').getAttribute('points').split(' ').length, 9);
    assert.equal(radar.querySelector('.feast-radar-recent').getAttribute('points').split(' ')[0], '160,70');
    assert.match(root.querySelector('.feast-radar-legend').textContent, language === 'zh' ? /累计口味.*近 7 天口味/ : /Overall taste.*Last 7 days/);
    assert.match(radar.getAttribute('aria-label'), language === 'zh' ? /对比/ : /compared/);
    for (const records of [[currentEntry], [{ ...recentEntry, taste: undefined }, currentEntry], [{ ...recentEntry, taste: { 辣: 30 } }, currentEntry], [{ ...recentEntry, taste: { ...taste, 辣: Infinity } }, currentEntry], [{ ...recentEntry, at: clock.now + 1 }, currentEntry]]) {
      recent = records;
      root = await setup.mount('history');
      assert.equal(root.querySelector('.feast-radar-recent'), null);
      assert.equal(root.querySelector('.feast-radar-legend'), null);
      assert.equal(root.querySelector('.feast-radar-area').getAttribute('points'), original);
      assert.doesNotMatch(root.querySelector('.feast-radar').textContent, /NaN|undefined|Infinity/);
    }
  }
});

test('视觉美化 Menu：真实主味标签色带，最高 taste 与 flavor 优先，缺数据默认边框', async () => {
  const setup = await mountPanels();
  const root = await setup.mount('menu');
  const items = latestCall(setup.invocations, 'list').result.items;
  for (const card of root.querySelectorAll('.feast-card')) {
    assert.ok(card.classList.contains('feast-flavor-band'));
    assert.equal(card.dataset.flavor, items.find((dish) => dish.id === card.dataset.dishId).tasteTags[0] ?? '');
  }
  const variants = [{ taste: { 辣: 30, 甜: 80 }, flavor: '酸', tasteTags: ['香'] }, { flavor: '酸' }, {}, { taste: { 辣: NaN, 甜: -2 }, flavor: '<script>' }];
  const fallback = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    return call.panelId === 'menu' && call.method === 'list' ? { ...result, items: variants.map((fields, index) => ({ id: String(index), name: '菜', ...fields })) } : result;
  } });
  const fallbackRoot = await fallback.mount('menu');
  assert.deepEqual(fallbackRoot.querySelectorAll('.feast-card').map((card) => card.dataset.flavor), ['甜', '酸', '', '']);
  assert.equal(fallback.invocations.filter((call) => call.method === 'dish').length, 0);
});

test('一起吃饭只显示推荐菜的真实特点，邀请不冒充上菜，缺字段安全回退', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language, invokeHook: async (call, next) => {
      const result = await next();
      if (call.panelId !== 'together' || call.method !== 'suggest') return result;
      return { ...result, items: [{ id: 'sweet', name: '甜点', tasteTags: ['甜'] }, { id: 'cuisine', name: '小菜', cuisine: '<家常>' }, { id: 'plain', name: '一碗饭' }] };
    } });
    const root = await setup.mount('together');
    assert.equal(root.querySelectorAll('.feast-invite-reason').length, 0);
    assert.equal(root.querySelectorAll('.feast-invite-dish').length, 3);
    assert.match(root.querySelector('.feast-invite-dish').textContent, language === 'zh' ? /邀她尝这道/ : /Invite her/);
    assert.match(root.querySelector('.feast-together-preview').textContent, /<家常>/);
    assert.doesNotMatch(root.querySelector('.feast-together-preview').textContent, /undefined|null|NaN|留一个位置|place saved/);
    assert.equal(root.querySelectorAll('.feast-together-dish').length, 3);
    assert.equal(setup.invocations.filter((call) => !['viewState', 'suggest'].includes(call.method)).length, 0);
  }
});

test('视觉美化 CSS：主题变量、2px 色带、虚线对比与呼吸减弱动画保护', async () => {
  const { VISUAL_CSS } = await import('../webui/styles.js');
  assert.doesNotMatch(VISUAL_CSS, /#[0-9a-f]{3,8}\b|rgba?\(/i);
  assert.match(VISUAL_CSS, /border-inline-start:2px solid var\(--fe-line\)/);
  assert.match(VISUAL_CSS, /stroke-dasharray:5 4/);
  assert.match(VISUAL_CSS, /@keyframes feast-breathe/);
  assert.match(VISUAL_CSS, /@media\(prefers-reduced-motion:reduce\).*animation:none/s);
  assert.match(VISUAL_CSS, /overflow-wrap:anywhere/);
});

test('陪伴增强 History：双语记忆卡只展示真实喜欢与原话，真实口味点亮近七天虚线', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  fakeClock(clock);
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language, clock });
    const tools = Object.fromEntries(setup.world.tools().map((tool) => [tool.name, tool.handler]));
    await tools.feast_eat({ dish: 'mapo-tofu' });
    await tools.feast_eat({ dish: 'mapo-tofu' });
    const note = '这一口很香，<b>想再吃一次</b>。';
    await tools.feast_reaction({ action: 'like', note });
    const root = await setup.mount('history');
    const card = root.querySelector('[data-memory-id="mapo-tofu"]');
    assert.ok(card);
    assert.equal(card.querySelector('h3').textContent, lib.byId.get('mapo-tofu').name);
    assert.match(card.querySelector('p').textContent, language === 'zh' ? /吃过 2 次/ : /Eaten 2 times/);
    assert.equal(card.querySelector('blockquote').textContent, note);
    assert.equal(card.querySelector('b'), null);
    assert.ok(root.textContent.includes(language === 'zh' ? '她喜欢过的菜' : 'Dishes she liked'));
    assert.ok(root.querySelector('.feast-radar-recent'));
    await tools.feast_reaction({ action: 'dislike', note: '这次想换换口味' });
    await setup.mount('history');
    assert.equal(root.querySelector('.feast-memory-cards'), null);
    assert.equal(root.querySelector('[data-memory-id="mapo-tofu"]'), null);
    assert.ok(!root.textContent.includes(language === 'zh' ? '她喜欢过的菜' : 'Dishes she liked'));
  }
});

test('陪伴增强 History：没有原话时省略引言，没有新字段的老响应仍正常展示', async () => {
  let oldResponse = false;
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId === 'history' && call.method === 'list') {
      if (oldResponse) { delete result.favorites; return result; }
      return { ...result, favorites: [{ id: 'old-dish', name: '旧时的汤', cuisine: '', count: 1, note: '', at: 1 }] };
    }
    return result;
  } });
  const root = await setup.mount('history');
  assert.equal(root.querySelectorAll('.feast-liked-memory').length, 1);
  assert.equal(root.querySelector('.feast-liked-memory').querySelector('blockquote'), null);
  oldResponse = true;
  await setup.mount('history');
  assert.equal(root.querySelector('.feast-memory-cards'), null);
  assert.doesNotMatch(root.textContent, /undefined|NaN/);
});

test('陪伴增强 Together：中英文快捷语只用于邀请，开桌后写的菜名单独保留', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    const root = await setup.mount('together');
    const labels = language === 'zh' ? ['趁热吃', '刚做好的', '尝一口这个'] : ['Warm & fresh', 'Just made', 'Try a bite'];
    const group = root.querySelector('.feast-note-capsules');
    assert.equal(group.getAttribute('role'), 'group');
    assert.ok(group.getAttribute('aria-label'));
    const input = root.querySelector('.feast-invite-note');
    const before = setup.invocations.length;
    for (const [index, button] of group.querySelectorAll('button').entries()) {
      assert.equal(button.textContent, labels[index]);
      assert.equal(button.type, 'button');
      assert.ok(button.getAttribute('aria-label').includes(labels[index]));
      button.click();
      assert.equal(input.value, labels[index]);
      assert.equal(document.activeElement, input);
    }
    assert.equal(setup.invocations.length, before);
    const edited = `${labels[2]} · 我再盛一点`;
    setInput(input, edited);
    await setup.mount('together');
    assert.equal(root.querySelector('.feast-invite-note').value, edited);
    root.querySelector('.feast-together').querySelector('button.feast-btn-primary').click();
    await waitFor(() => latestCall(setup.invocations, 'invite')?.result
      && !root.querySelector('.feast-invite-note')
      && root.querySelector('.feast-together')?.querySelector('input'), '邀请后可填写自己的菜');
    assert.deepEqual(latestCall(setup.invocations, 'invite').args, [{ note: edited }]);
    const takeInput = root.querySelector('.feast-together').querySelector('input');
    const calls = setup.invocations.length;
    assert.equal(root.querySelector('.feast-note-capsules'), null);
    assert.equal(takeInput.value, '');
    setInput(takeInput, '一碗海鲜面');
    assert.equal(setup.invocations.length, calls);
    await setup.mount('together');
    assert.equal(root.querySelector('.feast-together').querySelector('input').value, '一碗海鲜面');
    const css = root.querySelector('style').textContent;
    assert.match(css, /\.feast \.feast-note-capsules button[^}]*min-width:44px;min-height:44px/);
  }
});

test('陪伴增强 Menu：双语卡片和详情切换心愿单，筛选回读后为空且不记吃、不端菜', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    const root = await setup.mount('menu');
    const entry = root.querySelector('.feast-menu-entry');
    const id = entry.querySelector('.feast-card').getAttribute('data-dish-id');
    const toggle = entry.querySelector('.feast-wishlist-button');
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    assert.ok(toggle.getAttribute('aria-label').includes(lib.byId.get(id).name));
    toggle.click(); toggle.click();
    await waitFor(() => root.querySelector('.feast-menu-entry')?.querySelector('.feast-wishlist-button')?.getAttribute('aria-pressed') === 'true'
      && !root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').disabled, '卡片收藏与回读');
    assert.equal(setup.invocations.filter((call) => call.method === 'wishlist').length, 1);
    assert.deepEqual(latestCall(setup.invocations, 'wishlist').args, [{ dishId: id, wanted: true }]);
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [{}])).wishlist, [id]);
    const filter = () => root.querySelector('[data-menu-control="quick-wishlist"]');
    assert.equal(filter().textContent, language === 'zh' ? '想端清单' : 'Wishlist');
    filter().click();
    await waitFor(() => filter()?.getAttribute('aria-pressed') === 'true'
      && root.querySelectorAll('.feast-card').length === 1, '只看想端清单');
    assert.equal(latestCall(setup.invocations, 'list').args[0].quick, 'wishlist');
    assert.equal(root.querySelector('.feast-card').getAttribute('data-dish-id'), id);
    assert.ok(root.textContent.includes(language === 'zh' ? '下次想端给她' : 'To serve her next time'));
    root.querySelector('.feast-card').click();
    await waitFor(() => root.querySelector('.feast-detail'), '心愿菜详情');
    assert.equal(root.querySelector('.feast-detail').querySelector('.feast-wishlist-button').getAttribute('aria-pressed'), 'true');
    root.querySelector('.feast-detail').querySelector('.feast-wishlist-button').click();
    await waitFor(() => root.querySelector('.feast-detail')?.querySelector('.feast-wishlist-button')?.getAttribute('aria-pressed') === 'false'
      && !root.querySelector('.feast-detail').querySelector('.feast-wishlist-button').disabled, '详情移出并回读');
    root.querySelector('.feast-menu-back').click();
    assert.equal(root.querySelectorAll('.feast-card').length, 0);
    assert.ok(root.querySelector('.feast-empty'));
    assert.equal(filter().getAttribute('aria-pressed'), 'true');
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [{}])).wishlist, []);
    assert.equal((await setup.decl.invoke('history', 'list', [])).total, 0);
    assert.equal((await setup.decl.invoke('menu', 'pending', [])).pending, null);
    assert.equal(setup.invocations.filter((call) => ['feed', 'take', 'bite'].includes(call.method)).length, 0);
    assert.match(root.querySelector('style').textContent, /\.feast \.feast-wishlist-button\{min-width:44px;min-height:44px/);
  }
});

test('陪伴增强 Menu：保存已确认或回执丢失时，回读失败锁定切换，重试只能读取', async () => {
  for (const loseAck of [false, true]) {
    let failRead = false;
    const setup = await mountPanels({ invokeHook: async (call, next) => {
      if (call.panelId === 'menu' && call.method === 'list' && failRead) throw new Error('模拟回读失败');
      const result = await next();
      if (call.panelId === 'menu' && call.method === 'wishlist') {
        failRead = true;
        if (loseAck) throw new Error('已保存但回执丢失');
      }
      return result;
    } });
    const root = await setup.mount('menu');
    const button = root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button');
    const id = button.getAttribute('data-menu-wishlist');
    button.click();
    const feedback = root.querySelector('[data-menu-feedback]');
    await waitFor(() => feedback.querySelector('button') && feedback.getAttribute('role') === 'alert', '回读失败提供重试');
    assert.ok(root.querySelectorAll('.feast-wishlist-button').every((control) => control.disabled));
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [{}])).wishlist, [id]);
    button.click();
    assert.equal(setup.invocations.filter((call) => call.method === 'wishlist').length, 1);
    failRead = false;
    feedback.querySelector('button').click();
    await waitFor(() => root.querySelector('.feast-menu-entry')?.querySelector('.feast-wishlist-button')?.getAttribute('aria-pressed') === 'true'
      && !root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').disabled, '重试只回读并恢复切换');
    assert.equal(setup.invocations.filter((call) => call.method === 'wishlist').length, 1);
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [{}])).wishlist, [id]);
  }
});

test('陪伴增强 Menu：明确拒绝收藏时保留原状，可以重新操作', async () => {
  let rejectWrite = true;
  const setup = await mountPanels({ invokeHook: (call, next) => {
    if (call.panelId === 'menu' && call.method === 'wishlist' && rejectWrite) return { ok: false, message: '这次没有存下，稍后再试。' };
    return next();
  } });
  const root = await setup.mount('menu');
  const button = root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button');
  button.click();
  await waitFor(() => root.querySelector('[data-menu-feedback]').getAttribute('role') === 'alert' && !button.disabled, '明确失败后解除锁定');
  assert.equal(button.getAttribute('aria-pressed'), 'false');
  assert.deepEqual((await setup.decl.invoke('menu', 'list', [{}])).wishlist, []);
  rejectWrite = false;
  button.click();
  await waitFor(() => root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').getAttribute('aria-pressed') === 'true'
    && !root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').disabled, '重新收藏');
});

test('陪伴增强 Menu：写入之前发出的旧列表响应不能覆盖新心愿状态', async () => {
  const gate = deferred();
  let holdList = false;
  let oldResult = null;
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId === 'menu' && call.method === 'list' && holdList) {
      holdList = false;
      oldResult = result;
      return gate.promise;
    }
    return result;
  } });
  const root = await setup.mount('menu');
  holdList = true;
  root.querySelector('[data-menu-control="quick-untried"]').click();
  await waitFor(() => oldResult, '旧列表已取到、延迟返回');
  const id = root.querySelector('.feast-menu-entry').querySelector('.feast-card').getAttribute('data-dish-id');
  root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').click();
  const current = () => root.querySelectorAll('.feast-menu-entry')
    .find((entry) => entry.querySelector('.feast-card').getAttribute('data-dish-id') === id)?.querySelector('.feast-wishlist-button');
  await waitFor(() => current()?.getAttribute('aria-pressed') === 'true' && !current().disabled, '新列表显示已加入');
  assert.deepEqual(oldResult.wishlist, []);
  gate.resolve(oldResult);
  await endTurn();
  assert.equal(current().getAttribute('aria-pressed'), 'true');
  assert.equal(root.querySelector('[data-menu-control="quick-untried"]').getAttribute('aria-pressed'), 'true');
});

test('陪伴增强 Menu：收藏等待或被拒绝期间切换筛选，列表仍按最新选择刷新', async () => {
  const gate = deferred();
  let pending = false;
  const setup = await mountPanels({ invokeHook: (call, next) => {
    if (call.panelId === 'menu' && call.method === 'wishlist') { pending = true; return gate.promise; }
    return next();
  } });
  const root = await setup.mount('menu');
  root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').click();
  await waitFor(() => pending, '收藏正在等待回执');
  root.querySelector('[data-menu-control="quick-wishlist"]').click();
  await waitFor(() => root.querySelector('[data-menu-control="quick-wishlist"]')?.getAttribute('aria-pressed') === 'true'
    && root.querySelectorAll('.feast-card').length === 0, '等待期间仍可查看空清单');
  gate.resolve({ ok: false, message: '这次没有存下。' });
  await waitFor(() => root.querySelector('[data-menu-feedback]').getAttribute('role') === 'alert', '拒绝回执到达');
  assert.equal(root.querySelector('[data-menu-control="quick-wishlist"]').getAttribute('aria-pressed'), 'true');
  assert.equal(root.querySelectorAll('.feast-card').length, 0);
});

test('陪伴增强 Menu：卸载后的写入回执不能重画别的面板', async () => {
  const gate = deferred();
  let saved = null;
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    if (call.panelId === 'menu' && call.method === 'wishlist') { saved = result; return gate.promise; }
    return result;
  } });
  const root = await setup.mount('menu');
  root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').click();
  await waitFor(() => saved, '收藏已保存、回执延迟');
  await setup.mount('history');
  const history = root.querySelector('.feast-history');
  gate.resolve(saved);
  await endTurn();
  assert.equal(root.querySelector('.feast-history'), history);
  assert.equal(root.querySelector('.feast-menu-page'), null);
});

test('陪伴增强 Today：只读穿搭和显式分类双语展示，空字段及仅推断分类时自动省略', async () => {
  for (const language of ['zh', 'en']) {
    let item = { start: '12:00', end: '13:00', activity: '慢慢吃午饭', outfit: ' 蓝毛衣 ', category: 'personal', displayCategory: 'work' };
    const setup = await mountPanels({ language, todayList: (base) => ({ ...base,
      nowItem: item, today: { ...base.today, items: item ? [item] : [], outfit: '不取全天穿搭' },
    }) });
    const root = await setup.mount('today');
    const current = () => root.querySelector('.feast-current-plan');
    const tags = () => current().querySelector('.feast-current-labels');
    assert.deepEqual(tags().children.map((node) => node.textContent), language === 'zh'
      ? ['穿着 · 蓝毛衣', '活动分类 · 个人'] : ['Wearing · 蓝毛衣', 'Activity category · Personal']);
    const before = setup.invocations.length;
    for (const tag of tags().children) {
      assert.equal(tag.tagName, 'SPAN');
      assert.equal(tag.getAttribute('tabindex'), null);
      assert.equal(tag.getAttribute('role'), null);
      tag.click();
    }
    assert.equal(setup.invocations.length, before);
    const timer = setup.intervals.find((entry) => entry.ms === 60_000);
    item = { ...item, outfit: '   ', category: '' };
    const previous = current();
    timer.fn();
    await waitFor(() => current() !== previous, '空标签局部更新');
    assert.equal(tags(), null);
    item = { ...item, outfit: '外套' };
    timer.fn();
    await waitFor(() => tags()?.children.length === 1, '只显示已有穿搭');
    assert.equal(tags().querySelector('[data-current-label="category"]'), null);
    item = null;
    timer.fn();
    await waitFor(() => tags() === null, '无当前安排省略标签');
    assert.doesNotMatch(current().textContent, /不取全天穿搭|undefined|NaN/);
  }
});

test('Together 想端清单：中英文数量、空态与键盘切换，未开席也能打开', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    const root = await setup.mount('together');
    const tab = (name) => root.querySelector(`[data-together-tab="${name}"]`);
    assert.equal(root.querySelector('.feast-together-tabs').querySelectorAll('button').length, 3);
    assert.equal(tab('wishlist').textContent, language === 'zh' ? '想端清单 (0)' : 'Wishlist (0)');
    assert.equal(tab('recommend').getAttribute('aria-pressed'), 'true');
    tab('recommend').focus();
    tab('recommend').fire('keydown', { key: 'End' });
    assert.equal(tab('wishlist').getAttribute('aria-pressed'), 'true');
    assert.equal(document.activeElement, tab('wishlist'));
    const empty = root.querySelector('.feast-together-wishlist');
    assert.match(empty.textContent, language === 'zh' ? /去菜单收藏一道/ : /Save a dish in Menu/);
    assert.equal(empty.querySelectorAll('button').length, 0);
    if (language === 'en') assert.doesNotMatch(empty.textContent, /[\u4e00-\u9fff]/);
    tab('wishlist').fire('keydown', { key: 'ArrowRight' });
    assert.equal(tab('recommend').getAttribute('aria-pressed'), 'true');
    assert.ok(root.querySelector('.feast-together-preview'));
    tab('recommend').fire('keydown', { key: 'ArrowRight' });
    await waitFor(() => root.querySelectorAll('.feast-together-menu-item').length > 0, '键盘切换全部菜单');
    assert.equal(tab('all').getAttribute('aria-pressed'), 'true');
    assert.equal(document.activeElement, tab('all'));
    tab('all').fire('keydown', { key: 'End' });
    assert.equal(tab('wishlist').getAttribute('aria-pressed'), 'true');
    tab('wishlist').fire('keydown', { key: 'Home' });
    assert.equal(document.activeElement, tab('recommend'));
    tab('recommend').fire('keydown', { key: 'ArrowLeft' });
    assert.equal(tab('wishlist').getAttribute('aria-pressed'), 'true');
    assert.ok(!setup.invocations.some((call) => ['wishlist', 'feed', 'invite', 'take'].includes(call.method)));
  }
});

test('Together 想端清单：菜单收藏直达，双语色带洞察、端给她、邀约和同吃沿用原流程', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    let root = await setup.mount('menu');
    const entry = root.querySelector('.feast-menu-entry');
    const toggle = entry.querySelector('.feast-wishlist-button');
    const id = toggle.getAttribute('data-menu-wishlist');
    toggle.click();
    await waitFor(() => root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').getAttribute('aria-pressed') === 'true'
      && !root.querySelector('.feast-menu-entry').querySelector('.feast-wishlist-button').disabled, '菜单收藏完成');
    root = await setup.mount('together');
    const wishlistTab = () => root.querySelector('[data-together-tab="wishlist"]');
    assert.equal(wishlistTab().textContent, language === 'zh' ? '想端清单 (1)' : 'Wishlist (1)');
    wishlistTab().click();
    const card = () => root.querySelector(`[data-wishlist-id="${id}"]`);
    const feedLabel = language === 'zh' ? '端给她' : 'Serve her';
    const shareLabel = language === 'zh' ? '一起吃' : 'Eat together';
    const removeLabel = language === 'zh' ? '移出清单' : 'Remove from wishlist';
    assert.ok(card().classList.contains('feast-flavor-band'));
    const snapshot = latestCall(setup.invocations, 'suggest').result.wishlistItems[0];
    assert.equal(card().getAttribute('data-flavor'), snapshot.tasteTags[0] ?? '');
    assert.equal(card().querySelectorAll('.feast-insight-tag').length, snapshot.insightTags.length);
    if (language === 'en') {
      assert.ok(card().querySelectorAll('.feast-insight-tag').every((tag) => !/[\u4e00-\u9fff]/.test(tag.textContent)));
    }
    card().findByText(feedLabel).click();
    await waitFor(() => latestCall(setup.invocations, 'feed')?.result && !card().findByText(feedLabel).disabled, '未开席也能直接端菜并刷新');
    assert.deepEqual(latestCall(setup.invocations, 'feed').args, [id]);
    assert.equal(latestCall(setup.invocations, 'feed').panelId, 'together');
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [])).wishlist, [id], '端菜保留收藏');
    card().findByText(shareLabel).click();
    await waitFor(() => latestCall(setup.invocations, 'invite')?.result && !card().findByText(shareLabel).disabled, '清单菜品发起一起吃');
    assert.ok(latestCall(setup.invocations, 'invite').args[0].note.includes(snapshot.name));
    assert.equal(wishlistTab().getAttribute('aria-pressed'), 'true');
    card().findByText(shareLabel).click();
    await waitFor(() => latestCall(setup.invocations, 'take')?.result && !card().findByText(shareLabel).disabled, '开席后记录同吃一道');
    assert.deepEqual(latestCall(setup.invocations, 'take').args, [{ id }]);
    card().findByText(removeLabel).click();
    await waitFor(() => wishlistTab().textContent.endsWith('(0)'), '移出后同步数量与空态');
    assert.equal(card(), null);
    assert.deepEqual(latestCall(setup.invocations, 'wishlist').args, [{ dishId: id, wanted: false }]);
    assert.equal(latestCall(setup.invocations, 'wishlist').panelId, 'together');
    assert.deepEqual((await setup.decl.invoke('menu', 'list', [])).wishlist, []);
    assert.equal(wishlistTab().getAttribute('aria-pressed'), 'true');
  }
});

test('Together 想端清单：失效项双语提示、禁用端菜与同吃，仍可移出且不影响有效菜品', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    await setup.decl.invoke('menu', 'wishlist', [{ dishId: 'mapo-tofu', wanted: true }]);
    const state = JSON.parse(await readFile(setup.world.stateFile(), 'utf8'));
    state.wishlist.unshift('retired-dish');
    await writeFile(setup.world.stateFile(), JSON.stringify(state), 'utf8');
    await setup.decl.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }]);
    const root = await setup.mount('together');
    root.querySelector('[data-together-tab="wishlist"]').click();
    const retired = root.querySelector('[data-wishlist-id="retired-dish"]');
    assert.match(retired.textContent, language === 'zh' ? /已不在菜单里/ : /No longer on the menu/);
    const buttons = retired.querySelectorAll('button');
    assert.deepEqual(buttons.map((button) => button.disabled), [true, true, false]);
    const before = setup.invocations.length;
    buttons[0].click();buttons[1].click();
    assert.equal(setup.invocations.length, before);
    assert.ok(root.querySelector('[data-wishlist-id="mapo-tofu"]').querySelectorAll('button').every((button) => !button.disabled));
    buttons[2].click();
    await waitFor(() => !root.querySelector('[data-wishlist-id="retired-dish"]'), '失效项成功移出');
    assert.deepEqual(latestCall(setup.invocations, 'wishlist').args, [{ dishId: 'retired-dish', wanted: false }]);
    assert.deepEqual((await setup.decl.invoke('together', 'suggest', [])).wishlist, ['mapo-tofu']);
    const valid = root.querySelector('[data-wishlist-id="mapo-tofu"]');
    assert.ok(valid.querySelectorAll('button').every((button) => !button.disabled));
    valid.querySelector('button').click();
    await waitFor(() => latestCall(setup.invocations, 'feed')?.result, '剩余有效菜品仍可正常端出');
    assert.deepEqual(latestCall(setup.invocations, 'feed').args, ['mapo-tofu']);
  }
});

test('Together 想端清单：移出失败可重试，保存后回读失败只重读且不重复写入', async () => {
  let phase = 'reject';
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    if (call.panelId === 'together' && call.method === 'wishlist' && phase === 'reject') return { ok: false, message: '这次没存下，再试试就好。' };
    if (call.panelId === 'together' && call.method === 'list' && phase === 'read') throw Error('回读失败');
    const result = await next();
    if (call.panelId === 'together' && call.method === 'wishlist' && result.ok) phase = 'read';
    return result;
  } });
  await setup.decl.invoke('menu', 'wishlist', [{ dishId: 'mapo-tofu', wanted: true }]);
  const root = await setup.mount('together');
  root.querySelector('[data-together-tab="wishlist"]').click();
  const remove = () => root.querySelector('[data-wishlist-id="mapo-tofu"]').findByText('移出清单');
  const status = root.querySelector('.feast-view-status');
  remove().click();
  await waitFor(() => /这次没存下/.test(status.textContent) && !remove().disabled, '明确失败恢复按钮');
  assert.deepEqual((await setup.decl.invoke('menu', 'list', [])).wishlist, ['mapo-tofu']);
  phase = 'save';remove().click();
  await waitFor(() => /暂未更新/.test(status.textContent), '移出已保存但回读失败');
  assert.ok(remove().disabled);
  assert.deepEqual((await setup.decl.invoke('menu', 'list', [])).wishlist, []);
  assert.equal(setup.invocations.filter((call) => call.method === 'wishlist').length, 2);
  phase = 'recovered';status.querySelector('button').click();
  await waitFor(() => root.querySelector('[data-together-tab="wishlist"]').textContent === '想端清单 (0)', '重试只刷新清单');
  assert.equal(setup.invocations.filter((call) => call.method === 'wishlist').length, 2);
  assert.ok(!root.querySelector('[data-together-tab="recommend"]').disabled);
});

test('History aligns recent groups and recent radar window to heatmapTimezone', async () => {
  const originalTimezone = process.env.TZ;
  process.env.TZ = 'UTC';
  const clock = { now: Date.parse('2026-11-05T00:00:00Z') };
  fakeClock(clock);
  const taste = Object.fromEntries(['辣', '麻', '咸', '鲜', '甜', '酸', '苦', '油', '香'].map((axis) => [axis, 50]));
  const recent = [
    { id: 'first', name: 'First', at: Date.parse('2026-10-29T15:30:00Z'), taste },
    { id: 'second', name: 'Second', at: Date.parse('2026-10-29T16:30:00Z'), taste },
  ];
  const heatmapDays = Array.from({ length: 14 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 9, 23 + index)).toISOString().slice(0, 10), count: 0, meals: [], notes: [],
  }));
  let timezone = 'Asia/Tokyo';
  let includeDays = true;
  const setup = await mountPanels({ clock, invokeHook: async (call, next) => {
    const result = await next();
    return call.panelId === 'history' && call.method === 'list'
      ? { ...result, recent, profile: { ...result.profile, avg: taste }, heatmapDays: includeDays ? heatmapDays : undefined, heatmapTimezone: timezone }
      : result;
  } });
  try {
    for (const useHeatmapDays of [true, false]) {
      timezone = 'Asia/Tokyo';
      includeDays = useHeatmapDays;
      const root = await setup.mount('history');
      const groups = [...root.querySelectorAll('.feast-history-date')].map((heading) => heading.querySelector('time').getAttribute('datetime'));
      assert.deepEqual(groups, ['2026-10-30']);
      assert.ok(root.querySelector('.feast-radar-recent'));
    }
    for (const fallbackTimezone of [undefined, 'Not/A_Timezone']) {
      timezone = fallbackTimezone;
      includeDays = true;
      const root = await setup.mount('history');
      const groups = [...root.querySelectorAll('.feast-history-date')].map((heading) => heading.querySelector('time').getAttribute('datetime'));
      assert.deepEqual(groups, ['2026-10-29']);
      assert.equal(root.querySelector('.feast-radar-recent'), null);
    }
  } finally {
    if (originalTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = originalTimezone;
  }
});

test('同顿分组保持顺序，隔离跨天、活动、喂一口、异桌与超时记录', () => {
  const at = Date.parse('2026-11-05T04:00:00Z');
  const meal = (offset = 0, extra = {}) => ({ at: at + offset * 60_000, kind: 'meal', ...extra });
  const named = (offset) => meal(offset, { table: '午餐' });
  assert.deepEqual(groupMealEntries([named(0), named(15), named(16)]).map((group) => group.length), [2, 1]);
  assert.deepEqual(groupMealEntries([named(15), named(0)]).map((group) => group.length), [2]);
  const entries = [meal(), meal(), meal(0, { bite: true }), meal(), meal(0, { kind: 'activity' }), meal(), meal(1)];
  const groups = groupMealEntries(entries);
  assert.deepEqual(groups.map((group) => group.length), [2, 1, 1, 1, 1, 1]);
  assert.deepEqual(groups.flat(), entries);
  assert.deepEqual(groupMealEntries([meal(0, { table: 'A' }), meal(0, { table: 'B' })]).map((group) => group.length), [1, 1]);
  assert.deepEqual(groupMealEntries([meal(0, { table: ' ' }), meal(1, { table: ' ' })]).map((group) => group.length), [1, 1]);
  const midnight = Date.parse('2026-11-05T16:00:00Z');
  const dateKey = (stamp) => new Date(stamp + 8 * 3600_000).toISOString().slice(0, 10);
  assert.equal(groupMealEntries([{ at: midnight - 1, table: 'A' }, { at: midnight, table: 'A' }], dateKey).length, 2);
  assert.equal(groupMealEntries([{ at: NaN }, { at: NaN }]).length, 2);
  assert.deepEqual(groupMealEntries([]), []);
});

test('实际记录透传合法桌名、排除喂一口且 SHA-256 ID 不受桌名影响', () => {
  const entry = { id: 'rice', name: '米饭', at: Date.parse('2026-11-05T04:00:00Z') };
  const actual = (record) => actualForDate([record], {}, '2026-11-05')[0];
  const original = actual(entry);
  for (const table of ['午餐', '菜'.repeat(60), '🍚'.repeat(60)]) {
    const result = actual({ ...entry, table });
    assert.equal(result.table, table);
    assert.equal(result.id, original.id);
  }
  for (const table of ['', ' ', null, 1, '菜'.repeat(61), '坏\0桌']) {
    assert.deepEqual(actual({ ...entry, table }), original);
  }
  assert.equal(Object.hasOwn(original, 'table'), false);
  assert.equal(actual({ ...entry, bite: true, table: '午餐' }).bite, true);
});

test('Today 与 History recent/热力详情：同桌与同刻聚合，单条和喂一口保留原样', async () => {
  const clock = { now: Date.parse('2026-11-05T04:00:00Z') };
  fakeClock(clock);
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language, clock });
    const at = clock.now - 3600_000;
    const eaten = [
      { id: 'rice', name: 'Rice', at, table: '<午餐>', by: 'owner' },
      { id: 'soup', name: 'Soup', at: at + 15 * 60_000, table: '<午餐>', by: 'self', miss: true },
      { id: 'bite', name: 'Bite', at: at + 15 * 60_000, table: '<午餐>', bite: true, by: 'owner' },
      { id: 'tea', name: 'Tea', at: at + 20 * 60_000, by: 'self' },
      { id: 'fish', name: 'Fish', at: at + 20 * 60_000, by: 'owner', miss: true },
      { id: 'old', name: 'Old', at: at + 25 * 60_000 },
    ];
    await writeFile(setup.world.stateFile(), JSON.stringify({ version: 1, eaten }), 'utf8');
    await setup.decl.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }]);
    const todayData = await setup.world.webUi().invoke('today', 'list', []);
    assert.equal(todayData.actual[0].table, '<午餐>');
    const today = await setup.mount('today');
    const rows = today.querySelectorAll('.feast-actual-row');
    assert.equal(rows.length, 4);
    assert.equal(rows[0].querySelector('.feast-item-t').textContent, '11:00');
    assert.equal(rows[0].querySelectorAll('.feast-meal-dish').length, 2);
    assert.match(rows[0].textContent, /Rice.*Soup/);
    assert.match(rows[1].textContent, /Bite.*尝了一口/);
    assert.equal(rows[1].querySelector('.feast-meal-group'), null);
    assert.equal(rows[2].querySelectorAll('.feast-meal-dish').length, 2);
    assert.equal(rows[3].querySelector('.feast-item-n').textContent, 'Old · 吃过');
    const historyData = await setup.world.webUi().invoke('history', 'list', []);
    assert.equal(historyData.recent.find((entry) => entry.id === 'rice').table, '<午餐>');
    assert.equal(historyData.heatmapDays[13].meals[0].table, '<午餐>');
    assert.equal(Object.hasOwn(historyData.recent[0], 'table'), false);
    const history = await setup.mount('history');
    const recent = history.querySelectorAll('.feast-history-entry');
    assert.equal(recent.length, 4);
    assert.match(recent[0].textContent, /Old/);
    assert.equal(recent[1].querySelectorAll('.feast-meal-dish').length, 2);
    assert.equal(recent[2].querySelector('.feast-meal-group'), null);
    const table = recent[3].querySelector('.feast-meal-group');
    assert.match(table.textContent, /<午餐>/);
    assert.equal(table.querySelectorAll('.feast-meal-dish').length, 2);
    assert.match(table.textContent, language === 'zh' ? /一桌 2 道/ : /Meal · 2 dishes/);
    assert.ok(table.querySelector('.is-owner'));
    assert.match(table.textContent, language === 'zh' ? /那次不太对付/ : /that one missed/);
    history.querySelector('button[data-date="2026-11-05"]').click();
    const detail = history.querySelector('.feast-heatmap-detail');
    assert.equal(detail.querySelectorAll('li').length, 4);
    assert.equal(detail.querySelectorAll('.feast-meal-group').length, 2);
    assert.equal(detail.querySelector('time').textContent, '11:00');
    assert.match(detail.querySelector('.feast-meal-group').textContent, language === 'zh' ? /你端的.*她自己选的.*那次不太对付/ : /Served by you.*Chosen by her.*that one missed/);
    assert.equal(history.querySelector('button[data-date="2026-11-05"]').dataset.count, '6');
    assert.equal(table.querySelector('.feast-meal-group-title').children.length, 0);
  }
});

test('History 最近列表折叠不会截断一桌菜', async () => {
  const clock = { now: Date.parse('2026-11-05T04:00:00Z') };
  const setup = await mountPanels({ clock });
  const eaten = Array.from({ length: 13 }, (_, index) => ({ id: String(index), name: `Dish ${index}`, at: clock.now - (index + 1) * 60_000 }));
  eaten[2].at = eaten[3].at;
  eaten[4].at = eaten[3].at;
  await writeFile(setup.world.stateFile(), JSON.stringify({ version: 1, eaten }), 'utf8');
  await setup.decl.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }]);
  const root = await setup.mount('history');
  const groups = () => root.querySelectorAll('.feast-history-entry');
  assert.equal(groups().length, 9);
  assert.equal(root.querySelectorAll('.feast-meal-dish').length, 3);
  root.querySelector('.feast-history-toggle').click();
  assert.equal(groups().length, eaten.length - 2);
  assert.equal(root.querySelectorAll('.feast-meal-dish').length, 3);
});

test('今天面板收到出发和到家通知立即更新当段及小屋，保留草稿，离开后停止订阅', async () => {
  const clock = { now: Date.parse('2026-11-05T20:38:20+08:00') };
  const setup = await mountPanels({ clock, cfg: { cottageEnabled: true, lifePlaceSource: 'story' } });
  await setup.decl.invoke('today', 'adjust', [{
    start: '19:30', end: '21:30', activity: '打游戏', location: '家', category: 'personal',
  }]);
  let close;
  let messages = 0;
  const root = await setup.mount('today', { stream(handlers) {
    setup.decl.stream('today', {
      onClose(callback) { close = callback; },
      send(text) { messages++; handlers.message(text); },
      close() { close(); },
    });
    return { dispose() { close(); } };
  } });
  const editor = changeFormOf(root).querySelector('.feast-activity');
  setInput(editor, '晚点再读一页书');
  const tools = Object.fromEntries(setup.world.tools().map((tool) => [tool.name, tool.handler]));
  await tools.feast_life_start({ destination: '折角巷' });
  await waitFor(() => root.querySelector('.feast-current-plan')?.textContent.includes('出门（折角巷）'), '出发后即时刷新');
  assert.equal(latestCall(setup.invocations, 'list').result.cottage.state.away, true);
  clock.now += 3_000;
  await tools.feast_life_play({ activity: '逛折角巷', nowLocation: '家', sourceRef: 'one' });
  await waitFor(() => root.querySelector('.feast-current-plan')?.textContent.includes('在家（家）'), '回家后即时刷新');
  assert.equal(latestCall(setup.invocations, 'list').result.cottage.state.away, false);
  assert.equal(changeFormOf(root).querySelector('.feast-activity'), editor);
  assert.equal(editor.value, '晚点再读一页书');
  assert.equal(messages, 2);
  setup.panels.lastHandle.dispose();
  await tools.feast_life_start({ destination: '猫咖' });
  assert.equal(messages, 2);
});

test('返程中的已到家快捷项只填剩余时段，确认后小屋恢复且不伪造活动记录', async () => {
  const clock = { now: Date.parse('2026-11-05T18:30:00+08:00') };
  const setup = await mountPanels({ clock, cfg: { cottageEnabled: true } });
  await setup.world.webUi('zh').invoke('today', 'adjust', [{
    date: '2026-11-05', start: '17:30', end: '18:40', activity: '慢慢往家走', category: 'personal', location: '街道',
  }]);
  const root = await setup.mount('today');
  const before = latestCall(setup.invocations, 'list').result;
  assert.equal(before.cottage.state.away, true);
  root.findByText('已到家').click();
  const form = changeFormOf(root);
  assert.deepEqual(form.querySelectorAll('.feast-time').map((input) => input.value), ['18:30', '18:40']);
  assert.equal(form.querySelector('.feast-activity').value, '在家');
  assert.equal(setup.invocations.filter((call) => call.method === 'adjust').length, 0);
  form.querySelector('.feast-btn-primary').click();
  await waitFor(() => latestCall(setup.invocations, 'list')?.result?.nowItem?.activity === '在家', '确认已到家');
  const after = latestCall(setup.invocations, 'list').result;
  assert.equal(after.cottage.state.away, false);
  assert.deepEqual(after.actual, before.actual);
  assert.deepEqual(after.upcoming, before.upcoming);
});

test('今天的快捷安排只生成草稿，截到当前段末，预览范围随输入变化', async () => {
  const clock = { now: Date.parse('2026-11-05T12:52:00+08:00') };
  const setup = await mountPanels({ clock, cfg: { lifeDayType: 'workday' } });
  const root = await setup.mount('today');
  const original = latestCall(setup.invocations, 'list').result;
  assert.match(root.querySelector('.feast-plan-time').textContent, /8 分钟/);
  root.findByText('好好吃饭').click();
  const form = changeFormOf(root);
  const times = form.querySelectorAll('.feast-time');
  assert.deepEqual(times.map((input) => input.value), ['12:52', '13:00']);
  assert.equal(form.querySelector('select').value, 'meal');
  assert.ok(root.querySelector('.feast-management').open);
  assert.equal(root.querySelector('.feast-change-impact').querySelectorAll('span').length, 1);
  times[1].value = '13:05';
  times[1].fire('input');
  assert.equal(root.querySelector('.feast-change-impact').querySelectorAll('span').length, 2);
  assert.equal(setup.invocations.filter((call) => call.method === 'adjust').length, 0);
  root.querySelector('.feast-next-row').click();
  assert.equal(form.querySelector('.feast-activity').value, original.upcoming[0].activity);
  root.querySelector('.feast-change-clear').click();
  assert.equal(root.querySelector('.feast-change-impact').textContent, '');
  root.findByText('歇一会儿').click();
  form.querySelector('.feast-btn-primary').click();
  await waitFor(() => latestCall(setup.invocations, 'adjust')?.result?.ok && changeFormOf(root) !== form, '草稿提交');
  assert.equal(changeFormOf(root).querySelector('.feast-activity').value, '');
  assert.equal(latestCall(setup.invocations, 'list').result.nowItem.activity, '歇一会儿');
  assert.deepEqual(latestCall(setup.invocations, 'list').result.actual, original.actual);
});

test('今日小桌换一道后不被轮询重置，摆桌防双击并且不产生吃过记录', async () => {
  const clock = { now: Date.parse('2026-11-05T12:05:00+08:00') };
  const setup = await mountPanels({ clock });
  const root = await setup.mount('today');
  const ids = () => root.querySelectorAll('.feast-meal-choice').map((row) => row.dataset.mealId);
  const old = ids();
  root.querySelectorAll('.feast-meal-swap')[1].click();
  await waitFor(() => ids()[1] !== old[1], '换一道成功');
  const chosen = ids();
  assert.equal(chosen[0], old[0]);
  assert.equal(chosen[2], old[2]);
  const previous = root.querySelector('.feast-current-plan');
  clock.now += 60_000;
  setup.intervals.find((timer) => timer.ms === 60_000).fn();
  await waitFor(() => root.querySelector('.feast-current-plan') !== previous, '分钟刷新');
  assert.deepEqual(ids(), chosen);
  const serve = root.querySelector('.feast-meal-serve');
  serve.click();
  serve.click();
  await waitFor(() => root.querySelector('.feast-meal-waiting'), '待吃快照');
  assert.equal(setup.invocations.filter((call) => call.method === 'serveSelection').length, 1);
  const snapshot = latestCall(setup.invocations, 'list').result;
  assert.deepEqual(snapshot.pending.leftItems.map((dish) => dish.id), chosen);
  assert.deepEqual(snapshot.actual, []);
  assert.equal(root.querySelector('.feast-meal-serve'), null);
});

test('菜单拼桌跨筛选、详情和同会话切页保留，配餐不换手选，通知失败也只发送一次', async () => {
  const setup = await mountPanels({ invokeHook: async (call, next) => {
    const result = await next();
    return call.method === 'serveSelection' ? { ...result, ok: false, saved: true } : result;
  } });
  const root = await setup.mount('menu');
  const entry = root.querySelector('.feast-menu-entry');
  const id = entry.querySelector('.feast-card').dataset.dishId;
  entry.querySelector('.feast-tray-toggle').click();
  entry.querySelector('.feast-card').click();
  await waitFor(() => root.querySelector('.feast-detail'), '菜品详情');
  assert.equal(root.querySelector('.feast-detail').querySelector('.feast-tray-toggle').getAttribute('aria-pressed'), 'true');
  root.querySelector('.feast-menu-back').click();
  root.querySelector('[data-menu-control="quick-wishlist"]').click();
  await waitFor(() => root.querySelector('[data-menu-control="quick-wishlist"]').getAttribute('aria-pressed') === 'true', '空清单筛选');
  assert.equal(root.querySelectorAll('.feast-tray-remove').length, 1);
  await setup.mount('history');
  await setup.mount('menu');
  assert.equal(root.querySelectorAll('.feast-tray-remove').length, 1);
  root.querySelector('.feast-tray-pair').click();
  await waitFor(() => root.querySelectorAll('.feast-tray-remove').length === 3, '配齐三道');
  root.querySelectorAll('.feast-tray-remove')[1].click();
  assert.equal(root.querySelectorAll('.feast-tray-remove').length, 2);
  const serve = root.querySelector('.feast-tray-serve');
  serve.click();
  serve.click();
  await waitFor(() => root.querySelector('.feast-strip') && root.querySelector('.feast-tray-status')?.getAttribute('role') === 'alert', '上桌但推送失败');
  assert.equal(root.querySelectorAll('.feast-tray-remove').length, 0);
  assert.equal(setup.invocations.filter((call) => call.method === 'serveSelection').length, 1);
  assert.equal(latestCall(setup.invocations, 'serveSelection').args[0].dishes[0], id);
  assert.equal(latestCall(setup.invocations, 'list').result.pending.remaining, 2);
});

test('选菜盘回执丢失后的重试只回读，未确认前禁止再次发送', async () => {
  const setup = await mountPanels({ language: 'en', invokeHook: async (call, next) => {
    const result = await next();
    if (call.method === 'serveSelection') throw new Error('lost response');
    return result;
  } });
  const root = await setup.mount('menu');
  root.querySelector('.feast-tray-pair').click();
  await waitFor(() => root.querySelector('.feast-tray-serve'), 'tray ready');
  root.querySelector('.feast-tray-serve').click();
  await waitFor(() => root.querySelector('.feast-tray-status')?.querySelector('button'), 'read retry');
  assert.equal(root.querySelector('.feast-tray-serve').disabled, true);
  assert.equal(root.querySelector('.feast-quick-serve').disabled, true);
  root.querySelector('.feast-tray-status').querySelector('button').click();
  await waitFor(() => root.querySelector('.feast-strip') && !root.querySelector('.feast-quick-serve').disabled, 'read confirmed');
  assert.equal(setup.invocations.filter((call) => call.method === 'serveSelection').length, 1);
  assert.equal(root.querySelector('.feast-tray-serve').disabled, true);
});

test('双语陪吃邀请只发一次，邀请留言和自己实际吃的分开，今天显示邀请', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    const root = await setup.mount('together');
    const title = language === 'zh' ? '你请她陪你吃' : 'You asked her to join you';
    setInput(root.querySelector('.feast-invite-note'), '这边下雨了');
    const ask = root.querySelector('[data-company="pet"]');
    ask.click();
    ask.click();
    await waitFor(() => root.querySelector('.feast-daily-title')?.textContent === `🍽 ${title}`
      && !root.querySelector('.feast-together-h').querySelector('button').disabled, '请她陪吃');
    assert.equal(setup.invocations.filter(call => call.method === 'invite').length, 1);
    assert.deepEqual(latestCall(setup.invocations, 'invite').args, [{ note: '这边下雨了', company: 'pet' }]);
    assert.equal(root.querySelector('.feast-meal-options').open, false);
    assert.equal(root.querySelector('.feast-meal-notes'), null);
    const bar = root.querySelector('.feast-together-bar');
    assert.equal(bar.querySelector('input').value, '');
    setInput(bar.querySelector('input'), '烤红薯');
    bar.querySelector('button').click();
    await waitFor(() => root.querySelector('.feast-meal-notes')?.textContent.includes('烤红薯'), '只记我的菜');
    assert.deepEqual((await setup.decl.invoke('today', 'list', [])).eatenToday, []);
    await setup.mount('today');
    assert.equal(root.querySelector('.feast-moment').querySelector('h2').textContent, title);
  }
});

test('主动陪她和接她邀请都能收起自己那份，回喂仍可回应', async () => {
  for (const invited of [false, true]) {
    const setup = await mountPanels();
    if (invited) await herTool(setup.world, { action: 'invite' });
    const root = await setup.mount('together');
    assert.equal(Boolean(root.querySelector('[data-company="pet"]')), !invited);
    root.findByText('我吃过了，陪你吃').click();
    await waitFor(() => root.querySelector('.feast-own-plate'), '陪她吃');
    assert.equal(root.querySelector('.feast-own-plate').open, false);
    assert.equal(latestCall(setup.invocations, invited ? 'accept' : 'invite').result.together.company, 'owner');
    await herTool(setup.world, { action: 'feed', dish: 'mapo-tofu' });
    await setup.mount('together');
    root.findByText('接过来').click();
    await waitFor(() => root.querySelector('.feast-view-status').textContent.includes('接过去了')
      && !root.querySelector('.feast-meal-reply'), '只接一口');
    assert.equal(root.querySelector('.feast-meal-notes'), null);
    assert.deepEqual((await setup.decl.invoke('today', 'list', [])).eatenToday, []);
  }
});

test('在回答陪吃前邀请已过期，页面自动恢复且不会误开一桌', async () => {
  const clock = { now: Date.parse('2026-11-05T12:00:00+08:00') };
  const setup = await mountPanels({ clock });
  await herTool(setup.world, { action: 'invite' });
  const root = await setup.mount('together');
  clock.now += 21 * 60000;
  root.findByText('我吃过了，陪你吃').click();
  await waitFor(() => root.querySelector('.feast-invite-note'), '过期后可以重新邀请');
  assert.equal(latestCall(setup.invocations, 'accept').result.stale, true);
  assert.equal(latestCall(setup.invocations, 'suggest').result.together.active, false);
});

test('同桌按实际剩菜喂一口或记自己的那份，手写草稿不被覆盖', async () => {
  const setup = await mountPanels();
  const dishes = ['mapo-tofu', 'creme-brulee'];
  await setup.decl.invoke('menu', 'serveSelection', [{ dishes }]);
  await setup.decl.invoke('together', 'invite', []);
  const root = await setup.mount('together');
  assert.equal(root.querySelector('.feast-meal-options').open, false);
  assert.equal(root.querySelector('.feast-meal-notes'), null);
  const note = root.querySelector('.feast-together').querySelector('input');
  note.value = '刚刚煮了一杯茶';
  note.fire('input');
  root.querySelectorAll('.feast-table-take')[1].click();
  await waitFor(() => latestCall(setup.invocations, 'suggest').result?.together.ownerAte.length && !root.querySelector('.feast-table-bite').disabled, '同吃一道');
  assert.equal(latestCall(setup.invocations, 'take').args[0].id, dishes[1]);
  assert.equal(root.querySelector('.feast-meal-notes').textContent, `你这边 · ${lib.byId.get(dishes[1]).name}`);
  assert.equal(root.querySelector('.feast-together').querySelector('input').value, note.value);
  assert.equal((await setup.decl.invoke('today', 'list', [])).actual.length, 0);
  root.querySelector('.feast-table-bite').click();
  await waitFor(() => latestCall(setup.invocations, 'suggest').result?.together.biteCount === 1, '桌上喂一口');
  const after = await setup.decl.invoke('today', 'list', []);
  assert.equal(after.actual.length, 1);
  assert.equal(after.actual[0].bite, true);
  assert.ok(root.querySelector('.feast-meal-notes').textContent.includes(`喂了她一口${lib.byId.get(dishes[0]).name}`));
  assert.deepEqual(after.pending.leftItems.map((dish) => dish.id), dishes);
});

test('同桌只展示这顿的记录，重开与添菜保留，散桌后不带入下一顿', async () => {
  for (const language of ['zh', 'en']) {
    const setup = await mountPanels({ language });
    await setup.decl.invoke('together', 'invite', []);
    const words = '热汤面 <b>加蛋</b>';
    await setup.decl.invoke('together', 'take', [{ note: words }]);
    const root = await setup.mount('together');
    const notes = root.querySelector('.feast-meal-notes');
    assert.equal(notes.textContent, `${language === 'zh' ? '你这边' : 'Your side'} · ${words}`);
    assert.equal(notes.querySelector('b'), null);
    const options = root.querySelector('.feast-meal-options');
    assert.equal(options.open, false);
    options.open = true;
    options.fire('toggle');
    options.querySelector('.feast-together-actions').querySelector('button').click();
    await waitFor(() => root.querySelector('.feast-shared-dish'), '添菜完成');
    assert.equal(root.querySelector('.feast-meal-options').open, true);
    assert.equal(root.querySelector('.feast-meal-notes').textContent, notes.textContent);
    await setup.decl.invoke('together', 'end', []);
    await setup.decl.invoke('together', 'invite', []);
    await setup.mount('together');
    assert.equal(root.querySelector('.feast-meal-notes'), null);
    assert.ok(!root.textContent.includes(words));
  }
});

try {
  await report();
} finally {
  for (const panel of activePanels) panel.dispose();
  await Promise.allSettled(panelWorlds.map((world) => world.stop()));
  // panelRun只来自本次mkdtemp，清理范围不触碰其他测试或用户数据。
  await rm(panelRun, { recursive: true, force: true });
  Date.now = realTime;
  if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument); else delete globalThis.document;
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow); else delete globalThis.window;
  restoreGlobal('localStorage', originalStorage);
  restoreGlobal('getComputedStyle', originalComputedStyle);
}
