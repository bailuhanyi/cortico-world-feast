import { randomUUID } from 'node:crypto';

export const mealScenes = {
  home: ['在家做饭', '摆好碗筷'], delivery: ['点外卖', '拆好包装'], out: ['出门吃', '选好座位'],
  lunch: ['工作午餐', '打开饭盒'], tea: ['下午茶', '泡好茶'], feast: ['慢慢吃顿大餐', '摆好小碟'], night: ['夜宵', '热好夜宵'],
};
export const sceneCourses = {
  home: ['热菜', '汤羹', '凉菜', '主食'], delivery: ['主食', '面点', '小吃', '饮品'],
  out: ['热菜', '火锅', '烧烤', '面点', '凉菜'], lunch: ['主食', '热菜', '汤羹', '面点'],
  tea: ['甜品', '饮品', '面点'], feast: ['火锅', '热菜', '凉菜', '烧烤', '甜品'], night: ['小吃', '汤羹', '面点', '饮品'],
};
export const foodPlaces = ['fridge', 'shelf', 'table'];
export const notePlaces = [...foodPlaces, 'window'];
export const householdText = (value, limit = 120) => typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim().slice(0, limit) : '';
const stamp = value => Number.isSafeInteger(value) && value > 0 && value < 8640000000000000 ? value : 0;
const list = value => Array.isArray(value) ? value : [];
const identity = value => typeof value === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value) ? value : '';
export const sceneKey = value => typeof value === 'string' && Object.hasOwn(mealScenes, value) ? value : '';
export const newMealId = () => randomUUID();
export const newHome = () => ({ foods: [], notes: [], tables: [], wish: null });
export const portionName = food => food.tasted ? '余下的' : food.parts === 4 ? '四分之一份' : food.parts === 2 ? '半份' : '一份';

export function normalizeHome(raw) {
  const home = newHome();
  if (!raw || typeof raw !== 'object') return home;
  for (const entry of list(raw.foods)) {
    const id = identity(entry?.id);
    const dish = householdText(entry?.dish, 80);
    if (!id || !dish || !stamp(entry.at) || home.foods.some(item => item.id === id || item.dish === dish)) continue;
    home.foods.push({
      id, dish, name: householdText(entry.name, 60) || dish, at: entry.at,
      by: entry.by === 'pet' ? 'pet' : 'owner', recipient: ['pet', 'owner'].includes(entry.recipient) ? entry.recipient : 'both',
      place: foodPlaces.includes(entry.place) ? entry.place : 'fridge', parts: [2, 4].includes(entry.parts) ? entry.parts : 1,
      tasted: entry.tasted === true, reveal: householdText(entry.reveal, 16), revision: identity(entry.revision) || id,
    });
  }
  for (const entry of list(raw.notes)) {
    const id = identity(entry?.id);
    const text = householdText(entry?.text, 240);
    if (!id || !text || !stamp(entry.at) || home.notes.some(note => note.id === id)) continue;
    home.notes.push({ id, text, at: entry.at, place: notePlaces.includes(entry.place) ? entry.place : 'table',
      ...(stamp(entry.takenAt) ? { takenAt: entry.takenAt } : {}),
      food: identity(entry.food), reveal: householdText(entry.reveal, 16), favorite: entry.favorite === true, folded: entry.folded === true });
  }
  const text = householdText(raw.wish?.text);
  if (text && identity(raw.wish.id) && stamp(raw.wish.at)) {
    home.wish = { id: raw.wish.id, text, dish: householdText(raw.wish.dish, 80), at: raw.wish.at };
  }
  for (const entry of list(raw.tables).slice(-200)) {
    if (!identity(entry?.id) || !stamp(entry.at)) continue;
    const owner = list(entry.owner).filter(item => stamp(item?.at) && householdText(item.text, 200)).slice(-10)
      .map(item => ({ at: item.at, text: householdText(item.text, 200), food: identity(item.food), parts: [1, 2, 4].includes(item.parts) ? item.parts : 0 }));
    if (owner.length) home.tables.push({ id: entry.id, at: entry.at, scene: sceneKey(entry.scene), owner });
  }
  return home;
}

