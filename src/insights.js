import { tempClass } from './eat.js';
import { dayIn } from './state.js';
import { classifyWeather } from './weather.js';

const TASTE_KEYS = ['辣', '麻', '咸', '鲜', '甜', '酸', '苦', '油', '香'];
const DAY_MS = 24 * 3600_000;
const SEASONS = {
  spring: { name: '春', hint: '春天里，清爽的小菜和温热的汤都很合拍。' },
  summer: { name: '夏', hint: '夏天里，可以搭一道凉爽的小菜或清淡汤水。' },
  autumn: { name: '秋', hint: '秋天里，一碗温热的汤也很适合慢慢喝。' },
  winter: { name: '冬', hint: '冬天里，热菜和汤羹端在手边很熨帖。' },
};

function safeNow(nowMs) {
  return Number.isFinite(nowMs) && Math.abs(nowMs) <= 8_640_000_000_000_000 ? nowMs : 0;
}

function localDay(nowMs, tz) {
  try { return dayIn(tz || 'Asia/Shanghai', safeNow(nowMs)); }
  catch { return dayIn('Asia/Shanghai', safeNow(nowMs)); }
}

function tasteValue(dish, key) {
  const value = Number(dish?.taste?.[key]);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

function isLight(dish) {
  return !!dish?.taste && tasteValue(dish, '辣') <= 30 && tasteValue(dish, '麻') <= 30
    && tasteValue(dish, '油') <= 40 && tasteValue(dish, '咸') <= 55 && tasteValue(dish, '甜') <= 45;
}

function isWarm(dish) {
  return ['hot', 'warm', 'warmSweet'].includes(tempClass(dish));
}

function isSeasonal(dish, season) {
  if (!season) return false;
  if (season.prefersCool) return tempClass(dish) === 'cold' || isLight(dish);
  if (season.prefersWarm) return isWarm(dish);
  return isLight(dish);
}

export function seasonContext(nowMs, tz = 'Asia/Shanghai', weather = null) {
  const month = Number(localDay(nowMs, tz).slice(5, 7));
  const key = month >= 3 && month <= 5 ? 'spring' : month >= 6 && month <= 8 ? 'summer'
    : month >= 9 && month <= 11 ? 'autumn' : 'winter';
  const validWeather = weather?.ok === true;
  const tempC = validWeather && Number.isFinite(weather.tempC) ? weather.tempC : null;
  const weatherKind = validWeather ? classifyWeather({ ...weather, tempC: tempC ?? undefined }) : 'unknown';
  const rainy = weatherKind === 'rain';
  const overcast = validWeather && Number(weather.code) === 3;
  const hot = tempC !== null && tempC >= 30;
  const cold = tempC !== null && tempC <= 8;
  const prefersCool = hot || (!cold && !rainy && !overcast && key === 'summer');
  const prefersWarm = !hot && (cold || rainy || overcast || key === 'winter' || key === 'autumn');
  let hint = SEASONS[key].hint;
  if (hot) hint = rainy ? '外面闷热又有雨，清爽的小菜配些汤水也很舒服。' : '外面有些热，来点清爽的或凉饮也很舒服。';
  else if (cold) hint = '外面有些冷，热菜或热汤端在手边会很暖和。';
  else if (rainy || overcast) hint = '外面阴雨，来碗热乎的汤也很熨帖。';
  return { key, name: SEASONS[key].name, hint, weatherKind, tempC, prefersCool, prefersWarm };
}

function knownDish(dishesById, id) {
  return dishesById instanceof Map ? dishesById.get(id)
    : dishesById && Object.hasOwn(dishesById, id) ? dishesById[id] : null;
}

function validEaten(state, nowMs) {
  return (Array.isArray(state?.eaten) ? state.eaten : []).filter((entry) => entry
    && typeof entry.id === 'string' && Number.isFinite(entry.at)
    && Math.abs(entry.at) <= 8_640_000_000_000_000 && entry.at <= nowMs);
}

export function assessBalance(state, dishesById, { tz = 'Asia/Shanghai', nowMs = 0 } = {}) {
  const now = safeNow(nowMs);
  const date = localDay(now, tz);
  const dishes = validEaten(state, now)
    .filter((entry) => localDay(entry.at, tz) === date)
    .sort((left, right) => left.at - right.at)
    .map((entry) => knownDish(dishesById, entry.id)).filter(Boolean);
  const categoryCounts = new Map();
  const totals = Object.fromEntries(TASTE_KEYS.map((key) => [key, 0]));
  for (const dish of dishes) {
    const category = typeof dish.category === 'string' ? dish.category : '未分类';
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    for (const key of TASTE_KEYS) totals[key] += tasteValue(dish, key);
  }
  const count = dishes.length;
  const categories = Object.fromEntries(categoryCounts);
  const avg = count ? Object.fromEntries(TASTE_KEYS.map((key) => [key, Math.round(totals[key] / count)])) : null;
  const heavy = (dish) => tasteValue(dish, '辣') >= 65 || tasteValue(dish, '麻') >= 65
    || tasteValue(dish, '油') >= 65 || tasteValue(dish, '咸') >= 70;
  const needsLight = count >= 2 && (avg.辣 >= 60 || avg.麻 >= 60 || avg.油 >= 60 || avg.咸 >= 65
    || dishes.slice(-2).every(heavy) || avg.甜 >= 60);
  const needsSoup = count >= 3 && !categories['汤羹'] && !categories['饮品'] && !categories['火锅'];
  const needsWarm = count >= 2 && dishes.slice(-2).every((dish) => tempClass(dish) === 'cold');
  let status = count < 2 ? '刚开吃' : '均衡';
  let summary = count === 0 ? '今天还没记下吃过什么，想吃的时候慢慢挑。'
    : count === 1 ? '今天才刚开吃，接下来按心情搭配就好。' : '今天的口味搭配还算平和，按心情慢慢吃就好。';
  if (count >= 2 && avg.甜 >= 60) {
    status = '偏甜腻';
    summary = '今天甜口多了些，下顿配点清淡的或温热茶水也不错。';
  } else if (needsLight) {
    status = '偏重口';
    summary = '最近几口滋味比较浓，下顿搭点清淡的或热汤会更舒服。';
  } else if (needsSoup) {
    status = '缺汤水';
    summary = '今天记下的几道还没见汤水，想换口味时可以添一碗汤。';
  } else if (count >= 2 && categories['汤羹'] && Object.keys(categories).length >= 2) {
    summary = '今天几种菜和汤水搭配得刚好，慢慢吃很舒服。';
  } else if (needsWarm) {
    summary = '最近几口都是凉的，下一道也可以搭点温热的。';
  }
  return { status, summary, needsLight, needsWarm, needsSoup: Boolean(needsSoup), count, categories, avg };
}

function latestReactions(state) {
  const latest = new Map();
  for (const reaction of Array.isArray(state?.reactions) ? state.reactions : []) {
    if (reaction && typeof reaction.id === 'string' && [true, false, null].includes(reaction.liked)) {
      latest.set(reaction.id, reaction.liked);
    }
  }
  return latest;
}

export function foodContext(state, dishesById, { tz = 'Asia/Shanghai', nowMs = 0, weather = null } = {}) {
  const now = safeNow(nowMs);
  const recentCounts = new Map();
  for (const entry of validEaten(state, now)) {
    if (entry.at >= now - 7 * DAY_MS) recentCounts.set(entry.id, (recentCounts.get(entry.id) ?? 0) + 1);
  }
  return {
    state, nowMs: now, tz,
    season: seasonContext(now, tz, weather),
    balance: assessBalance(state, dishesById, { tz, nowMs: now }),
    reactions: latestReactions(state), recentCounts,
  };
}

function reactionFor(dish, ctx) {
  return (ctx.reactions instanceof Map ? ctx.reactions : latestReactions(ctx.state)).get(dish.id);
}

export function scoreDishForContext(dish, ctx = {}) {
  if (!dish) return 1;
  const reaction = reactionFor(dish, ctx);
  const recentCount = ctx.recentCounts instanceof Map ? ctx.recentCounts.get(dish.id) ?? 0
    : validEaten(ctx.state, safeNow(ctx.nowMs)).filter((entry) => entry.id === dish.id
      && entry.at >= safeNow(ctx.nowMs) - 7 * DAY_MS).length;
  let score = 1 + (reaction === true ? 0.5 : 0);
  if (isSeasonal(dish, ctx.season)) score += 0.25;
  if (ctx.balance?.needsLight && isLight(dish)) score += 0.4;
  if (ctx.balance?.needsWarm && isWarm(dish)) score += 0.2;
  if (ctx.balance?.needsSoup && dish.category === '汤羹') score += 0.3;
  score *= 1 / (1 + Math.min(recentCount, 5) * 0.2);
  return score * (reaction === false ? 0.35 : 1);
}

export function dishInsightTags(dish, ctx = {}) {
  if (!dish) return [];
  const tags = [];
  if (reactionFor(dish, ctx) === true) tags.push('她偏爱');
  if (ctx.balance?.needsLight && isLight(dish)) tags.push('解腻');
  if ((ctx.balance?.needsWarm || ctx.season?.prefersWarm) && isWarm(dish)) tags.push('暖胃');
  if (isSeasonal(dish, ctx.season)) tags.push('应季');
  return tags.slice(0, 2);
}

export function matchesQuickFilter(dish, filter, ctx = {}) {
  if (filter === 'favorite') return reactionFor(dish, ctx) === true;
  if (filter === 'light') return isLight(dish);
  if (filter === 'warm') return isWarm(dish);
  if (filter === 'seasonal') return isSeasonal(dish, ctx.season);
  return true;
}

export function contextualDishIndex(dishes, ctx, rng) {
  if (!ctx) return Math.floor(rng() * dishes.length);
  const weights = dishes.map((dish) => scoreDishForContext(dish, ctx));
  let cursor = rng() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let index = 0; index < weights.length; index += 1) {
    cursor -= weights[index];
    if (cursor < 0) return index;
  }
  return dishes.length - 1;
}
