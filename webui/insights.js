import { el } from './shared.js';

const INSIGHT_EN = {
  '应季': 'Seasonal', '解腻': 'Refreshing', '暖胃': 'Warming', '她偏爱': 'Her favourites',
  '清晨': 'Early morning', '上午': 'Morning', '午间': 'Midday', '下午': 'Afternoon', '傍晚': 'Evening', '夜间': 'Night', '深夜': 'Late night',
  '平稳': 'Steady', '饱满': 'Energised', '有点累': 'A little tired', '犯困': 'Sleepy',
  '夜已经很深了，手边的事还带着一点余兴，也慢慢有了困意。': 'It is late; a little interest in the day lingers as sleepiness settles in.',
  '这会儿带着困意，周围也像安静了下来。': 'Feeling sleepy now, with everything a little quieter around her.',
  '这一阵节奏有些紧，心里想给自己留一点喘息的空隙。': 'Things have been busy lately; a little breathing room would feel nice.',
  '刚才那一口没太合心意，想换一点轻松的心情。': 'That last bite was not quite her favourite; a change might feel nice.',
  '刚才吃到合心意的味道，心情也跟着暖了一点。': 'A flavour she enjoyed has brought a little warmth to her mood.',
  '刚做过喜欢的事，那一点开心还留在心里。': 'A little happiness lingers after doing something she enjoys.',
  '有件惦记的小事落了定，心里松快了一点。': 'Something on her mind is settled, leaving her a little more at ease.',
  '刚吃过东西，心里安稳了一点，想慢慢接着过。': 'Having eaten, she feels settled and ready to take things slowly.',
  '在家的节奏松紧相间，手边的事可以一点点接着做。': 'The day at home has its pauses and busy moments, with room to take things bit by bit.',
  '今天跟着手边的安排走，心里也留着一点自己的念头。': 'Following today’s plans, with a little room for her own thoughts.',
  '今天的节奏舒展着，想给随手的小兴致留一点空白。': 'Today feels unhurried, with room for small passing interests.',
  '心里还放着几件小事，什么时候想起，再慢慢接上也好。': 'A few little things are on her mind, ready to return to whenever she feels like it.',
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

function insightText(value, language) {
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
  const energy = insightText(rhythm?.energy, language);
  const vibe = insightText(rhythm?.vibe, language);
  const context = [phase, energy && `${chinese ? '精力' : 'Energy'} ${energy}`, vibe].filter(Boolean);
  if (context.length) strip.appendChild(el('span', 'feast-rhythm-context', context.join(' · ')));
  const counts = [];
  if (Number.isFinite(rhythm?.mealCount)) counts.push(chinese ? `已记 ${rhythm.mealCount} 餐` : `Meals recorded: ${rhythm.mealCount}`);
  if (Number.isFinite(rhythm?.actualCount)) counts.push(chinese ? `${rhythm.actualCount} 件日常` : `Activities recorded: ${rhythm.actualCount}`);
  if (counts.length) strip.appendChild(el('span', 'feast-rhythm-counts', counts.join(' · ')));
  return strip;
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
