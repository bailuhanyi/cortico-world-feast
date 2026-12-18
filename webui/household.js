import { el, option } from './shared.js';

const mealScenesUI = {
  home: ['在家做饭', '已摆好碗筷', 'Cooking at home', 'I set the table'],
  delivery: ['点外卖', '已拆好包装', 'Takeout', 'I unpacked the food'],
  out: ['出门吃', '已选好座位', 'Eating out', 'I picked a seat'],
  lunch: ['工作午餐', '已打开饭盒', 'Work lunch', 'I opened my lunchbox'],
  tea: ['下午茶', '已泡好茶', 'Afternoon tea', 'I made tea'],
  feast: ['慢慢吃顿大餐', '已摆好小碟', 'A leisurely feast', 'I set out small plates'],
  night: ['夜宵', '已热好夜宵', 'Late-night snack', 'I warmed up a snack'],
};

export function mealSceneLabel(scene, english) {
  return mealScenesUI[scene]?.[english ? 2 : 0] || '';
}

export function homePlaceLabel(place, english) {
  return homePlace(place, english);
}

function homeButton(label, run, cls = '') {
  const button = el('button', cls, label);
  button.type = 'button';
  button.onclick = () => run(button);
  return button;
}

function homeSelect(label, entries, selected) {
  const select = el('select');
  select.setAttribute('aria-label', label);
  for (const [value, text] of entries) select.appendChild(option(text, value));
  select.value = selected;
  return select;
}

function homeFold(label, cls) {
  const box = el('details', `feast-home-fold ${cls}`);
  box.appendChild(el('summary', null, label));
  return box;
}

