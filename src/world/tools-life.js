import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { readStoredJson } from '../storage.js';
import { readThreads, writeThreads, addThread, updateThread, arrangeMeeting } from '../life/threads.js';
import { sharedTables } from '../household.js';
import { actualForDate } from '../life/actual.js';
import {
  annotateActualSharedDates,
  buildDayDiary,
  readJournalFavorites,
  resolveJournalFavorites,
} from '../life/journal.js';
import { lifeRhythm } from '../life/rhythm.js';
import { departureChange, freeRhythmLine, invitationKind, mealLocationChange, outingDestination, scheduleForPlay } from '../life/free.js';
import { isReturnTrip } from '../life/kind.js';
import { LIFE_PRESETS, lifePresetPreview, assertLifePresetRevision } from '../life/presets.js';
import { DEFAULTS, EVENT_LIFE_MOMENT, EVENT_LIFE_PLAN, text } from '../config.js';
import { intentionOnly, sessionUpdate, phaseLabel } from '../life/moments.js';
import { attachPiece } from '../life/album.js';
import { addDays, applyChange, classifyItem, cleanDay, cleanMealSlots, dateLabel, dayTypesFor, dayText, findItem, isAsleepActivity, isDateKey, isWorkDayType, MAX_OWN_MEAL_SLOTS, momentLine, newPlay, normalizePlan, nowText, parseClock, pendingDay, pickDayType, playDoneText, readDay, readPlay, removeWorkEvents, isWorkEvent, workScheduleKey, categoryOf, validCategory, clock, recordPlay, segmentKey, skipFreeToday, linkedMenu, storyLinkOn, STORY_RECORD_TAIL, writeDay, writePlay, zonedNow } from '../life/index.js';
import { weatherFreeHint, weatherShort } from '../weather.js';
import { dayIn } from '../state.js';
import { tableFact } from '../together.js';

