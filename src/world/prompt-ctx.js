import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EVENT_LIFE_FACT, text } from '../config.js';
import { envBlock, zonedNow } from '../life/index.js';
import { weatherDishFilter, weatherLine } from '../weather.js';
import { effectiveMealSlots } from '../state.js';
import { tableFact } from '../together.js';
import { phaseLabel } from '../life/moments.js';

export const promptCtxMethods = {
  confirmedPlace(now, item) {
    if (!item || this.outingPreview) return '';
    const change = this.lifeToday?.changes?.findLast(entry => entry.nowLocation && entry.at <= now);
    if (!change || change.nowLocation !== (item.scene || item.location)) return '';
    const mark = zonedNow(this.timezone, change.at);
    if (mark.date !== this.lifeToday.date || mark.hm < item.start || mark.hm >= item.end) return '';
    return `${mark.hm} 确认地点：${change.nowLocation}。`;
  },

  armLifeFacts() {
    if (!this.started || this.pendingFact || typeof this.host?.pushDeferred !== 'function') return;
    const token = {};
    this.pendingFact = token;
    try {
      this.host.pushDeferred({
        type: EVENT_LIFE_FACT, origin: 'external', tags: ['snapshot'],
        render: () => {
          if (!this.started || this.pendingFact !== token) return null;
          this.pendingFact = null;
          this.armLifeFacts();
          const now = this.now();
          const fact = this.lifeFactText(now);
          if (!this.lifeOn() || this.cfg.enabled === false || !this.stateLoaded || this.outingPreview || !this.meetingState?.items.length) return fact;
          const cue = this.nextMeetingCue(this.meetingState, now);
          if (!cue) return fact;
          this.shownMeetings.add(cue.key);
          void this.serial(() => this.rememberMeetingCue(cue)).catch(err => this.host?.log?.warn?.('约定提示暂未保存', { err: msg(err) }));
          return [fact, cue.text].filter(Boolean).join('\n');
        },
      }, { trigger: 'piggyback' });
    } catch (error) {
      this.pendingFact = null;
      this.host?.log?.warn?.('鱼的每一天：本轮未附带生活记录', { err: msg(error) });
    }
  },

  lifeFactText(now) {
    if (!this.lifeOn() || this.cfg.enabled === false || !this.stateLoaded || this.outingPreview) return null;
    const { item } = this.lifeNow(now);
    if (!item) return null;
    const local = zonedNow(this.timezone, now);
    const live = this.liveMoment(now, item);
    const place = this.confirmedPlace(now, item);
    const activity = this.play?.date === local.date ? this.play.done.findLast(entry => entry.at <= now) : null;
    const meal = this.state.eaten.findLast(entry => !entry.bite && entry.at <= now);
    const recent = activity && (!meal || activity.at >= meal.at) ? activity : meal;
    const stamp = recent && zonedNow(this.timezone, recent.at);
    let fact;
    if (this.state.together?.at) fact = place + tableFact(this.state.together);
    else if (live) fact = `${place}正在：${live.activity}。${live.joinedAt ? '主人曾加入这次活动。' : ''}`;
    else if (stamp?.date === local.date && stamp.hm >= item.start) {
      const label = recent === meal ? '吃过东西' : `${phaseLabel(recent)}${recent.activity}`;
      fact = `${stamp.hm} 已记：${label}。${place}没有进行中活动记录，别猜后续。`;
    } else if (place) fact = `${place}没有进行中活动记录。`;
    else if (this.lastFact?.active) fact = '上一段活动已不再显示为进行中，不代表完成。';
    else return null;
    const key = JSON.stringify([local.date, item.start, live?.at, recent?.at, fact]);
    const previous = this.lastFact;
    this.lastFact = { key, at: now, active: Boolean(live || this.state.together?.at) };
    if (previous?.key === key && now >= previous.at && now - previous.at < 20 * 60000) return null;
    return `【生活近况，无需回应】${fact}`;
  },

  weatherLine() {
    return weatherLine(this.weather);
  },

  weatherPool() {
    const kind = this.weather?.ok ? this.weather.kind : null;
    const filter = weatherDishFilter(kind);
    if (!filter) return null;
    const narrowed = this.lib.dishes.filter(filter);
    return narrowed.length >= 3 ? narrowed : null;
  },

  weatherKindForHint() {
    return this.weatherPool() ? this.weather.kind : null;
  },

  promptOverrideNotice() {
    if (!this.botDir) return '';
    try {
      const file = join(this.botDir, 'worlds', this.id, 'ENV_PROMPT.md');
      let text;
      try { text = readFileSync(file, 'utf8'); }
      catch (err) { if (err?.code === 'ENOENT') return ''; throw err; }
      const missing = ['feast_life_block', 'feast_meal_origin_block', 'feast_weather_block']
        .filter((key) => !new RegExp(`\\{\\{\\s*${key}\\s*(?:\\|[^}]*?)?\\}\\}`).test(text));
      const revOf = (s) => s.match(/<!--\s*feast-env-prompt\s+rev=([^\s>]+)\s*-->/)?.[1];
      const bundledRev = revOf(readFileSync(ENV_PROMPT, 'utf8'));
      const reasons = [
        ...missing.map((key) => `缺 {{${key}}}`),
        /食时|一桌菜/.test(text) ? '仍使用旧名称「食时 / 一桌菜」' : '',
        /默认\s*11:30/.test(text) ? '饭点写死默认 11:30' : '',
        bundledRev && revOf(text) !== bundledRev ? `覆盖基于旧版（当前模板 ${bundledRev}）` : '',
      ].filter(Boolean);
      return reasons.length ? `提示词覆盖已过期：${reasons.join('；')}。请保留自定义段手动合并，改完请重启 Coo。` : '';
    } catch (err) {
      return `提示词覆盖自检失败：${msg(err)}。未改写覆盖文件。`;
    }
  },

  envPromptVars() {
    this.syncHotCfg?.();
    // 天气是独立的：哪怕「她的一天」整个关着，也该让鱼知道外面什么天气。
    const weather = this.weatherLine();
    const mealOrigin = this.mealOriginHint();
    const slots = this.cfg?.mealReminder === false ? [] : effectiveMealSlots(this.cfg, this.ownMealSlots());
    const mealSlots = slots.length ? slots.join(' / ') : '已关闭';
    try {
      if (!this.lifeOn()) return { feast_life_block: '', feast_weather_block: weather, feast_meal_origin_block: mealOrigin, feast_meal_slots: mealSlots };
      const now = this.now();
      const z = zonedNow(this.timezone, now);
      const today = this.lifeToday?.date === z.date ? this.lifeToday : null;
      const tomorrow = this.lifeTomorrow?.items?.length ? this.lifeTomorrow : null;
      const wardrobe = this.cfg.lifeWardrobeOn && this.cfg.lifePhotoHint ? '想画时可自己选穿搭，按需用已有绘图工具。' : '';
      return {
        feast_life_block: envBlock({ today, tomorrow, cfg: this.cfg, tz: this.timezone, nowMs: now, wardrobe }),
        feast_weather_block: weather,
        feast_meal_origin_block: mealOrigin,
        feast_meal_slots: mealSlots,
      };
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：她的一天环境提示词算不出来', { err: msg(err) });
      return { feast_life_block: '', feast_weather_block: weather, feast_meal_origin_block: mealOrigin, feast_meal_slots: mealSlots };
    }
  },
};
import { ENV_PROMPT, msg } from './helpers.js';
