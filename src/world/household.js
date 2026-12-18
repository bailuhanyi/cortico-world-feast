import { randomUUID } from 'node:crypto';
import { findDishExact, filterMenuDishes, tasteProfile, topTasteTags } from '../dishes.js';
import { foodPlaces, householdText, householdView, notePlaces, portionName, removeFromTable, tablePortion } from '../household.js';
import { dayIn, hmIn, servedOrigin, servedRemaining, servedStillFresh } from '../state.js';
import { clearTableEmpty, sceneFact, setOwnerAte, startTogether } from '../together.js';
import { isDateKey } from '../life/time.js';
import { mealPicks } from '../meal-picks.js';
import { placeDishes } from './tools-food.js';

const denied = (message, stale = false) => ({ ok: false, message, stale });
const changed = () => denied('这一份有变化，看看现在还剩什么吧。', true);
const foodLabel = food => `${portionName(food)}${food.name}`;
const placeLabel = food => food.onTable ? '桌上' : ({ fridge: '冰箱', shelf: '零食柜', table: '餐桌上' })[food.place];
const localTime = (timezone, now) => `${dayIn(timezone, now)} ${hmIn(timezone, now)}`;
export const validLocalTime = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d ([01]\d|2[0-3]):[0-5]\d$/.test(value) && isDateKey(value.slice(0, 10));

function wishTarget(lib, raw, content) {
  const exact = findDishExact(lib, raw || content);
  if (exact) return exact.id;
  if (raw) return raw;
  const intent = content.split(/(?:想吃|想喝|想来|来一碗|来一份)/u).at(-1).replace(/[。！…~～呀吧啊]+$/u, '');
  const named = lib.dishes.filter(dish => intent.includes(dish.name)).sort((first, second) => second.name.length - first.name.length);
  if (named.length) return named[0].id;
  return intent.replace(/^(?:一?[碗杯口份块点]|点儿|热乎乎的|热乎的|热腾腾的|冰冰凉凉的|暖和的)+/u, '').trim().slice(0, 80);
}

function matchWish(lib, state, wish, now) {
  const exact = lib.byId.get(wish.dish);
  if (exact) return exact;
  const query = wish.dish || wish.text;
  const disliked = new Set(tasteProfile(lib, state).dislikedIds);
  const warm = /热乎|热腾|暖和|热的/u.test(wish.text);
  const choices = filterMenuDishes(lib, state, { query }, now)
    .filter(item => !disliked.has(item.id) && !(warm && /凉|冰|冷/u.test(item.name)));
  return choices.find(item => item.name.endsWith(query)) ?? choices.find(item => item.name.includes(query)) ?? choices[0];
}

function leaveNote(home, { text, food, place, reveal, now, local }) {
  const previous = home.notes.find(item => item.text === text && item.food === food && item.place === place
    && item.reveal === reveal && now - item.at < 86400000);
  if (previous) return previous;
  const note = { id: randomUUID(), at: now, text, food, place, reveal, favorite: false, folded: false };
  home.notes.unshift(note);
  for (const prior of home.notes.filter(item => !item.folded && item.reveal <= local).slice(2)) prior.folded = true;
  let ordinary = 0;
  home.notes = home.notes.filter(item => item.favorite || item.reveal > local || ++ordinary <= 40);
  return note;
}