export function currentWish(state, now) {
  const wish = state.home?.wish;
  return wish && now >= wish.at && now - wish.at < 4 * 3600000 ? wish : null;
}

export function tablePortion(state, dish) {
  const id = state.served?.portions?.find(item => item.dish === dish)?.id;
  return id ? state.home?.foods.find(food => food.id === id && food.dish === dish) : null;
}

export function removeFromTable(state, dish) {
  const table = state.served;
  if (!table) return;
  table.ids = table.ids.filter(id => id !== dish);
  if (table.selfIds) table.selfIds = table.selfIds.filter(id => id !== dish);
  if (table.portions) table.portions = table.portions.filter(item => item.dish !== dish);
  if (!table.ids.length) state.served = null;
}

export function consumePortion(state, food) {
  state.home.foods = state.home.foods.filter(item => item.id !== food.id);
  if (state.served?.portions) state.served.portions = state.served.portions.filter(item => item.id !== food.id);
}

export function markMealEntry(state, entry) {
  const table = state.together;
  if (table?.at && table.mealId) {
    entry.mealId = table.mealId;
    if (table.scene) entry.scene = table.scene;
  }
  const food = tablePortion(state, entry.id);
  if (food) {
    if (entry.bite) {
      food.tasted = true;
      food.revision = randomUUID();
    } else {
      entry.food = food.id;
      entry.parts = food.tasted ? 0 : food.parts;
      consumePortion(state, food);
    }
  }
  if (!entry.bite && state.home?.wish?.dish === entry.id) state.home.wish = null;
}

export function rememberCompany(state) {
  if (!state.home) return;
  const table = state.together;
  const ids = new Set(state.eaten.filter(entry => !entry.bite && entry.mealId).map(entry => entry.mealId));
  const keep = state.home.tables.filter(item => ids.has(item.id));
  if (table?.at && table.mealId && table.ownerAte.length && ids.has(table.mealId)) {
    const owner = table.ownerAte.map(item => ({ at: item.at, text: item.name || item.note, food: item.food || '', parts: item.parts || 0 }));
    const record = { id: table.mealId, at: table.at, scene: table.scene || '', owner };
    const index = keep.findIndex(item => item.id === record.id);
    if (index < 0) keep.push(record);
    else keep[index] = record;
  }
  state.home.tables = keep;
}

export function sharedTables(state, now) {
  const results = [];
  for (const table of state.home?.tables ?? []) {
    const meals = state.eaten.filter(entry => entry.mealId === table.id && entry.at >= table.at && entry.at <= now && !entry.bite);
    const owner = table.owner.filter(item => item.at >= table.at && item.at <= now);
    if (!meals.length || !owner.length) continue;
    const pet = meals.map(entry => ({ text: entry.name || entry.id, food: entry.food || '', parts: entry.parts || 0 }));
    results.push({ id: table.id, at: Math.max(meals[0].at, owner[0].at), scene: table.scene, owner, pet });
  }
  return results.reverse();
}

export function householdView(state, now, local) {
  const visible = item => item.at <= now && (!item.reveal || item.reveal <= local);
  const foods = (state.home?.foods ?? []).filter(visible).map(item => ({
    ...item, onTable: tablePortion(state, item.dish)?.id === item.id,
  }));
  const notes = (state.home?.notes ?? []).filter(visible).map(note => {
    const meal = note.food && state.eaten.find(entry => entry.food === note.food && !entry.bite && entry.at <= now);
    const shared = meal?.mealId && state.home.tables.find(item => item.id === meal.mealId && item.owner.some(owner => owner.at <= now));
    return { ...note, meal: meal ? { at: meal.at, name: meal.name, shared: Boolean(shared) } : null };
  });
  return { foods, notes, wish: currentWish(state, now) };
}
