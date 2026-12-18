import { el } from './shared.js';
import { mealTotals } from '../src/meal-summary.js';

const INSIGHT_EN = {
  '应季': 'Seasonal', '解腻': 'Refreshing', '暖胃': 'Warming', '她偏爱': 'Her favourites',
  '清晨': 'Early morning', '上午': 'Morning', '午间': 'Midday', '下午': 'Afternoon', '傍晚': 'Evening', '夜间': 'Night', '深夜': 'Late night',
  '刚开吃': 'Just getting started', '均衡': 'A gentle mix', '偏甜腻': 'Sweet flavours lately', '偏重口': 'Rich flavours lately', '缺汤水': 'Room for a little soup',
  '今天还没记下吃过什么，想吃的时候慢慢挑。': 'No meals recorded today yet. There is time to choose when she feels like eating.',
  '今天才刚开吃，接下来按心情搭配就好。': 'Today’s meals are just beginning; there is room to follow her mood.',
  '今天的口味搭配还算平和，按心情慢慢吃就好。': 'Today’s flavours have been a gentle mix, with room to eat at her own pace.',
  '今天甜口多了些，下顿配点清淡的或温热茶水也不错。': 'There have been a few sweet flavours today; something light or warm tea could be nice next.',
  '最近几口滋味比较浓，下顿搭点清淡的或热汤会更舒服。': 'Recent bites have been rich; something light or a warm soup could feel nice next.',
  '今天记下的几道还没见汤水，想换口味时可以添一碗汤。': 'No soup among today’s recorded dishes yet; a bowl could be a pleasant change.',
  '今天几种菜和汤水搭配得刚好，慢慢吃很舒服。': 'Today’s dishes and soups have made a pleasant mix to enjoy slowly.',
  '最近几口都是凉的，下一道也可以搭点温热的。': 'Recent bites have been cool; something warm could be nice alongside them.',
  '春': 'Spring', '夏': 'Summer', '秋': 'Autumn', '冬': 'Winter',
  '春天里，清爽的小菜和温热的汤都很合拍。': 'Fresh little dishes and warm soups both suit spring nicely.',
  '夏天里，可以搭一道凉爽的小菜或清淡汤水。': 'A cool side dish or light soup can feel nice in summer.',
  '秋天里，一碗温热的汤也很适合慢慢喝。': 'Autumn is a lovely time to linger over a bowl of warm soup.',
  '冬天里，热菜和汤羹端在手边很熨帖。': 'Warm dishes and soups feel comforting close at hand in winter.',
  '外面闷热又有雨，清爽的小菜配些汤水也很舒服。': 'It is muggy and rainy outside; fresh sides with a little soup could feel nice.',
  '外面有些热，来点清爽的或凉饮也很舒服。': 'It is warm outside; something fresh or a cool drink could feel nice.',
  '外面有些冷，热菜或热汤端在手边会很暖和。': 'It is chilly outside; a warm dish or hot soup could feel comforting.',
  '外面阴雨，来碗热乎的汤也很熨帖。': 'With grey, rainy weather outside, a bowl of warm soup could feel comforting.',
};

function isInsightChinese(language) {
  return language === 'zh' || language === 'zh-Hant';
}

export function insightText(value, language) {
  if (typeof value !== 'string') return '';
  return isInsightChinese(language) ? value : INSIGHT_EN[value] ?? value;
}

export function sceneFilters(language) {
  return isInsightChinese(language)
    ? [['', '全部'], ['seasonal', '应季'], ['light', '清淡解腻'], ['warm', '暖胃'], ['favorite', '她偏爱']]
    : [['', 'All'], ['seasonal', 'Seasonal'], ['light', 'Light & fresh'], ['warm', 'Warming'], ['favorite', 'Her favourites']];
}

export function insightTags(dish, language) {
  const tags = el('span', 'feast-insight-tags');
  const values = Array.isArray(dish?.insightTags) ? dish.insightTags : [];
  for (const value of [...new Set(values.filter((tag) => typeof tag === 'string' && tag.trim()))].slice(0, 2)) {
    const text = insightText(value, language);
    const tag = el('span', 'feast-insight-tag', text);
    tag.title = text;
    tags.appendChild(tag);
  }
  return tags;
}

