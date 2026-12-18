import { existsSync, readdirSync } from 'node:fs';
import { mkdir, unlink } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { readStoredJson, writeStoredJson, inspectStoredJson, restoreStoredJson } from '../storage.js';
import {
  COTTAGE_ACTIVITIES, COTTAGE_ACTIVITY_META, COTTAGE_CANVAS, CottageStore,
  cottageDir, cottageRoomFile, readCottageAssets, resolveCottageState, scheduleSegmentKey,
  deriveCottageTraces, isAwayScheduleItem, normalizeCollectiblesResult, resolvePaintingInfo,
} from '../cottage/index.js';
import { readThreads } from '../life/threads.js';
import { actualForDate } from '../life/actual.js';
import { albumPhoto, readAlbum } from '../life/album.js';
import { momentKey } from '../life/moments.js';
import {
  annotateActualSharedDates,
  buildDayDiary,
  journalFavoritesFile,
  readJournalFavorites,
  resolveJournalFavorites,
  toggleJournalFavorite,
  writeJournalFavorites,
} from '../life/journal.js';
import { lifeRhythm } from '../life/rhythm.js';
import { freeRhythmLine, invitationKind } from '../life/free.js';
import { readCalendarMonth, isValidCalendarMonth } from '../life/calendar.js';
import { LIFE_PRESETS } from '../life/presets.js';
import { DEFAULTS, EVENT_LIFE_FREE, ID, configGroups, panelText, text } from '../config.js';
import { addDays, classifyItem, cleanDay, clearDays, clearPlays, dateLabel, findItem, LIFE_KEEP_DAYS, listDays, newPlay, nextFreeSlotText, parseSlots, planFreeTick, readDay, readPlay, isWorkEvent, workScheduleKey, categoryOf, linkedMenu, storyLinkOn, STORY_RECORD_TAIL, zonedNow } from '../life/index.js';
import { filterMenuDishes, recommendMenuDishes, pickOne, tasteProfile, topTasteTags } from '../dishes.js';
import { dishInsightTags } from '../insights.js';
import { mealPicks } from '../meal-picks.js';
import { parseClock } from '../life/time.js';
import { isReturnTrip } from '../life/kind.js';
import { MAX_TABLE, PRESETS, adhocCombo, comboIdFrom, comboProblem, comboSize, findCombo, findPreset, normalizeCombo } from '../combos.js';
import { weatherFreeHint, weatherShort } from '../weather.js';
import { dayIn, eatCount, effectiveMealSlots, newState, nextMealText, normalizeState, planTick, recentEaten, servedRemaining, statusLine, WISHLIST_LIMIT } from '../state.js';
import { togetherView } from '../together.js';
import { sharedTables, sceneCourses, sceneKey } from '../household.js';