export const toolsLifeMethods = {
  lifeMaxItems() {
    return clampInt(this.cfg?.lifeMaxItems, 8, 40, Number(DEFAULTS.lifeMaxItems));
  },

  lifeDayType() {
    return typeof this.cfg?.lifeDayType === 'string' ? this.cfg.lifeDayType.trim() : '';
  },

  workPolicyFile() {
    return join(this.dataDir, 'feast', 'work-policy.json');
  },

  async workSchedulingEnabled() {
    const policy = await readStoredJson(this.workPolicyFile());
    if (policy === null) return true;
    if (typeof policy.enabled !== 'boolean') throw new Error('工作排程设置损坏。');
    return policy.enabled;
  },

  async workBlocked(date, now) {
    return date >= dayIn(this.timezone, now) && !(await this.workSchedulingEnabled());
  },

  isScheduledWork(item) {
    return isWorkEvent(item) || isWorkEvent({ ...item, category: undefined });
  },

  workBlockedResult() {
    return { text: '主人已关闭工作排程。请从日程中去掉上班、加班和工作通勤，再提交。', failed: true };
  },

  lifeDayTypes() {
    return dayTypesFor(this.cfg?.lifeWorkStyle === 'wfh' ? 'wfh' : 'commute');
  },

  pickLifeDayType(date, noWork) {
    const types = this.lifeDayTypes();
    const forced = this.lifeDayType();
    const type = pickDayType(types, date, forced, this.random, noWork ? false : null);
    return noWork && isWorkDayType(type)
      ? pickDayType(types, date, '', this.random, false)
      : type;
  },

  lifeOn() {
    this.syncHotCfg?.();
    return this.cfg?.lifeEnabled !== false;
  },

  ownMealSlots() {
    if (this.cfg?.mealSlotsByHer === false) return null;
    const slots = this.lifeToday?.mealSlots;
    return Array.isArray(slots) && slots.length ? slots : null;
  },

  async lifeAskAgain(now, { retry = false } = {}) {
    const z = zonedNow(this.timezone, now);
    const date = addDays(z.date, 1);
    const existing = await readDay(this.dataDir, date);
    const written = Boolean(existing?.items?.length) && existing.source !== 'pending';
    const noWork = await this.workBlocked(date, now);

    if (existing?.source === 'pending') {
      const last = Math.max(existing.generatedAt || 0, this.lifeRewriteAt[date] || 0);
      if (!retry || now - last < REWRITE_COOLDOWN_MS) {
        return `已经在等她想 ${dateLabel(date)} 了；十分钟后可以手动重新发送，她不写时仍用模板兜底。`;
      }
      const type = noWork && isWorkDayType(existing.dayType)
        ? this.pickLifeDayType(date, true) : existing.dayType;
      await this.pushLifePlan(date, type, z.date, now, { noWork });
      this.lifeRewriteAt[date] = now;
      return `已重新发送 ${dateLabel(date)} 的邀请，原来的记录已保留。`;
    }

    const type = this.pickLifeDayType(date, noWork);
    let placeholder = false;
    if (!written) {
      // 没东西可覆盖才落占位：占位是为了防重复叫她，不是用来抹掉她已经写好的。
      await writeDay(this.dataDir, pendingDay(date, type, now, { types: this.lifeDayTypes() }));
      placeholder = true;
      this.lifeTomorrow = await readDay(this.dataDir, date);
    } else {
      // 「重新想想」是邀请，不是命令：连点不该连推。窗口内直接告诉她已经在等了。
      const last = Number(this.lifeRewriteAt[date]) || 0;
      if (last && now - last < REWRITE_COOLDOWN_MS) {
        return `刚跟她说过，她还没回。再等等——她不理会的话，明天这一版就留着。`;
      }
    }
    try {
      await this.pushLifePlan(date, type, z.date, now, { rewrite: written, noWork });
    } catch (err) {
      if (placeholder) {
        this.lifeTomorrow = null;
        try { await unlink(join(this.lifeDirectory(), `${date}.json`)); } catch { /* 没写进去就算了 */ }
      }
      throw err;
    }
    this.lifeRewriteAt[date] = now;
    return written
      ? `已经请她重新想想 ${dateLabel(date)} 了。她想好了才会盖掉现在这一版；不想改就留着。`
      : `已经请她想想 ${dateLabel(date)} 怎么过了。`;
  },

  lifeNowBrief(now) {
    if (!this.lifeOn() || !this.lifeToday?.items?.length) return '';
    const z = zonedNow(this.timezone, now);
    const i = findItem(this.lifeToday, z.minute);
    const cur = this.lifeToday.items[i];
    if (!cur || isAsleepActivity(cur)) return '';
    if (this.ateDuringMeal(this.lifeToday, i, now)) return '这段已有实吃记录，别凭用餐计划推断现在的位置或动作。';
    if (isReturnTrip(cur)) return '原计划这会儿返程，实际位置以你知道的为准。';
    const where = cur.scene || cur.location ? `（${cur.scene || cur.location}）` : '';
    const moment = this.liveMoment(now, cur);
    return moment ? `刚才开始了${moment.activity}，这会儿到饭点了。`
      : `原安排是${cur.activity}${where}，这会儿到饭点了。`;
  },

  async lifeRhythm(now, { today = this.lifeToday, play, threads } = {}) {
    const date = dayIn(this.timezone, now);
    if (play === undefined) {
      try { play = await this.freePlay(now); }
      catch (err) { this.host?.log?.warn?.('鱼的每一天：节律未读到活动记录', { err: msg(err) }); }
    }
    if (threads === undefined) {
      try { threads = await readThreads(this.dataDir); }
      catch (err) { this.host?.log?.warn?.('鱼的每一天：节律未读到小事记录', { err: msg(err) }); }
    }
    const eaten = this.stateLoaded ? this.state?.eaten : [];
    return lifeRhythm({
      today, tz: this.timezone, nowMs: now, threads, moment: this.liveMoment(now, this.lifeNow(now).item, play),
      actual: actualForDate(eaten, play, date, this.timezone, now),
      todayMeals: eaten, shared: this.stateLoaded ? sharedTables(this.state, now) : [],
      todayReactions: this.stateLoaded ? this.state?.reactions : [],
    });
  },

  async lifeNowTool() {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。' };
    const now = this.now();
    const date = dayIn(this.timezone, now);
    const today = this.lifeToday?.date === date ? this.outingView(this.lifeToday, now) : null;
    const rhythm = await this.lifeRhythm(now, { today });
    const current = today?.items[findItem(today, zonedNow(this.timezone, now).minute)];
    const play = this.play?.date === date ? this.play : null;
    const actual = actualForDate(this.stateLoaded ? this.state.eaten : [], play, date, this.timezone, now);
    const moment = this.liveMoment(now, current, play);
    const lines = [nowText({ today, cfg: this.cfg, tz: this.timezone, nowMs: now, rhythm, actual, moment })];
    const place = this.confirmedPlace(now, current);
    if (place) lines.push(place);
    if (this.state?.together?.at) lines.push(tableFact(this.state.together));
    if (this.stateLoaded) {
      const home = this.homeView(now);
      if (home.wish) lines.push(`还想吃：${home.wish.text}（尚未确认吃过）。`);
      if (home.foods.length) lines.push(`有留食，用 feast_together look 核对。${this.savedFoodHint(now, home)}`);
    }
    try {
      const meetings = this.meetingViews(await readThreads(this.dataDir), now);
      for (const item of meetings.filter(entry => entry.ready || (!entry.confirmed && entry.proposedBy === 'owner')).slice(0, 2)) {
        lines.push(`${item.ready ? '现在有机会赴约' : '主人提议，还没约好'}「${item.text}」(${item.when})。可用 feast_life_thread list 查看，不催促。`);
      }
    } catch (err) { this.host?.log?.warn?.('约定暂不可读', { err: msg(err) }); }
    if (moment?.joinedAt) lines.push('主人曾加入这次活动，不推断是否仍在或已完成。');
    if (moment?.threadId) {
      try {
        const thread = await this.activeThread(moment.threadId);
        const [progress] = await this.linkedProgress(play, { items: [thread] }, now);
        const last = progress?.lastNote;
        lines.push(`小事「${thread.text}」 threadId=${moment.threadId}${last ? `，${last.date} 记到「${last.text.slice(0, 72)}」` : ''}。`);
      } catch (err) {
        this.host?.log?.warn?.('鱼的每一天：未附加活动进度', { err: msg(err) });
      }
    }
    if (storyLinkOn(this.cfg) && classifyItem(current) === 'free' && categoryOf(current) === 'personal') {
      if (current.activity === '出门' || current.activity === '准备出门') {
        if (current.activity === '准备出门') lines.push('这只是临时安排。确认已出发后用 feast_life_start 传实际目的地保存。');
        lines.push('到家后想记这趟就用 feast_life_play，nowLocation 填「家」。不记账时用 feast_life_start({destination:"家"})。');
      } else if (!isReturnTrip(current)) {
        lines.push('确定现在出门时，先用 feast_life_start({destination:"目的地名称"}) 改当段，再用可用的 fun_go。只查地点或考虑去哪里时不改。');
      }
    }
    return {
      text: lines.join('\n'),
      rhythm,
    };
  },

  lifeDate(raw, now) {
    const z = zonedNow(this.timezone, now);
    const key = String(raw ?? '').trim();
    if (!key || key === 'today') return z.date;
    if (key === 'tomorrow') return addDays(z.date, 1);
    return isDateKey(key) ? key : null;
  },

  presentDay(day) {
    if (!day) return null;
    return { ...day, items: day.items.map((item) => ({ ...item, displayCategory: categoryOf(item) })) };
  },

  freePlanSlots(day, now) {
    const z = zonedNow(this.timezone, now);
    if (!day || day.date !== z.date || day.source === 'pending') return [];
    return day.items.filter((item) => item.workFreed === true && !isWorkEvent(item)
      && item.activity === '自由安排' && parseClock(item.end) > z.minute)
      .map((item) => ({ start: clock(Math.max(parseClock(item.start), z.minute)), end: item.end }));
  },

  async lifeFillFree() {
    if (!this.lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
    const now = this.now();
    const date = zonedNow(this.timezone, now).date;
    const day = await readDay(this.dataDir, date);
    const slots = this.freePlanSlots(day, now);
    if (!slots.length) return { ok: false, message: '今天没有因关闭上班而腾出的未来时段。' };
    if (day.freePlanRequest && now - day.freePlanRequest.at < REWRITE_COOLDOWN_MS) {
      return { ok: false, message: '已经请她想想了，十分钟内不重复发送。她也可以选择不补充。' };
    }
    const request = { id: randomUUID(), at: now, slots };
    const next = { ...day, freePlanRequest: request };
    await writeDay(this.dataDir, next);
    try {
      if (!this.host?.pushEvent) throw new Error('宿主没有 pushEvent');
      const result = await this.host.pushEvent({
        type: EVENT_LIFE_PLAN, source: this.id, senderKey: 'feast-life-fill-free', origin: 'internal',
        ts: new Date(now).toISOString(),
        text: [
          `【鱼的每一天 · 空出来的时间】主人请你想想 ${date} 空出来的时段，想补充就补，不想也可以。`,
          `可调整的区间：${slots.map((slot) => `${slot.start}–${slot.end}`).join('、')}。`,
          `用 feast_life_adjust 逐段交回，date="${date}"，fillRequest="${request.id}"，并写 start/end/activity，可加 category。`,
          '只改上述区间内尚未过去的部分，不改其他计划，不重写整天。只是安排，不表示已经做过；不需要汇报或解释。',
        ].join('\n'),
        meta: { date, reason: 'fill-free', requestId: request.id },
      }, { deliver: true, trigger: 'flush' });
      if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认邀请推送成功');
    } catch (err) {
      await writeDay(this.dataDir, day);
      return { ok: false, message: `邀请未发送：${msg(err)}。可以重新尝试。` };
    }
    this.cacheLifeDay(next, now);
    return { ok: true, message: '已请她想想空出来的时间；她想好了才会修改，也可以保留自由安排。' };
  },

  async lifeViewTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。' };
    const now = this.now();
    const date = this.lifeDate(args?.date, now);
    if (!date) return { text: '日期用 today / tomorrow 或 YYYY-MM-DD。', failed: true };
    return { text: dayText(this.outingView(await readDay(this.dataDir, date), now), { terse: this.terseReceipts() }) };
  },

  async lifePlanTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.now();
    const date = this.lifeDate(args?.date ?? 'tomorrow', now);
    if (!date) return { text: 'date 要用 YYYY-MM-DD。', failed: true };
    let raw = args;
    // 有的模型会把整份 JSON 塞进字符串里，这里认一下，别让她白写一遍。
    if (typeof args?.items === 'string') {
      try { raw = { ...args, items: JSON.parse(args.items) }; } catch { /* 下面会给出清楚的报错 */ }
    }
    if (Array.isArray(raw?.items) && raw.items.some((item) => item?.category !== undefined && !validCategory(item.category))) {
      return { text: '[记日程失败] category 用 sleep/work/commute/meal/personal，不确定就省略。原日程没动。', failed: true };
    }
    if (Array.isArray(raw?.items) && raw.items.some((item) => item?.scene !== undefined
      && (typeof item.scene !== 'string' || item.scene.length > 40))) {
      return { text: '[记日程失败] scene 必须是 40 字以内的文本；原日程没动。', failed: true };
    }
    let day;
    try {
      const noWork = await this.workBlocked(date, now);
      const requestedType = raw?.dayType?.id ?? raw?.dayType ?? raw?.dayTypeId;
      const requestsWork = this.lifeDayTypes().some((type) => isWorkDayType(type)
        && (type.id === requestedType || type.name === requestedType));
      if (noWork && (raw?.work === true || requestsWork
        || (Array.isArray(raw?.items) && raw.items.some((item) => this.isScheduledWork(item))))) {
        return this.workBlockedResult();
      }
      day = normalizePlan(noWork ? { ...raw, work: false } : raw, date,
        { maxItems: this.lifeMaxItems(), rand: this.random, types: this.lifeDayTypes() });
    } catch (err) {
      return { text: `[记日程失败] ${msg(err)}`, failed: true };
    }
    // 0.10.0：这一天的饭点和上不上班可以一起交回（她写的时候顺手定，比事后再改省一次往返）。
    // 写歪了就整份拒掉并说清楚——静默丢掉她定的档位，她不会知道那天其实按默认叫的。
    if (args?.mealSlots !== undefined) {
      const slots = cleanMealSlots(args.mealSlots);
      const wrote = Array.isArray(args.mealSlots) ? args.mealSlots.length : String(args.mealSlots ?? '').trim();
      if (!slots.length && wrote) {
        return {
          text: `[记日程失败] mealSlots 用 HH:MM，最多 ${MAX_OWN_MEAL_SLOTS} 档，例如 ["12:10","19:00"]。原日程没动。`,
          failed: true,
        };
      }
      day = cleanDay({ ...day, mealSlots: slots }, date, { maxItems: this.lifeMaxItems(), types: this.lifeDayTypes() });
    }
    if (typeof args?.work === 'boolean') {
      day = cleanDay({
        ...day,
        work: args.work,
        items: args.work ? day.items : removeWorkEvents(day.items),
      }, date, { maxItems: this.lifeMaxItems(), rand: this.random, types: this.lifeDayTypes() });
    }
    day.by = 'coo';
    await this.commitLifeDay(day, now);
    const notes = [];
    if (day.mealSlots.length) notes.push(`饭点 ${day.mealSlots.join('、')}`);
    if (!isWorkDayType(day.dayType)) notes.push('这天按不上班过');
    return {
      text: `记好了，${dateLabel(day.date)}这一天是你自己想过的样子${notes.length ? `（${notes.join('；')}）` : ''}。不用跟主人复述。`,
    };
  },

  async lifeAdjustTool(args, { fromOwner = false, now = this.now(), currentDay, nowLocation } = {}) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const date = this.lifeDate(args?.date, now);
    if (!date) return { text: 'date 要用 today / tomorrow 或 YYYY-MM-DD。', failed: true };
    const day = currentDay ?? await readDay(this.dataDir, date);
    if (!day?.items?.length) return { text: '这一天还没有日程，等她写好再改。', failed: true };

    const z = zonedNow(this.timezone, now);
    const cancel = !String(args?.activity ?? '').trim();
    if (args?.category !== undefined && args.category !== '' && !validCategory(args.category)) {
      return { text: 'category 用 sleep/work/commute/meal/personal，或空字符串自动判断。', failed: true };
    }
    if (args?.scene !== undefined && (typeof args.scene !== 'string' || args.scene.length > 40)) {
      return { text: 'scene 必须是 40 字以内的文本。', failed: true };
    }
    if (args?.fillRequest !== undefined) {
      const request = day.freePlanRequest;
      const s = parseClock(args.start), e = parseClock(args.end);
      const coverage = this.freePlanSlots(day, now);
      const contained = (list) => list.some((slot) => parseClock(slot.start) <= s && e <= parseClock(slot.end));
      if (!request || args.fillRequest !== request.id || date !== z.date
        || now - request.at > 24 * 60 * 60_000 || s === null || e === null || e <= s
        || !contained(request.slots) || !contained(coverage) || cancel
        || (day.work === false && (isWorkEvent(args) || isWorkEvent({ ...args, category: undefined })))) {
        return { text: '这次补充只能修改邀请中仍空着、尚未过去的时段；原日程没动。请重新查看日程。', failed: true };
      }
    }
    // 锁过去：只锁「今天且这一段已经过完」。明天的、往期的（她自己回看补记）不管。
    if (!fromOwner && this.cfg?.lifeAdjustPast !== true && date === z.date) {
      const endMin = parseClock(args?.end);
      if (endMin !== null && endMin <= z.minute) {
        return {
          text: `${args.end} 这一截已经过去了，就留在今天里吧——那会儿你在做什么，你自己记得。真忘了就用 feast_life_now 看一眼。`,
          failed: true,
        };
      }
    }

    // 同一时段同一活动只修正分类时，保留地点、穿着、备注等原信息。
    const categoryOnly = args?.category !== undefined && !cancel
      ? day.items.find((item) => item.start === args.start && item.end === args.end
        && item.activity === String(args.activity).trim()) : null;
    const change = categoryOnly ? { ...categoryOnly, ...args } : args;
    if (!cancel && this.isScheduledWork(change) && await this.workBlocked(date, now)) {
      return this.workBlockedResult();
    }
    let items;
    try {
      items = applyChange(day.items, change);
    } catch (err) {
      return { text: `[改主意失败] ${msg(err)}`, failed: true };
    }
    const note = cancel
      ? `${args.start}–${args.end} 不去了`
      : `${args.start}–${args.end} 改成${args.activity}${args.activity === '出门' && args.location ? `（${args.location}）` : ''}`;
    const changed = cleanDay({
      ...day,
      items,
      source: day.source === 'pending' ? 'manual' : day.source,
      by: fromOwner ? 'owner' : 'coo',
      changes: [...(day.changes ?? []), { at: now, by: fromOwner ? 'owner' : 'coo', note,
        ...(nowLocation && args.start === z.hm && args.location === nowLocation ? { nowLocation } : {}) }],
    }, date, { maxItems: this.lifeMaxItems(), types: this.lifeDayTypes() });
    await this.commitLifeDay(changed, now);

    if (cancel) return { text: `记下了：${args.start}–${args.end} 不去了。就这样，不用说成「调整计划」。` };
    return { text: `记下了：${args.start}–${args.end} 改成${args.activity}。跟人说起时直接说决定本身，别提「调整日程」。` };
  },

  async lifeResync(now) {
    const today = this.lifeToday;
    if (!today?.items?.length) return;
    const key = segmentKey({ today, tz: this.timezone, nowMs: now });
    if (this.lifeSegment === key) return;
    this.lifeSegment = key;
    if (!this.lifeOn() || this.cfg?.lifeMomentEvents === false) return;
    const rhythm = await this.lifeRhythm(now, { today });
    const line = momentLine({ today, cfg: this.cfg, tz: this.timezone, nowMs: now, rhythm });
    if (!line) return;
    try {
      await this.host?.pushEvent?.({
        type: EVENT_LIFE_MOMENT,
        source: this.id,
        senderKey: 'feast-life-moment',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: line,
        meta: { date: today.date, reason: 'adjust' },
      }, { deliver: true, trigger: 'debounce' });
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：改完日程后补的时段事件没发出去', { err: msg(err) });
    }
  },

  async commitLifeDay(day, now) {
    await writeDay(this.dataDir, day);
    this.cacheLifeDay(day, now);
    if (day === this.lifeToday) {
      this.outingPreview = null;
      if (!this.liveMoment(now, this.lifeNow(now).item)) await this.interruptMoment(now);
      this.notifyToday();
    }
    await this.lifeResync(now);
    return day;
  },

  cacheLifeDay(day, now) {
    const z = zonedNow(this.timezone, now);
    if (day.date === z.date) this.lifeToday = day;
    if (day.date === addDays(z.date, 1)) this.lifeTomorrow = day;
  },

  freeOn() {
    return this.lifeOn() && this.cfg?.lifeFreeEnabled !== false;
  },

  async freePlay(now) {
    const z = zonedNow(this.timezone, now);
    if (this.play?.date === z.date) return this.play;
    this.play = (await readPlay(this.dataDir, z.date)) ?? newPlay(z.date);
    return this.play;
  },

  lifeNow(now) {
    const today = this.outingView(this.lifeToday, now);
    const z = zonedNow(this.timezone, now);
    if (today?.date !== z.date || !today?.items?.length) return { item: null, kind: 'none', where: '' };
    const item = today.items[findItem(today, z.minute)] ?? null;
    const kind = invitationKind(item);
    if (!item || kind === 'asleep') return { item, kind, where: '' };
    const place = item.scene || item.location;
    return { item, kind, where: `${item.activity}${place ? `（${place}）` : ''}` };
  },

  ateDuringMeal(day, index, now) {
    const item = day?.items[index];
    if (!item || categoryOf(item) !== 'meal' || !this.stateLoaded || this.state.together?.at) return false;
    let first = index;
    while (first > 0 && day.items[first - 1].activity === item.activity && categoryOf(day.items[first - 1]) === 'meal') first--;
    const meal = this.state.eaten.findLast(entry => !entry.bite && entry.at <= now);
    if (!meal) return false;
    const local = zonedNow(this.timezone, meal.at);
    return local.date === day.date && local.hm >= day.items[first].start;
  },

  async lifePlayTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    if (intentionOnly(args?.activity)) return { text: '这听起来还是打算。想留着可以用 feast_life_thread，发生后再记。', failed: true };
    if (args?.nowLocation !== undefined && (typeof args.nowLocation !== 'string' || args.nowLocation.length > 30 || /[\r\n]/.test(args.nowLocation))) {
      return { text: 'nowLocation 请填 30 字以内的实际地点，不确定可省略。', failed: true };
    }
    const now = this.now();
    const z = zonedNow(this.timezone, now);
    let current = await this.freePlay(now);
    let entry;
    let next;
    try {
      if (this.freePendingSave && !await this.flushFreeReminder()) throw new Error('活动暂未保存，请稍后再试。');
      const stored = await readPlay(this.dataDir, z.date) ?? newPlay(z.date);
      if (!isDeepStrictEqual(stored, current)) {
        this.play = current = stored;
        this.liveAt = null;
        this.invalidateCalendar(z.date);
        this.notifyToday();
        if (args.phase !== undefined) throw new Error('活动记录已变化，请重新核对。');
      }
      // Build a detached candidate first: a failed atomic write must not mutate the live cache.
      next = { ...current, done: [...(current.done ?? [])] };
      entry = recordPlay(next, { nowMs: now, activity: args?.activity, note: args?.note, sourceRef: args?.sourceRef });
      if (current.done.includes(entry)) {
        const receipt = { ok: true, deduped: true, entry: { ...entry } };
        return { text: JSON.stringify(receipt), ...receipt };
      }
      if (args.phase !== undefined) {
        const { item } = this.lifeNow(now);
        const live = this.liveMoment(now, item, current);
        const end = Math.floor(now / 60000) * 60000 + (parseClock(item?.end) - z.minute) * 60000;
        sessionUpdate(live, entry, args, end);
      }
      if (args.piece !== undefined) attachPiece(entry, args, storyLinkOn(this.cfg));
      const threadId = args.threadId ?? entry.threadId;
      if (threadId !== undefined) entry.threadId = (await this.activeThread(threadId)).id;
      await writePlay(this.dataDir, next);
    } catch (err) {
      return { text: `[记账失败] ${msg(err)}`, failed: true };
    }
    this.play = next;
    this.liveAt = entry.phase === 'continue' ? now : null;
    if (this.freePendingSave === current) this.freePendingSave = null;
    this.invalidateCalendar(z.date);
    if (entry.phase) {
      this.notifyToday();
      const tail = entry.phase === 'continue' ? '仍在进行。' : '未标记整件事完成。';
      return { text: `已记下${phaseLabel(entry)}${entry.activity}。${tail}` };
    }
    const text = playDoneText({ entry, play: next, cfg: this.cfg, nowHm: z.hm });
    const reported = outingDestination(args.nowLocation);
    if (this.returnCheck && storyLinkOn(this.cfg) && reported !== '家') {
      this.notifyToday();
      return { saved: true, scheduleSynced: false,
        text: `${text}\n只记了经历，未改地点。请核对刚才的 fun_home 回执，若已到家立即用 feast_life_start({"destination":"家"}) 同步；仍在外按实际地点调整，不确定不改，勿重复记账。` };
    }
    try {
      const day = await readDay(this.dataDir, z.date);
      const index = findItem(day, z.minute);
      const change = index >= 0 && scheduleForPlay(entry, reported, day.items[index], day.items[index + 1], z.hm,
        this.ateDuringMeal(day, index, now));
      if (!change) {
        this.notifyToday();
        return { text };
      }
      const result = await this.lifeAdjustTool(change, { now, currentDay: day, nowLocation: reported });
      if (result.failed) throw new Error(result.text);
      if (reported === '家') this.returnCheck = false;
      const place = categoryOf(change) === 'meal' && change.location ? `（${change.location}）` : '';
      return { text: `${text}\n已同步 ${change.start}–${change.end} 的安排为「${change.activity}${place}」。` };
    } catch (err) {
      this.notifyToday();
      this.host?.log?.warn?.('鱼的每一天：活动已保存，日程未同步', { err: msg(err) });
      return { text: `${text}\n活动已保存，无需重复记账。日程未同步，可用 feast_life_adjust 单独调整。`, saved: true, scheduleSynced: false };
    }
  },

  async skipFreeReminder(now) {
    const current = await this.freePlay(now);
    const next = structuredClone(current);
    skipFreeToday(next);
    await writePlay(this.dataDir, next);
    this.play = next;
    if (next.done.at(-1)?.moment?.source === 'local') this.liveAt = null;
    this.notifyToday();
    if (this.freePendingSave === current) this.freePendingSave = null;
    this.invalidateCalendar(next.date);
  },

  async lifeFreeSkipTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.now();
    await this.skipFreeReminder(now);
    const reason = typeof args?.reason === 'string' && args.reason.trim()
      ? `（${args.reason.trim().slice(0, 80)}）` : '';
    this.host?.log?.info?.('鱼的每一天：今天不玩了', { reason });
    return { text: `好，今天剩下的档不叫了${reason}。想玩随时可以自己来。` };
  },

  async lifeFreeStartTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.now();
    if (args.activity !== undefined || args.threadId !== undefined) return this.startChosenMoment(args, now);
    const z = zonedNow(this.timezone, now);
    if (args?.destination !== undefined) {
      const place = outingDestination(args.destination);
      if (!place) return { text: 'destination 请填 1–30 字的地点名。', failed: true };
      const day = await readDay(this.dataDir, z.date);
      const index = findItem(day, z.minute);
      const current = day?.items[index];
      const change = departureChange(current, place, z.hm) ?? (place === '家'
        ? mealLocationChange(current, day?.items[index + 1], place, z.hm, this.ateDuringMeal(day, index, now)) : null);
      if (!change) {
        if (classifyItem(current) !== 'free' || categoryOf(current) !== 'personal') {
          return { text: '现在没有可调整的个人时段，日程未改。', failed: true };
        }
        return { text: `这段已经是${current.activity}（${place}），没有重复改动或记账。`, unchanged: true };
      }
      if (place === '家' && isReturnTrip(day.items[index + 1])) change.end = day.items[index + 1].end;
      const result = await this.lifeAdjustTool(change, { now, currentDay: day, nowLocation: place === '家' ? place : '' });
      if (result.failed) return result;
      this.returnCheck = false;
      const tail = place === '家' ? '已到家，未新增活动记录。'
        : '只改了日程，未记账。如果没能出发，用 feast_life_adjust 恢复原安排。实际到家后，想记这一趟就用 feast_life_play，nowLocation 填「家」，sourceRef 用行程 ID。不记账也可用 feast_life_start({destination:"家"}) 同步到家。';
      return { text: `${change.start}–${change.end} ${change.activity}（${place}）。${tail}` };
    }
    // 走 #freePlay 而不是内存缓存：lifeFreeSlots 留空时 #freeTick 会提前 return，
    // 这个缓存就永远不会加载，回执会一直说「今天已经记了 0 件」。
    const play = await this.freePlay(now);
    const { item, kind, where } = this.lifeNow(now);
    const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
      ? this.cfg.lifeFreeMenu
      : String(DEFAULTS.lifeFreeMenu);
    const menu = linkedMenu(rawMenu, this.cfg);
    const done = play.done.length;
    const rhythm = await this.lifeRhythm(now, { play });
    const mood = typeof args?.mood === 'string' && args.mood.trim() ? `（${args.mood.trim().slice(0, 60)}）` : '';
    const wshort = weatherShort(this.weather);
    const whint = weatherFreeHint(this.weather?.ok ? this.weather.kind : null);
    // 她有主动入口，但**不能撒谎**：上班时说「现在是你自己的时间」和日程自相矛盾。
    // 这里不拦她（想动随时能动是承诺），只是把此刻的事实说出来。
    const at = where || (item?.activity ? item.activity : '');
    const head = kind === 'free' || kind === 'none'
      ? `行，现在就是你自己的时间${mood}——不用等下一档。`
      : kind === 'asleep'
        ? `原安排是${item?.activity ?? '睡觉'}${mood}，想记就记一句，不记也没关系。`
        : `原安排是${at || '忙'}${mood}，想动随时能动，不用等下一档。`;
    const lines = [
      head,
      `今天已经记了 ${done} 件。`,
      ...(wshort ? [`外面这会儿：${wshort}。`] : []),
      '下面只是个例子，不照着也行；想到什么就做什么，什么都不做也可以：',
      menu,
      ...(kind === 'free' ? [await this.choiceHint(now, play)] : []),
      freeRhythmLine({ rhythm, cfg: this.cfg, kind }),
      ...(whint ? [whint] : []),
      storyLinkOn(this.cfg) ? STORY_RECORD_TAIL : '做完随手用 feast_life_play 记一笔。不记也没关系，记只是给你自己攒。',
    ];
    return { text: lines.join('\n'), rhythm };
  },

  async lifeDayTool(args) {
    if (!this.lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.now();
    const date = this.lifeDate(args?.date ?? 'today', now);
    if (!date) return { text: 'date 要用 today / tomorrow 或 YYYY-MM-DD。', failed: true };

    const wantWork = typeof args?.work === 'boolean' ? args.work : null;
    if (wantWork === true && await this.workBlocked(date, now)) return this.workBlockedResult();
    const rawSlots = args?.mealSlots;
    const touched = wantWork !== null || rawSlots !== undefined;
    if (!touched) {
      return { text: '没说要改什么：work 写今天上不上班，mealSlots 写今天几点吃。', failed: true };
    }

    const day = await readDay(this.dataDir, date);
    if (!day?.items?.length) {
      return {
        text: `${dateLabel(date)}还没有日程，没有可定的东西。等这一天排好了再来定上不上班和几点吃。`,
        failed: true,
      };
    }

    const next = { ...day };
    const said = [];

    if (wantWork !== null) {
      next.work = wantWork;
      // 标记和日型对不上时 cleanDay 会换一个同类的日型；这里把那件事说出来，
      // 免得她下次看日程发现日型被换了还以为是自己写错了。
      if (isWorkDayType(day.dayType) !== wantWork) {
        next.dayType = pickDayType(this.lifeDayTypes(), date, '', this.random, wantWork);
      }
      if (!wantWork) next.items = removeWorkEvents(day.items);
      said.push(wantWork ? '今天按上班过' : '今天不上班，已把工作事件改为自由安排');
    }

    if (rawSlots !== undefined) {
      const slots = cleanMealSlots(rawSlots);
      // 非空但一个都认不出来 = 写错了，明确拒绝，别静默退回默认档位。
      if (!slots.length && (Array.isArray(rawSlots) ? rawSlots.length : String(rawSlots ?? '').trim())) {
        return {
          text: `时间看不懂：mealSlots 用 HH:MM，最多 ${MAX_OWN_MEAL_SLOTS} 档，例如 ["12:10","19:00"]。这次没改。`,
          failed: true,
        };
      }
      next.mealSlots = slots;
      said.push(slots.length ? `今天 ${slots.join('、')} 吃` : '饭点用默认档位');
    }

    const written = cleanDay({
      ...next,
      by: 'coo',
      changes: [...(day.changes ?? []), {
        at: now, by: 'coo', note: said.join('，'),
      }],
    }, date, { maxItems: this.lifeMaxItems(), rand: this.random, types: this.lifeDayTypes() });
    if (wantWork === false && workScheduleKey(written) !== workScheduleKey(day)) {
      written.workUndo = {
        work: day.work, dayType: day.dayType, items: day.items,
        expected: workScheduleKey(written),
      };
    }
    await this.commitLifeDay(written, now);

    const lines = [`记下了：${said.join('；')}。`];
    if (rawSlots !== undefined) {
      lines.push(this.cfg?.mealSlotsByHer === false
        ? '（饭点现在归主人那边定，你写的还没生效；想自己定可以请主人打开「饭点由她自己定」。）'
        : '到点会按这个叫你；想改随时再说一句。');
    }
    lines.push(wantWork === false
      ? '明确的通勤、上班、加班等工作事件已改成自由安排，其余日程保留。'
      : '日程正文没动，只是定下这两件事。');
    return { text: lines.join('\n') };
  },

  meetingViews(threads, now, days = [this.lifeToday]) {
    const clockNow = zonedNow(this.timezone, now);
    const code = Number(this.weather?.code);
    const raining = this.weather?.ok && this.weatherOn() && this.weatherVerifiedCity === this.cfg.weatherCity
      && this.weatherVerifiedAt === this.weatherAt && now >= this.weatherVerifiedAt && now - this.weatherVerifiedAt < 3600000
      && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99));
    const invitations = threads.items.filter(entry => entry.meeting && entry.status === 'active');
    return invitations.map(({ id, text, meeting }) => {
      const { when, confirmed } = meeting;
      const timed = when.includes(' ');
      const date = timed ? when.slice(0, 10) : clockNow.date;
      const minute = timed ? parseClock(when.slice(11)) : clockNow.minute;
      const due = timed ? date === clockNow.date && clockNow.minute >= minute && clockNow.minute - minute < 60
        : when === 'rain' && raining;
      const day = days.find(plan => plan?.date === date && plan.items?.length);
      const item = day?.items[findItem(day, minute)];
      const current = due && day?.items[findItem(day, clockNow.minute)];
      const busy = [item, current].find(slot => slot && ['busy', 'asleep'].includes(classifyItem(slot)));
      const overlap = timed && invitations.find(other => other.id !== id && other.meeting.confirmed && other.meeting.when === when);
      const conflict = timed || due ? busy?.activity || overlap?.text || '' : '';
      return { id, text, ...meeting, conflict, ready: Boolean(confirmed && due && !conflict) };
    });
  },

  nextMeetingCue(threads, now) {
    const entries = this.meetingViews(threads, now);
    const local = zonedNow(this.timezone, now);
    const match = entries.find(item => item.ready && !item.offered && !this.shownMeetings?.has(item.id));
    if (match) return { id: match.id, key: match.id,
      text: `约过「${match.text}」${match.when === 'rain' ? '，现在有雨' : '，现在到了约的时间'}。可以自然提起一次，也可以不提。未赴约，不自动改日程。` };
    const proposal = entries.find(item => item.proposedBy === 'owner' && !item.confirmed && !item.presented
      && !this.shownMeetings?.has(`ask-${item.id}`) && (!item.when.includes(' ') || item.when >= `${local.date} ${local.hm}`));
    if (!proposal) return null;
    return { id: proposal.id, key: `ask-${proposal.id}`, proposal: true,
      text: `主人提了一个共同邀请，还没约好。可用 feast_life_thread list 查看，自愿 agree、move 或 drop，不必主动打扰。` };
  },

  async rememberMeetingCue(cue) {
    const threads = await readThreads(this.dataDir);
    const item = threads.items.find(entry => entry.id === cue.id && entry.status === 'active');
    if (!item?.meeting || item.meeting.confirmed === Boolean(cue.proposal)) return;
    item.meeting[cue.proposal ? 'presented' : 'offered'] = true;
    await writeThreads(this.dataDir, threads);
    this.meetingState = threads;
  },

  async meetingOpportunity(now) {
    try {
      const cue = this.nextMeetingCue(this.meetingState ?? await readThreads(this.dataDir), now);
      if (!cue) return '';
      this.shownMeetings?.add(cue.key);
      await this.rememberMeetingCue(cue);
      return cue.text;
    } catch (err) {
      this.host?.log?.warn?.('约定线索暂不可用', { err: msg(err) });
      return '';
    }
  },

  async threadAction(opts, source = 'owner') {
    const now = this.now();
    const state = await readThreads(this.dataDir);
    const arranging = ['propose', 'agree', 'move'].includes(opts?.action);
    const next = arranging
      ? arrangeMeeting(state, { ...opts, source, now, ...zonedNow(this.timezone, now) })
      : opts?.id
      ? updateThread(state, { id: opts.id, status: opts.status, now })
      : addThread(state, {
        text: opts?.text,
        sourceDate: zonedNow(this.timezone, now).date,
        sourceActivity: source === 'owner' ? '主人明确留下的想法' : '她明确留下的打算',
        source, now,
      });
    if (next !== state) {
      await writeThreads(this.dataDir, next);
      this.meetingState = next;
      if (opts?.id && opts.status !== 'active' && this.play?.done.at(-1)?.threadId === opts.id) await this.interruptMoment(now);
      this.notifyToday();
    }
    const message = arranging ? (opts.action === 'agree' ? '约好了，原日程保持不变。' : '提议已经留下，等另一方决定。')
      : opts?.id ? '已记下这件小事的新状态。' : '已留下这件小事；是否安排、什么时候继续都可以再决定。';
    return { ok: true, message, threads: next };
  },

  async reviewDay(date) {
    const now = this.now();
    const issues = [];
    const read = async (key, task, fallback) => {
      try { return await task(); } catch (err) { issues.push({ key, message: msg(err) }); return fallback; }
    };
    const day = await read('plan', () => readDay(this.dataDir, date), null);
    const play = await read('play', () => readPlay(this.dataDir, date), newPlay(date));
    if (!this.stateLoaded) issues.push({ key: 'meals', message: '饮食记录读取失败；请到首页恢复。' });
    const allShared = this.stateLoaded ? sharedTables(this.state, now) : [];
    const actual = annotateActualSharedDates(
      actualForDate(this.stateLoaded ? this.state.eaten : [], play, date, this.timezone, now)
        .filter((entry) => entry.at <= now),
      allShared,
      this.timezone,
    );
    const shared = allShared.filter(entry => dayIn(this.timezone, entry.at) === date);
    const threads = await read('threads', () => readThreads(this.dataDir), { items: [] });
    const met = threads.items.filter(item => item.meeting?.confirmed && item.status === 'done' && item.updatedAt <= now
      && dayIn(this.timezone, item.updatedAt) === date);
    const doneThreads = threads.items.filter(item => !item.meeting && item.status === 'done' && item.updatedAt <= now
      && dayIn(this.timezone, item.updatedAt) === date);
    const journalFavStore = await read('journalFavorites', () => readJournalFavorites(this.dataDir), { version: 1, items: [] });
    const home = this.stateLoaded ? this.homeView(now) : null;
    const notes = (home?.notes ?? []).filter(note => note.at <= now && dayIn(this.timezone, note.at) === date);
    const reactions = this.stateLoaded
      ? (this.state.reactions ?? []).filter(r => r.at <= now && dayIn(this.timezone, r.at) === date && typeof r.note === 'string' && r.note.trim())
      : [];
    const diary = buildDayDiary({
      date,
      timezone: this.timezone,
      actual,
      shared,
      met,
      doneThreads,
      reactions,
      notes,
      language: this.language,
    });
    const favorites = resolveJournalFavorites({
      storedItems: journalFavStore.items,
      state: this.state,
      stateLoaded: this.stateLoaded,
      threads,
      nowMs: now,
      timezone: this.timezone,
      language: this.language,
    }).filter(entry => entry.date === date);
    return { date, day: this.presentDay(day), actual, issues, shared, met, doneThreads, diary, favorites, notes };
  },

  async styleAction(opts = {}) {
    try {
      this.syncHotCfg?.();
      if (opts.action === 'list') return { ok: true, presets: LIFE_PRESETS, canApply: Boolean(this.persist) };
      const preview = lifePresetPreview(this.cfg, opts.preset);
      if (opts.action === 'preview') return { ok: true, ...preview, canApply: Boolean(this.persist) };
      if (opts.action !== 'apply') throw new Error('action 用 list/preview/apply。');
      if (!this.persist) throw new Error('当前宿主没有提供保存配置的接口，预设尚未应用。');
      const patch = assertLifePresetRevision(this.cfg, opts.preset, opts.revision);
      if (Object.keys(patch).length) {
        const result = await this.persist({ ...patch });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未能保存生活设置。');
        Object.assign(this.cfg, patch);
        if (this.inputCfg && typeof this.inputCfg === 'object') Object.assign(this.inputCfg, patch);
        if (this.inputCfgSeen && typeof this.inputCfgSeen === 'object') Object.assign(this.inputCfgSeen, patch);
      }
      return { ok: true, preset: opts.preset, changed: Object.keys(patch), message: '生活设置已保存。已有日程和工作规则保持原样。' };
    } catch (err) { return { ok: false, message: msg(err), stale: err.code === 'LIFE_PRESET_REVISION_MISMATCH' }; }
  },
};
import { REWRITE_COOLDOWN_MS, clampInt, msg } from './helpers.js';
