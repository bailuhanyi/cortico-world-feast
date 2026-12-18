import { join, resolve } from 'node:path';
import { EVENT_FEED, EVENT_TABLE, EVENT_TOGETHER, text } from '../config.js';
import { briefLine, filterDishes, filterMenuDishes, recommendMenuDishes, findDish, findDishExact, pickFew, pickOne, tasteProfile, terseLine } from '../dishes.js';
import { MAX_TABLE, PRESETS, adhocCombo, comboSize, findCombo, findPreset, pickMenuCombos, resolveCombo, tableLine, tableTaste } from '../combos.js';
import { renderBite, renderProfile } from '../eat.js';
import { dayIn, eatenMarkOf, eatenSince, eatenTodayText, eatCount, hmIn, lastEaten, recentEaten, recordEat, recordReaction, rollover, servedOrigin, servedRemaining, servedStillFresh, setServed, skipToday } from '../state.js';
import { addBack, addBite, answerBack, biteCount, clearInvite, clearTableEmpty, dropStaleInvite, finishTogether, markTableEmpty, isTogether, makeInvite, setOwnerAte, startTogether, togetherView, togetherWhy } from '../together.js';
import { foodToolFailure } from './tool-errors.js';
import { consumePortion, portionName, removeFromTable, tablePortion, sharedTables } from '../household.js';
import { sceneFact } from '../together.js';

export function placeDishes(state, selection, append, ttlMin) {
  if (!append || !servedStillFresh(state, selection.nowMs, ttlMin)) {
    setServed(state, selection);
    return null;
  }
  const remaining = servedRemaining(state);
  if (selection.ids.some((id) => remaining.includes(id))) return { ok: false, message: '有菜已经在桌上了，先从已选里移出重复的菜吧。' };
  if (remaining.length + selection.ids.length > MAX_TABLE) return { ok: false, message: `这桌还能添 ${MAX_TABLE - remaining.length} 道菜。` };
  const selfIds = remaining.filter((id) => servedOrigin(state.served, id) === 'self');
  if (selection.by === 'self') selfIds.push(...selection.ids);
  const portions = state.served.portions?.filter(item => remaining.includes(item.dish));
  setServed(state, {
    nowMs: selection.nowMs, ids: [...remaining, ...selection.ids],
    name: state.served.name || '一起吃的一桌', comboId: state.served.comboId,
  });
  if (selfIds.length) state.served.selfIds = selfIds;
  if (portions?.length) state.served.portions = portions;
  clearTableEmpty(state.together);
  return null;
}

