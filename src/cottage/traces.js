/** 同刻已过滤事实的临时绘制信息：不读写存档，不推进日程或活动。 */
import { zonedNow } from '../life/time.js';
import { findItem } from '../life/schedule.js';
import { isAwayScheduleItem } from './activity.js';

export const COTTAGE_CUP_WINDOW_MS = 90 * 60_000;

const list = value => Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : [];
const stamp = value => Number.isFinite(value) && Math.abs(value) <= 8_640_000_000_000_000;
const text = value => typeof value === 'string' ? value : '';
const DRINK = /牛奶|奶茶|咖啡|拿铁|美式|红茶|绿茶|花茶|乌龙|果茶|果汁|豆浆|可可|汽水|苏打|酸奶|柠檬水|气泡水|热茶|茶/;
const OUTSIDE = /咖啡馆|咖啡店|餐厅|饭店|餐馆|奶茶店|商场|公园|街上|外面|户外|公司|办公室|工位|学校|路上|车站|书店|图书馆|朋友家|别人家/;
const RETURNED = /(?:已经|已|刚)?(?:回到家|回家了|到家了)|已经到家|已到家/;
const HOME_PLACE = /^(?:家|在家|家中|家里|自己家|home)$|小屋|客厅|卧室|厨房|书房|窗边|阳台/;
const HOME_ACTIVITY = /在家|居家|泡茶|煮咖啡|热牛奶|倒了杯水/;
const HOME_RECORD = /在家|家里|家中|客厅|厨房|茶几|小屋|房间|沙发|窗边/;
const NOT_CURRENT = /想|打算|准备|计划|待会|等会|如果|假如|要是|下次|明天|昨天|前天|上次|以前|曾经|那天|记得|回忆|梦|以为|差点|没|未曾|并非|不是|不曾|打比方|听说|据说|好像|可能|[“「『"]/;
const OTHER_FOOD = /蛋糕|饼干|面包|布丁|冰淇淋|冰激凌|糖果|慕斯|茶叶蛋|茶点|茶饼|炒饭|排骨|咖啡豆/;
const DRANK = /(?:喝|泡|倒|热|煮)了(?:一|半|两)?(?:小|大)?(?:杯|壶|碗|瓶|口|点|些)?(?:热|温|冰|凉|黑|鲜)?(?:牛奶|奶茶|咖啡|拿铁|美式|红茶|绿茶|花茶|乌龙茶|果茶|果汁|豆浆|可可|汽水|苏打水|酸奶|柠檬水|气泡水|水|茶|饮品)(?:[了呢呀啊啦~～\s]|$)/;
const NOTE_SPOTS = {
  fridge: ['kitchenette', 'counter'], shelf: ['kitchen-wall-shelf', 'shelf'],
  table: ['coffee-table', 'table'], window: ['window', 'window'],
};

export function deriveCottageTraces(input = {}) {
  const { nowMs, tz = 'Asia/Shanghai', date = '', language = 'zh', today = null,
    home = null, pending = null, moment = null, eaten = [], play = null,
    cottageState = null, dishesById = null } = input ?? {};
  if (!stamp(nowMs)) return [];
  let now;
  try { now = zonedNow(tz, nowMs); } catch { return []; }
  const local = `${now.date} ${now.hm}`;
  const en = language === 'en';
  const traces = [];
  const visible = entry => stamp(entry.at) && entry.at <= nowMs && (!entry.reveal || entry.reveal <= local);
  const add = (id, kind, sourceType, sourceId, furnitureId, slot, action, meta) => {
    const labels = { note: ['纸条', 'Note'], food: ['留食', 'Saved food'], plate: ['桌上的菜', 'Served dish'],
      book: ['正在读的书', 'Open book'], bookmark: ['夹着书签的书', 'Book with a bookmark'],
      sketch: ['画笔与调色盘', 'Brush and palette'], cup: ['喝过的杯子', 'Cup'] };
    traces.push({ id, kind, sourceType, sourceId, furnitureId, slot, label: labels[kind][en ? 1 : 0], action, meta });
  };

  for (const note of list(home?.notes)) {
    if (!note.id || note.folded || !visible(note)) continue;
    const spot = NOTE_SPOTS[note.place];
    if (!Array.isArray(spot)) continue;
    add(`note:${note.id}`, 'note', 'note', note.id, ...spot,
      { type: 'open-note', id: note.id, ...(note.food ? { foodId: note.food } : {}) },
      { place: note.place, foodId: note.food || '', favorite: Boolean(note.favorite), at: note.at });
  }

  const tableFoods = list(home?.foods).filter(food => food.id && visible(food));
  const covered = tableFoods.filter(food => food.onTable === true);
  let plates = 0;
  const addFood = food => {
    const onTable = food.onTable === true;
    const atTable = onTable || food.place === 'table';
    if (atTable && plates >= 3) return;
    if (atTable) plates++;
    const spot = NOTE_SPOTS[atTable ? 'table' : food.place === 'shelf' ? 'shelf' : 'fridge'];
    add(`food:${food.id}`, onTable ? 'plate' : 'food', 'food', food.id,
      ...spot,
      onTable ? { type: 'open-table', foodId: food.id, revision: food.revision }
        : { type: 'open-food', id: food.id, revision: food.revision },
      { id: food.id, dish: food.dish, name: food.name, parts: food.parts, tasted: Boolean(food.tasted),
        onTable: Boolean(food.onTable), place: food.place, revision: food.revision });
  };
  for (const food of tableFoods) if (food.onTable || food.place !== 'table') addFood(food);
  const served = new Set();
  for (const item of list(pending?.leftItems)) {
    // 已端桌留食在时区切换后也可能重新隐藏，不能借 pending 绕过揭晓条件。
    if (item.food && !visible(item.food)) continue;
    if (!item.id || plates >= 3 || served.has(item.id)
      || covered.some(food => food.id === item.food?.id || food.dish === item.id)) continue;
    served.add(item.id);
    plates++;
    add(`plate:${item.id}`, 'plate', 'served', item.id, 'coffee-table', 'table',
      { type: 'open-table', dish: item.id }, { dish: item.id, name: item.name, by: item.by || '' });
  }
  for (const food of tableFoods) if (!food.onTable && food.place === 'table') addFood(food);

  if (moment?.pose === 'reading' && stamp(moment.at) && moment.at <= nowMs && !cottageState?.away) {
    add(`book:${moment.at}`, 'book', 'moment', String(moment.at), 'bookshelf', 'book',
      { type: 'open-journal' }, { activity: moment.activity, resumed: Boolean(moment.fromDate),
        threadId: moment.threadId || '', thread: moment.thread || '' });
  } else if (moment?.pose === 'painting' && stamp(moment.at) && moment.at <= nowMs && !cottageState?.away) {
    add(`sketch:${moment.at}`, 'sketch', 'moment', String(moment.at), 'window', 'paint',
      { type: 'open-journal' }, { activity: moment.activity, resumed: Boolean(moment.fromDate) });
  } else {
    const last = list(play?.done).findLast(entry => entry.at <= nowMs && entry.phase);
    if (last?.phase === 'pause' && nowMs - last.at < 3 * 3600000 && zonedNow(tz, last.at).date === now.date
      && list(play.done).findLast(entry => entry.at <= last.at && entry.moment)?.moment.pose === 'reading') {
      add(`bookmark:${last.at}`, 'bookmark', 'play', String(last.at), 'bookshelf', 'book',
        { type: 'open-journal' }, { activity: last.activity });
    }
  }

  const done = list(play?.done).filter(entry => !entry.moment && stamp(entry.at) && entry.at <= nowMs);
  const eventTime = entry => zonedNow(tz, entry.at);
  const eventSlot = entry => {
    const z = eventTime(entry);
    if (z.date !== today?.date) return null;
    const day = { ...today, items: list(today.items) };
    return day.items[findItem(day, z.minute)] ?? null;
  };
  const atHome = slot => slot && !isAwayScheduleItem(slot, today)
    && (HOME_PLACE.test(text(slot.location)) || HOME_PLACE.test(text(slot.scene)) || HOME_ACTIVITY.test(text(slot.activity)));
  const recent = entry => stamp(entry.at) && entry.at <= nowMs && nowMs - entry.at < COTTAGE_CUP_WINDOW_MS
    && eventTime(entry).date === (date || now.date);
  const words = entry => `${text(entry.activity)} ${text(entry.note)}`;
  let cup = null;
  const offerCup = (entry, sourceType, name) => {
    if (!cup || entry.at > cup.at) cup = { at: entry.at, sourceType, sourceId: String(entry.id || entry.at), name };
  };
  for (const entry of list(eaten)) {
    if (!recent(entry) || entry.bite || entry.scene === 'out') continue;
    const dish = dishesById instanceof Map ? dishesById.get(entry.id) : null;
    const name = text(entry.name) || text(entry.id);
    if (dish ? dish.category !== '饮品' : !DRINK.test(name) || OTHER_FOOD.test(name)) continue;
    const slot = eventSlot(entry);
    if (isAwayScheduleItem(slot, today)) continue;
    const nearbyOuting = done.some(p => Math.abs(p.at - entry.at) <= 30 * 60_000
      && eventTime(p).date === eventTime(entry).date && OUTSIDE.test(words(p)) && !RETURNED.test(words(p)));
    if (nearbyOuting || !(entry.scene === 'home' || Boolean(entry.food) || atHome(slot))) continue;
    offerCup(entry, 'eaten', text(entry.name) || text(dish?.name) || text(entry.id));
  }
  for (const entry of done) {
    if (!recent(entry)) continue;
    const value = words(entry);
    const slot = eventSlot(entry);
    if (OUTSIDE.test(value) || NOT_CURRENT.test(value) || isAwayScheduleItem(slot, today)) continue;
    const clause = [text(entry.activity), text(entry.note)].flatMap(field => field.split(/[，,。；;！!？?\n]/))
      .find(part => DRANK.test(part) && !OTHER_FOOD.test(part) && (HOME_RECORD.test(part) || atHome(slot)));
    if (clause) offerCup(entry, 'play', clause.trim());
  }
  if (cup) {
    const age = nowMs - cup.at;
    const opacity = Number(Math.min(1, (COTTAGE_CUP_WINDOW_MS - age) / (30 * 60_000)).toFixed(2));
    add(`cup:${cup.sourceType}:${cup.sourceId}:${cup.at}`, 'cup', cup.sourceType, cup.sourceId, 'coffee-table', 'cup',
      { type: 'open-journal' }, { name: cup.name, at: cup.at, opacity, expiresAt: cup.at + COTTAGE_CUP_WINDOW_MS });
  }
  return traces;
}
