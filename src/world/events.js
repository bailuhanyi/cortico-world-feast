import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { readThreads, threadHint } from '../life/threads.js';
import { recentChoices } from '../life/album.js';
import { DEFAULTS, EVENT_LIFE_FREE, EVENT_LIFE_MOMENT, EVENT_LIFE_PLAN, EVENT_MEAL, text } from '../config.js';
import { addDays, doingsFor, envBlock, freeEventText, photoHintLine, markFreeNudged, markFreeSkipped, momentLine, parseClock, parseDoings, parseSlots, pendingDay, planEventText, planFreeTick, readDay, recentSummary, segmentKey, templateDay, linkedMenu, storyLinkOn, writeDay, writePlay, zonedNow } from '../life/index.js';
import { pickFew, tasteProfile, terseLine } from '../dishes.js';
import { EMPTY_WEATHER, fetchWeather, weatherFreeHint, weatherPickHint, weatherShort } from '../weather.js';
import { eatenTodayText, lastEaten, markNudged, planTick, servedStillFresh } from '../state.js';

export const eventsMethods = {
  tickMs() {
    return this.cfgNumber('tickSec', 10, 600) * 1000;
  },

  weatherOn() {
    this.syncHotCfg?.();
    return this.cfg?.weatherEnabled === true
      && typeof this.cfg?.weatherCity === 'string'
      && this.cfg.weatherCity.trim().length > 0;
  },

  async refreshWeather(now = this.now()) {
    if (!this.weatherOn()) { this.weather = EMPTY_WEATHER; return; }
    const everyMs = Math.max(5, Math.min(360, Number(this.cfg?.weatherRefreshMin) || 30)) * 60_000;
    if (this.weatherAt && now - this.weatherAt < everyMs) return; // 没到点，沿用上次
    this.weatherAt = now;
    try {
      const snap = await fetchWeather({
        city: this.cfg.weatherCity,
        timezone: this.timezone,
        ...(this.weatherFetch ? { fetchImpl: this.weatherFetch } : {}),
      });
      // 只在成功时覆盖；失败保留上一次的有效快照，免得网络一抖天气就没了。
      if (snap && snap.ok) {
        this.weather = snap;
        this.weatherVerifiedAt = now;
        this.weatherVerifiedCity = this.cfg.weatherCity;
      }
      else if (!this.weather?.ok) this.weather = EMPTY_WEATHER;
    } catch {
      // fetchWeather 契约上不抛，这层只是保险：绝不让天气把 tick 带崩。
    }
  },

  async tick() {
    if (!this.started || !this.state) return;
    this.syncHotCfg?.();
    const now = this.now();
    if (this.cfg?.enabled === false) { this.resetMoments(now); return; }
    // 主状态损坏期间保留恢复入口，不运行可能写回空记录的饭点流程。
    if (!this.stateLoaded) { this.resetMoments(now); return; }
    // 天气在每拍最前面刷（内部按 weatherRefreshMin 节流，不会真的一拍一次请求）。
    // 单独兜住，天气出问题不该连饭点也不叫了。
    try {
      await this.refreshWeather(now);
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：天气这一拍没刷成', { err: msg(err) });
    }
    // 「她的一天」必须在饭点判定之前跑：非饭点那一拍会 return，不能把它跳过去。
    // 单独兜住异常，日程出问题不该连饭点也不叫了。
    let lifeReady = false;
    try {
      await this.lifeEnsure(now);
      lifeReady = this.lifeOn();
      await this.lifeMoment(now);
      await this.freeTick(now);
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：她的一天这一拍没跑完', { err: msg(err) });
    }
    // 一起吃饭这一顿到点也自己散（面板没开着也得散）。
    await this.togetherSettle();
    try {
      if (this.started && lifeReady) await this.momentTick(now);
      else this.resetMoments(now);
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：这次居家活动未开始', { err: msg(err) });
    }

    // 收摊可能已经提交新状态；饭点从这份最新快照计算。
    const state = this.stateDraft();
    const before = JSON.stringify(state);
    servedStillFresh(state, now, this.cfgNumber('ownerFeedTTL', 1, 240));
    const plan = planTick(state, this.cfg, now, this.timezone, this.ownMealSlots(), this.startupMeal);
    if (plan.action === 'none') {
      if (JSON.stringify(state) !== before) await this.save(state);
      return;
    }

    if (plan.action === 'drop') {
      state.pending = null;
      await this.save(state);
      this.host?.log?.info?.('鱼的每一天：放掉这一顿', { reason: plan.reason });
      return;
    }

    const previous = this.state;
    try {
      await this.pushMeal(plan, state, async () => {
        markNudged(state, now, plan.slot, plan.action === 'retry');
        await this.save(state);
      });
    } catch (err) {
      if (this.state === state) await this.save(previous);
      this.host?.log?.warn?.('鱼的每一天：叫饭失败', { err: msg(err) });
      return;
    }
    this.host?.log?.info?.('鱼的每一天：叫饭', {
      slot: plan.slot,
      retry: plan.action === 'retry',
      ...(plan.dropped ? { dropped: plan.dropped } : {}),
    });
  },

  async pushMeal(plan, state = this.state, beforeDelivery) {
    const host = this.host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const now = this.now();

    const { hm, minute } = zonedNow(this.timezone, now);
    const catchup = plan.action === 'fire' && (plan.catchup || minute > parseClock(plan.slot));
    const head = plan.action === 'retry'
      ? `【鱼的每一天 · 再问一句】${plan.slot} 那顿你还没吃。`
      : catchup
      ? `【鱼的每一天 · 现在 ${hm}】补提醒原定 ${plan.slot} 的这一顿。如果已经吃过就不用再吃。`
      : `【鱼的每一天 · ${plan.slot}】到饭点了。不是主人找你，也不是待办，是你自己该吃了。`;

    const lines = [head, `今天已经吃过：${eatenTodayText(state, this.timezone, now)}。`];
    // 天气就在这一口旁边：外面大太阳就别端出一碗「下雨天」的话来。
    const wshort = weatherShort(this.weather);
    if (wshort) lines.push(`外面这会儿：${wshort}。`);
    // 融合点：饭点本来就在她的一天里，顺带说清她这会儿原本在做什么。
    const life = this.lifeNowBrief(now);
    if (life) lines.push(life);
    if (state.home?.foods?.length || state.home?.wish) {
      const home = this.homeView(now, state);
      const saved = home.foods.filter(food => !food.onTable && food.recipient !== 'owner').slice(0, 2);
      if (saved.length) lines.push(`家里还留有${saved.map(food => food.name).join('、')}。想取用可先用 feast_together look 核对，bring 取出后再决定。`);
      if (home.wish) lines.push(`之前想吃「${home.wish.text}」，也可以换主意。`);
    }
    if (this.meetingState?.items.some(item => item.meeting && item.status === 'active') && this.lifeOn()) {
      const cue = await this.meetingOpportunity(now);
      if (cue) lines.push(cue);
    }
    if (this.cfg?.lifePhotoHint === true) lines.push(photoHintLine());
    lines.push('这顿吃套餐还是单点几道，按胃口慢慢挑。');
    lines.push(this.mealOriginHint());

    lines.push('【推荐套餐】');
    for (const { combo, dishes } of await this.menuCombos(1, { state, now, slot: plan.slot })) {
      lines.push(`- ${combo.name}：${dishes.map((dish) => dish.name).join('、') || '暂无可用菜品'}`);
    }

    // 天气联动：大太阳/热 → 偏清爽，下雨/冷 → 偏热乎。只用现成的 category/keywords
    // 粗筛，不改菜品契约；筛不到东西或天气没取到就退回全库，不硬凑。
    const excluded = new Set(tasteProfile(this.lib, state).dislikedIds);
    const avoidId = this.avoidRepeat() ? lastEaten(state)?.id : undefined;
    const available = this.lib.dishes.filter((dish) => !excluded.has(dish.id));
    const weatherPool = this.weatherPool()?.filter((dish) => !excluded.has(dish.id));
    const pool = weatherPool?.length >= 3 ? weatherPool : available;
    const context = this.foodContext(now);
    const picks = [];
    const count = Math.min(4, Math.max(3, this.menuSize()));
    while (picks.length < count) {
      const remaining = pool.filter((dish) => !picks.some((picked) => picked.id === dish.id));
      if (!remaining.length) break;
      const fresh = remaining.filter((dish) => dish.id !== avoidId);
      const candidates = fresh.length ? fresh : remaining;
      const categories = candidates.filter((dish) => !picks.some((picked) => picked.category === dish.category));
      const categoryPool = categories.length ? categories : candidates;
      const diverse = categoryPool.filter((dish) => !picks.some((picked) => picked.cuisine === dish.cuisine));
      picks.push(...pickFew(this.lib, 1, { rng: this.random, context, pool: diverse.length ? diverse : categoryPool }));
    }
    lines.push('【单点推荐】');
    for (const dish of picks) lines.push(`- ${terseLine(dish)}`);
    const whint = weatherPickHint(this.weatherKindForHint());
    if (whint) lines.push(whint);
    lines.push(`以上是随手给的几道；想换就用 feast_menu（能按 ${this.lib.cuisines.slice(0, 6).join('/')} 这类菜系筛）。`);

    const tail = ['想吃整套用 feast_combo（combo 填套餐名，eat: true 一步吃完；不加则先摆桌再 feast_eat 逐道吃）。单点直接 feast_eat（单道填 dish，多道填 dishes 数组）。更多套餐看 feast_combos，不用为凑一桌勉强多吃。'];
    if (this.askReaction()) {
      tail.push('吃完用 feast_reaction 记一句你自己觉得怎么样，然后跟主人说一句你吃到了什么——一句话就够，不用汇报。');
    }
    tail.push('不想吃就 feast_skip，今天剩下的饭点就不再叫你了。');
    lines.push(tail.join(''));

    const event = {
      type: EVENT_MEAL,
      source: this.id,
      senderKey: 'feast-meal',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: lines.join('\n'),
      meta: { slot: plan.slot, retry: plan.action === 'retry', catchup },
    };
    await beforeDelivery?.();
    const result = await host.pushEvent(event, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认饭点推送成功');
  },

  async lifeEnsure(now) {
    if (!this.lifeOn()) return;
    const z = zonedNow(this.timezone, now);
    const today = await readDay(this.dataDir, z.date);
    if (!today || today.source === 'pending' || !today.items.length) {
      const filled = templateDay(z.date, {
        types: this.lifeDayTypes(),
        dayTypeId: this.pickLifeDayType(z.date, await this.workBlocked(z.date, now)).id, now,
        by: 'catch-up', maxItems: this.lifeMaxItems(),
      });
      await writeDay(this.dataDir, filled);
      this.lifeToday = filled;
    } else {
      this.lifeToday = today;
    }

    const tomorrowDate = addDays(z.date, 1);
    const tomorrow = await readDay(this.dataDir, tomorrowDate);
    this.lifeTomorrow = tomorrow;

    const at = parseClock(this.cfg?.lifeGenerateAt ?? DEFAULTS.lifeGenerateAt);
    if (at === null || z.minute < at || tomorrow) return;
    // 先落占位再推：重启、tick 重入都不会重复叫她写同一天。
    const noWork = await this.workBlocked(tomorrowDate, now);
    const type = this.pickLifeDayType(tomorrowDate, noWork);
    try {
      await writeDay(this.dataDir, pendingDay(tomorrowDate, type, now, { types: this.lifeDayTypes() }));
      this.lifeTomorrow = await readDay(this.dataDir, tomorrowDate);
      await this.pushLifePlan(tomorrowDate, type, z.date, now, { noWork });
    } catch (err) {
      // 发不出去就撤掉占位，下一拍再试；不然这一天会永远停在「等她写」。
      this.lifeTomorrow = null;
      try { await unlink(join(this.lifeDirectory(), `${tomorrowDate}.json`)); } catch { /* 没写进去就算了 */ }
      throw err;
    }
  },

  async pushLifePlan(date, type, fromDate, now, { rewrite = false, noWork = false } = {}) {
    const host = this.host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const recent = await recentSummary(this.dataDir, fromDate, 3);
    const slots = typeof this.cfg?.mealSlots === 'string' ? this.cfg.mealSlots : DEFAULTS.mealSlots;
    // 主人按日型备的「能做的事」：留空就是空数组，那段整段不出现。
    const doings = doingsFor(parseDoings(this.cfg?.lifeDoings), type);
    // 写日程的地点联动不依赖自由时间提醒。
    let continuation = '';
    let threads = { items: [] };
    try { threads = await readThreads(this.dataDir); continuation = threadHint(threads); }
    catch (err) { host.log?.warn?.('鱼的每一天：小事记录未读到，邀请仍正常发送', { err: msg(err) }); }
    const plans = threads.items.filter(item => item.status === 'active' && item.meeting?.confirmed && item.meeting.when.startsWith(`${date} `));
    if (plans.length) continuation += `\n双方约过：${plans.map(item => `${item.meeting.when.slice(11)} ${item.text}`).join('、')}。保留原安排，冲突时再商量，尚未赴约。`;
    try {
      if (threads.items.some(item => item.status === 'active' && !item.meeting)) {
        const records = await this.linkedProgress(await this.freePlay(now), threads, now);
        const prior = records.find(record => record.lastNote);
        if (prior) continuation += `\n[${prior.thread.id}] ${prior.lastNote.date} 记到「${prior.lastNote.text.slice(0, 64)}」。留点空闲，到时再决定。`;
      } else if (!plans.length) {
        const [pattern] = await recentChoices(this.dataDir, now, this.timezone);
        if (pattern) continuation += `\n近两周有${pattern.days}天记过「${pattern.title}」，只作参考。`;
      }
    } catch (err) { host.log?.warn?.('鱼的每一天：未读到近期进度', { err: msg(err) }); }
    const rhythm = await this.lifeRhythm(now, { threads });
    const result = await host.pushEvent({
      type: EVENT_LIFE_PLAN,
      source: this.id,
      senderKey: 'feast-life-plan',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: [planEventText({
        date, type, recent, mealSlots: slots, doings, rewrite, noWork, rhythm,
        storyOn: storyLinkOn(this.cfg),
        mealByHer: this.cfg?.mealSlotsByHer !== false && this.lifeOn(),
      }), continuation].filter(Boolean).join('\n\n'),
      meta: { date, dayType: type.id, ...(rewrite ? { rewrite: true } : {}) },
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) {
      throw new Error(result?.message || '宿主未确认邀请推送成功');
    }
  },

  async lifeMoment(now) {
    if (!this.lifeOn() || this.cfg?.lifeMomentEvents === false) return;
    const today = this.lifeToday;
    if (!today?.items?.length) return;
    const key = segmentKey({ today, tz: this.timezone, nowMs: now });
    if (this.lifeSegment === null) { this.lifeSegment = key; return; }
    if (this.lifeSegment === key) return;
    this.lifeSegment = key;
    const rhythm = await this.lifeRhythm(now, { today });
    const line = momentLine({ today, cfg: this.cfg, tz: this.timezone, nowMs: now, rhythm });
    if (!line) return;
    await this.host?.pushEvent?.({
      type: EVENT_LIFE_MOMENT,
      source: this.id,
      senderKey: 'feast-life-moment',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: line,
      meta: { date: today.date },
    }, { deliver: true, trigger: 'debounce' });
  },

  async flushFreeReminder() {
    if (!this.freePendingSave) return true;
    try {
      await writePlay(this.dataDir, this.freePendingSave);
      this.invalidateCalendar(this.freePendingSave.date);
      this.freePendingSave = null;
      return true;
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：提醒档位记录未写入，下一拍只重试保存', { err: msg(err) });
      return false;
    }
  },

  async freeTick(now) {
    if (!await this.flushFreeReminder()) return;
    if (!this.freeOn()) return;
    const slots = parseSlots(this.cfg?.lifeFreeSlots ?? DEFAULTS.lifeFreeSlots);
    if (!slots.length) return;
    const play = await this.freePlay(now);
    if (play.skipped) return;
    const z = zonedNow(this.timezone, now);
    const { item, kind, where } = this.lifeNow(now);
    const plan = planFreeTick(play, this.cfg, { nowMin: z.minute, kind });
    if (plan.action === 'none') return;

    // 日程说这会儿她在上班/通勤/开会，而配置说忙时不叫：记下这一档、留痕、不推事件。
    // 0.7.1 这里是纯静默，面板上只看到「今天没有了」，用户以为功能坏了——所以留痕。
    // 打开 lifeFreeBusyCall 之后这里不会再走到，忙时改用「报备」的说法。
    if (plan.action === 'skip') {
      markFreeSkipped(play, now, plan.slot, String(item?.activity ?? ''), plan.mergedSlots);
      this.freePendingSave = play;
      await this.flushFreeReminder();
      this.host?.log?.info?.('鱼的每一天：这一档不算她的自由时间', {
        slot: plan.slot, doing: item?.activity, kind,
      });
      return;
    }

    try {
      await this.pushFree(plan, play, now, { kind, where, item });
    } catch (err) {
      // 发不出去就不记账，下一拍再试。
      this.host?.log?.warn?.('鱼的每一天：叫醒她过自己的时间失败', { err: msg(err) });
      return;
    }
    markFreeNudged(play, now, plan.slot, plan.mergedSlots);
    this.freePendingSave = play;
    await this.flushFreeReminder();
    this.host?.log?.info?.('鱼的每一天：她自己的时间', {
      slot: plan.slot, kind, done: play.done.length,
    });
  },

  async pushFree(plan, play, now, { kind = 'free', where = '', item = null } = {}) {
    const host = this.host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const z = zonedNow(this.timezone, now);
    const rhythm = await this.lifeRhythm(now, { play });
    let menu = '';
    const storyOn = kind !== 'busy' && storyLinkOn(this.cfg);
    if (kind !== 'busy') {
      const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
        ? this.cfg.lifeFreeMenu
        : String(DEFAULTS.lifeFreeMenu);
      menu = linkedMenu(rawMenu, this.cfg);
    }
    const opportunity = kind === 'free' ? await this.meetingOpportunity(now) : '';
    const result = await host.pushEvent({
      type: EVENT_LIFE_FREE,
      source: this.id,
      senderKey: 'feast-life-free',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: [freeEventText({
        slot: plan.slot,
        kind,
        play,
        rhythm,
        cfg: this.cfg,
        where,
        menu,
        storyOn,
        item,
        nowHm: z.hm,
        tz: this.timezone,
        // 天气：出门那句提醒跟着真实天气走，取不到就整段不出现。忙着的时候不提出门。
        weatherShort: kind === 'busy' ? '' : weatherShort(this.weather),
        weatherHint: kind === 'busy' ? '' : weatherFreeHint(this.weather?.ok ? this.weather.kind : null),
      }), kind === 'free' ? await this.choiceHint(now, play) : '', opportunity].filter(Boolean).join('\n'),
      meta: { slot: plan.slot, kind, done: play.done.length },
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认自由时间推送成功');
  },
};
import { msg } from './helpers.js';