export const toolsFoodMethods = {
  menuSize() {
    return this.cfgNumber('menuSize', 1, 12);
  },

  askReaction() {
    return this.cfgBool('askReaction');
  },

  mealOriginHint() {
    return this.cfgBool('selfCooked')
      ? '来源：自选单菜/套餐/搭配均视为亲手做，可自然说做了什么；主人端菜/喂一口仍是主人投喂，不算自己做。'
      : '来源：自选仅表示选来吃，不指定谁做，别说亲手做；主人端菜/喂一口仍是主人投喂。';
  },

  avoidRepeat() {
    return this.cfgBool('avoidRepeat');
  },

  rollMiss() {
    const pct = this.cfgNumber('dislikeChance', 0, 100);
    if (pct <= 0) return false;
    return this.random() * 100 < pct;
  },

  terseReceipts() {
    return this.cfgBool('feastTerseReceipts');
  },

  async menuCombos(count, { state = this.state, now = this.now(), slot = '' } = {}) {
    const profile = tasteProfile(this.lib, state);
    const hour = Number(hmIn(this.timezone, now).slice(0, 2));
    return pickMenuCombos(this.lib, await this.allCombos(), {
      count,
      rng: this.random,
      seed: `${now}|${this.random()}`,
      period: hour >= 21 || hour < 5 || /夜宵/.test(slot) ? 'night' : 'day',
      preferenceAvg: profile.preferenceAvg,
      exclude: profile.dislikedIds,
      demote: this.avoidRepeat() ? lastEaten(state)?.id ?? null : null,
    });
  },

  async menuTool(args) {
    const lib = this.lib;
    if (!lib.dishes.length) return { text: '菜品库是空的（src/data 下没有可读的菜品）。' };
    const terse = this.terseReceipts();
    const fmt = (d) => (terse ? terseLine(d) : briefLine(d));
    const context = this.foodContext();

    if (args.recommend === true) {
      const picks = recommendMenuDishes(lib, this.state, { ...args, nowMs: context.nowMs, rng: this.random, context });
      if (!picks.length) return { text: '当前筛选下没有可推荐的菜。' };
      const head = terse ? '换口味推荐：' : '换换口味，可以从这些里挑（挑选不等于吃过）：';
      return { text: [head, ...picks.map((dish) => '- ' + fmt(dish))].join('\n') };
    }
    const filtered = filterMenuDishes(lib, this.state, args, context.nowMs, context);
    const filteredOut = Boolean(args.cuisine || args.category || args.keyword || args.query || args.quickFilter || args.moodFilter || (args.quick && args.quick !== 'all'));
    const pool = filteredOut ? filtered : lib.dishes;

    const lines = [];
    const index = `库里共 ${lib.dishes.length} 道，${lib.cuisines.length} 个菜系：${lib.cuisines.join('、')}。`;

    if (!pool.length) {
      return { text: terse ? '没有符合条件的菜。' : `${index}\n没有符合这个条件的菜。换个菜系或去掉筛选再看看。` };
    }

    if (filteredOut) {
      lines.push(terse
        ? `找到 ${pool.length} 道${pool.length > 12 ? '（前12）' : ''}：`
        : `按条件找到 ${pool.length} 道${pool.length > 12 ? '，先列 12 道' : ''}：`);
      for (const d of pool.slice(0, 12)) lines.push(`- ${fmt(d)}`);
    } else {
      const combos = await this.menuCombos(2, { now: context.nowMs });
      lines.push('【今日推荐套餐】');
      for (const { combo, dishes } of combos) {
        lines.push(`- ${combo.name}：${dishes.map((dish) => dish.name).join('、') || '暂无可用菜品'}`);
      }
      lines.push('', '【单点推荐】');
      const excluded = new Set(tasteProfile(lib, this.state).dislikedIds);
      const avoidId = this.avoidRepeat() ? lastEaten(this.state)?.id : undefined;
      for (const category of new Set(lib.dishes.map((dish) => dish.category))) {
        const candidates = lib.dishes.filter((dish) => dish.category === category && !excluded.has(dish.id));
        if (!candidates.length) continue;
        const picks = pickFew(lib, Math.min(3, this.menuSize()), { rng: this.random, context, pool: candidates, avoidId });
        lines.push(`〔${category}〕`);
        for (const dish of picks) lines.push(`- ${fmt(dish)}`);
      }
      lines.push(context.season.hint);
      lines.push('套餐用 feast_combo（combo 填套餐名，eat: true 整桌吃完，默认先摆桌）；单点用 feast_eat（dish 单道，dishes 数组多道）。');
    }
    if (!terse) {
      lines.push('', index);
      lines.push('吃哪道就用 feast_eat，dish 填菜名或 id；想先闻闻味儿不动筷子就用 feast_taste。');
    }
    return { text: lines.join('\n') };
  },

  async eatTool(args) {
    const lib = this.lib;
    if (!lib.dishes.length) return foodToolFailure(this, 'feast_eat', args, '菜品库是空的，没什么可吃。');

    if (args.dishes !== undefined) {
      if (['dish', 'cuisine', 'keyword'].some((key) => args[key] !== undefined)) {
        return foodToolFailure(this, 'feast_eat', args, 'dishes 与 dish / cuisine / keyword 互斥，请只选一种点法。');
      }
      if (!Array.isArray(args.dishes) || !args.dishes.length || args.dishes.length > MAX_TABLE
        || args.dishes.some((dish) => typeof dish !== 'string' || !dish.trim())) {
        return foodToolFailure(this, 'feast_eat', args, 'dishes 请填写 1–12 道非空菜名或 id。');
      }
      const dishes = args.dishes.map((name) => findDish(lib, name));
      const unknown = args.dishes.filter((name, index) => !dishes[index]);
      if (unknown.length) {
        return foodToolFailure(this, 'feast_eat', args, `没找到这些菜：${unknown.join('、')}，整单未记账。`);
      }
      const table = dishes.length > 1 ? '自选一桌' : '';
      return this.eatTable(dishes, { name: table || dishes[0].name, table });
    }

    const now = this.now();
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);

    let dish = null;
    let by = 'self';
    let why = '';

    let servedAt = 0;
    let servedTtlMin = 0;
    const asked = typeof args.dish === 'string' ? args.dish.trim() : '';
    if (asked) {
      dish = findDish(lib, asked);
      if (!dish) {
        return foodToolFailure(this, 'feast_eat', args, `没找到这道菜：${asked}。`);
      }
    } else {
      servedTtlMin = this.cfgNumber('ownerFeedTTL', 1, 240);
      if (servedStillFresh(state, now, servedTtlMin)) {
        // 端来的可能是一桌：吃这一桌里**还没吃的那道**。
        const remaining = servedRemaining(state);
        dish = remaining.length ? (lib.byId.get(remaining[0]) ?? null) : null;
      }
    }

    if (!dish && (args.cuisine || args.keyword)) {
      const pool = filterDishes(lib, { cuisine: args.cuisine, keyword: args.keyword });
      if (!pool.length) {
        return foodToolFailure(this, 'feast_eat', args, `这个筛选下没有菜（${args.cuisine ?? ''}${args.keyword ?? ''}）。`);
      }
      dish = pickOne(lib, { rng: this.random, pool });
    }

    if (!dish) {
      const last = lastEaten(state);
      dish = pickOne(lib, {
        rng: this.random,
        avoidId: this.avoidRepeat() ? last?.id : undefined,
      });
    }
    if (!dish) return foodToolFailure(this, 'feast_eat', args, '挑不出菜来。');

    const miss = this.rollMiss();
    const nth = eatCount(state, dish.id);
    // 吃掉之前先记下这一桌还剩几道（recordEat 之后 served 可能已经收了）。
    servedTtlMin = this.cfgNumber('ownerFeedTTL', 1, 240);
    const currentTable = servedStillFresh(state, now, servedTtlMin)
      && servedRemaining(state).includes(dish.id) ? state.served : null;
    if (currentTable) {
      by = servedOrigin(currentTable, dish.id);
      why = by === 'self' ? '自己选的' : '主人端来的';
      servedAt = currentTable.at;
    }
    const tableBefore = currentTable?.ids.length > 1 ? currentTable : null;
    const stored = tablePortion(state, dish.id);
    const selfCooked = !stored && by === 'self' && this.cfgBool('selfCooked');
    if (stored) why = `留下的${portionName(stored)}`;
    if (selfCooked) why = '你亲手做的';
    const entry = recordEat(state, { nowMs: now, dish, by, miss, table: tableBefore?.name });
    await this.save(state);

    const terse = this.terseReceipts();
    const body = renderBite(dish, { nth, day, miss, compact: true, terse });
    const tail = [];
    if (terse) {
      tail.push(`${why ? `${why}：${dish.name}。` : `第${nth + 1}次吃${dish.name}。`}${miss ? '不太合口味。' : ''}`);
      if (by === 'self' && !selfCooked) {
        tail.push('（自己选菜只表示选来吃，不代表亲手做。）');
      }
      if (tableBefore) {
        const left = servedRemaining(state);
        const leftNames = left.map((id) => lib.byId.get(id)?.name ?? id);
        tail.push(leftNames.length
          ? `（余${leftNames.length}/${tableBefore.ids.length}：${leftNames.join('、')}）`
          : '（本桌已吃完）');
      }
      if (this.askReaction()) tail.push('feast_reaction记感受，跟主人说一句。');
      if (by === 'owner') tail.push(`（${hmIn(this.timezone, entry.at)}）`);
      this.host?.log?.info?.('鱼的每一天：吃了一顿', { dish: dish.id, nth: nth + 1, by, miss });
      return { text: [body, tail.join('')].join('\n') };
    }
    tail.push(`——${why ? `${why}：${dish.name}。` : `这是你第 ${nth + 1} 次吃${dish.name}。`}${miss ? '这一口不太合口味。' : ''}`);
    if (by === 'self' && !stored) tail.push(this.mealOriginHint());
    if (this.askReaction()) {
      tail.push(`吃完用 feast_reaction 记一句（action 填 ${ACTIONS.join(' / ')}，note 一句具体的），然后跟主人说一句你尝到了什么——一句话就够。`);
    } else {
      tail.push('吃完用 feast_reaction 记一句自己的反应（可选）。');
    }
    if (tableBefore) {
      // 一桌：说清还剩哪几道，不然她不知道还有没有下一道。
      const left = servedRemaining(state);
      const leftNames = left.map((id) => lib.byId.get(id)?.name ?? id);
      if (leftNames.length) {
        tail.push(`（这一桌${tableBefore.name ? `「${tableBefore.name}」` : ''}共 ${tableBefore.ids.length} 道，还剩 ${leftNames.length} 道：${leftNames.join('、')}。）`);
      } else {
        tail.push('（这一桌吃完了。）');
      }
    }
    if (by === 'owner') {
      const left = servedAt + servedTtlMin * 60_000 - now;
      tail.push(`（${hmIn(this.timezone, entry.at)} 吃掉的；端来时${shelfLifeText(left)}。）`);
    }

    this.host?.log?.info?.('鱼的每一天：吃了一顿', { dish: dish.id, nth: nth + 1, by, miss });
    return { text: [body, '', tail.join('')].join('\n') };
  },

  async eatTable(dishes, { name, table }) {
    const now = this.now();
    const state = this.stateDraft();
    rollover(state, dayIn(this.timezone, now));
    const pending = servedStillFresh(state, now, this.cfgNumber('ownerFeedTTL', 1, 240)) ? state.served : null;
    const remaining = new Set(servedRemaining(state));
    const entries = dishes.map((dish) => {
      const by = pending && remaining.delete(dish.id) ? servedOrigin(pending, dish.id) : 'self';
      return recordEat(state, { nowMs: now, dish, by, miss: this.rollMiss(), table });
    });
    servedStillFresh(state, now, this.cfgNumber('ownerFeedTTL', 1, 240));
    await this.save(state);

    const line = tableLine(tableTaste(dishes));
    const lines = [
      `吃完了：${name}，${dishes.length} 道${line ? `（${line}）` : ''}。`,
      ...dishes.map((dish, index) => `${index + 1}. ${dish.name}（${dish.cuisine} · ${dish.category}）${entries[index].miss ? '，这道不太合口味' : ''}`),
      entries.some(entry => entry.food) ? '留食沿用原来的来源，不从取出动作推断谁做的。' : this.mealOriginHint(),
      this.askReaction()
        ? '吃后用 feast_reaction 记一句真实感受（dish 可指定其中一道，留空评最后一道），然后跟主人自然说一句。'
        : '吃后可用 feast_reaction 记一句真实感受（dish 可指定其中一道，留空评最后一道）。',
    ];
    this.host?.log?.info?.('鱼的每一天：吃完一桌', { name, n: dishes.length });
    return { text: lines.join('\n') };
  },

  tasteTool(args) {
    const dish = findDish(this.lib, args.dish);
    if (!dish) {
      return foodToolFailure(this, 'feast_taste', args, '没找到这道菜。');
    }
    return { text: renderProfile(dish) };
  },

  historyTool() {
    const now = this.now();
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);
    const profile = tasteProfile(this.lib, state);

    const lines = [`吃过 ${state.eaten.length} 回，其中认识的菜 ${Object.keys(state.counts).length} 道。`];
    lines.push(`今天：${eatenTodayText(state, this.timezone, now)}。`);
    const shared = sharedTables(state, now)[0];
    if (shared) {
      const plates = items => items.map(item => `${item.parts ? portionName(item) : ''}${item.text}`).join('、').slice(0, 96);
      lines.push(`最近一次同桌实吃（${dayIn(this.timezone, shared.at)}）：你吃了${plates(shared.pet)}，主人记下「${plates(shared.owner)}」。`);
    }

    const recent = recentEaten(state, 6);
    if (recent.length) {
      lines.push('最近几口：');
      for (const e of recent) {
        lines.push(`- ${dayIn(this.timezone, e.at)} ${hmIn(this.timezone, e.at)} ${e.name || e.id}${eatenMarkOf(e)}${e.miss ? '（那次不太对付）' : ''}`);
      }
    }

    const top = Object.entries(state.counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (top.length) {
      lines.push(`吃得最多的：${top.map(([id, n]) => `${this.lib.byId.get(id)?.name ?? id}×${n}`).join('、')}。`);
    }

    const latestNotes = new Map();
    for (const reaction of state.reactions ?? []) {
      if (this.lib.byId.has(reaction?.id) && [true, false, null].includes(reaction.liked)) {
        latestNotes.delete(reaction.id);
        latestNotes.set(reaction.id, reaction);
      }
    }
    const lastNotes = [...latestNotes.values()].slice(-4).reverse();
    if (lastNotes.length) {
      lines.push('你最近记下的：');
      for (const r of lastNotes) {
        const word = r.liked === true ? '合口味' : r.liked === false ? '不太对付' : '一般';
        lines.push(`- ${r.name || r.id}：${word}${r.note ? `——${r.note}` : ''}`);
      }
    }

    lines.push('', '口味画像：');
    for (const l of profile.lines) lines.push(`- ${l}`);
    if (profile.likes?.length) lines.push(`说过好吃：${profile.likes.join('、')}。`);
    if (profile.dislikes?.length) lines.push(`说过不太对付：${profile.dislikes.join('、')}。`);
    const { balance, season } = this.foodContext(now);
    lines.push('', balance.summary, season.hint);
    return { text: lines.join('\n'), balance, season };
  },

  async reactionTool(args) {
    const now = this.now();
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);

    const action = typeof args.action === 'string' ? args.action.trim() : '';
    if (!ACTIONS.includes(action)) return foodToolFailure(this, 'feast_reaction', args, `action 只能是 ${ACTIONS.join(' / ')}。`);

    const asked = typeof args.dish === 'string' ? args.dish.trim() : '';
    const dish = asked ? findDish(this.lib, asked) : null;
    if (args.dish !== undefined && !dish) return foodToolFailure(this, 'feast_reaction', args, `没找到这道菜：${asked || 'dish 需填写菜名或 id'}。`);
    const fallback = lastEaten(state);
    const id = dish?.id ?? fallback?.id;
    const name = dish?.name ?? fallback?.name ?? '';
    if (!id) return foodToolFailure(this, 'feast_reaction', args, '还没吃过什么，没什么可记的。先 feast_eat 吃一道。');

    const entry = recordReaction(state, {
      nowMs: now,
      id,
      name,
      liked: action === 'like' ? true : action === 'dislike' ? false : null,
      note: args.note,
    });
    await this.save(state);

    const word = action === 'like' ? '合口味' : action === 'dislike' ? '不太对付' : '一般';
    this.host?.log?.info?.('鱼的每一天：记了一句反应', { dish: id, action });
    return { text: `记下了：${entry.name || entry.id}——${word}${entry.note ? `，${entry.note}` : ''}。` };
  },

  async skipTool(args) {
    const now = this.now();
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);
    skipToday(state, day);
    await this.save(state);
    const reason = typeof args.reason === 'string' && args.reason.trim() ? `（${args.reason.trim().slice(0, 80)}）` : '';
    this.host?.log?.info?.('鱼的每一天：今天不吃', { reason });
    return { text: `好，今天剩下的饭点不叫你了${reason}。主人端菜过来还是会告诉你；想吃随时自己来。` };
  },

  async feedDish(id, { append = false } = {}) {
    this.ensureStarted();
    const dish = this.lib.byId.get(String(id));
    if (!dish) return { ok: false, message: `库里没有这道菜：${id}` };

    const now = this.now();
    const ttlMin = this.cfgNumber('ownerFeedTTL', 1, 240);
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);
    const problem = placeDishes(state, { nowMs: now, ids: [dish.id] }, append, ttlMin);
    if (problem) return problem;
    await this.save(state);

    const lines = [
      `【主人端来一道菜 · ${dish.name}】`,
      `主人把${dish.name}放在你面前了${dish.region ? `（${dish.region}的）` : ''}。`,
      dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`,
    ];
    if (dish.serving) lines.push('', dish.serving);
    if (dish.aroma) lines.push(`闻到的：${dish.aroma}`);
    lines.push('', `用 feast_eat 尝（dish 可以留空，端来的这道会先吃到）。${this.askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    // 只写"放 30 分钟"她不知道还剩多久；把到点的那一刻写出来，她才能自己看表决定先吃哪个。
    lines.push(`（现在刚端过来，${hmIn(this.timezone, now + ttlMin * 60_000)} 之前吃掉都算数；过了就收了。）`);

    const host = this.host;
    try {
      if (host?.pushEvent) {
        const result = await host.pushEvent({
        type: EVENT_FEED,
        source: this.id,
        senderKey: 'feast-feed',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: lines.join('\n'),
        meta: { dish: dish.id, name: dish.name },
        }, { deliver: true, trigger: 'flush' });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认投喂推送成功');
      } else {
        throw new Error('宿主没有 pushEvent，端不过去');
      }
    } catch (error) {
      return this.savedPushFailure('端菜', error, { pending: true });
    }

    this.host?.log?.info?.('鱼的每一天：主人端了一道菜', { dish: dish.id });
    return { ok: true, message: `端过去了：${dish.name}`, dish: this.panelDish(dish), pending: this.servedView() };
  },

  async feedCombo(combo, dishes, seed, { by = 'owner', append = false } = {}) {
    this.ensureStarted();
    if (!dishes?.length) return { ok: false, message: '这一桌配不出菜来。' };

    const now = this.now();
    const ttlMin = this.cfgNumber('ownerFeedTTL', 1, 240);
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);
    const problem = placeDishes(state, {
      nowMs: now,
      ids: dishes.map((d) => d.id),
      name: combo?.name ?? '一桌菜',
      comboId: combo?.id ?? '',
      by,
    }, append, ttlMin);
    if (problem) return problem;
    await this.save(state);

    const name = combo?.name ?? '一桌菜';
    if (by === 'self') {
      this.host?.log?.info?.('鱼的每一天：她自己选了一餐', { combo: combo?.id, n: dishes.length });
      return { ok: true, pending: this.servedView() };
    }
    const lines = [
      append ? '【主人给这桌添了菜】' : `【主人端来一桌菜 · ${name}】`,
      append ? `原先没吃的还留着，这次添了${dishes.length}道：` : `主人摆了${dishes.length}道菜在你面前：`,
      ...dishes.map((d, i) => `${i + 1}. ${d.name}${d.cuisine === d.category ? `（${d.cuisine}）` : `（${d.cuisine} · ${d.category}）`}`),
    ];
    const taste = tableTaste(dishes);
    if (taste) lines.push('', `这一桌合起来${tableLine(taste)}。`);
    lines.push('', `用 feast_eat 一道一道吃（dish 留空就吃这一桌里还没吃的那道）。${this.askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    lines.push(`（现在刚摆上，${hmIn(this.timezone, now + ttlMin * 60_000)} 之前吃掉都算数；过了就收了。）`);

    const host = this.host;
    try {
      if (host?.pushEvent) {
        const result = await host.pushEvent({
        type: EVENT_TABLE,
        source: this.id,
        senderKey: 'feast-table',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: lines.join('\n'),
        meta: { combo: combo?.id ?? '', name, ids: dishes.map((d) => d.id), seed: seed ?? '', by },
        }, { deliver: true, trigger: 'flush' });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认投喂推送成功');
      } else {
        throw new Error('宿主没有 pushEvent，端不过去');
      }
    } catch (error) {
      return this.savedPushFailure('摆桌', error, { pending: true });
    }

    this.host?.log?.info?.('鱼的每一天：主人端了一桌', { combo: combo?.id, n: dishes.length });
    return {
      ok: true,
      message: `端过去了：${name}（${dishes.length} 道）`,
      combo: { id: combo?.id ?? '', name, size: dishes.length },
      dishes: dishes.map((d) => ({ id: d.id, name: d.name, cuisine: d.cuisine, category: d.category })),
      pending: this.servedView(),
    };
  },

  servedView() {
    const now = this.now();
    const ttlMin = this.cfgNumber('ownerFeedTTL', 1, 240);
    const state = this.stateDraft();
    const fresh = servedStillFresh(state, now, ttlMin);
    if (!fresh) return null;
    const s = state.served;
    const remaining = servedRemaining(state);
    const named = remaining
      .map((id) => this.lib.byId.get(id))
      .filter(Boolean);
    // 还剩一道而且端来时就一道：保持 0.6.0 的形状（面板上那行"端来的一道菜"不用改）。
    const single = !s.name && s.ids.length === 1;
    return {
      id: s.ids[0],
      name: named[0]?.name ?? s.ids[0],
      at: s.at,
      ttlMin,
      // 一桌的额外信息。面板按 total 判断是不是一桌，单道时这些也填着，不影响旧渲染。
      total: s.ids.length,
      remaining: remaining.length,
      left: named.map((d) => d.name),
      leftItems: named.map((dish) => {
        const food = tablePortion(state, dish.id);
        const tasted = state.eaten.slice(s.mark ?? 0).some(entry => entry.at >= s.at && entry.bite && entry.id === dish.id);
        const canSplit = food ? food.parts < 4 && !food.tasted : !tasted && ['甜品', '面点', '小吃'].includes(dish.category)
          && !state.home.foods.some(item => item.dish === dish.id && !item.reveal);
        return { id: dish.id, name: dish.name, category: dish.category, ...(food ? { food } : {}), ...(canSplit ? { canSplit } : {}) };
      }),
      tableName: s.name || '',
      comboId: s.comboId || '',
      isTable: !single,
      by: servedOrigin(s, remaining[0]),
    };
  },

  togetherTtlMin() {
    return this.cfgNumber('togetherTTLMin', 1, 600);
  },

  togetherInviteMin() {
    return this.cfgNumber('togetherInviteMin', 1, 240);
  },

  togetherMaxInvites() {
    return this.cfgNumber('togetherMaxInvites', 0, 5);
  },

  togetherEmptyGraceMin() {
    return this.cfgNumber('togetherEmptyGraceMin', 0, 240);
  },

  async togetherSettle() {
    const now = this.now();
    const state = this.stateDraft();
    const t = state.together;
    const servedBefore = state.served;
    servedStillFresh(state, now, this.cfgNumber('ownerFeedTTL', 1, 240));
    const expired = dropStaleInvite(t, now, this.togetherInviteMin()) || servedBefore !== state.served;
    if (!isTogether(t)) {
      if (expired) await this.save(state);
      return false;
    }
    const ateSince = eatenSince(state, t.at, { mark: t.mark });
    const tableEmpty = servedRemaining(state).length === 0;
    // 空桌不再立即散：先记下开始等的时刻，宽限内加一道就继续。
    // 状态有变化才落盘（面板每读一次都会经过这里）。
    const dirty = ateSince > 0 && tableEmpty
      ? markTableEmpty(t, now)
      : clearTableEmpty(t);
    if (dirty || expired) await this.save(state);
    const why = togetherWhy(t, {
      nowMs: now,
      ttlMin: this.togetherTtlMin(),
      ateSince,
      tableEmpty,
      emptyGraceMin: this.togetherEmptyGraceMin(),
    });
    if (!why) return false;
    // 「吃完了」不另发一条：她刚在 feast_eat 的回执里看到"这一桌吃完了"。
    await this.finishTogether(why, { push: why === 'ttl', state });
    return true;
  },

  togetherView() {
    return togetherView(this.state.together, {
      nowMs: this.now(),
      ttlMin: this.togetherTtlMin(),
      inviteWindowMin: this.togetherInviteMin(),
      emptyGraceMin: this.togetherEmptyGraceMin(),
    });
  },

  async finishTogether(why, { push = false, state = this.state, after = '' } = {}) {
    const candidate = structuredClone(state);
    const ended = finishTogether(candidate.together, { nowMs: this.now(), why });
    if (!ended) return null;
    await this.save(candidate);
    this.host?.log?.info?.('鱼的每一天：这一顿散了', { why, bites: ended.bites });
    if (push) {
      try {
        await this.pushTogether(this.endLines(ended, after), { kind: 'end', why });
      } catch (error) {
        throw Object.assign(new Error(msg(error)), { stateSaved: true, cause: error });
      }
    }
    return ended;
  },

  endLines(ended, after = '') {
    const why = ended.why === 'finished' ? '你那份吃完了'
      : ended.why === 'ttl' ? '这顿挂得有点久，到点收摊了'
        : ended.why === 'her' ? '你先说收了' : '主人说散了';
    const lines = [`【一起吃饭 · 这顿散了】${why}。`];
    if (ended.bites) lines.push(`（这一顿他一共喂了你 ${ended.bites} 口。）`);
    if (after === 'sit') lines.push('主人想和你再坐一会儿，可以自然聊聊。');
    if (after === 'walk') lines.push('主人想和你一起走走。先聊聊去哪里，还没出发。确定出发才按原来的外出方式用已有工具。');
    return lines;
  },

  async pushTogether(lines, meta = {}) {
    const host = this.host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent，说不过去');
    const result = await host.pushEvent({
      type: EVENT_TOGETHER,
      source: this.id,
      senderKey: 'feast-together',
      origin: 'internal',
      ts: new Date(this.now()).toISOString(),
      text: lines.filter(Boolean).join('\n'),
      meta,
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认一起吃饭推送成功');
  },

  savedPushFailure(action, error, { together = false, pending = false } = {}) {
    this.host?.log?.warn?.(`鱼的每一天：${action}已保存，但推送失败`, { error: msg(error) });
    const result = { ok: false, saved: true };
    result.message = action === '开席'
      ? '已记下开席状态，但通知她失败，请稍后重试或直接在聊天里叫她。'
      : `已记下${action}状态，但通知她失败，请稍后重试或直接在聊天里告诉她。`;
    if (together) result.together = this.togetherView();
    if (pending) result.pending = this.servedView();
    return result;
  },

  async inviteTogether(note = '', company = '', setup = {}) {
    this.ensureStarted();
    const state = this.stateDraft();
    const t = state.together;
    if (isTogether(t)) return { ok: false, stale: true, message: '餐桌已经开着了。' };
    if (company && !['owner', 'pet'].includes(company)) return { ok: false, message: '请重新选择邀请方式。' };
    const said = typeof note === 'string' ? note.trim().slice(0, 120) : '';
    const now = this.now();
    startTogether(t, { nowMs: now, starter: 'owner', company, mark: state.eaten.length, scene: setup.scene, prepared: setup.prepared });
    await this.save(state);

    const invitation = company === 'pet' ? '主人正在吃饭，问你愿不愿意陪一会儿。'
      : company === 'owner' ? '主人说已经吃过了，想陪你吃。'
        : '主人问你要不要一起吃点什么。';
    const recent = state.eaten.findLast(entry => !entry.bite && entry.at <= now && now - entry.at < 60 * 60_000);
    try {
      await this.pushTogether([
        `【一起吃饭 · 主人问你】${invitation}`,
        sceneFact(t),
        said ? `主人留言：${said}` : '',
        recent ? `你在 ${hmIn(this.timezone, recent.at)} 吃过${recent.name || recent.id}。` : '',
        '你可以只聊天，也可以婉拒。邀请和留言不计用餐。',
        company === 'pet' ? '' : '自己真要吃时再用 feast_eat，想分一口可用 feast_together 的 feed。',
      ], { kind: 'invite', ...(company ? { company } : {}) });
    } catch (error) {
      return this.savedPushFailure('开席', error, { together: true });
    }

    this.host?.log?.info?.('鱼的每一天：邀请她一起吃');
    return { ok: true, message: '邀请已发出。', together: this.togetherView() };
  },

  async biteTogether(id) {
    this.ensureStarted();
    const dish = this.lib.byId.get(String(id ?? ''));
    if (!dish) return { ok: false, message: `库里没有这道菜：${id}` };
    const state = this.stateDraft();
    const t = state.together;
    if (!isTogether(t)) return { ok: false, message: '现在没在一起吃；先点「一起吃」邀请她。' };

    const now = this.now();
    const day = dayIn(this.timezone, now);
    rollover(state, day);
    const nth = eatCount(state, dish.id);
    const miss = this.rollMiss();
    recordEat(state, { nowMs: now, dish, by: 'owner', miss, bite: true });
    addBite(t, { nowMs: now, dish, nth });
    await this.save(state);

    const count = biteCount(t, dish.id);
    try {
      await this.pushTogether([
      `【一起吃饭 · 主人喂你一口】主人夹了${dish.name}递到你嘴边。`,
      '',
      renderBite(dish, { nth, day, miss }),
      '',
      `（这一顿他喂你的第 ${count} 口${miss ? '，这一口不太合口味' : ''}；${dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`}。）`,
      this.askReaction() ? '说一句这一口什么味儿——一句话就够。' : '',
      ], { kind: 'bite', dish: dish.id, name: dish.name });
    } catch (error) {
      return this.savedPushFailure('喂她一口', error, { together: true });
    }

    this.host?.log?.info?.('鱼的每一天：喂了她一口', { dish: dish.id, nth });
    return { ok: true, message: `喂了一口：${dish.name}`, together: this.togetherView() };
  },

  async takeTogether({ id = '', note = '', portion = '' } = {}) {
    this.ensureStarted();
    const state = this.stateDraft();
    const t = state.together;
    if (!isTogether(t)) return { ok: false, message: '现在没在一起吃；先点「一起吃」邀请她。' };

    const want = String(id ?? '').trim();
    let dish = want ? (this.lib.byId.get(want) ?? null) : null;
    if (want && !dish) return { ok: false, message: `库里没有这道菜：${want}` };

    let text = String(note ?? '').trim();
    let matched = false;
    if (!dish && text) {
      dish = findDishExact(this.lib, text);
      if (dish) {
        matched = true;
        text = '';
      }
    }

    const entry = setOwnerAte(t, { nowMs: this.now(), dish, note: text });
    if (!entry) return { ok: false, message: '要说清你吃的是哪道，或者写一句你在吃什么。' };
    if (portion) {
      const food = tablePortion(state, dish?.id);
      if (!food || food.revision !== portion) return { ok: false, stale: true, message: '这一份有变化。' };
      Object.assign(entry, { food: food.id, parts: food.tasted ? 0 : food.parts });
      for (const linked of state.home.notes) if (linked.food === food.id) linked.takenAt = entry.at;
      consumePortion(state, food);
      removeFromTable(state, food.dish);
    }
    await this.save(state);

    const lines = entry.kind === 'dish'
      ? [
        `【一起吃饭 · 主人这边】主人在吃${dish.name}（${dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`}）。`,
        dish.serving ? `他那份的样子：${dish.serving}` : '',
        matched ? '（他没点名，是照他写的那句对上了库里这一道。）' : '',
        '只记了主人那份。你可以陪着聊聊，自己吃过什么以实吃记录为准。',
      ]
      : [
        `【一起吃饭 · 主人这边】主人写下了「${entry.note}」。`,
        '（**这条没进库**：只按他说的这句话写，别拿库里别的菜替他形容。）',
      ];
    try {
      await this.pushTogether(lines, { kind: 'owner-ate', ...(dish ? { dish: dish.id, name: dish.name } : {}) });
    } catch (error) {
      return this.savedPushFailure('记录同桌用餐', error, { together: true });
    }

    this.host?.log?.info?.('鱼的每一天：主人也吃了点什么', { kind: entry.kind, matched });
    const said = entry.kind === 'dish'
      ? (matched
        ? `记下了：你在吃${dish.name}——这句正好是库里那道，按它记了。`
        : `记下了：他也在吃${dish.name}。`)
      : '记下了：他也在吃他自己那份（只按你说的这句记）。';
    return { ok: true, message: said, together: this.togetherView() };
  },

  async acceptTogether(company = '', inviteAt, setup = {}) {
    this.ensureStarted();
    const state = this.stateDraft();
    const t = state.together;
    if (isTogether(t)) return { ok: false, stale: true, message: '餐桌已经开着了。' };
    if (company && company !== 'owner') return { ok: false, message: '请重新选择回应方式。' };
    if (dropStaleInvite(t, this.now(), this.togetherInviteMin())) await this.save(state);
    if (!t.invite || (inviteAt !== undefined && t.invite.at !== inviteAt)) {
      return { ok: false, stale: true, message: '刚才的邀请已经结束了。' };
    }

    startTogether(t, { nowMs: this.now(), starter: 'her', company, mark: state.eaten.length, scene: setup.scene, prepared: setup.prepared });
    await this.save(state);

    try {
      await this.pushTogether([
        company === 'owner' ? '【一起吃饭 · 主人应了】主人说已经吃过了，愿意陪你吃。'
          : '【一起吃饭 · 主人应了】主人答应一起吃。',
        sceneFact(t),
        '可以只聊聊天。自己真要吃时再用 feast_eat，想分一口可用 feast_together 的 feed。',
      ], { kind: 'invite', accepted: true, ...(company ? { company } : {}) });
    } catch (error) {
      return this.savedPushFailure('接下邀请', error, { together: true });
    }

    this.host?.log?.info?.('鱼的每一天：接住了一起吃的邀请');
    return { ok: true, message: company ? '告诉她了，你来陪她吃。' : '应了：这顿一起吃。', together: this.togetherView() };
  },

  async declineTogether() {
    this.ensureStarted();
    const state = this.stateDraft();
    if (!clearInvite(state.together)) return { ok: false, message: '她现在没有挂着邀请。' };
    await this.save(state);
    return {
      ok: true,
      message: '收掉了。她不会收到提示——要回绝就直接在聊天里跟她说一句。',
      together: this.togetherView(),
    };
  },

  async replyTogether(ok = true) {
    this.ensureStarted();
    const state = this.stateDraft();
    if (!isTogether(state.together)) return { ok: false, stale: true, message: '刚才那桌已经散了。' };
    const g = answerBack(state.together, { ok: ok === true });
    if (!g) return { ok: false, message: '没有等着回应的——她还没分你什么。' };
    await this.save(state);

    try {
      await this.pushTogether([
        `【一起吃饭】你分的那一口${g.name || g.id}，主人${ok === true ? '接过去了' : '这次没要'}。`,
      ], { kind: 'back', dish: g.id, name: g.name, accepted: ok === true });
    } catch (error) {
      return this.savedPushFailure('回应回喂', error, { together: true });
    }

    this.host?.log?.info?.('鱼的每一天：回喂的回应', { dish: g.id, accepted: ok === true });
    return {
      ok: true,
      message: ok === true ? `接过了一口${g.name || g.id}。` : '这次没要。',
      together: this.togetherView(),
    };
  },

  async endTogether(after = '') {
    this.ensureStarted();
    if (!isTogether(this.state.together)) return { ok: false, message: '现在没在一起吃。' };
    let ended;
    try {
      ended = await this.finishTogether('owner', { push: true, after });
    } catch (error) {
      if (error?.stateSaved !== true) throw error;
      return this.savedPushFailure('散桌', error, { together: true });
    }
    return {
      ok: true,
      message: `散了${ended?.bites ? `（他一共喂了她 ${ended.bites} 口）` : ''}。`,
      together: this.togetherView(),
    };
  },

  async togetherTool(args) {
    const now = this.now();
    const day = dayIn(this.timezone, now);
    const state = this.stateDraft();
    rollover(state, day);
    const action = typeof args?.action === 'string' ? args.action.trim() : '';
    const note = typeof args?.note === 'string' ? args.note.trim().slice(0, 200) : '';

    if (action === 'invite') return await this.togetherInviteTool(note, now, day, state);
    if (action === 'feed') return await this.togetherFeedTool(args, now, state);
    if (action === 'end') return await this.togetherEndTool(note, state);
    if (['look', 'wish', 'keep', 'bring', 'note'].includes(action)) return this.householdTool(args);
    return foodToolFailure(this, 'feast_together', args, 'action 用 invite/feed/end 或 look/wish/keep/bring/note。');
  },

  async togetherInviteTool(note, now, day, state) {
    const t = state.together;
    if (isTogether(t)) {
      return foodToolFailure(this, 'feast_together', { action: 'invite' }, '餐桌已经开着了，无需再次邀请。');
    }
    const max = this.togetherMaxInvites();
    const win = this.togetherInviteMin();
    const r = makeInvite(t, { nowMs: now, day, max, windowMin: win });
    if (!r.ok) {
      if (r.reason === 'hanging') {
        return foodToolFailure(this, 'feast_together', { action: 'invite' }, `你已经挂了一条在等他回应（还剩约 ${r.leftMin} 分钟），别急着问第二遍。真想说，就在聊天里顺口提一句。`);
      }
      return foodToolFailure(this, 'feast_together', { action: 'invite' }, `今天主动邀请的次数用完了，今日已邀 ${r.used}/${max} 次；今日不再主动发起，可等待或由主人问起。`);
    }

    await this.save(state);
    return {
      text: [
        '挂上了：主人一开面板就看得见你问过。',
        '**但他听不到这句话**——你得自己在聊天里跟他说一句（"今晚一起吃点什么？"这样，一句就够）。',
        note ? `你记下的由头：${note}` : '',
        `这条挂 ${win} 分钟，他没回应就自己收掉，不会再催你；今天还能主动邀请 ${Math.max(0, max - r.used)} 次。`,
      ].filter(Boolean).join('\n'),
    };
  },

  async togetherFeedTool(args, now, state) {
    const asked = typeof args?.dish === 'string' ? args.dish.trim() : '';
    if (!asked) return foodToolFailure(this, 'feast_together', { ...args, action: 'feed' }, '要分主人一口，得说清是哪一道：dish 填菜名或 id。');
    const dish = findDish(this.lib, asked);
    if (!dish) {
      return foodToolFailure(this, 'feast_together', { ...args, action: 'feed' }, '没找到这道菜。');
    }

    const t = state.together;
    // 分他一口就是一起吃的开始——不用先走一遍邀请。
    if (!isTogether(t)) startTogether(t, { nowMs: now, starter: 'her', mark: state.eaten.length });
    addBack(t, { nowMs: now, dish });
    await this.save(state);

    return {
      text: [
        `分过去了：${dish.name}${dish.serving ? `（${dish.serving}）` : ''}。`,
        '主人可以在面板上接过或婉拒。只记了分这一口，没有替你们记用餐。',
      ].join('\n'),
    };
  },

  async togetherEndTool(note, state) {
    const t = state.together;
    if (!isTogether(t)) return foodToolFailure(this, 'feast_together', { action: 'end' }, '现在没在一起吃（没有开着的这一顿）。');
    const ended = await this.finishTogether('her', { push: false, state });
    return {
      text: [
        `好，这顿到这儿了${ended?.bites ? `（他一共喂了你 ${ended.bites} 口）` : ''}。`,
        note ? `你自己记一句：${note}` : '',
        '面板上他会看到收摊了。自己想吃随时再开一桌。',
      ].filter(Boolean).join('\n'),
    };
  },

  resolve(combo, seed = '') {
    const profile = tasteProfile(this.lib, this.state);
    const dislikes = profile.dislikedIds;
    const last = lastEaten(this.state);
    return resolveCombo(this.lib, combo, {
      preferenceAvg: profile.preferenceAvg,
      seed,
      exclude: dislikes,
      demote: this.avoidRepeat() ? last?.id ?? null : null,
    });
  },

  async combosTool(args) {
    const withDishes = args?.resolve !== false;
    const all = await this.allCombos();
    const terse = this.terseReceipts();

    if (terse) {
      const lines = [`共 ${all.length} 套：`];
      for (const c of all) {
        const size = comboSize(c);
        const head = `- ${c.name}（${size}道${c.kind === 'custom' ? '·自攒' : ''}）`;
        if (!withDishes) { lines.push(head); continue; }
        const { dishes, missing } = this.resolve(c, c.id);
        lines.push(`${head}｜${dishes.map((d) => d.name).join('、') || '无'}`);
        if (missing.length) lines.push(`  缺：${missing.join('；')}`);
      }
      return { text: lines.join('\n') };
    }

    const lines = [`共 ${all.length} 套（内置 ${PRESETS.length} 套，你自己攒的 ${all.length - PRESETS.length} 套）：`];
    for (const c of all) {
      const size = comboSize(c);
      const head = `- ${c.name}（${size} 道${c.kind === 'custom' ? '，主人攒的' : ''}）${c.desc ? `：${c.desc}` : ''}`;
      if (!withDishes) { lines.push(head); continue; }
      const { dishes, missing } = this.resolve(c, c.id);
      lines.push(`${head}\n  现配：${dishes.map((d) => d.name).join('、') || '（配不出来）'}`);
      if (missing.length) lines.push(`  说明：${missing.join('；')}`);
    }
    lines.push('', '用 feast_combo 开一桌（combo 填名字或 id，留空就按你的口味现配）。');
    return { text: lines.join('\n') };
  },

  async comboTool(args) {
    const ref = typeof args?.combo === 'string' ? args.combo.trim() : '';
    const explicit = args?.dishes !== undefined;
    if (explicit && (ref || args?.size !== undefined || args?.cuisine)) {
      return foodToolFailure(this, 'feast_combo', args, 'dishes 点名搭配时，不要同时填写 combo、size 或 cuisine。');
    }
    if (ref && (args?.size !== undefined || args?.cuisine)) {
      return foodToolFailure(this, 'feast_combo', args, 'combo 选择现成套餐时，不要同时填写 size 或 cuisine；想按口味现配请留空 combo。');
    }
    let combo;
    let seed = '';

    if (explicit) {
      if (!Array.isArray(args.dishes) || !args.dishes.length || args.dishes.length > MAX_TABLE
        || args.dishes.some((dish) => typeof dish !== 'string' || !dish.trim())) {
        return foodToolFailure(this, 'feast_combo', args, 'dishes 请填写 1–12 道准确菜名或 id。');
      }
      const selected = args.dishes.map((dish) => findDishExact(this.lib, dish));
      const unknown = args.dishes.filter((dish, index) => !selected[index]);
      if (unknown.length) return foodToolFailure(this, 'feast_combo', args, `没找到这些菜：${unknown.join('、')}，原来的桌子没有改动。`);
      combo = { id: 'self-selected', name: '自己搭配的一餐', kind: 'custom', dishes: [...new Set(selected.map((dish) => dish.id))] };
      seed = `${combo.id}|${dayIn(this.timezone, this.now())}`;
    } else if (ref) {
      const all = await this.allCombos();
      const found = findCombo(all, ref) ?? findPreset(ref);
      if (!found) {
        return foodToolFailure(this, 'feast_combo', args, `没有这套餐：「${ref}」。`);
      }
      combo = found;
      // 同一天同一套配出来一样，隔天换一桌。端哪桌都是这一桌，所以种子带上日期。
      seed = `${combo.id}|${dayIn(this.timezone, this.now())}`;
    } else {
      combo = adhocCombo({
        size: args?.size ?? this.cfgNumber('comboSize', 1, 12),
        cuisine: typeof args?.cuisine === 'string' ? args.cuisine.trim() : '',
      });
      seed = `${combo.id}|${dayIn(this.timezone, this.now())}`;
    }

    const { dishes, missing, line } = this.resolve(combo, seed);
    if (!dishes.length) {
      return foodToolFailure(this, 'feast_combo', args, `这一桌配不出菜来${missing.length ? `：${missing.join('；')}` : ''}。`);
    }

    if (args.eat === true) return this.eatTable(dishes, { name: combo.name, table: combo.name });

    const result = await this.feedCombo(combo, dishes, seed, { by: 'self' });
    if (!result.ok) return foodToolFailure(this, 'feast_combo', args, result.message, { ...result, failed: true });

    const lines = [
      `${this.cfgBool('selfCooked') ? '你亲手做好了' : '摆好了'}：${combo.name}，${dishes.length} 道${line ? `（${line}）` : ''}。`,
      ...dishes.map((d, i) => `${i + 1}. ${d.name}（${d.cuisine} · ${d.category}）`),
    ];
    if (missing.length) lines.push('', `少配的：${missing.join('；')}`);
    lines.push('', this.mealOriginHint());
    lines.push('', `用 feast_eat 一道一道吃（dish 留空就吃还没吃的那道）。${this.askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    return { text: lines.join('\n') };
  },
};
import { ACTIONS, msg, shelfLifeText } from './helpers.js';
