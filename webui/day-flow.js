import { el, flavorBand, svgNode, tasteTags, withPlace, tableFor } from './shared.js';
import { insightTags, insightText } from './insights.js';

export function dayFlowText(language) {
  return language === 'en' ? {
    left: (minutes) => `${minutes} min left`, later: (minutes) => `In ${minutes} min`,
    edit: 'Edit this plan', empty: 'No more plans today.', affected: 'Plans in this time slot',
    arrived: 'Back home', home: 'At home',
    activities: [['Take a break', 15, 'personal'], ['Go for a walk', 20, 'personal'], ['Have a meal', 30, 'meal']],
    draft: 'Start a draft', clear: 'Clear draft', invalid: 'Enter a start time and a later end time.',
    idea: 'A table for today', waiting: 'On the table', latest: 'Last recorded', reroll: 'New set',
    swap: 'Swap', serve: 'Serve these dishes', noMore: 'No other match for this dish.',
    until: (time) => `On the table until ${time}`, note: 'Serving leaves the dishes for her to try.',
    saved: 'Served, but she may not have received the message. No need to serve again.',
  } : {
    left: (minutes) => `还剩 ${minutes} 分钟`, later: (minutes) => `${minutes} 分钟后`,
    edit: '改这段安排', empty: '今天接下来没有安排了。', affected: '会调整的安排',
    arrived: '已到家', home: '在家',
    activities: [['歇一会儿', 15, 'personal'], ['出去散步', 20, 'personal'], ['好好吃饭', 30, 'meal']],
    draft: '先填入草稿', clear: '清空草稿', invalid: '请填好起止时间，结束要晚于开始。',
    idea: '今日小桌', waiting: '桌上等她尝的菜', latest: '最近一口', reroll: '换一桌',
    swap: '换一道', serve: '端上这桌', noMore: '暂时没有合适的替换，保留了原菜。',
    until: (time) => `${time} 收桌`, note: '先摆上桌，等她尝过再记入手账。',
    saved: '菜已上桌，但通知可能没送到。可以在聊天里告诉她，不用再端一次。',
  };
}

function dayFlowClock(minute) {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

export function planActions(item, minute, minuteOf, fill, copy) {
  const start = minuteOf(item?.start), end = minuteOf(item?.end);
  const box = el('div', 'feast-plan-tools');
  if (start === null || end === null || !Number.isFinite(minute) || minute < start || minute >= end) return box;
  const time = el('div', 'feast-plan-time');
  const track = el('div', 'feast-plan-track');
  const elapsed = el('span');
  elapsed.style.width = `${(minute - start) / (end - start) * 100}%`;
  track.appendChild(elapsed);
  time.append(track, el('span', null, copy.left(end - minute)));
  box.appendChild(time);
  if (!fill) return box;
  const actions = el('div', 'feast-plan-actions');
  const edit = el('button', 'feast-plan-edit', copy.edit);
  edit.onclick = () => fill(item);
  actions.appendChild(edit);
  const choices = item.returnTrip ? [[copy.home, end - minute, 'personal', copy.arrived], ...copy.activities] : copy.activities;
  for (const [activity, duration, category, label = activity] of choices) {
    const finish = Math.min(minute + duration, end);
    const button = el('button', 'feast-plan-quick', label);
    const draft = { start: dayFlowClock(minute), end: dayFlowClock(finish), activity, category };
    button.title = `${copy.draft} · ${draft.start}–${draft.end} ${activity}`;
    button.setAttribute('aria-label', label === activity ? button.title : `${label} · ${button.title}`);
    button.onclick = () => fill(draft);
    actions.appendChild(button);
  }
  box.appendChild(actions);
  return box;
}

export function plannedNext(items, minute, minuteOf, fill, language) {
  const copy = dayFlowText(language);
  const list = el('div', 'feast-planned-next');
  for (const item of (items ?? []).slice(0, 3)) {
    const start = minuteOf(item.start ?? item.hm);
    if (start === null || (Number.isFinite(minute) && start <= minute)) continue;
    const editable = fill && minuteOf(item.end) > start;
    const row = el(editable ? 'button' : 'div', 'feast-next-row');
    const text = withPlace(item.activity ?? item.text ?? '', item.scene || item.location, language);
    row.append(el('time', null, dayFlowClock(start)), el('span', null, text));
    if (!list.children.length && Number.isFinite(minute)) row.appendChild(el('small', null, copy.later(start - minute)));
    if (editable) {
      row.setAttribute('aria-label', `${copy.edit} · ${item.start}–${item.end} ${text}`);
      row.onclick = () => fill(item);
    }
    list.appendChild(row);
  }
  if (!list.children.length) list.appendChild(el('div', 'feast-note', copy.empty));
  return list;
}

export function dailyMealCard(data, items, language, action) {
  const copy = dayFlowText(language);
  const text = tableFor(language);
  const card = el('section', 'feast-daily-meal');
  const pending = data.pending;
  const latest = (data.actual ?? []).filter((entry) => entry.kind === 'meal').at(-1);
  const heading = el('div', 'feast-meal-head');
  const bowl = svgNode('svg', { viewBox: '0 0 32 32', 'aria-hidden': 'true', width: '30', height: '30' });
  bowl.appendChild(svgNode('path', { d: 'M3 14h26c-.8 7-5.5 11-13 11S4 21 3 14Zm7 13h12M11 10c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7m5 7c-3-3 3-4 0-7', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-width': '1.65' }));
  heading.append(bowl, el('h2', null, pending ? copy.waiting : copy.idea));
  card.appendChild(heading);
  if (pending) {
    if (Number.isFinite(pending.at) && Number.isFinite(pending.ttlMin)) {
      const until = new Intl.DateTimeFormat('en-GB', { timeZone: data.timezone || 'UTC', hour: '2-digit', minute: '2-digit' });
      heading.appendChild(el('small', null, copy.until(until.format(pending.at + pending.ttlMin * 60000))));
    }
    card.appendChild(el('div', 'feast-meal-waiting', pending.left?.join(' · ') || pending.name || text.todayPendingMeal));
  } else if (items?.length) {
    const reroll = el('button', 'feast-meal-reroll', copy.reroll);
    reroll.onclick = () => action('pair');
    heading.appendChild(reroll);
    if (data.mealIdea?.hint) card.appendChild(el('p', 'feast-meal-reason', insightText(data.mealIdea.hint, language)));
    for (const dish of items) {
      const row = flavorBand(el('div', 'feast-meal-choice'), dish);
      row.setAttribute('data-meal-id', dish.id);
      const main = el('div', 'feast-meal-name');
      main.append(el('strong', null, dish.name), el('small', null, `${dish.category} · ${dish.cuisine}`));
      const tags = el('div', 'feast-meal-tags');
      tags.append(tasteTags(dish, text), insightTags(dish, language));
      main.appendChild(tags);
      const swap = el('button', 'feast-meal-swap', copy.swap);
      swap.setAttribute('aria-label', `${copy.swap} · ${dish.name}`);
      swap.onclick = () => action('pair', dish.id);
      row.append(main, swap);
      card.appendChild(row);
    }
    const serve = el('button', 'feast-btn-primary feast-meal-serve', copy.serve);
    serve.onclick = () => action('serve');
    card.append(serve, el('div', 'feast-note', copy.note));
  } else {
    card.hidden = true;
  }
  if (latest) card.appendChild(el('div', 'feast-last-bite', [copy.latest, latest.hm, latest.text].filter(Boolean).join(' · ')));
  return card;
}