export const householdMethods = {
  savedFoodHint(now, home = this.homeView(now)) {
    const day = dayIn(this.timezone, now);
    const food = home.foods.find(item => !item.onTable && item.at <= now && dayIn(this.timezone, item.at) < day);
    if (!food) return '';
    return `之前留下的${foodLabel(food)}还在${placeLabel(food)}${food.recipient === 'owner' ? '，是留给主人那份' : ''}。`;
  },

  homeView(now = this.now(), state = this.state) {
    const local = localTime(this.timezone, now);
    const snapshot = { ...state, served: state.served };
    servedStillFresh(snapshot, now, this.cfgNumber('ownerFeedTTL', 1, 240));
    const view = householdView(snapshot, now, local);
    if (view.wish) {
      const dish = this.lib.byId.get(view.wish.dish);
      view.wish = { ...view.wish, name: dish?.name ?? '', canPair: Boolean(dish || matchWish(this.lib, state, view.wish, now)) };
    }
    return view;
  },

  async householdTool(args) {
    const now = this.now();
    const view = this.homeView(now);
    if (args.action === 'look') {
      const foods = view.foods.map(food => `${placeLabel(food)}·${foodLabel(food)}${food.recipient === 'owner' ? '（给主人）' : food.recipient === 'pet' ? '（留给你）' : ''}`);
      return { text: [
        foods.join('、') || '家里没有另留的食物。',
        view.wish ? `念头：${view.wish.text}` : '',
        'keep 留食可放 fridge/shelf/table，half:true 留半份，可附 note 给主人。bring 加入这一餐再决定是否用 feast_eat。note 留原话，也能放 window，dish 可关联已有食物。when 可填本地 YYYY-MM-DD HH:mm，到时才展示。不必专门留言。',
      ].filter(Boolean).join('\n') };
    }
    const result = await this.householdAction(args, 'pet');
    return result.ok ? { text: result.message } : { failed: true, text: result.message };
  },

  async householdAction(options, actor = 'owner') {
    if (!this.stateLoaded) return denied('饮食记录暂时读不到，请先恢复。');
    const { action, id, place, revision } = options ?? {};
    const pet = actor === 'pet';
    if (['keep', 'bring', 'share', 'splitPlate', 'putBack'].includes(action)) await this.togetherSettle();
    const now = this.now();
    const local = localTime(this.timezone, now);
    const state = this.stateDraft();
    const home = state.home;
    const table = state.together;
    const raw = householdText(options?.dish, 80);
    const dish = raw && findDishExact(this.lib, raw);
    const text = householdText(options?.note, 240);
    const reveal = pet && options.when ? String(options.when) : '';
    if (reveal && (!validLocalTime(reveal) || reveal <= local || !['keep', 'note'].includes(action))) {
      return denied('惊喜时间请填未来的本地 YYYY-MM-DD HH:mm。');
    }
    servedStillFresh(state, now, this.cfgNumber('ownerFeedTTL', 1, 240));
    const finish = async message => {
      await this.save(state);
      return { ok: true, message, home: this.homeView(now), pending: this.servedView(), together: this.togetherView() };
    };
    if (action === 'wish' && pet) {
      if (!text && !raw) return denied('请写下自己现在想吃什么。');
      const content = (text || dish?.name || raw).slice(0, 120);
      const target = wishTarget(this.lib, raw, content);
      const existing = this.homeView(now).wish;
      if (existing?.text === content && existing.dish === target) return { ok: true, message: '这个念头已经留下了。' };
      home.wish = { id: randomUUID(), at: now, text: content, dish: target };
      return finish('留在「今天」了，四小时后自然收起。还没上菜。');
    }
    if (action === 'pairWish' || action === 'rememberWish' || action === 'dismissWish') {
      const wish = this.homeView(now).wish;
      if (!wish || wish.id !== id) return changed();
      if (action === 'pairWish') {
        const context = this.foodContext(now);
        const first = matchWish(this.lib, state, wish, now);
        if (!first) return denied('菜单里暂时没找到合适的，可以换个词一起挑。');
        const picks = mealPicks(this.lib, context, { keep: [first.id], seed: wish.id });
        return { ok: true, items: [{ id: first.id, name: first.name, category: first.category, cuisine: first.cuisine,
          tasteTags: topTasteTags(first.taste, 2), insightTags: [] }, ...picks.items] };
      }
      if (action === 'rememberWish') await this.threadAction({ text: wish.text }, 'coo');
      home.wish = null;
      return finish(action === 'rememberWish' ? '已放进还想继续的小事。' : '这个念头先收起来了。');
    }
    if (action === 'note' && pet) {
      if (!text || (place && !notePlaces.includes(place))) return denied('请填纸条原文，位置可选 table/window/fridge/shelf。');
      const linked = dish && home.foods.find(item => item.dish === dish.id);
      if (raw && !linked) return denied('没有对应的留食，请先用 keep 留下这份食物。');
      leaveNote(home, { text, food: linked?.id || '', place: place || linked?.place || 'table', now, local,
        reveal: [reveal, linked?.reveal || ''].sort().at(-1) });
      return finish('纸条已放好。无需另外通知。');
    }
    if (['favorite', 'fold'].includes(action) && !pet) {
      const note = home.notes.find(item => item.id === id && (!item.reveal || item.reveal <= local));
      if (!note || typeof options.value !== 'boolean') return changed();
      note[action === 'favorite' ? 'favorite' : 'folded'] = options.value;
      return finish('纸条已收好。');
    }
    if (action === 'keep') {
      if (!dish) return denied('请用准确的菜名或编号。');
      if (place && !foodPlaces.includes(place)) return denied(`留食位置可选 ${foodPlaces.join('/')}，窗边只能留纸条。`);
      const previous = home.foods.find(item => item.dish === dish.id);
      if (previous) return previous.reveal > local ? denied('这道菜暂时无法放入。') : denied('这道菜已经留过了。', true);
      const onTable = servedRemaining(state).includes(dish.id);
      if (!pet && (onTable !== Boolean(options.fromTable) || (onTable && options.at !== state.served.at))) return changed();
      if (onTable && (options.half || reveal)) return denied('桌上这道可以整份收好。');
      const by = onTable ? (servedOrigin(state.served, dish.id) === 'owner' ? 'owner' : 'pet') : actor;
      const tasted = onTable && state.eaten.slice(state.served.mark ?? 0).some(entry => entry.at >= state.served.at && entry.bite && entry.id === dish.id);
      const food = { id: randomUUID(), dish: dish.id, name: dish.name, at: now, by, revision: randomUUID(),
        parts: options.half === true ? 2 : 1, tasted, reveal, place: place || 'fridge',
        recipient: pet ? 'owner' : ['owner', 'both'].includes(options.recipient) ? options.recipient : 'pet' };
      if (onTable) removeFromTable(state, dish.id);
      home.foods.unshift(food);
      if (pet && text) leaveNote(home, { text, food: food.id, place: food.place, reveal, now, local });
      return finish(`已把${foodLabel(food)}留在${placeLabel(food)}${pet && text ? '，也放好了纸条' : ''}。`);
    }
    const plated = action === 'splitPlate';
    let food = home.foods.find(item => pet ? item.dish === dish?.id : item.id === id);
    if (plated && !pet && !id) {
      if (!dish || !['甜品', '面点', '小吃'].includes(dish.category) || !table.at || options.mealId !== table.mealId
        || !servedRemaining(state).includes(dish.id) || state.served.at !== options.at
        || home.foods.some(item => item.dish === dish.id)
        || state.eaten.slice(state.served.mark ?? 0).some(entry => entry.at >= state.served.at && entry.bite && entry.id === dish.id)) return changed();
      food = { id: randomUUID(), dish: dish.id, name: dish.name, at: now, by: servedOrigin(state.served, dish.id) === 'self' ? 'pet' : 'owner',
        parts: 1, tasted: false, reveal: '', place: 'fridge', recipient: 'both' };
      home.foods.unshift(food);
      state.served.portions ??= [];
      state.served.portions.push({ id: food.id, dish: food.dish });
    }
    if (!food || (!pet && !(plated && !id) && food.revision !== revision) || (food.reveal && food.reveal > local)) return changed();
    const onTable = Boolean(tablePortion(state, food.dish));
    if (action === 'putBack' && !pet) {
      if (!onTable) return changed();
      removeFromTable(state, food.dish);
      food.revision = randomUUID();
      return finish('剩下的那份已收好。');
    }
    if (!['bring', 'share', 'splitPlate'].includes(action) || onTable !== plated || !this.lib.byId.has(food.dish)) return changed();
    if (plated && (!table.at || options.mealId !== table.mealId || state.served.at !== options.at)) return changed();
    if (pet && food.recipient === 'owner') return denied('这一份留给主人了，请先问主人。');
    const split = action === 'share' || plated;
    if (split && (pet || food.parts >= 4 || food.tasted)) return changed();
    if (!plated) {
      const problem = placeDishes(state, { nowMs: now, ids: [food.dish], by: food.by === 'pet' ? 'self' : 'owner' },
        true, this.cfgNumber('ownerFeedTTL', 1, 240));
      if (problem) return problem;
      state.served.portions ??= [];
      state.served.portions.push({ id: food.id, dish: food.dish });
    }
    food.revision = randomUUID();
    const starting = split && !table.at;
    if (split) {
      if (starting) startTogether(table, { nowMs: now, mark: state.eaten.length, scene: options.scene, prepared: options.prepared });
      food.parts *= 2;
      food.recipient = 'pet';
      const entry = setOwnerAte(table, { nowMs: now, dish: this.lib.byId.get(food.dish) });
      Object.assign(entry, { food: food.id, parts: food.parts });
    }
    clearTableEmpty(table);
    const result = await finish(`桌上放好了${foodLabel(food)}。`);
    if (!pet) {
      try {
        await this.pushTogether([
          starting ? sceneFact(table) : '',
          split ? `主人把${food.name}分成两份，自己吃了其中一份，给你留了${foodLabel(food)}。`
            : `主人把原来留下的${foodLabel(food)}加进了这一餐。`,
          '你还没吃这一份，想吃时再用 feast_eat 点这道菜。可以只聊聊天。',
        ], { kind: split ? 'owner-ate' : 'serve', dish: food.dish, name: food.name });
      } catch (error) {
        return this.savedPushFailure('取出留食', error, { together: true, pending: true });
      }
    }
    return result;
  },
};
