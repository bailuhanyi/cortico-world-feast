import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { text } from '../config.js';
import { envBlock, zonedNow } from '../life/index.js';
import { wardrobeHintLine } from '../life/wardrobe.js';
import { weatherDishFilter, weatherLine } from '../weather.js';
import { effectiveMealSlots } from '../state.js';

export const promptCtxMethods = {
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
      const wardrobe = this.wardrobeOn() ? wardrobeHintLine(this.wardrobe) : '';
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
