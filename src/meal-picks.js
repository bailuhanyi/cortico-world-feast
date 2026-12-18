import { recommendMenuDishes, topTasteTags } from './dishes.js';
import { dishInsightTags, matchesQuickFilter } from './insights.js';
import { rngFrom } from './rand.js';

export function mealPicks(lib, context, { keep = [], exclude = [], swap = '', seed = '' } = {}) {
  const rng = rngFrom(`${seed}|${keep.join(',')}|${exclude.join(',')}|${swap}`);
  const { season, balance, state, nowMs } = context;
  const light = balance.needsLight || keep.some((id) => {
    const taste = lib.byId.get(id)?.taste;
    return taste && (taste.辣 >= 65 || taste.油 >= 65 || taste.咸 >= 70);
  });
  const cool = season.prefersCool && !balance.needsWarm && !balance.needsSoup;
  const groups = [
    rng() < 0.25 ? ['面点', '主食'] : ['主食', '面点'],
    light || cool ? ['凉菜', '热菜'] : ['热菜', '凉菜'],
    cool ? ['饮品', '汤羹'] : ['汤羹', '饮品'],
  ];
  const occupied = new Set(keep.map((id) => lib.byId.get(id)?.category));
  const slots = swap ? [[lib.byId.get(swap)?.category]]
    : groups.filter((group) => !group.some((category) => occupied.has(category)));
  const excluded = new Set([...keep, ...exclude, swap]);
  const items = [];
  let anchor = lib.byId.get(keep[0])?.cuisine;
  for (const categories of slots) {
    if (!swap && items.length + keep.length >= 3) break;
    const pick = (category, quickFilter, cuisine) => recommendMenuDishes(lib, state, {
      category, cuisine, quickFilter, context, nowMs, rng, limit: 1, excludeIds: excluded,
    })[0];
    let dish;
    for (const category of categories) {
      if (!category) continue;
      const preference = light && category !== '汤羹' ? 'light' : 'seasonal';
      dish = (anchor && pick(category, preference, anchor)) || pick(category, preference) || pick(category, '');
      if (dish) break;
    }
    if (!dish) continue;
    anchor ||= dish.cuisine;
    excluded.add(dish.id);
    const tags = dishInsightTags(dish, context);
    if (light && matchesQuickFilter(dish, 'light', context) && !tags.includes('解腻')) tags.unshift('解腻');
    items.push({
      id: dish.id, name: dish.name, cuisine: dish.cuisine, category: dish.category,
      tasteTags: topTasteTags(dish.taste, 2), insightTags: tags.slice(0, 2),
    });
  }
  return { items, hint: balance.needsLight || balance.needsSoup || balance.needsWarm ? balance.summary : season.hint };
}