function homeTime(at, timezone, english) {
  return new Intl.DateTimeFormat(english ? 'en-GB' : 'zh-CN', {
    timeZone: timezone || 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(at);
}

export function portionText(food, english) {
  if (food.tasted) return english ? 'Remaining ' : '余下的';
  if (food.parts === 2) return english ? '½ ' : '半份';
  if (food.parts === 4) return english ? '¼ ' : '四分之一份';
  if (food.parts === 1) return english ? '1 × ' : '一份';
  return '';
}

function homePlace(place, english) {
  const places = english ? { table: 'Table', window: 'Window', fridge: 'Fridge', shelf: 'Snack shelf' }
    : { table: '餐桌', window: '窗边', fridge: '冰箱', shelf: '零食柜' };
  return places[place] || places.table;
}

export function foodRow(food, english, submit) {
  const row = el('div', 'feast-home-row feast-food-row');
  row.setAttribute('data-food-id', food.id);
  const name = el('div', 'feast-food-name', portionText(food, english) + food.name);
  const place = homePlace(food.onTable ? 'table' : food.place, english);
  const from = food.by === 'pet' ? (english ? 'She saved it' : '她留下的') : (english ? 'You saved it' : '你留下的');
  const forWhom = food.recipient === 'pet' ? (english ? 'for her' : '给她')
    : food.recipient === 'owner' ? (english ? 'for you' : '给你') : (english ? 'to share' : '一起吃');
  name.appendChild(el('small', null, `${place} · ${from} · ${forWhom}`));
  row.appendChild(name);
  const run = action => button => submit({ action, id: food.id, revision: food.revision }, button);
  if (food.onTable) {
    row.appendChild(homeButton(english ? 'Put back' : '放回去', run('putBack'), 'feast-put-back'));
  } else {
    const bring = food.place === 'table' ? (english ? 'Serve now' : '加入这餐') : (english ? 'Bring out' : '拿上桌');
    row.appendChild(homeButton(bring, run('bring'), 'feast-bring'));
    if (food.parts < 4 && !food.tasted) {
      row.appendChild(homeButton(english ? 'Eat half, offer her half' : '我吃一半，另一半给她', run('share'), 'feast-share'));
    }
  }
  return row;
}

export function pantryFold(foods, english, submit, memory) {
  const stored = (foods || []).filter(food => !food.onTable);
  const title = stored.some(food => food.place === 'table')
    ? (english ? 'Saved portions' : '留好的食物') : (english ? 'Fridge & snack shelf' : '冰箱与零食柜');
  const fold = homeFold(stored.length ? `${title} · ${stored.length}` : title, 'feast-pantry');
  fold.open = Boolean(memory?.pantryOpen);
  fold.addEventListener('toggle', () => { if (memory && fold.isConnected) memory.pantryOpen = fold.open; });
  if (!stored.length) fold.appendChild(el('p', 'feast-note', english ? 'Open a dish in Menu to save some for later.' : '在菜单里点开一道菜，就能留一份给她。'));
  for (const food of stored) {
    const row = foodRow(food, english, submit);
    if (memory?.focusedFoodId === food.id) row.classList.add('is-focused');
    fold.appendChild(row);
  }
  return fold;
}

export function keepDishFold(dish, english, submit, table = null, mealId = '') {
  const split = table && mealId && dish.canSplit;
  const fold = homeFold(split ? (english ? 'Share or save' : '分着吃或留着') : table ? (english ? 'Save for later' : '留到下顿') : (english ? 'Save some for later' : '留一份'), 'feast-keep-dish');
  const row = el('div', 'feast-home-row');
  if (split) {
    const share = homeButton(english ? 'Eat half, offer her half' : '我吃一半，另一半给她', button => submit({
      action: 'splitPlate', dish: dish.id, at: table.at, mealId,
      ...(dish.food ? { id: dish.food.id, revision: dish.food.revision } : {}),
    }, button), 'feast-share');
    row.appendChild(share);
  }
  if (dish.food) {
    row.appendChild(homeButton(english ? 'Put back' : '放回去',
      button => submit({ action: 'putBack', id: dish.food.id, revision: dish.food.revision }, button), 'feast-put-back'));
    fold.appendChild(row);
    return fold;
  }
  const place = homeSelect(english ? 'Where' : '放在哪里', [
    ['fridge', homePlace('fridge', english)], ['shelf', homePlace('shelf', english)], ['table', homePlace('table', english)],
  ], 'fridge');
  const amount = homeSelect(english ? 'Portion' : '份量', [['whole', english ? 'Whole' : '一份'], ['half', english ? 'Half' : '半份']], 'whole');
  const recipient = homeSelect(english ? 'For whom' : '留给谁', [
    ['pet', english ? 'For her' : '给她'], ['both', english ? 'To share' : '一起吃'], ['owner', english ? 'For me' : '给自己'],
  ], table ? 'both' : 'pet');
  row.appendChild(place);
  if (!table) row.appendChild(amount);
  row.appendChild(recipient);
  row.appendChild(homeButton(english ? 'Set aside' : '放好了', button => submit({
    action: 'keep', dish: dish.id, place: place.value, half: !table && amount.value === 'half', recipient: recipient.value,
    ...(table ? { fromTable: true, at: table.at } : {}),
  }, button), 'feast-keep-confirm'));
  fold.appendChild(row);
  return fold;
}

export function mealSceneView(table, english, setup) {
  const offset = english ? 2 : 0;
  if (table.active) {
    const scene = mealScenesUI[table.scene];
    return scene ? el('div', 'feast-scene-fact', [scene[offset], table.prepared ? scene[offset + 1] : ''].filter(Boolean).join(' · ')) : null;
  }
  const title = english ? 'How shall we eat?' : '这顿怎么吃';
  const fold = homeFold(title, 'feast-scene');
  const row = el('div', 'feast-home-row');
  const select = homeSelect(title, [['', english ? 'Decide later' : '随意就好'],
    ...Object.entries(mealScenesUI).map(([key, names]) => [key, names[offset]])], setup.scene || '');
  const prepare = el('div', 'feast-prep');
  const paint = () => {
    const scene = mealScenesUI[setup.scene];
    fold.firstChild.textContent = scene ? `${title} · ${scene[offset]}` : title;
    prepare.replaceChildren();
    if (!scene) return;
    const check = el('input');
    check.type = 'checkbox';
    check.checked = Boolean(setup.prepared);
    check.onchange = () => { setup.prepared = check.checked; };
    const label = el('label');
    label.append(check, el('span', null, scene[offset + 1]));
    prepare.appendChild(label);
  };
  select.onchange = () => { setup.scene = select.value; setup.prepared = false; paint(); };
  row.append(select, prepare);
  fold.appendChild(row);
  paint();
  return fold;
}

export function mealAfterView(english, end) {
  const fold = homeFold(english ? 'After the meal' : '散桌以后', 'feast-after');
  const row = el('div', 'feast-home-row');
  row.append(homeButton(english ? 'End & stay for a chat' : '散桌，再坐一会儿', () => end('sit')),
    homeButton(english ? 'End & suggest a walk' : '散桌，问问要不要走走', () => end('walk')));
  fold.appendChild(row);
  return fold;
}

export function notesView(data, english, submit, review, memory) {
  const box = el('div', 'feast-notes');
  const notes = data.home?.notes || [];
  box.hidden = !notes.length;
  const archive = homeFold(english ? 'Tucked away' : '收好的纸条', 'feast-notes-away');
  const open = memory.notesOpen ??= new Set();
  const shownFoods = new Set();
  const watch = (fold, id) => {
    fold.open = open.has(id);
    fold.addEventListener('toggle', () => {
      if (fold.isConnected) { if (fold.open) open.add(id); else open.delete(id); }
    });
  };
  watch(archive, 'archive');
  for (const note of notes) {
    const place = homePlace(note.place, english);
    const title = english ? `A note by the ${place.toLowerCase()}` : `${place}的纸条`;
    const fold = homeFold(`${note.favorite ? '★ ' : ''}${title} · ${homeTime(note.at, data.timezone, english)}`, 'feast-paper');
    fold.setAttribute('data-note-id', note.id);
    if (memory?.focusedNoteId === note.id) fold.classList.add('is-focused');
    watch(fold, note.id);
    fold.appendChild(el('p', 'feast-note-text', note.text));
    const food = (data.home?.foods || []).find(item => item.id === note.food);
    if (!note.folded && food && !shownFoods.has(food.id)) {
      const row = foodRow(food, english, submit);
      if (memory?.focusedFoodId === food.id) row.classList.add('is-focused');
      fold.appendChild(row);
      shownFoods.add(food.id);
    }
    if (note.takenAt) fold.appendChild(el('div', 'feast-note', `${english ? 'You ate this portion' : '你吃了这一份'} · ${homeTime(note.takenAt, data.timezone, english)}`));
    if (note.meal) {
      const prefix = note.meal.shared ? (english ? 'Our meal' : '那天同桌') : (english ? 'She ate' : '她吃过了');
      fold.appendChild(homeButton(`${prefix} · ${note.meal.name} · ${homeTime(note.meal.at, data.timezone, english)}`, () => review(note.meal.at), 'feast-note-memory'));
    }
    const actions = el('div', 'feast-home-row feast-note-actions');
    actions.append(homeButton(note.favorite ? (english ? 'Unstar' : '取消收藏') : (english ? 'Star' : '收藏'),
      button => submit({ action: 'favorite', id: note.id, value: !note.favorite }, button), 'feast-star-note'),
    homeButton(note.folded ? (english ? 'Put back out' : '重新放好') : (english ? 'Tuck away' : '收起来'),
      button => submit({ action: 'fold', id: note.id, value: !note.folded }, button), 'feast-fold-note'));
    fold.appendChild(actions);
    (note.folded ? archive : box).appendChild(fold);
  }
  if (notes.some(item => item.folded)) box.appendChild(archive);
  return box;
}

export function sharedMealsView(records, timezone, english, expanded = false) {
  const fold = homeFold(english ? 'Meals we shared' : '同桌的片段', 'feast-shared-history');
  fold.open = expanded;
  const plate = items => items.map(item => portionText(item, english) + item.text).join(english ? ', ' : '、');
  for (const item of records) {
    const scene = mealScenesUI[item.scene]?.[english ? 2 : 0];
    const entry = el('div', 'feast-shared-entry');
    entry.append(el('strong', null, [homeTime(item.at, timezone, english), scene].filter(Boolean).join(' · ')),
      el('div', null, `${english ? 'You' : '我'} · ${plate(item.owner)}`), el('div', null, `${english ? 'Her' : '她'} · ${plate(item.pet)}`));
    fold.appendChild(entry);
  }
  return fold;
}

export function mealWishView(wish, english, pending, submit) {
  const box = el('div', 'feast-meal-wish');
  box.append(el('small', null, english ? 'On her mind' : '她现在想吃'), el('div', null, wish.text));
  const row = el('div', 'feast-home-row');
  const run = action => () => submit({ action, id: wish.id });
  if (!pending && wish.canPair !== false) row.appendChild(homeButton(english ? 'Preview a meal' : '照着配一桌', run('pairWish'), 'feast-wish-pair'));
  row.append(homeButton(english ? 'Choose in Menu' : '一起挑挑', run('browseWish'), 'feast-wish-browse'),
    homeButton(english ? 'Keep for later' : '先记着', run('rememberWish')),
    homeButton(english ? 'Let it go' : '先放下', run('dismissWish')));
  box.appendChild(row);
  return box;
}

export function meetingForm(english, submit, meeting, draft) {
  const title = meeting ? (english ? 'Reschedule' : '改期') : (english ? 'Invite her' : '约她一起');
  const fold = homeFold(title, 'feast-meeting-form');
  const row = el('div', 'feast-home-row');
  const when = homeSelect(english ? 'When' : '什么时候', [
    ['later', english ? 'Someday' : '改天'], ['rain', english ? 'When it rains' : '下次下雨时'], ['time', english ? 'Pick a time' : '选个时间'],
  ], draft.mode || 'later');
  const time = el('input', 'feast-meeting-time');
  time.type = 'datetime-local';
  time.value = draft.time || '';
  time.setAttribute('aria-label', english ? 'Local date and time' : '约定的当地日期和时间');
  time.oninput = () => { draft.time = time.value; };
  const update = () => { draft.mode = when.value; time.hidden = when.value !== 'time'; };
  when.onchange = update;
  update();
  row.append(when, time, homeButton(meeting ? (english ? 'Suggest change' : '提议改期') : (english ? 'Propose' : '提出邀请'), () => {
    const value = when.value === 'time' ? time.value.replace('T', ' ') : when.value;
    submit(meeting ? { action: 'move', id: meeting.id, when: value } : { action: 'propose', when: value });
  }, 'feast-meeting-submit'));
  fold.appendChild(row);
  if (!meeting) fold.appendChild(el('small', 'feast-note', english ? 'Use the idea above. It stays an invitation until she agrees.' : '用上面写的小事邀请她，等她答应了才算约好。'));
  return fold;
}

export function meetingRow(meeting, english, submit, draft) {
  const row = el('div', 'feast-meeting');
  const when = meeting.when === 'later' ? (english ? 'Someday' : '改天') : meeting.when === 'rain'
    ? (english ? 'When it rains' : '下次下雨时') : meeting.when;
  const status = meeting.ready ? (english ? 'A good time' : '现在正合适') : meeting.confirmed ? (english ? 'Agreed' : '约好了')
    : meeting.proposedBy === 'owner' ? (english ? 'Your invitation' : '等她答应') : (english ? 'Her invitation' : '她的邀请');
  row.append(el('small', null, `${status} · ${when}`), el('strong', null, meeting.text));
  if (meeting.conflict) row.appendChild(el('span', 'feast-note', english ? `Already planned · ${meeting.conflict}. Plans unchanged.` : `与「${meeting.conflict}」重叠，原安排保留。`));
  const actions = el('div', 'feast-home-row');
  if (meeting.confirmed) {
    actions.appendChild(homeButton(english ? 'We did this together' : '我们已一起做了', () => submit({ id: meeting.id, status: 'done' }), 'feast-met'));
  } else if (meeting.proposedBy === 'coo') {
    actions.appendChild(homeButton(english ? 'Count me in' : '好，约好了', () => submit({ action: 'agree', id: meeting.id }), 'feast-agree'));
  }
  actions.append(meetingForm(english, submit, meeting, draft),
    homeButton(english ? 'Let it go' : '取消', () => submit({ id: meeting.id, status: 'dropped' }), 'feast-cancel-meeting'));
  row.appendChild(actions);
  return row;
}
