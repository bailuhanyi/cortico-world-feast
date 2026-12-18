import { toolsFoodMethods } from './world/tools-food.js';
import { toolsLifeMethods } from './world/tools-life.js';
import { panelsRpcMethods } from './world/panels-rpc.js';
import { eventsMethods } from './world/events.js';
import { promptCtxMethods } from './world/prompt-ctx.js';
import { persistenceMethods } from './world/persistence.js';
import { runtimeMethods } from './world/runtime.js';
import { momentMethods } from './world/moments.js';
import { householdMethods } from './world/household.js';
import { EMPTY_WEATHER } from './weather.js';
import { DEFAULTS, ID } from './config.js';
import { resolvePlaceSource } from './life/places.js';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

export { FEAST_TOOL_DECLS } from './world/tool-decls.js';

const methods = Object.freeze(Object.assign({}, toolsFoodMethods, toolsLifeMethods, panelsRpcMethods, eventsMethods, promptCtxMethods, persistenceMethods, runtimeMethods, momentMethods, householdMethods));

export class FeastWorld {
  #runtime;

  constructor(opts = {}) {
    this.#runtime = Object.assign(Object.create(methods), {
    host: null,
    state: null,
    stateLoaded: false,
    lib: null,
    started: false,
    timer: null,
    queue: Promise.resolve(),
    now: undefined,
    setInterval: undefined,
    clearInterval: undefined,
    setTimeout: undefined,
    random: undefined,
    combos: null,
    lifeToday: null,
    lifeTomorrow: null,
    lifeSegment: null,
    outingPreview: null,
    pendingOutings: [],
    runningOutings: 0,
    todaySockets: new Set(),
    play: null,
    freePendingSave: null,
    weather: EMPTY_WEATHER,
    weatherAt: 0,
    lifeRewriteAt: {},
    persist: null,
    weatherFetch: null,
    readCollectibles: null,
    inputCfg: null,
    botDir: undefined,
    promptOverrideHint: '',
    uiScope: undefined,
    calendarCache: new Map(),
    cottageStore: null,
    });
    for (const key of ["id","cfg","dataDir","language","timezone"]) {
      Object.defineProperty(this.#runtime, key, { get: () => this[key], set: (value) => { this[key] = value; } });
    }
    for (const key of ["stateFile","combosFile","lifeDirectory","envPromptVars","tools","feedDish","feedCombo","inviteTogether","biteTogether","takeTogether","acceptTogether","declineTogether","replyTogether","endTogether","webUi","start","stop"]) {
      Object.defineProperty(this.#runtime, key, { value: (...args) => this[key](...args) });
    }
    this.id = ID;
    // 配置段可能是手写的、只补了半截：和默认值合并一层，缺的键按默认值走，
    // 不让一个漏写的 mealReminder 悄悄把饭点关掉。
    this.#runtime.inputCfg = opts.cfg ?? {};
    this.#runtime.inputCfgSeen = { ...this.#runtime.inputCfg };
    this.cfg = { ...DEFAULTS, ...this.#runtime.inputCfg };
    this.cfg.lifePlaceSource = resolvePlaceSource(this.cfg);
    this.dataDir = opts.dataDir ?? process.cwd();
    this.#runtime.botDir = opts.botDir;
    this.#runtime.uiScope = createHash('sha256').update(`${resolve(this.dataDir)}\u0000${this.id}`).digest('hex');
    this.language = 'zh';
    this.timezone = opts.timezone || 'Asia/Shanghai';
    this.#runtime.now = typeof opts.now === 'function' ? opts.now : () => Date.now();
    this.#runtime.random = typeof opts.random === 'function' ? opts.random : Math.random;
    this.#runtime.setInterval = opts.timers?.setInterval ?? ((fn, ms) => setInterval(fn, ms));
    this.#runtime.clearInterval = opts.timers?.clearInterval ?? ((t) => clearInterval(t));
    this.#runtime.setTimeout = opts.timers?.setTimeout ?? ((fn, ms) => setTimeout(fn, ms));
    this.#runtime.persist = typeof opts.persist === 'function' ? opts.persist : null;
    // 测试注入：让天气联网可替换（生产不传，用全局 fetch）。和 random/timers 同构。
    this.#runtime.weatherFetch = typeof opts.weatherFetch === 'function' ? opts.weatherFetch : null;
    this.#runtime.readCollectibles = typeof opts.readCollectibles === 'function' ? opts.readCollectibles : null;
  }

  stateFile(...args) {
    return methods.stateFile.apply(this.#runtime, args);
  }

  combosFile(...args) {
    return methods.combosFile.apply(this.#runtime, args);
  }

  lifeDirectory(...args) {
    return methods.lifeDirectory.apply(this.#runtime, args);
  }

  envPromptVars(...args) {
    return methods.envPromptVars.apply(this.#runtime, args);
  }

  tools(...args) {
    return methods.tools.apply(this.#runtime, args);
  }

  async feedDish(...args) {
    return methods.feedDish.apply(this.#runtime, args);
  }

  async feedCombo(...args) {
    return methods.feedCombo.apply(this.#runtime, args);
  }

  async inviteTogether(...args) {
    return methods.inviteTogether.apply(this.#runtime, args);
  }

  async biteTogether(...args) {
    return methods.biteTogether.apply(this.#runtime, args);
  }

  async takeTogether(...args) {
    return methods.takeTogether.apply(this.#runtime, args);
  }

  async acceptTogether(...args) {
    return methods.acceptTogether.apply(this.#runtime, args);
  }

  async declineTogether(...args) {
    return methods.declineTogether.apply(this.#runtime, args);
  }

  async replyTogether(...args) {
    return methods.replyTogether.apply(this.#runtime, args);
  }

  async endTogether(...args) {
    return methods.endTogether.apply(this.#runtime, args);
  }

  webUi(...args) {
    return methods.webUi.apply(this.#runtime, args);
  }

  outputTap() {
    return this.#runtime.outingTap();
  }

  onRunPhase(phase) {
    this.#runtime.outingPhase(phase);
  }

  onTurnEnded() {
    this.#runtime.clearOutingPreview();
    this.#runtime.armLifeFacts();
  }

  async start(...args) {
    return methods.start.apply(this.#runtime, args);
  }

  async stop(...args) {
    return methods.stop.apply(this.#runtime, args);
  }
}