export const panelsRpcMethods = {
  cottageOn() {
    this.syncHotCfg?.();
    return this.cfg?.cottageEnabled !== false;
  },

  cottage() {
    if (!this.cottageStore) {
      this.cottageStore = new CottageStore({ dataDir: this.dataDir, now: () => this.now() });
    }
    return this.cottageStore;
  },

  async buildCottageView({ today, date, nowItem, nowKind, nowMinute, nowMs, rhythm, todayReactions, together, issues, moment,
    home, pending, actual, play, eaten }) {
    if (!this.cottageOn()) return { enabled: false };
    const snap = await this.cottage().snapshot();
    if (snap.damaged && Array.isArray(issues)) {
      const target = this.recordTargets().find((item) => item.key === 'cottage');
      const inspected = target ? await inspectStoredJson(target.file) : {};
      issues.push({
        key: 'cottage',
        label: target?.label ?? '鱼的家布置存档',
        ...inspected,
        status: 'error',
        message: snap.warning || inspected.message || '小屋存档损坏，原文件已保留。',
      });
    }
    const weatherSnap = this.weather?.ok
      ? { ...this.weather, text: weatherShort(this.weather) || '' }
      : null;
    const state = resolveCottageState({
      today,
      date,
      nowItem,
      nowKind,
      nowMinute,
      nowMs,
      tz: this.timezone,
      rhythm,
      weather: weatherSnap,
      todayReactions,
      together,
      moment,
      released: Boolean(!moment && nowItem && play?.done?.some(entry =>
        entry.at <= nowMs && entry.moment?.key === momentKey(nowItem))),
      tempActivity: snap.tempActivity,
      roomNote: snap.note,
      language: this.language,
    });
    let rawCollectibles = null;
    const collectiblesProvider = typeof this.readCollectibles === 'function'
      ? this.readCollectibles
      : (typeof this.host?.readCollectibles === 'function' ? this.host.readCollectibles : null);
    if (collectiblesProvider) {
      try {
        rawCollectibles = await collectiblesProvider({ nowMs, tz: this.timezone, language: this.language });
      } catch {
        rawCollectibles = null;
      }
    }
    return {
      enabled: true,
      motion: this.cfg?.cottageMotion !== false,
      tempActivityMin: this.cfgNumber('cottageTempActivityMin', 5, 240),
      revision: snap.revision,
      damaged: snap.damaged,
      warning: snap.warning,
      canvas: COTTAGE_CANVAS,
      state,
      traces: deriveCottageTraces({ nowMs, tz: this.timezone, date, language: this.language,
        today, home, pending, actual, play, eaten, together, moment, cottageState: state, dishesById: this.lib?.byId }),
      layout: snap.layout,
      note: snap.note,
      wish: snap.wish,
      customArt: snap.customArt,
      paintingInfo: resolvePaintingInfo({
        customArt: snap.customArt,
        paintingMeta: snap.paintingMeta,
        language: this.language,
      }),
      collectibles: normalizeCollectiblesResult(rawCollectibles, {
        dismissedIds: snap.dismissedCollectibles,
        language: this.language,
      }),
      activities: COTTAGE_ACTIVITIES.map((id) => ({
        id,
        label: this.language === 'en' ? COTTAGE_ACTIVITY_META[id].en : COTTAGE_ACTIVITY_META[id].label,
        spot: this.language === 'en' ? COTTAGE_ACTIVITY_META[id].spotEn : COTTAGE_ACTIVITY_META[id].spot,
      })),
    };
  },

  panelCombo(combo, resolve = true, seed = '') {
    const size = comboSize(combo);
    const view = {
      id: combo.id,
      name: combo.name,
      desc: combo.desc ?? '',
      kind: combo.kind ?? 'preset',
      size,
      slots: (combo.slots ?? []).map((s) => s.label ?? ''),
      dishes: [],
      missing: [],
      line: '',
      taste: null,
    };
    if (resolve) {
      const { dishes, missing, line, taste } = this.resolve(combo, seed || `${combo.id}|panel`);
      view.dishes = dishes.map((d) => ({
        id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
      }));
      view.missing = missing;
      view.line = line;
      view.taste = taste;
    }
    // 固定桌（主人攒的）要能回面板上"改"：把勾选的原样给出去。
    if (Array.isArray(combo.dishes) && combo.dishes.length) view.picked = combo.dishes.slice();
    return view;
  },

  panelDish(d) {
    return {
      id: d.id,
      name: d.name,
      alias: d.alias,
      cuisine: d.cuisine,
      category: d.category,
      region: d.region,
      ingredients: d.ingredients,
      method: d.method,
      serving: d.serving,
      taste: d.taste,
      texture: d.texture,
      aroma: d.aroma,
      finish: d.finish,
      prose: d.prose,
      keywords: d.keywords,
      eaten: this.state ? eatCount(this.state, d.id) : 0,
      wishlisted: this.state?.wishlist?.includes(d.id) === true,
    };
  },

  menuLibrary(filter) {
    if (filter?.quick !== 'wishlist') return this.lib;
    const wanted = new Set(this.state.wishlist ?? []);
    return { ...this.lib, dishes: this.lib.dishes.filter((dish) => wanted.has(dish.id)) };
  },

  async mealSelection(panel, method, options = {}) {
    if (!this.stateLoaded) return { ok: false, message: '饮食记录暂时读不到，请先在今天页恢复。' };
    const validIds = (ids) => Array.isArray(ids) && ids.length <= MAX_TABLE
      && new Set(ids).size === ids.length && ids.every((id) => typeof id === 'string' && this.lib.byId.has(id));
    const ids = options?.dishes ?? [];
    if (!validIds(ids)) return { ok: false, message: `请从菜单里选不同的菜，最多 ${MAX_TABLE} 道。` };
    if (method === 'pairMeal') {
      const { exclude = [], swap = '' } = options ?? {};
      if (!validIds(exclude) || (swap && (!this.lib.byId.has(swap) || ids.includes(swap) || ids.length >= MAX_TABLE))) {
        return { ok: false, message: '菜品有变化，请重新选择。' };
      }
      const context = this.foodContext();
      return { ok: true, ...mealPicks(this.lib, context, {
        keep: ids, exclude, swap, seed: dayIn(this.timezone, context.nowMs),
      }) };
    }
    if (!ids.length) return { ok: false, message: '先选一道菜吧。' };
    if (panel === 'today' && options.date !== dayIn(this.timezone, this.now())) {
      return { ok: false, stale: true, message: '已经是新的一天了，看看今天的新搭配吧。' };
    }
    const pending = this.servedView();
    const append = panel === 'menu' && Boolean(options.appendTo);
    if (pending || append) {
      const target = options.appendTo;
      if (!append || !pending || pending.at !== target.at || !Array.isArray(target.ids)
        || pending.remaining !== target.ids.length || pending.leftItems.some((dish, index) => dish.id !== target.ids[index])) {
        return { ok: false, stale: true, pending, message: '桌上的菜变了，请看一眼再端。' };
      }
    }
    const set = panel === 'menu' && typeof options.setId === 'string'
      ? (await this.allCombos()).find((entry) => entry.id === options.setId) : null;
    if (ids.length === 1 && !set) return this.feedDish(ids[0], { append });
    return this.feedCombo(set || { id: 'hand-picked', name: panel === 'today' ? '今日小桌' : '一起挑的一桌' },
      ids.map((id) => this.lib.byId.get(id)), '', { append });
  },

  panelWishlist(context) {
    return (this.state.wishlist ?? []).map((id) => {
      const dish = this.lib.byId.get(id);
      return dish ? {
        id, name: dish.name, cuisine: dish.cuisine, category: dish.category,
        tasteTags: topTasteTags(dish.taste, 2), insightTags: dishInsightTags(dish, context),
        eaten: eatCount(this.state, dish.id), unavailable: false,
      } : {
        id, name: id, cuisine: '', category: '', tasteTags: [], insightTags: [],
        eaten: eatCount(this.state, id), unavailable: true,
      };
    });
  },

  async writeWishlist(opts) {
    const id = typeof opts?.dishId === 'string' ? opts.dishId : '';
    if (!id || typeof opts?.wanted !== 'boolean' || (opts.wanted && !this.lib.byId.has(id))) {
      return { ok: false, message: '请选择菜单里的菜，并说明是否放进想端清单。' };
    }
    const state = this.stateDraft();
    const wishlist = new Set(state.wishlist ?? []);
    if (opts.wanted && !wishlist.has(id) && wishlist.size >= WISHLIST_LIMIT) {
      return { ok: false, message: '想端清单已经留了 100 道，可以先挪出一道，再添新的。' };
    }
    if (opts.wanted) wishlist.add(id);
    else wishlist.delete(id);
    state.wishlist = [...wishlist];
    await this.save(state);
    return { ok: true, wishlist: [...state.wishlist], wishlisted: wishlist.has(id) };
  },

  async calendarState() {
    try {
      const raw = await readStoredJson(this.stateFile());
      const validEntry = (entry) => entry && typeof entry.id === 'string' && entry.id.trim()
        && Number.isSafeInteger(entry.at) && Math.abs(entry.at) <= 8_640_000_000_000_000;
      const recordsAvailable = raw === null || (Array.isArray(raw.eaten) && raw.eaten.every(validEntry));
      return { eaten: raw === null ? [] : normalizeState({ ...raw,
        eaten: Array.isArray(raw.eaten) ? raw.eaten.filter(validEntry) : [],
      }, dayIn(this.timezone, this.now())).eaten, recordsAvailable };
    } catch {
      return { eaten: [], recordsAvailable: false };
    }
  },

  calendarMealKey(eaten, month) {
    return JSON.stringify(eaten.filter((entry) => Number.isSafeInteger(entry.at)
      && Math.abs(entry.at) <= 8_640_000_000_000_000
      && dayIn(this.timezone, entry.at).startsWith(`${month}-`)));
  },

  async calendarMonth(rawMonth) {
    const nowMs = this.now();
    const today = dayIn(this.timezone, nowMs);
    const month = rawMonth === undefined ? today.slice(0, 7) : rawMonth;
    if (!isValidCalendarMonth(month)) throw new Error('月份必须是严格合法的 YYYY-MM。');
    const cached = this.calendarCache.get(month);
    if (cached && cached.today === today && cached.timezone === this.timezone
      && nowMs >= cached.at && nowMs - cached.at < 30_000) return structuredClone(cached.value);
    const records = await this.calendarState();
    const value = await readCalendarMonth(this.dataDir, month, {
      ...records, nowMs, timezone: this.timezone,
    });
    // Bound memory while keeping the common adjacent-month navigation warm.
    if (this.calendarCache.size >= 12) this.calendarCache.delete(this.calendarCache.keys().next().value);
    this.calendarCache.set(month, { at: nowMs, today, timezone: this.timezone,
      meals: this.calendarMealKey(records.eaten, month), recordsAvailable: records.recordsAvailable, value });
    return structuredClone(value);
  },

  notifyToday() {
    if (!this.todaySockets.size) return;
    queueMicrotask(() => {
      for (const socket of this.todaySockets) {
        try { socket.send('schedule'); }
        catch { this.todaySockets.delete(socket); }
      }
    });
  },

  webUi(language = 'zh') {
    this.language = language === 'en' ? 'en' : 'zh';
    const t = text(this.language);
    const p = panelText(this.language);
    const now = this.now();
    const state = this.state ?? newState(dayIn(this.timezone, now));
    const eatenToday = state.eaten.filter((e) => dayIn(this.timezone, e.at) === dayIn(this.timezone, now)).length;
    const total = this.lib?.dishes.length ?? 0;

    return {
      label: t.label,
      lamps: [{
        label: t.lamp,
        state: this.started ? 'online' : 'offline',
        hint: this.started ? [statusLine(state, this.cfg, now, this.timezone, this.ownMealSlots()), this.promptOverrideHint].filter(Boolean).join(' ') : t.stopped,
      }],
      badges: [
        { label: t.badgeToday, value: eatenToday, tone: eatenToday > 0 ? 'on' : 'plain' },
        { label: t.badgeNext, value: nextMealText(state, this.cfg, now, this.timezone, this.ownMealSlots()), tone: 'plain' },
      ],
      panels: [
        { id: 'today', title: p.today.title, description: p.today.description, getMethods: ['list', 'day', 'work', 'workPolicy', 'review', 'calendar', 'viewState', 'cottageAssets', 'pairMeal', 'journalFavorites', 'album'] },
        { id: 'menu', title: p.menu.title, description: p.menu.description, getMethods: ['list', 'dish', 'random', 'recommend', 'pending', 'together', 'viewState', 'pairMeal', 'mealSets'] },
        { id: 'together', title: p.together.title, description: p.together.description, getMethods: ['list', 'feed', 'invite', 'bite', 'take', 'accept', 'decline', 'reply', 'end', 'viewState'] },
        { id: 'history', title: p.history.title, description: p.history.description, getMethods: ['list', 'summary', 'viewState'] },
      ],
      invoke: (panel, method, args) => this.serial(() => this.invoke(panel, method, args ?? [])),
      stream: (panel, socket) => {
        if (panel !== 'today' || !this.started) return socket.close();
        this.todaySockets.add(socket);
        socket.onClose(() => this.todaySockets.delete(socket));
      },
      config: configGroups(this.language),
      promptDocs: [{
        key: `worlds.${ID}.env`,
        title: t.label,
        description: t.prompt,
        path: ENV_PROMPT,
        role: 'envPrompt',
      }],
      storage: [{
        key: 'state',
        label: t.storage.label,
        kind: 'disk',
        location: this.stateFile(),
        danger: true,
        note: t.storage.note,
        stat: () => (this.lib
          ? `${state.eaten.length} 回吃过的 · ${state.reactions.length} 条反应 · 库里 ${this.lib.dishes.length} 道菜`
          : '菜品库还没载入（世界未启动）'),
        clear: () => this.serial(() => this.clearState()),
      }, {
        // 自定义套餐单独一项：它是主人写的内容，不该跟着"吃过的记录"一起被清掉。
        key: 'combos',
        label: t.storage.combosLabel,
        kind: 'disk',
        location: this.combosFile(),
        danger: true,
        note: t.storage.combosNote,
        stat: () => `${(this.combos ?? []).length} 桌（内置的 ${PRESETS.length} 套不算在这里）`,
        clear: () => this.serial(() => this.clearCombos()),
      }, {
        // 她写下的那些日子独立一项：清「吃过的记录」不该把她的日子一起抹掉。
        key: 'feast-life',
        label: t.storage.lifeLabel,
        kind: 'disk',
        location: this.lifeDirectory(),
        danger: true,
        note: t.storage.lifeNote,
        stat: () => {
          try {
            const n = readdirSync(this.lifeDirectory()).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).length;
            return `${n} 天日程${this.lifeToday ? `（今天：${this.lifeToday.dayType?.name ?? ''}）` : ''}`;
          } catch {
            return '还没有日程';
          }
        },
        clear: () => this.serial(() => this.clearLife()),
      }, {
        // 鱼的家布置与心愿独立一项：清日程或吃过的记录都不会抹掉小屋布置。
        key: 'cottage',
        label: t.storage.cottageLabel,
        kind: 'disk',
        location: cottageDir(this.dataDir),
        danger: true,
        note: t.storage.cottageNote,
        stat: () => {
          if (!this.cottageOn()) return '小屋模块已关闭';
          return existsSync(cottageRoomFile(this.dataDir)) ? '已保存自定义小屋存档' : '默认 16 件布置（尚未修改）';
        },
        clear: () => this.serial(() => this.clearCottage()),
      }],
    };
  },

  async clearCottage() {
    const out = await this.cottage().clear();
    this.host?.log?.info?.('鱼的每一天：鱼的家数据已清空');
    return out;
  },

  async clearLife() {
    const n = await clearDays(this.dataDir);
    const p = await clearPlays(this.dataDir);
    this.invalidateCalendar();
    this.lifeToday = null;
    this.lifeTomorrow = null;
    this.lifeSegment = null;
    this.play = null;
    this.resetMoments(this.now());
    this.freePendingSave = null;
    this.host?.log?.info?.('鱼的每一天：她的一天已清空', { days: n, plays: p });
    return `她的 ${n} 天日程${p ? `和 ${p} 天的自由时间记录` : ''}清了（含这些记录的备份）；吃过的记录、口味画像和主人攒的套餐都没动。`;
  },

  async clearCombos() {
    await this.saveCombos([]);
    await unlink(`${this.combosFile()}.bak`).catch((err) => { if (err?.code !== 'ENOENT') throw err; });
    this.host?.log?.info?.('鱼的每一天：自定义套餐已清空');
    return '主人攒的桌清了；内置的套餐和她吃过的记录都没动。';
  },

  async clearState() {
    const day = dayIn(this.timezone, this.now());
    const fresh = newState(day);
    // 今天叫过哪几顿留着：清了记录不该让她马上又被叫一次。
    fresh.fired = this.state?.fired ?? {};
    fresh.pending = this.state?.pending ?? null;
    fresh.skippedDay = this.state?.skippedDay ?? '';
    fresh.wishlist = [...(this.state?.wishlist ?? [])];
    if (this.state?.home) fresh.home = { ...structuredClone(this.state.home), tables: [] };
    for (const note of fresh.home.notes) delete note.takenAt;
    await this.save(fresh);
    this.invalidateCalendar();
    await unlink(`${this.stateFile()}.bak`).catch((err) => { if (err?.code !== 'ENOENT') throw err; });
    this.host?.log?.info?.('鱼的每一天：吃过的记录已清空');
    return '吃过的记录清了；菜单、菜品库和主人攒的套餐都没动。';
  },

  recordTargets() {
    const date = zonedNow(this.timezone, this.now()).date;
    return [
      { key: 'state', label: '吃过的记录', file: this.stateFile() },
      { key: 'combos', label: '保存的套餐', file: this.combosFile(), allowArray: true },
      { key: 'workPolicy', label: '工作排程设置', file: this.workPolicyFile() },
      { key: 'today', label: '今天的安排', file: join(this.lifeDirectory(), `${date}.json`) },
      { key: 'tomorrow', label: '明天的安排', file: join(this.lifeDirectory(), `${addDays(date, 1)}.json`) },
      { key: 'play', label: '今天留下的事', file: join(this.lifeDirectory(), `play-${date}.json`) },
      { key: 'threads', label: '还想继续的小事', file: join(this.dataDir, 'feast', 'threads.json') },
      { key: 'journalFavorites', label: '手账收藏', file: journalFavoritesFile(this.dataDir) },
      ...(this.cottageOn() ? [{ key: 'cottage', label: '鱼的家布置存档', file: cottageRoomFile(this.dataDir) }] : []),
    ];
  },

  async recovery(opts) {
    const target = this.recordTargets().find((item) => item.key === opts?.key);
    if (!target || !['reload', 'restore'].includes(opts?.action)) return { ok: false, message: '请选择可恢复的记录和操作。' };
    try {
      if (opts.action === 'restore') {
        await restoreStoredJson(target.file, { allowArray: target.allowArray === true });
        if (['state', 'play'].includes(target.key)) {
          this.invalidateCalendar(target.key === 'state' ? null : zonedNow(this.timezone, this.now()).date);
        }
      }
      if (target.key === 'state') {
        const loaded = await this.load();
        this.state = loaded;
        this.stateLoaded = true;
        this.invalidateCalendar();
      } else if (target.key === 'combos') {
        this.combos = null;
        await this.loadCombos();
      } else if (target.key === 'play') {
        const loaded = await readPlay(this.dataDir, zonedNow(this.timezone, this.now()).date);
        this.play = loaded ?? newPlay(zonedNow(this.timezone, this.now()).date);
        if (opts.action === 'restore') this.freePendingSave = null;
        else await this.flushFreeReminder();
      } else if (target.key === 'workPolicy') {
        await this.workSchedulingEnabled();
      } else if (target.key === 'threads') {
        this.meetingState = await readThreads(this.dataDir);
      } else if (target.key === 'journalFavorites') {
        await readJournalFavorites(this.dataDir);
      } else if (target.key === 'cottage') {
        const snap = await this.cottage().snapshot();
        if (snap.damaged) throw new Error(snap.warning || '小屋存档损坏。');
      } else {
        const date = zonedNow(this.timezone, this.now()).date;
        const day = await readDay(this.dataDir, target.key === 'today' ? date : addDays(date, 1));
        if (target.key === 'today') this.lifeToday = day;
        else this.lifeTomorrow = day;
      }
      if (opts.action === 'reload' && ['state', 'play'].includes(target.key)) {
        this.invalidateCalendar(target.key === 'state' ? null : zonedNow(this.timezone, this.now()).date);
      }
      return { ok: true, message: opts.action === 'restore' ? '已从备份恢复，原文件已另存保留。' : '已重新读取记录。' };
    } catch (err) {
      return { ok: false, message: msg(err) };
    }
  },

  async todayData() {
    this.syncHotCfg?.();
    const now = this.now();
    const z = zonedNow(this.timezone, now);
    const issues = [];
    const safeRead = async (key, load, fallback) => {
      try { return await load(); }
      catch (err) {
        const target = this.recordTargets().find((item) => item.key === key);
        const inspected = target ? await inspectStoredJson(target.file, { allowArray: target.allowArray === true }) : {};
        issues.push({ key, label: target?.label ?? key, ...inspected, status: 'error', message: msg(err) });
        return fallback;
      }
    };
    const workSchedulingEnabled = await safeRead('workPolicy', () => this.workSchedulingEnabled(), false);
    const today = this.outingView(await safeRead('today', () => readDay(this.dataDir, z.date), null), now);
    const tomorrow = await safeRead('tomorrow', () => readDay(this.dataDir, addDays(z.date, 1)), null);
    const play = await safeRead('play', async () => {
      const value = await readPlay(this.dataDir, z.date);
      return this.freePendingSave?.date === z.date ? this.freePendingSave : value ?? newPlay(z.date);
    }, newPlay(z.date));
    const threads = await safeRead('threads', () => readThreads(this.dataDir), { items: [] });
    const journalFavStore = await safeRead('journalFavorites', () => readJournalFavorites(this.dataDir), { version: 1, items: [] });
    for (const target of this.recordTargets().filter((item) => ['state', 'combos'].includes(item.key))) {
      const status = await inspectStoredJson(target.file, { allowArray: target.allowArray === true });
      if (status.status === 'error' || (target.key === 'state' && !this.stateLoaded)) {
        issues.push({ key: target.key, label: target.label, ...status, status: 'error' });
      }
    }
    let dates = [];
    try { dates = await listDays(this.dataDir, LIFE_KEEP_DAYS); }
    catch (err) { this.host?.log?.warn?.('鱼的每一天：往期目录读取失败', { err: msg(err) }); }
    const recent = [];
    for (const date of dates) {
      try {
        const day = await readDay(this.dataDir, date);
        if (day) recent.push({ date, dayType: day.dayType?.name ?? '', title: day.title, mood: day.mood, count: day.items.length, source: day.source });
      } catch { /* 单个损坏往期不遮住整个生活首页；打开时仍会明确报错。 */ }
    }
    const i = findItem(today, z.minute);
    const slots = parseSlots(this.cfg?.lifeFreeSlots ?? DEFAULTS.lifeFreeSlots);
    // 用刚读到的 today，不用 #lifeToday 快照：面板这条路上日程可能刚被改过，
    // 拿旧快照会把「她刚定的饭点」显示成配置那组。
    const ownMeal = this.cfg?.mealSlotsByHer === false || !today?.mealSlots?.length ? null : today.mealSlots;
    const mealSlots = this.cfg?.mealReminder === false ? [] : effectiveMealSlots(this.cfg, ownMeal);
    const skippedSlots = Object.entries(play.skippedSlots ?? {});
    const freeEnabled = this.freeOn() && !issues.some((issue) => issue.key === 'play');
    const todayWorkEvents = today?.items.filter(isWorkEvent) ?? [];
    // 复用调度判据，只在快照上试算：读首页既不消耗档位，也不清除真实 pending。
    const mealSnapshot = { ...this.state, fired: { ...this.state.fired }, pending: this.state.pending ? { ...this.state.pending } : null };
    const mealPlan = planTick(mealSnapshot, this.cfg, now, this.timezone, ownMeal, this.startupMeal);
    const nextMealSlot = parseSlots(mealSlots.join(',')).find(({ hm, min }) => min > z.minute && !mealSnapshot.fired[hm]);
    const mealSlot = ['fire', 'retry'].includes(mealPlan.action) ? mealPlan.slot
      : mealSnapshot.pending?.slot ?? nextMealSlot?.hm ?? '';
    // 先找仍可处理的档位，再用这一刻/那一档的日程解释睡眠或忙碌。
    const freePlan = planFreeTick(play, this.cfg, { nowMin: z.minute, kind: 'free' });
    const freeSlot = freePlan.action === 'fire' ? { hm: freePlan.slot, min: z.minute }
      : slots.find(({ hm, min }) => min > z.minute && !(hm in play.fired));
    const freeItem = freeSlot ? today?.items[findItem(today, freeSlot.min)] : null;
    const freeKind = invitationKind(freeItem);
    const latestFreeSkip = skippedSlots.reduce((latest, entry) =>
      !latest || entry[1].at >= latest[1].at ? entry : latest, null);
    const mealStatus = this.cfg?.mealReminder === false ? 'off'
      : !this.stateLoaded ? 'unavailable'
      : this.state.skippedDay === z.date ? 'paused'
      : !mealSlots.length ? 'unconfigured'
      : mealPlan.action === 'fire' ? (mealPlan.catchup ? 'catchUp' : 'due')
      : mealPlan.action === 'retry' ? 'retry'
      : mealSnapshot.pending ? 'waiting'
      : mealSlot ? 'scheduled' : 'finished';
    const freeStatus = !this.freeOn() ? 'off'
      : !freeEnabled ? 'unavailable'
      : play.skipped ? 'paused'
      : !slots.length ? 'unconfigured'
      : !freeSlot ? 'finished'
      : freeKind === 'asleep' ? 'asleep'
      : freeKind === 'busy' ? (this.cfg?.lifeFreeBusyCall === true ? 'checkIn' : 'busy')
      : freePlan.action === 'fire' ? (freePlan.slot === '补' ? 'catchUp' : 'due')
      : 'scheduled';
    const eaten = this.stateLoaded ? this.state.eaten.filter((entry) => entry.at <= now && dayIn(this.timezone, entry.at) === z.date) : [];
    const allShared = this.stateLoaded ? sharedTables(this.state, now) : [];
    const todayShared = allShared.filter((entry) => dayIn(this.timezone, entry.at) === z.date);
    const actual = annotateActualSharedDates(
      actualForDate(eaten, play, z.date, this.timezone, now).filter((entry) => entry.at <= now),
      allShared,
      this.timezone,
    );
    const nowItem = i >= 0 ? { ...today.items[i], displayCategory: categoryOf(today.items[i]) } : null;
    if (isReturnTrip(nowItem)) nowItem.returnTrip = true;
    const nowKind = classifyItem(i >= 0 ? today.items[i] : null);
    const live = this.liveMoment(now, nowItem, play);
    const rhythm = lifeRhythm({ today, tz: this.timezone, nowMs: now, actual, threads, moment: live,
      todayMeals: this.stateLoaded ? this.state.eaten : [], shared: allShared, todayReactions: this.stateLoaded ? this.state.reactions : [] });
    const progress = await this.linkedProgress(play, threads, now);
    const lastByThread = progress.map(({ thread, date, activity, note, startedOnly, lastNote, pose, phase }) =>
      ({ id: thread.id, date, activity, note, startedOnly, lastNote, pose, phase }));
    const moment = live ? { activity: live.activity, source: live.source, at: live.at, fromDate: live.fromDate,
      hm: zonedNow(this.timezone, live.since ?? live.at).hm, threadId: live.threadId, pose: live.pose,
      joinedAt: live.joinedAt, since: live.since, checkpoint: live.checkpoint,
      thread: threads.items.find(thread => thread.id === live.threadId)?.text ?? '',
      lastNote: lastByThread.find(entry => entry.id === live.threadId)?.lastNote } : null;
    // 同一次读取统一使用 now，包括这些只读视图内部的 TTL 判定。
    const viewContext = Object.create(this);
    viewContext.now = () => now;
    const togetherSnap = this.stateLoaded ? viewContext.togetherView() : null;
    const pending = this.stateLoaded ? viewContext.servedView() : null;
    const mealIdea = this.lifeOn() && this.stateLoaded && !pending
      ? mealPicks(this.lib, this.foodContext(now), { seed: `${z.date}|${mealSlot || rhythm.phase}` })
      : null;
    const home = this.stateLoaded ? this.homeView(now) : null;
    const todayMet = threads.items.filter((item) => item.meeting?.confirmed && item.status === 'done'
      && item.updatedAt <= now && dayIn(this.timezone, item.updatedAt) === z.date);
    const doneThreads = threads.items.filter((item) => !item.meeting && item.status === 'done'
      && item.updatedAt <= now && dayIn(this.timezone, item.updatedAt) === z.date);
    const todayNotes = (home?.notes ?? []).filter((note) => note.at <= now && dayIn(this.timezone, note.at) === z.date);
    const todayReactionsWithNote = this.stateLoaded
      ? (this.state.reactions ?? []).filter((r) => r.at <= now && dayIn(this.timezone, r.at) === z.date && typeof r.note === 'string' && r.note.trim())
      : [];
    const diary = buildDayDiary({
      date: z.date,
      timezone: this.timezone,
      actual,
      shared: todayShared,
      met: todayMet,
      doneThreads,
      reactions: todayReactionsWithNote,
      notes: todayNotes,
      language: this.language,
    });
    const journalFavorites = resolveJournalFavorites({
      storedItems: journalFavStore.items,
      state: this.state,
      stateLoaded: this.stateLoaded,
      threads,
      nowMs: now,
      timezone: this.timezone,
      language: this.language,
    });
    const cottageData = await this.buildCottageView({
      today, date: z.date, nowItem, nowKind, nowMinute: z.minute, nowMs: now,
      rhythm, todayReactions: this.stateLoaded ? this.state.reactions : [], together: togetherSnap, issues, moment,
      home, pending, actual, play, eaten,
    });
    return {
      enabled: this.lifeOn(), date: z.date, tomorrowDate: addDays(z.date, 1), nowMinute: z.minute, nowHm: z.hm,
      timezone: this.timezone,
      weather: this.weather?.ok && this.weather.kind ? { kind: this.weather.kind, text: weatherShort(this.weather) || '' } : null,
      nowItem,
      nowKind,
      moment, lastByThread,
      cottage: cottageData,
      today: this.presentDay(today), tomorrow: this.presentDay(tomorrow), recent,
      upcoming: (today?.items ?? []).filter((item) => parseClock(item.start) > z.minute).slice(0, 3)
        .map((item) => ({ ...item, displayCategory: categoryOf(item) })),
      freePlanSlots: this.freePlanSlots(today, now),
      fillFreePending: Boolean(today?.freePlanRequest && now - today.freePlanRequest.at < REWRITE_COOLDOWN_MS
        && this.freePlanSlots(today, now).length),
      fillFreeAvailable: this.freePlanSlots(today, now).length > 0
        && (!today?.freePlanRequest || now - today.freePlanRequest.at >= REWRITE_COOLDOWN_MS),
      actual, threads, rhythm, lifePresets: LIFE_PRESETS, canApplyLifePreset: Boolean(this.persist), storageIssues: issues,
      pending, mealIdea, home,
      shared: todayShared, met: todayMet, doneThreads, diary, journalFavorites,
      meetings: this.meetingViews(threads, now, [today, tomorrow]),
      together: togetherSnap,
      planRetryAvailable: tomorrow?.source === 'pending' && now - tomorrow.generatedAt >= REWRITE_COOLDOWN_MS
        && now - (this.lifeRewriteAt[tomorrow.date] ?? 0) >= REWRITE_COOLDOWN_MS,
      mealSlots,
      mealSlotsByHer: ownMeal !== null,
      reminders: {
        meal: { status: mealStatus, slot: mealSlot, source: ownMeal ? 'her' : 'config' },
        free: {
          status: freeStatus,
          slot: freeSlot?.hm ?? '',
          lastSkipped: freeEnabled && latestFreeSkip ? { slot: latestFreeSkip[0], doing: latestFreeSkip[1].doing } : null,
        },
      },
      workSchedulingEnabled,
      workSchedulingError: issues.some((issue) => issue.key === 'workPolicy'),
      work: today?.work === true,
      workConflicts: today?.work === false ? todayWorkEvents : [],
      retainedWork: {
        today: Boolean(today?.items.length && (today.work || todayWorkEvents.length)),
        tomorrow: Boolean(tomorrow?.items.length && (tomorrow.work || tomorrow.items.some(isWorkEvent))),
      },
      workUndoAvailable: Boolean(today?.workUndo && today.workUndo.expected === workScheduleKey(today)),
      tomorrowWritten: Boolean(tomorrow?.items?.length),
      eatenToday: eaten.map((e) => ({ at: e.at, name: e.name || e.id, by: e.by, bite: e.bite === true })),
      free: {
        enabled: this.freeOn() && !issues.some((issue) => issue.key === 'play'),
        manualAvailable: this.lifeOn() && !issues.some((issue) => issue.key === 'play'),
        slots: slots.map((s) => s.hm), done: play.done,
        skipped: play.skipped, next: this.freeOn() ? nextFreeSlotText(play, this.cfg, z.minute) : '',
        busyCall: this.cfg?.lifeFreeBusyCall === true,
        skippedSlots: Object.entries(play.skippedSlots ?? {}).map(([slot, v]) => ({ slot, doing: v.doing })).sort((a, b) => a.slot.localeCompare(b.slot)),
      },
    };
  },

  async invoke(panel, method, args) {
    this.ensureStarted();
    this.syncHotCfg?.();
    if (method === 'viewState' && ['today', 'menu', 'together', 'combo', 'history'].includes(panel)) {
      const now = this.now();
      return { ok: true, scope: this.uiScope, date: dayIn(this.timezone, now), timezone: this.timezone };
    }
    if (!this.stateLoaded && panel !== 'today') throw new Error('吃过的记录读取失败；请到今天面板恢复。');
    if (['today', 'menu', 'together'].includes(panel) && method === 'home') {
      if (!['pairWish', 'rememberWish', 'dismissWish', 'favorite', 'fold', 'keep', 'bring', 'share', 'splitPlate', 'putBack'].includes(args[0]?.action)) {
        return { ok: false, message: '没有这个操作。' };
      }
      try { return await this.householdAction(args[0]); }
      catch (err) { return { ok: false, message: msg(err) }; }
    }
    if (['today', 'menu'].includes(panel) && ['pairMeal', 'serveSelection'].includes(method)) {
      return await this.mealSelection(panel, method, args[0]);
    }
    const p = panelText(this.language);

    const setMethod = panel === 'menu' && ({ mealSets: 'list', saveSet: 'save', removeSet: 'remove' })[method];
    if (panel === 'combo' || setMethod) {
      switch (setMethod || method) {
        case 'list': {
          const all = await this.allCombos();
          const [opts] = args;
          const resolve = !opts || opts.resolve !== false;
          // 面板把每张卡的种子先算好、整张表传进来（`{ [comboId]: seed }`）：
          // 它预览时用的和「端这一桌」用的是同一颗。缺省（不给 seeds）仍走
          // `<comboId>|panel`，feast_combos 这类只读调用方行为不变。
          const seeds = opts && typeof opts === 'object' && opts.seeds && typeof opts.seeds === 'object'
            ? opts.seeds
            : null;
          const card = (c) => this.panelCombo(c, resolve, typeof seeds?.[c.id] === 'string' ? seeds[c.id] : '');
          const sets = {
            pending: this.servedView(),
            presets: all.filter((c) => c.kind === 'preset').map(card),
            custom: all.filter((c) => c.kind === 'custom').map(card),
            max: MAX_TABLE,
          };
          if (setMethod) return sets;
          return {
            ...sets,
            total: this.lib.dishes.length,
            cuisines: this.lib.cuisines,
            categories: this.lib.categories,
            categoryCuisines: this.lib.categoryCuisines,
            items: filterMenuDishes(this.lib, this.state, {}, this.now()).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              region: d.region, keywords: d.keywords, tasteTags: topTasteTags(d.taste, 2),
            })),
          };
        }
        case 'save': {
          const [raw] = args;
          // 先按原始输入查"同一道菜出现两次"——normalizeCombo 会去重，
          // 等它跑完就永远看不出重复了，那成了替主人悄悄改桌。
          const rawIds = Array.isArray(raw?.dishes) ? raw.dishes : [];
          if (rawIds.length > MAX_TABLE || rawIds.some((id) => typeof id !== 'string' || !this.lib.byId.has(id))) {
            return { ok: false, message: `请从菜单里选菜，一桌最多 ${MAX_TABLE} 道。` };
          }
          if (new Set(rawIds).size !== rawIds.length) {
            return { ok: false, message: '同一道菜在一桌里出现了两次。' };
          }
          const c = normalizeCombo(raw);
          const problem = c ? comboProblem(c, this.lib) : '这一桌得起个名字。';
          if (problem) return { ok: false, message: problem };
          const list = await this.loadCombos();
          const taken = new Set([...list.map((x) => x.id), ...PRESETS.map((x) => x.id)]);
          const now = this.now();
          const existing = raw?.id ? list.find((x) => x.id === raw.id) : null;
          if (setMethod && raw?.id && !existing) return { ok: false, stale: true, message: '这份餐单已被移除，请重新查看我的餐单。' };
          if (existing) {
            const changed = { ...existing, name: c.name, desc: raw.desc === undefined ? existing.desc : c.desc, dishes: c.dishes, updatedAt: now };
            await this.saveCombos(list.map((item) => item === existing ? changed : item));
            return { ok: true, message: `改好了：${c.name}`, combo: this.panelCombo(changed, true) };
          }
          const id = comboIdFrom(c.name, taken);
          const made = { ...c, id, createdAt: now, updatedAt: now };
          await this.saveCombos([...list, made]);
          return { ok: true, message: `存下来了：${c.name}`, combo: this.panelCombo(made, true) };
        }
        case 'remove': {
          const [id] = args;
          const list = await this.loadCombos();
          const left = list.filter((c) => c.id !== String(id ?? ''));
          if (left.length === list.length) return { ok: false, message: '没有这一桌。' };
          await this.saveCombos(left);
          return { ok: true, message: '删掉了。' };
        }
        case 'serve': {
          // 端一张桌：预设 / 自定义 / 面板上现勾的几道，都走这里。
          const [opts] = args;
          const o = opts && typeof opts === 'object' ? opts : {};
          let combo = null;
          let dishes = null;
          const missing = [];

          // 面板上现勾的那几道：直接按 id 端，不走槽位现配。
          // 勾选是主人当场定的，再按槽位重配一遍就成了"端过去跟你挑的不一样"。
          const hand = Array.isArray(o.dishes) ? o.dishes.filter((x) => typeof x === 'string') : [];
          if (hand.length) {
            const picked = hand.map((id) => this.lib.byId.get(id)).filter(Boolean);
            if (!picked.length) return { ok: false, message: '这几道菜库里都没有。' };
            combo = {
              id: o.id ?? 'hand-picked',
              name: typeof o.name === 'string' && o.name.trim() ? o.name.trim() : '现勾的一桌',
              kind: 'custom',
              dishes: picked.map((d) => d.id),
            };
            dishes = picked;
          } else {
            if (o.id) {
              const all = await this.allCombos();
              combo = findCombo(all, o.id) ?? findPreset(o.id);
            }
            if (!combo) {
              combo = adhocCombo({
                size: o.size ?? this.cfgNumber('comboSize', 1, 12),
                cuisine: o.cuisine ?? '',
              });
            }
            // 种子由面板给（它预览时用的同一个），这样"看到的就是端过去的"。
            const seed = typeof o.seed === 'string' && o.seed ? o.seed
              : `${combo.id}|${dayIn(this.timezone, this.now())}`;
            const r = this.resolve(combo, seed);
            dishes = r.dishes;
            missing.push(...r.missing);
          }

          if (!dishes.length) {
            return { ok: false, message: `这一桌配不出菜来${missing.length ? `：${missing.join('；')}` : ''}。` };
          }
          const r = await this.feedCombo(combo, dishes, '');
          return { ...r, missing };
        }
        default:
          return { ok: false, message: `套餐面板没有这个方法：${method}` };
      }
    }

    if (panel === 'together') {
      if (['bite', 'take'].includes(method) && args[1]?.fromTable) {
        await this.togetherSettle();
        const pending = this.servedView();
        const id = method === 'bite' ? args[0] : args[0]?.id;
        const selected = pending?.leftItems.find(item => item.id === id);
        if (!pending || pending.at !== args[1].at || !selected || (selected.food?.revision || '') !== (args[1].revision || '')) {
          return { ok: false, stale: true, message: '桌上的菜变了，看看还剩哪些吧。' };
        }
      }
      switch (method) {
        case 'list': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const context = this.foodContext();
          const items = filterMenuDishes(this.lib, this.state, f, context.nowMs, context);
          const cap = clampInt(f.limit, 1, 60, 24);
          const offset = clampInt(f.offset, 0, items.length, 0);
          await this.togetherSettle();
          return {
            together: this.togetherView(),
            home: { foods: this.homeView().foods },
            pending: this.servedView(),
            total: this.lib.dishes.length,
            matched: items.length,
            offset,
            cuisines: this.lib.cuisines,
            categories: this.lib.categories,
            wishlist: [...(this.state.wishlist ?? [])],
            wishlistItems: this.panelWishlist(context),
            items: items.slice(offset, offset + cap).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              tasteTags: topTasteTags(d.taste, 2),
              insightTags: dishInsightTags(d, context),
            })),
          };
        }
        case 'suggest': {
          const [options] = args;
          const opts = options && typeof options === 'object' ? options : {};
          await this.togetherSettle();
          const onTable = servedRemaining(this.state);
          const excludeIds = [
            ...onTable,
            ...(Array.isArray(opts.exclude) ? opts.exclude.slice(0, 24).map(String) : []),
          ];
          const context = this.foodContext();
          const courses = sceneCourses[sceneKey(this.state.together.scene)];
          const library = courses ? { ...this.lib, dishes: this.lib.dishes.filter(dish => courses.includes(dish.category)) } : this.lib;
          const items = recommendMenuDishes(library, this.state, {
            limit: clampInt(opts.count, 1, 6, 6),
            cap: 6,
            nowMs: context.nowMs,
            context,
            rng: this.random,
            excludeIds,
            maxPerCategory: 2,
          }).map((d) => ({
            id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
            tasteTags: topTasteTags(d.taste, 2),
            insightTags: dishInsightTags(d, context),
            eaten: eatCount(this.state, d.id),
          }));
          if (courses) items.sort((first, second) => courses.indexOf(first.category) - courses.indexOf(second.category));
          return {
            ok: true,
            together: this.togetherView(),
            home: { foods: this.homeView().foods },
            pending: this.servedView(),
            total: this.lib.dishes.length,
            wishlist: [...(this.state.wishlist ?? [])],
            wishlistItems: this.panelWishlist(context),
            items,
          };
        }
        case 'wishlist': return await this.writeWishlist(args[0]);
        case 'feed': {
          const [id] = args;
          return await this.feedDish(id, { append: true });
        }
        case 'invite': {
          const [opts] = args;
          return await this.inviteTogether(opts?.note, opts?.company, opts ?? {});
        }
        case 'bite': {
          const [id] = args;
          return await this.biteTogether(id);
        }
        case 'take': {
          const [opts] = args;
          return await this.takeTogether(opts && typeof opts === 'object' ? opts : {});
        }
        case 'accept': return await this.acceptTogether(args[0]?.company, args[0]?.at, args[0] ?? {});
        case 'decline': return await this.declineTogether();
        case 'reply': {
          const [opts] = args;
          const ok = !opts || typeof opts !== 'object' ? true : opts.ok !== false;
          return await this.replyTogether(ok);
        }
        case 'end': return await this.endTogether(args[0]?.after);
        default:
          return { ok: false, message: `一起吃饭面板没有这个方法：${method}` };
      }
    }

    if (panel === 'menu') {
      switch (method) {
        case 'list': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const context = this.foodContext();
          const items = filterMenuDishes(this.menuLibrary(f), this.state, f, context.nowMs, context);
          // 上限跟着库走：面板一次要全部菜，库涨到 200/300 道时不该有一截被悄悄截掉。
          // 那个 400 是硬顶（面板一屏画不下这么多卡），不是默认值。
          const cap = clampInt(f.limit, 1, Math.max(400, items.length), items.length);
          // 顺手把到点的邀请/该散的一顿收掉（惰性）：面板一读就是新的。
          await this.togetherSettle();
          return {
            total: this.lib.dishes.length,
            matched: items.length,
            cuisines: this.lib.cuisines,
            categories: this.lib.categories,
            categoryCuisines: this.lib.categoryCuisines,
            home: { foods: this.homeView().foods },
            wishlist: [...(this.state.wishlist ?? [])],
            maxTable: MAX_TABLE,
            items: items.slice(0, cap).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              region: d.region, keywords: d.keywords, serving: d.serving,
              tasteTags: topTasteTags(d.taste, 2),
              insightTags: dishInsightTags(d, context),
              // 0.7.2：不再带 taste。卡片画不出九维条，只有详情页用，
              // 800 道一次性带上是 61KB 的死重量，每翻一次菜单都付一遍。
              eaten: eatCount(this.state, d.id),
              wishlisted: this.state.wishlist?.includes(d.id) === true,
            })),
            pending: this.servedView(),
            together: this.togetherView(),
          };
        }
        case 'dish': {
          const [id] = args;
          const d = this.lib.byId.get(String(id ?? ''));
          if (!d) return { ok: false, message: `没有这道菜：${id}` };
          return { ok: true, dish: this.panelDish(d), wishlist: [...(this.state.wishlist ?? [])], pending: this.servedView() };
        }
        case 'wishlist': return await this.writeWishlist(args[0]);
        case 'recommend': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const context = this.foodContext();
          const dishes = recommendMenuDishes(this.menuLibrary(f), this.state, { ...f, nowMs: context.nowMs, rng: this.random, context });
          return { ok: true, items: dishes.map((dish) => ({ id: dish.id, name: dish.name, cuisine: dish.cuisine, category: dish.category, wishlisted: this.state.wishlist?.includes(dish.id) === true, tasteTags: topTasteTags(dish.taste, 2), insightTags: dishInsightTags(dish, context) })) };
        }
        case 'random': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const context = this.foodContext();
          const pool = filterMenuDishes(this.menuLibrary(f), this.state, f, context.nowMs, context);
          const d = pickOne(this.lib, { rng: this.random, pool });
          if (!d) return { ok: false, message: '这个筛选下没有菜。' };
          return { ok: true, dish: this.panelDish(d) };
        }
        case 'pending': {
          return { pending: this.servedView() };
        }
        case 'retract': {
          // 端错了能收回：0.7.1 只能等 ownerFeedTTL 到点自己收走。
          // 不推事件——她要是不在，撤回本身就是无声的；她真要问，主人自己在聊天里说一句。
          const state = this.stateDraft();
          const s = state.served;
          if (!s?.ids?.length) return { ok: false, message: '现在没有摆在她面前的菜。' };
          const names = s.ids.map((id) => this.lib.byId.get(id)?.name ?? id);
          state.served = null;
          await this.save(state);
          this.host?.log?.info?.('鱼的每一天：主人把端过去的菜收回去了', { ids: s.ids });
          return {
            ok: true,
            message: `收回来了：${names.join('、')}`,
            pending: this.servedView(),
          };
        }
        case 'feed': {
          const [id] = args;
          return await this.feedDish(id, { append: true });
        }
        // ---- 陪主人吃饭（会话条上那几个动作都在菜单面板上） ----
        case 'together': {
          await this.togetherSettle();
          return { together: this.togetherView() };
        }
        case 'invite': {
          const [opts] = args;
          return await this.inviteTogether(opts && typeof opts === 'object' ? opts.note ?? '' : '');
        }
        case 'bite': {
          const [id] = args;
          return await this.biteTogether(id);
        }
        case 'take': {
          const [opts] = args;
          return await this.takeTogether(opts && typeof opts === 'object' ? opts : {});
        }
        case 'accept': {
          return await this.acceptTogether();
        }
        case 'decline': {
          return await this.declineTogether();
        }
        case 'reply': {
          const [opts] = args;
          const ok = !opts || typeof opts !== 'object' ? true : opts.ok !== false;
          return await this.replyTogether(ok);
        }
        case 'end': {
          return await this.endTogether();
        }
        default:
          return { ok: false, message: `菜单面板没有这个方法：${method}` };
      }
    }

    if (panel === 'today') {
      switch (method) {
        case 'list': return await this.todayData();
        case 'album':
        case 'albumPhoto': {
          const context = { now: this.now(), timezone: this.timezone, eaten: this.stateLoaded ? this.state.eaten : [],
            linked: storyLinkOn(this.cfg), before: args[0]?.before };
          try {
            if (method === 'album') return { ok: true, ...await readAlbum(this.dataDir, context) };
            await albumPhoto(this.dataDir, args[0], context);
            return { ok: true };
          } catch (error) { return { ok: false, message: msg(error) }; }
        }
        case 'calendar': {
          try { return await this.calendarMonth(args[0]); }
          catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'review': return { ok: true, ...await this.reviewDay(this.lifeDate(args[0] ?? 'today', this.now())) };
        case 'journalFavorites': {
          const now = this.now();
          const issues = [];
          const safe = async (key, task, fallback) => {
            try { return await task(); } catch (err) { issues.push({ key, message: msg(err) }); return fallback; }
          };
          const stored = await safe('journalFavorites', () => readJournalFavorites(this.dataDir), { version: 1, items: [] });
          const threads = await safe('threads', () => readThreads(this.dataDir), { items: [] });
          if (!this.stateLoaded) issues.push({ key: 'meals', message: '饮食记录读取失败；请到首页恢复。' });
          const items = resolveJournalFavorites({
            storedItems: stored.items,
            state: this.state,
            stateLoaded: this.stateLoaded,
            threads,
            nowMs: now,
            timezone: this.timezone,
            language: this.language,
          });
          const notes = this.stateLoaded
            ? this.homeView(now).notes.filter((note) => note.favorite === true)
            : [];
          return { ok: true, items, notes, ...(issues.length ? { issues } : {}) };
        }
        case 'journalFavorite': {
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          const { date, sourceType, sourceId, favorite } = opts;
          if (typeof favorite !== 'boolean') {
            return { ok: false, message: '请指定是否收藏（favorite 必须为布尔值）。' };
          }
          const now = this.now();
          let stored;
          try {
            stored = await readJournalFavorites(this.dataDir);
          } catch (err) {
            return { ok: false, message: msg(err) };
          }
          let threads = { items: [] };
          try {
            threads = await readThreads(this.dataDir);
          } catch (err) {
            if (favorite && sourceType !== 'shared') return { ok: false, message: msg(err) };
          }
          if (favorite) {
            const matched = resolveJournalFavorites({
              storedItems: [{ date, sourceType, sourceId, at: now }],
              state: this.state,
              stateLoaded: this.stateLoaded,
              threads,
              nowMs: now,
              timezone: this.timezone,
              language: this.language,
            });
            if (!matched.length) {
              return { ok: false, message: '找不到对应的真实记录，暂时无法收藏。' };
            }
          }
          let next;
          try {
            next = toggleJournalFavorite(stored, { date, sourceType, sourceId, favorite, now });
          } catch (err) {
            return { ok: false, message: msg(err) };
          }
          const changed = favorite || next.items.length !== stored.items.length;
          if (changed) {
            try {
              await writeJournalFavorites(this.dataDir, next);
            } catch (err) {
              return { ok: false, message: msg(err) };
            }
          }
          const favorites = resolveJournalFavorites({
            storedItems: next.items,
            state: this.state,
            stateLoaded: this.stateLoaded,
            threads,
            nowMs: now,
            timezone: this.timezone,
            language: this.language,
          });
          this.notifyToday?.();
          return { ok: true, favorites };
        }
        case 'style': return await this.styleAction(args[0]);
        case 'fillFree': return await this.lifeFillFree();
        case 'recovery': return await this.recovery(args[0]);
        case 'thread': {
          try { return await this.threadAction(args[0]); }
          catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'day': {
          const [raw] = args;
          const date = this.lifeDate(raw, this.now());
          if (!date) return { ok: false, message: '日期用 today / tomorrow 或 YYYY-MM-DD。' };
          return { ok: true, day: this.presentDay(await readDay(this.dataDir, date)) };
        }
        case 'plan': {
          if (!this.lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          try {
            return { ok: true, message: await this.lifeAskAgain(this.now(), { retry: args[0]?.retry === true }) };
          } catch (err) {
            return { ok: false, message: `邀请未发送：${msg(err)}。可以重新尝试。` };
          }
        }
        case 'adjust': {
          const [opts] = args;
          // 主人可修正过去的计划；此操作不写入实际活动记录。
          const out = await this.lifeAdjustTool(opts ?? {}, { fromOwner: true });
          return { ok: !out.failed, message: out.text };
        }
        case 'workPolicy': {
          const enabled = args[0]?.enabled;
          if (typeof enabled !== 'boolean') return { ok: false, message: '请指定是否启用工作排程。' };
          try {
            // 规则与每日记录分开保存：跨天、重启和清空日程都不会重置。
            await this.workSchedulingEnabled();
            await mkdir(dirname(this.workPolicyFile()), { recursive: true });
            await writeStoredJson(this.workPolicyFile(), { enabled });
            return { ok: true, message: enabled
              ? '已恢复工作类日型的原有权重，之后按原规则安排。'
              : '已关闭工作排程：之后所有上班类日型（上班日、加班日、摸鱼日、居家轻办公日）的权重为 0，直到重新开启。已有日程保留。' };
          } catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'work': {
          // 面板上翻「今天上不上班」。走的是和她同一个窄口子（feast_life_day 那条路），
          // 所以规矩只有一份：日程没有就不凭空造一天、只动 work 和 mealSlots 两件事。
          const [opts] = args;
          const raw = opts && typeof opts === 'object' ? opts : {};
          const date = this.lifeDate(raw.date ?? 'today', this.now());
          if (!date) return { ok: false, message: '日期用 today / tomorrow 或 YYYY-MM-DD。' };
          if (!this.lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          const day = await readDay(this.dataDir, date);
          if (!day?.items?.length) return { ok: false, message: `${dateLabel(date)}还没有日程，可以先请她写，或等她写。` };
          if (raw.action === 'undo') {
            if (await this.workBlocked(date, this.now())
              && (day.workUndo?.work || day.workUndo?.items?.some((item) => this.isScheduledWork(item)))) {
              return { ok: false, message: '工作排程已关闭，请先重新开启，再恢复工作安排。' };
            }
            if (!day.workUndo || day.workUndo.expected !== workScheduleKey(day)) {
              return { ok: false, message: '日程已有后续修改或没有可撤销的关闭操作，不能覆盖现在的安排。' };
            }
            const restored = cleanDay({
              ...day, work: day.workUndo.work, dayType: day.workUndo.dayType,
              items: day.workUndo.items, workUndo: null,
              changes: [...day.changes, { at: this.now(), by: 'owner', note: '撤销关闭上班' }],
            }, date, { types: this.lifeDayTypes() });
            await this.commitLifeDay(restored, this.now());
            return { ok: true, message: '已撤销关闭上班，饭点及其他记录保留。' };
          }
          if (typeof raw.work !== 'boolean') return { ok: false, message: '要说清今天上不上班。' };
          if (raw.action === 'preview') {
            return { ok: true, affected: raw.work ? [] : day.items.filter(isWorkEvent), revision: workScheduleKey(day) };
          }
          if (raw.revision !== undefined && raw.revision !== workScheduleKey(day)) {
            return { ok: false, message: '日程已经变化，请重新预览后再关闭上班。' };
          }
          const out = await this.lifeDayTool({ date, work: raw.work });
          if (out.failed) return { ok: false, message: out.text };
          this.host?.log?.info?.('鱼的每一天：主人改了今天上不上班', { date, work: raw.work });
          return { ok: true, message: raw.work ? '好了，今天按上班过。' : '好了，今天按不上班过。' };
        }
        case 'freeSkip': {
          // 面板上替她说「今天先别叫了」。以前只有 feast_life_skip 工具，主人点不到。
          if (!this.lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          try {
            await this.skipFreeReminder(this.now());
          } catch (err) {
            return { ok: false, message: msg(err) };
          }
          this.host?.log?.info?.('鱼的每一天：主人替她把今天剩下的档停了');
          return { ok: true, message: '好了，今天剩下的档不叫了。她随时能自己动。' };
        }
        case 'freeStart': {
          // 面板上替她说「现在就想动」。回执就是她开始用那套例子，不派任务。
          if (!this.lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          const now = this.now();
          const play = await this.freePlay(now);
          const rhythm = await this.lifeRhythm(now, { play });
          const { item, kind, where } = this.lifeNow(now);
          const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
            ? this.cfg.lifeFreeMenu
            : String(DEFAULTS.lifeFreeMenu);
          const menu = linkedMenu(rawMenu, this.cfg);
          const wshort = weatherShort(this.weather);
          const whint = weatherFreeHint(this.weather?.ok ? this.weather.kind : null);
          // 主人替她开口，也不能替她撒谎：周一下午三点说「现在是你自己的时间」，
          // 和日程里写的「上班」自相矛盾。这里只把此刻的事实说出来，不拦她。
          const at = where || (item?.activity ?? '');
          const head = kind === 'free' || kind === 'none'
            ? '【鱼的每一天 · 你自己的时间】主人说，这会儿你想干点什么就去吧。'
            : kind === 'asleep'
              ? `【鱼的每一天 · 你自己的时间】主人说，这会儿你想干点什么就去吧。（原安排是${item?.activity ?? '睡觉'}）`
              : `【鱼的每一天 · 有点儿空】主人说，这会儿你想干点什么就去吧。（原安排是${at || '忙'}，手头的事不用撂下）`;
          if (!this.host?.pushEvent) throw new Error('宿主没有 pushEvent');
          const result = await this.host.pushEvent({
            type: EVENT_LIFE_FREE,
            source: this.id,
            senderKey: 'feast-life-free',
            origin: 'internal',
            ts: new Date(now).toISOString(),
            text: [
              head,
              `今天已经记了 ${play.done.length} 件。`,
              ...(wshort ? [`外面这会儿：${wshort}。`] : []),
              '想做什么都行，下面只是个例子，不照着也行：',
              menu,
              ...(kind === 'free' ? [await this.choiceHint(now, play)] : []),
              freeRhythmLine({ rhythm, cfg: this.cfg, kind }),
              ...(whint ? [whint] : []),
              storyLinkOn(this.cfg) ? STORY_RECORD_TAIL : '做完随手用 feast_life_play 记一笔。',
            ].join('\n'),
            meta: { reason: 'owner-start', kind },
          }, { deliver: true, trigger: 'flush' });
          if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认自由时间推送成功');
          return { ok: true, message: '行，这会儿就由她自己安排。', rhythm };
        }
        case 'cottageAssets': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          const assets = await readCottageAssets(opts.ids);
          const custom = {};
          if (Array.isArray(opts.customRefs)) {
            for (const ref of opts.customRefs.slice(0, 16)) {
              const found = await this.cottage().readCustomArt(ref);
              if (found) custom[ref] = found.dataUrl;
            }
          }
          return { ok: true, assets, custom };
        }
        case 'cottageTempActivity': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const now = this.now();
            const z = zonedNow(this.timezone, now);
            let today = null;
            try { today = await readDay(this.dataDir, z.date); } catch { /* 读不到日程仍可临时切展示 */ }
            const i = findItem(today, z.minute);
            const cur = i >= 0 ? today.items[i] : null;
            if (!opts.followSchedule && isAwayScheduleItem(cur, today)) {
              return { ok: false, code: 'AWAY_SCHEDULE', message: '她这会儿安排了外出，暂时不能在屋里切换动作。' };
            }
            const scheduleKey = scheduleSegmentKey(z.date, cur);
            const ttlMin = this.cfgNumber('cottageTempActivityMin', 5, 240);
            const updated = await this.cottage().setTempActivity({
              activity: opts.activity,
              note: opts.note,
              scheduleKey,
              ttlMin,
              followSchedule: opts.followSchedule === true,
              revision: opts.revision,
            });
            if (!opts.followSchedule) await this.interruptMoment(now);
            this.notifyToday();
            return {
              ok: true,
              revision: updated.revision,
              message: opts.followSchedule === true ? '已恢复跟随日程。' : `已临时切换小屋活动，约 ${ttlMin} 分钟后或换时段自动恢复跟随日程。`,
            };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageSaveLayout': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const updated = await this.cottage().saveLayout({
              items: opts.items,
              reset: opts.reset === true,
              revision: opts.revision,
            });
            return {
              ok: true,
              revision: updated.revision,
              layout: updated.layout,
              message: opts.reset === true ? '已恢复默认 16 件布置。' : '家具布置已保存。',
            };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageUpdateMeta': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const updated = await this.cottage().updateMeta({
              note: opts.note,
              wish: opts.wish,
              revision: opts.revision,
            });
            return { ok: true, revision: updated.revision, note: updated.note, wish: updated.wish, message: '小屋备注与心愿已保存。' };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageCustomArt': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const updated = await this.cottage().setCustomArt({
              slot: opts.slot,
              activity: opts.activity,
              dataUrl: opts.dataUrl,
              clear: opts.clear === true,
              revision: opts.revision,
            });
            return {
              ok: true,
              revision: updated.revision,
              customArt: updated.customArt,
              paintingInfo: resolvePaintingInfo({
                customArt: updated.customArt,
                paintingMeta: updated.paintingMeta,
                language: this.language,
              }),
              message: opts.clear === true ? '已恢复默认素材。' : '自定义素材已保存。',
            };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageDismissCollectible': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const updated = await this.cottage().dismissCollectible({
              id: opts.id,
              restore: opts.restore === true,
              revision: opts.revision,
            });
            return {
              ok: true,
              revision: updated.revision,
              dismissedCollectibles: updated.dismissedCollectibles,
              message: opts.restore === true ? '已恢复显示该藏品引用。' : '已收起该藏品引用。',
            };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageExport': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          try {
            return { ok: true, bundle: await this.cottage().exportBundle() };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        case 'cottageImport': {
          if (!this.cottageOn()) return { ok: false, message: '「鱼的家」模块当前已关闭。' };
          const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
          try {
            const out = await this.cottage().importBundle(opts.data ?? opts.bundle ?? opts, {
              replace: opts.replace === true,
              revision: opts.revision,
            });
            return {
              ok: true,
              revision: out.state.revision,
              migrated: out.migrated,
              skipped: out.skipped,
              unbundledArtRefs: out.unbundledArtRefs,
              message: out.migrated.length ? `已导入：${out.migrated.join('、')}。` : '导入完成。',
            };
          } catch (err) {
            return { ok: false, code: err.code || 'COTTAGE_ERROR', message: msg(err) };
          }
        }
        default:
          return { ok: false, message: `今天面板没有这个方法：${method}` };
      }
    }

    if (panel === 'history') {
      switch (method) {
        case 'summary':
        case 'list': {
          const state = this.state;
          const now = this.now();
          const today = dayIn(this.timezone, now);
          const validAt = (at) => Number.isSafeInteger(at) && Math.abs(at) <= 8_640_000_000_000_000;
          const heatmapDays = Array.from({ length: 14 }, (_, index) => ({
            date: addDays(today, index - 13), count: 0, meals: [], notes: [],
          }));
          const daysByDate = new Map(heatmapDays.map((day) => [day.date, day]));
          for (const entry of state.eaten) {
            if (!validAt(entry.at) || entry.at > now) continue;
            const day = daysByDate.get(dayIn(this.timezone, entry.at));
            if (!day) continue;
            day.meals.push({ id: entry.id, name: entry.name || entry.id, at: entry.at,
              by: entry.by, miss: entry.miss === true, bite: entry.bite === true,
              ...(entry.mealId ? { mealId: entry.mealId } : {}),
              ...(typeof entry.table === 'string' && entry.table.trim() ? { table: entry.table } : {}) });
            day.count += 1;
          }
          for (const reaction of state.reactions) {
            if (!validAt(reaction.at) || reaction.at > now || typeof reaction.note !== 'string' || !reaction.note.trim()) continue;
            const day = daysByDate.get(dayIn(this.timezone, reaction.at));
            if (!day) continue;
            day.notes.push({ id: reaction.id, name: reaction.name || this.lib.byId.get(reaction.id)?.name || reaction.id,
              at: reaction.at, liked: reaction.liked, note: reaction.note });
          }
          const profile = tasteProfile(this.lib, state);
          const { balance, season } = this.foodContext();
          // 「尝过的菜」要的是**认识多少道**，不是「吃得最多的前 12 道」。
          // 0.7.2 修：面板拿 top.length 当这个数，于是永远最多显示 12（实测吃 20 道也只显示 12）。
          const known = Object.keys(state.counts).length;
          const top = Object.entries(state.counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 12)
            .map(([id, n]) => ({ id, name: this.lib.byId.get(id)?.name ?? id, n }));
          const eaten = new Map();
          for (const entry of state.eaten) {
            const previous = eaten.get(entry.id);
            eaten.set(entry.id, { name: entry.name || previous?.name || '', count: (previous?.count ?? 0) + 1 });
          }
          const latest = new Map();
          for (const reaction of state.reactions) {
            if (!reaction?.id || ![true, false, null].includes(reaction.liked)) continue;
            latest.delete(reaction.id);
            latest.set(reaction.id, reaction);
          }
          const favorites = [...latest.values()].reverse()
            .filter((reaction) => reaction.liked === true && (eaten.has(reaction.id) || eatCount(state, reaction.id) > 0))
            .slice(0, 6)
            .map((reaction) => {
              const dish = this.lib.byId.get(reaction.id);
              const memory = eaten.get(reaction.id);
              return {
                id: reaction.id, name: dish?.name || reaction.name || memory?.name || reaction.id,
                cuisine: dish?.cuisine ?? '', count: Math.max(eatCount(state, reaction.id), memory?.count ?? 0),
                note: reaction.note || '', at: reaction.at,
              };
            });
          return {
            total: state.eaten.length,
            today: state.eaten.filter((e) => validAt(e.at) && dayIn(this.timezone, e.at) === today).length,
            known,
            heatmapDays,
            heatmapTimezone: this.timezone,
            shared: sharedTables(state, now),
            recent: recentEaten(state, 40).map((e) => ({
              id: e.id, name: e.name || e.id, at: e.at, by: e.by, miss: e.miss === true,
              bite: e.bite === true,
              ...(e.mealId ? { mealId: e.mealId } : {}),
              ...(typeof e.table === 'string' && e.table.trim() ? { table: e.table } : {}),
              ...(this.lib.byId.get(e.id)?.taste ? { taste: this.lib.byId.get(e.id).taste } : {}),
            })),
            favorites,
            top,
            profile,
            reactions: state.reactions.slice(-12).reverse(),
            balance,
            season,
          };
        }
        default:
          return { ok: false, message: `历史面板没有这个方法：${method}` };
      }
    }

    throw new Error(`鱼的每一天没有这个面板：${panel}`);
  },
};
import { ENV_PROMPT, REWRITE_COOLDOWN_MS, clampInt, msg } from './helpers.js';
