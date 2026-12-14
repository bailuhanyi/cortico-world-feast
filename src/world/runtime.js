import { readThreads } from '../life/threads.js';
import { resolvePlaceSource } from '../life/places.js';
import { DEFAULTS, text } from '../config.js';
import { loadDishes } from '../dishes.js';
import { foodContext } from '../insights.js';
import { dayIn, newState } from '../state.js';
import { FEAST_TOOL_DECLS } from './tool-decls.js';
import { modelToolFailure } from './tool-errors.js';

export const runtimeMethods = {
  foodContext(nowMs = this.now()) {
    return foodContext(this.state, this.lib.byId, { nowMs, tz: this.timezone, weather: this.weather });
  },

  async ensureConfigSection() {
    if (!this.persist) return;
    try {
      const input = this.inputCfg ?? {};
      const patch = {};
      for (const [key, value] of Object.entries(DEFAULTS)) {
        // enabled 归宿主管（部署决定），不在这里写。
        if (key === 'enabled') continue;
        if (key === 'lifePlaceSource' && (input[key] == null || input[key] === 'legacy')) patch[key] = this.cfg[key];
        else if (!(key in input)) patch[key] = value;
      }
      const keys = Object.keys(patch);
      if (!keys.length) return;
      const result = await this.persist(patch);
      if (result === false || result?.ok === false) throw new Error(result?.message || '配置保存被拒绝');
      // 活对象同步一次：persist 会深合并进同一份 cfg，这里只是保险。
      Object.assign(this.cfg, patch);
      Object.assign(input, patch);
      if (this.inputCfgSeen && typeof this.inputCfgSeen === 'object') Object.assign(this.inputCfgSeen, patch);
      this.host?.log?.info?.('鱼的每一天：配置段补齐了缺失的键', { keys });
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：配置默认值未写入（运行时仍使用默认值）', { err: msg(err) });
    }
  },

  /**
   * 同步宿主热更新写入原 ctx.cfg（this.inputCfg）的变更：
   * Coo 在设置页修改 x-hot 开关时会原地修改传入的 ctx.cfg；此处仅同步与上次快照不同的键，
   * 既保证热开关立刻生效，又不覆盖测试直接修改 world.cfg 的值。
   */
  syncHotCfg() {
    const raw = this.inputCfg;
    if (!raw || typeof raw !== 'object' || raw === this.cfg) return;
    const seen = this.inputCfgSeen ?? (this.inputCfgSeen = {});
    let changed = false;
    for (const key of Object.keys(raw)) {
      if (raw[key] !== seen[key]) {
        seen[key] = raw[key];
        this.cfg[key] = raw[key];
        changed = true;
      }
    }
    for (const key of Object.keys(seen)) {
      if (!(key in raw)) {
        delete seen[key];
        if (key in DEFAULTS) this.cfg[key] = DEFAULTS[key];
        changed = true;
      }
    }
    if (changed && ('lifePlaceSource' in raw || 'lifeStoryOn' in raw || 'lifeFreeFunOn' in raw)) {
      this.cfg.lifePlaceSource = resolvePlaceSource(this.cfg);
    }
  },

  cfgNumber(key, min, max) {
    this.syncHotCfg();
    return clampInt(this.cfg?.[key], min, max, Number(DEFAULTS[key]));
  },

  cfgBool(key) {
    this.syncHotCfg();
    const v = this.cfg?.[key];
    return v === undefined || v === null ? Boolean(DEFAULTS[key]) : Boolean(v);
  },

  tools() {
    return FEAST_TOOL_DECLS.map((decl) => ({
      ...decl,
      handler: (args) => this.runTool(decl.name, args ?? {}),
    }));
  },

  runTool(name, args) {
    return this.serial(async () => {
      try {
        this.syncHotCfg();
        return await this.tool(name, args);
      } catch (err) {
        return { text: `[${name} 失败] ${msg(err)}`, failed: true };
      }
    });
  },

  async tool(name, args) {
    let out;
    try {
      out = await this.dispatchTool(name, args);
    } catch (err) {
      out = { text: `[${name} 失败] ${msg(err)}`, failed: true,
        ...(err?.stateSaved === true ? { saved: true } : {}) };
    }
    return out.failed ? modelToolFailure(this, name, args, out) : out;
  },

  async dispatchTool(name, args) {
    this.ensureStarted();
    if (!this.stateLoaded && !name.startsWith('feast_life_') && name !== 'feast_taste') {
      throw new Error('吃过的记录读取失败，原档已保留；请在今天面板重新读取或从备份恢复后再操作。');
    }
    switch (name) {
      case 'feast_menu': return this.menuTool(args);
      case 'feast_eat': return await this.eatTool(args);
      case 'feast_taste': return this.tasteTool(args);
      case 'feast_history': return this.historyTool();
      case 'feast_reaction': return await this.reactionTool(args);
      case 'feast_skip': return await this.skipTool(args);
      case 'feast_combos': return await this.combosTool(args);
      case 'feast_combo': return await this.comboTool(args);
      case 'feast_together': return await this.togetherTool(args);
      case 'feast_life_now': return this.lifeNowTool();
      case 'feast_life_view': return await this.lifeViewTool(args);
      case 'feast_life_plan': return await this.lifePlanTool(args);
      case 'feast_life_adjust': return await this.lifeAdjustTool(args);
      case 'feast_life_play': return await this.lifePlayTool(args);
      case 'feast_life_thread': {
        if (!this.lifeOn()) return { failed: true, text: '「她的一天」现在关着。' };
        if (args.action === 'list') {
          const state = await readThreads(this.dataDir);
          return { text: JSON.stringify({ items: state.items
            .filter((item) => args.history === true || item.status === 'active')
            .map(({ id, text, status, source, sourceDate }) => ({ id, text, status, source, sourceDate })) }) };
        }
        if (!['add', 'done', 'drop'].includes(args.action)) return { failed: true, text: 'action 要用 list/add/done/drop。' };
        if (args.action !== 'add' && !args.id) return { failed: true, text: '完成或放下时请填写已有小事的 id。' };
        const out = await this.threadAction(args.action === 'add' ? { text: args.text } : { id: args.id, status: args.action === 'done' ? 'done' : 'dropped' }, 'coo');
        return { text: out.message };
      }
      case 'feast_life_skip': return await this.lifeFreeSkipTool(args);
      case 'feast_life_start': return await this.lifeFreeStartTool(args);
      case 'feast_life_day': return await this.lifeDayTool(args);
      case 'feast_life_style': {
        const out = await this.styleAction(args);
        return { text: JSON.stringify(out), ...(out.ok ? {} : { failed: true }) };
      }
      default: return { text: `[${name} 失败] 不认识这个工具。`, failed: true };
    }
  },

  serial(task) {
    const run = () => task();
    const result = this.queue.then(run, run);
    this.queue = result.then(() => {}, () => {});
    return result;
  },

  ensureStarted() {
    if (!this.started || !this.state) throw new Error('鱼的每一天还没启动；等它启用后再试。');
  },

  async start(host) {
    if (this.started) return;
    this.host = host;
    await this.ensureConfigSection();
    this.lib = await loadDishes(host?.log);
    try {
      this.state = await this.load();
      this.stateLoaded = true;
    } catch (err) {
      this.stateLoaded = false;
      this.state = newState(dayIn(this.timezone, this.now()));
      host?.log?.warn?.('鱼的每一天：吃过的记录读取失败，已停用吃饭写入，请到今天面板恢复', { err: msg(err) });
    }
    this.started = true;
    this.promptOverrideHint = this.promptOverrideNotice();
    if (this.promptOverrideHint) host?.log?.warn?.(this.promptOverrideHint);
    // envPromptVars() 是同步的：启动就得把今天/明天读进内存。
    // 落占位与推事件在 #lifeEnsure 里，重启幂等，不会重复叫她写同一天。
    try {
      await this.lifeEnsure(this.now());
      // 自由时间的记录也先读进来：状态行和面板要用，别等到第一拍 tick 才读。
      await this.freePlay(this.now());
    } catch (err) {
      host?.log?.warn?.('鱼的每一天：她的一天没读进来', { err: msg(err) });
    }
    // 启动就先取一次真实天气：envPromptVars() 是同步的，前缀重建时得有内存快照可读。
    // 取不到就保持「不提天气」，下一拍 tick 再试。
    try {
      await this.refreshWeather(this.now());
    } catch (err) {
      host?.log?.warn?.('鱼的每一天：启动时天气没取到', { err: msg(err) });
    }
    host?.log?.info?.('鱼的每一天已启动', {
      dishes: this.lib.dishes.length,
      cuisines: this.lib.cuisines.length,
      bad: this.lib.bad,
      eaten: this.state.eaten.length,
    });
    if (this.lib.bad) host?.log?.warn?.(`鱼的每一天：跳过了 ${this.lib.bad} 条坏数据`);

    // 启动后先看一拍（应用可能刚过饭点），之后按 tickSec 看表。
    this.timer = this.setInterval(() => { void this.serial(() => this.tick()); }, this.tickMs());
    this.setTimeout(() => { void this.serial(() => this.tick()); }, 2000);
  },

  async stop() {
    if (this.timer) {
      this.clearInterval(this.timer);
      this.timer = null;
    }
    this.started = false;
    this.lifeSegment = null;
    await this.serial(async () => {
      await this.flushFreeReminder();
      try { await this.save(); } catch { /* 停的时候存不上就算了 */ }
    });
    this.host = null;
  },
};
import { clampInt, msg } from './helpers.js';