export function rhythmStrip(rhythm, language) {
  const strip = el('div', 'feast-rhythm');
  const chinese = isInsightChinese(language);
  const phase = insightText(rhythm?.phaseLabel, language);
  if (phase) strip.appendChild(el('span', 'feast-rhythm-context', phase));
  const counts = [];
  if (Number.isFinite(rhythm?.mealCount) && rhythm.mealCount > 0) counts.push(chinese ? `已记 ${rhythm.mealCount} 餐` : `Meals recorded: ${rhythm.mealCount}`);
  if (Number.isFinite(rhythm?.actualCount) && rhythm.actualCount > 0) counts.push(chinese ? `${rhythm.actualCount} 件日常` : `Activities recorded: ${rhythm.actualCount}`);
  if (counts.length) strip.appendChild(el('span', 'feast-rhythm-counts', counts.join(' · ')));
  return strip;
}

export function weeklyCompanionSummary(data, language, now = Date.now()) {
  const chinese = isInsightChinese(language);
  const traditional = language === 'zh-Hant';
  const empty = chinese
    ? (traditional ? '近 7 天還沒有飲食記錄。' : '近 7 天还没有饮食记录。')
    : 'No food recorded in the last 7 days.';
  const current = new Date(now);
  if (!Number.isFinite(current.getTime())) return empty;
  let calendar = null;
  if (typeof data?.heatmapTimezone === 'string' && data.heatmapTimezone) {
    try {
      calendar = new Intl.DateTimeFormat('en', { timeZone: data.heatmapTimezone, year: 'numeric', month: '2-digit', day: '2-digit' });
    } catch {}
  }
  const dayKey = (date) => {
    if (calendar) {
      const parts = Object.fromEntries(calendar.formatToParts(date).map(({ type, value }) => [type, value]));
      return `${parts.year}-${parts.month}-${parts.day}`;
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const lastDay = dayKey(current);
  const start = new Date(`${lastDay}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 6);
  const firstDay = start.toISOString().slice(0, 10);
  const records = Array.isArray(data?.heatmapDays)
    ? data.heatmapDays.flatMap((day) => Array.isArray(day?.meals) ? day.meals : [])
    : Array.isArray(data?.recent) ? data.recent : [];
  const { meals, bites, together } = mealTotals(records, data?.shared, at => dayKey(new Date(at)), firstDay, lastDay, current.getTime());
  if (!meals && !bites) return empty;
  const name = data?.favorites?.[0]?.name;
  const favorite = typeof name === 'string' ? name.trim() : '';
  const parts = [];
  if (chinese) {
    if (meals) parts.push(`${traditional ? '記下' : '记下'}了 ${meals} 餐`);
    if (together) parts.push(`其中 ${together} 餐同桌`);
    if (bites) parts.push(`${meals ? '另' : ''}${traditional ? '嘗' : '尝'}了 ${bites} 口`);
    return `近 7 天${parts.join('，')}。` + (favorite ? `她${traditional ? '喜歡過' : '喜欢过'}「${favorite}」。` : '');
  }
  if (meals) parts.push(`${meals} ${meals === 1 ? 'meal' : 'meals'}${together ? ` (${together} together)` : ''}`);
  if (bites) parts.push(`${bites} ${bites === 1 ? 'bite' : 'bites'}`);
  return `Recorded in the last 7 days: ${parts.join(' and ')}.` + (favorite ? ` She liked ${favorite}.` : '');
}

export function weeklySummaryCard(data, language, now = Date.now()) {
  const card = el('section', 'feast-weekly-summary');
  const title = isInsightChinese(language)
    ? (language === 'zh-Hant' ? '這幾天的餐桌' : '这几天的餐桌') : 'At the table';
  card.appendChild(el('h3', 'feast-history-subtitle', title));
  card.appendChild(el('p', 'feast-weekly-summary-text', weeklyCompanionSummary(data, language, now)));
  return card;
}

export function historyInsights(data, language) {
  const chinese = isInsightChinese(language);
  const card = el('section', 'feast-history-insights');
  card.appendChild(el('h3', 'feast-history-subtitle', chinese ? '近期饮食节奏 & 季节感' : 'Recent food rhythm & the season'));
  const status = insightText(data.balance?.status, language);
  if (status) card.appendChild(el('span', 'feast-insight-tag', status));
  card.appendChild(el('p', 'feast-balance-summary', insightText(data.balance?.summary, language)
    || (chinese ? '按心情慢慢吃，饮食节奏会随记录慢慢浮现。' : 'Enjoy meals at your own pace; a rhythm will emerge as meals are recorded.')));
  const season = [insightText(data.season?.name, language), insightText(data.season?.hint, language)].filter(Boolean);
  card.appendChild(el('p', 'feast-season-summary', season.join(' · ')
    || (chinese ? '季节的滋味，留给下一餐慢慢发现。' : 'There is time to discover the season’s flavours with another meal.')));
  return card;
}
