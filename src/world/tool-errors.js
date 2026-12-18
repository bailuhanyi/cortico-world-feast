import { DEFAULTS } from '../config.js';
import { filterDishes, pickFew, tasteProfile } from '../dishes.js';
import { PRESETS } from '../combos.js';
import { dayIn, effectiveMealSlots, lastEaten, servedRemaining, servedStillFresh } from '../state.js';
import { inviteLeftMin, invitesToday, isTogether } from '../together.js';
import { LIFE_PRESET_KEYS, lifePresetPreview } from '../life/presets.js';
import { readThreads } from '../life/threads.js';
import { clock, findItem, isWorkDayType, parseClock, readDay, readPlay, zonedNow } from '../life/index.js';

const call = (tool, args) => ({ tool, args });
const short = (value, limit = 48) => {
  const content = String(value ?? '').replace(/\s+/g, ' ').trim();
  return content.length > limit ? `${content.slice(0, limit)}…` : content;
};

function receipt(out, message, current, nextActions) {
  return { ...out, message, current, nextActions,
    text: `失败原因：${message}\n当前最新状态：${JSON.stringify(current)}\n下一步：${JSON.stringify(nextActions)}` };
}

export function foodToolFailure(world, tool, args, message, out = { failed: true }) {
  const available = world.stateLoaded === true;
  const now = world.now();
  const lib = world.lib;
  const excluded = new Set(tool === 'feast_combo' && available ? tasteProfile(lib, world.state).dislikedIds : []);
  const pool = lib.dishes.filter((dish) => !excluded.has(dish.id));
  const query = typeof args?.dish === 'string' ? args.dish : Array.isArray(args?.dishes)
    ? args.dishes.find((name) => typeof name === 'string' && !lib.byId.has(name) && !lib.dishes.some((dish) => dish.name === name)) : '';
  const nearby = query ? filterDishes(lib, { query }).filter((dish) => !excluded.has(dish.id)) : [];
  const candidates = (nearby.length ? nearby.slice(0, 3) : pool.length ? pickFew(lib, 3, { rng: world.random, pool }) : []).map(({ id, name }) => ({ id, name }));
  const current = { available, candidates };
  let recent;
  if (available) {
    current.table = servedStillFresh(world.state, now, world.cfgNumber('ownerFeedTTL', 1, 240))
      ? servedRemaining(world.state).slice(0, 3).map((id) => ({ id, name: lib.byId.get(id)?.name ?? id })) : [];
    const eaten = lastEaten(world.state);
    recent = eaten && lib.byId.get(eaten.id);
    current.recentEaten = eaten ? { id: eaten.id, name: eaten.name || eaten.id } : null;
  } else {
    current.message = '饮食记录读取失败，原档已保留；餐桌、最近吃过和同吃状态不可用。';
  }
  const dish = tool === 'feast_combo' ? candidates[0] : current.table?.find((item) => lib.byId.has(item.id)) ?? recent ?? candidates[0];
  if (out.saved === true) {
    return receipt(out, '操作已保存，但推送失败。', { ...current, saved: true }, [{ action: 'chat', text: '直接在聊天中说明，不要重复提交。' }]);
  }
  if (!available && tool !== 'feast_taste') {
    return receipt(out, message, current, [{ action: 'recover', panel: 'today', text: '请主人在今天面板恢复饮食记录后再操作。' }]);
  }
  let nextActions = dish ? [call(tool, { dish: dish.name })] : [{ action: 'wait', text: '当前没有可用于本次操作的菜品，保留现状，等待可用菜品。' }];
  if (tool === 'feast_reaction') {
    current.actions = ['like', 'dislike', 'ok'];
    nextActions = dish ? [call(!args?.dish && !recent ? 'feast_eat' : tool,
      !args?.dish && !recent ? { dish: dish.name } : { action: 'like', dish: dish.name, note: '写下这一口的真实感受' })] : nextActions;
  }
  if (tool === 'feast_combo') {
    current.combos = [...(world.combos ?? []), ...PRESETS].map(({ id, name }) => ({ id, name }));
    nextActions = dish ? [call(tool, { dishes: [dish.name] })] : nextActions;
  }
  if (tool === 'feast_together') {
    const together = world.state.together;
    const leftMin = inviteLeftMin(together, now, world.togetherInviteMin());
    const used = invitesToday(together, dayIn(world.timezone, now));
    const max = world.togetherMaxInvites();
    current.together = { active: isTogether(together), status: isTogether(together) ? '正在同吃' : leftMin > 0 ? '挂着邀请，尚未开席' : '未开席', inviteLeftMin: leftMin, invitedToday: used, maxInvites: max };
    if (!isTogether(together) && leftMin > 0 && args?.action !== 'feed') {
      nextActions = [{ action: 'chat', text: '直接在聊天里说：刚才问你要不要一起吃，想吃就应一声。' }];
    } else if (!isTogether(together) && used >= max && args?.action !== 'feed') {
      nextActions = [{ action: 'wait', text: '今日不再主动发起，可等待或由主人问起。' }];
    } else if (args?.action === 'feed' || isTogether(together)) {
      nextActions = dish ? [call(tool, { action: 'feed', dish: dish.name })] : nextActions;
    } else {
      nextActions = [call(tool, { action: 'invite', note: '想一起吃点东西' })];
    }
  }
  return receipt(out, message, current, nextActions);
}

function styleFailure(world, args, out) {
  const current = Object.fromEntries(LIFE_PRESET_KEYS.map((key) => [key,
    Object.hasOwn(world.cfg, key) && world.cfg[key] !== undefined ? world.cfg[key] : DEFAULTS[key]]));
  const enums = { actions: ['list', 'preview', 'apply'], presets: ['quiet', 'daily', 'lively'] };
  const result = { ...out, current };
  if (out.stale) {
    result.message = '生活设置在预览后已变化，旧 revision 已失效。本次未应用；确认下方最新 changes 后，可直接使用 nextAction 应用。';
    result.latestPreview = lifePresetPreview(world.cfg, args.preset);
    result.nextAction = call('feast_life_style', { action: 'apply', preset: args.preset, revision: result.latestPreview.revision });
  } else {
    result.message = `生活设置操作失败：${out.message}。合法 action：list/preview/apply；preset：quiet/daily/lively。`;
    result.allowed = enums;
    result.nextAction = call('feast_life_style', { action: 'preview', preset: enums.presets.includes(args.preset) ? args.preset : 'daily' });
  }
  return { failed: true, text: JSON.stringify(result) };
}

async function threadFailure(world, out) {
  let current;
  let nextActions;
  try {
    const state = await readThreads(world.dataDir);
    const active = state.items.filter((item) => item.status === 'active').slice(0, 8);
    current = { available: true, active: active.map((item) => `[${item.id}] ${short(item.text)}`), activeCount: active.length, limit: 8,
      actions: ['list', 'add', 'done', 'drop'], textFormat: 'text 必须是 1–120 字的非空字符串' };
    nextActions = active.some(item => item.meeting) ? [call('feast_life_thread', { action: 'list' })] : active.length
      ? [call('feast_life_thread', { action: 'done', id: active[0].id }), call('feast_life_thread', { action: 'drop', id: active[0].id })]
      : [call('feast_life_thread', { action: 'add', text: '周末想去河边走走' })];
  } catch (error) {
    current = { available: false, message: `threads.json 读取失败，原文件保留：${error.message}` };
    nextActions = [{ action: 'recover', panel: 'today', text: '请主人恢复小事记录；当前无法给出可信 id，暂不写入。' }];
  }
  return receipt(out, out.text, current, nextActions);
}

function planExample(world, date) {
  const type = world.lifeDayTypes().find((item) => !isWorkDayType(item));
  return call('feast_life_plan', { date, dayType: type.id, work: false, items: [
    { start: '00:00', end: '08:00', activity: '睡觉', category: 'sleep' },
    { start: '08:00', end: '24:00', activity: '在家读书和休息', category: 'personal' },
  ] });
}

function fillSlots(world, day, now) {
  const request = day?.freePlanRequest;
  const today = zonedNow(world.timezone, now).date;
  if (!request || day.date !== today || now - request.at > 86_400_000) return [];
  return world.freePlanSlots(day, now).flatMap((free) => request.slots.map((original) => ({
    start: clock(Math.max(parseClock(free.start), parseClock(original.start))),
    end: clock(Math.min(parseClock(free.end), parseClock(original.end))),
  }))).filter((slot) => parseClock(slot.end) > parseClock(slot.start)).slice(0, 3);
}

export async function modelToolFailure(world, name, args, out) {
  if (out.current) return out;
  if (out.saved === true) return receipt(out, '操作已保存，但推送失败。', { saved: true }, [{ action: 'chat', text: '请直接说明，不要重复提交。' }]);
  if (name === 'feast_life_style') return styleFailure(world, args, JSON.parse(out.text));
  if (name === 'feast_together' && ['look', 'wish', 'keep', 'bring', 'note'].includes(args?.action)) {
    return receipt(out, out.text, {}, [call(name, { action: 'look' })]);
  }
  if (name === 'feast_life_thread' && ['propose', 'agree', 'move'].includes(args?.action)) {
    return receipt(out, out.text, {}, [call(name, { action: 'list' })]);
  }
  if (!name.startsWith('feast_life_')) {
    if (world.lib && (!world.stateLoaded || ['feast_eat', 'feast_taste', 'feast_reaction', 'feast_combo', 'feast_together'].includes(name))) return foodToolFailure(world, name, args, out.text, out);
    return out;
  }
  if (!world.lifeOn()) return receipt(out, out.text, { enabled: false }, [{ action: 'configure', text: '请主人开启「她的一天」后再操作。' }]);
  if (name === 'feast_life_thread') return threadFailure(world, out);
  const supported = ['feast_life_adjust', 'feast_life_plan', 'feast_life_day', 'feast_life_play', 'feast_life_view'];
  if (!supported.includes(name)) return out;
  const now = world.now();
  const z = zonedNow(world.timezone, now);
  const date = world.lifeDate(args?.date ?? (name === 'feast_life_plan' ? 'tomorrow' : 'today'), now);
  const target = date ?? world.lifeDate(name === 'feast_life_plan' ? 'tomorrow' : 'today', now);
  let day;
  try {
    day = await readDay(world.dataDir, target);
    if (name === 'feast_life_play') await readPlay(world.dataDir, z.date);
  }
  catch (error) {
    return receipt(out, out.text, { date: target, available: false, message: `生活记录读取失败，原档保留：${error.message}` },
      [{ action: 'recover', panel: 'today', text: '请主人恢复该日生活记录；暂不提交覆盖操作。' }]);
  }
  const future = (day?.items ?? []).filter((item) => target !== z.date || parseClock(item.end) > z.minute)
    .map((item) => ({ start: target === z.date ? clock(Math.max(parseClock(item.start), z.minute)) : item.start, end: item.end, activity: short(item.activity) })).slice(0, 3);
  const own = world.cfg.mealSlotsByHer === false ? null : day?.mealSlots;
  const current = { date: target, now: `${z.date} ${z.hm}`, hasSchedule: Boolean(day?.items?.length),
    message: day?.items?.length ? '以下为该日当前日程摘要' : `${target} 当前无日程`,
    work: day?.work ?? null, 'day.mealSlots': day?.mealSlots ?? null,
    effectiveMealSlots: world.cfg.mealReminder === false ? [] : effectiveMealSlots(world.cfg, own), mealSlotsByHer: world.cfg.mealSlotsByHer !== false,
    currentActivity: target === z.date ? short(day?.items?.[findItem(day, z.minute)]?.activity) || '此刻无安排' : '该日尚非今天',
    futureSlots: future };
  let message = out.text.replace(/请重新查看日程。?/g, '').replace(/真忘了就用 feast_life_now 看一眼。?/g, '')
    .replace(/等她写好再改。?/g, '').replace(/等这一天排好了再来定上不上班和几点吃。?/g, '');
  let nextActions = [planExample(world, target)];
  if (!date) {
    message += ' date 必须是 today / tomorrow / 合法的 YYYY-MM-DD；当前附上默认目标日的状态。';
    current.dateExamples = ['today', 'tomorrow', z.date];
  }
  if (name === 'feast_life_view') nextActions = [call(name, { date: 'today' })];
  if (name === 'feast_life_plan') {
    current.format = `items 至少两段，每段含 start/end/activity；时间 HH:MM，覆盖 00:00–24:00，补齐后最多 ${world.lifeMaxItems()} 段。category：sleep/work/commute/meal/personal；scene 为 40 字内文本；mealSlots 为 HH:MM 数组或逗号分隔字符串，最多 4 档。`;
  }
  if (name === 'feast_life_day' && day?.items?.length) nextActions = [call(name, { date: target, work: false, mealSlots: ['12:10', '19:00'] })];
  if (name === 'feast_life_day') current.mealSlotsFormat = 'mealSlots 用 HH:MM 数组或逗号分隔字符串，最多 4 档；日程存值与实际生效饭点分别列出。';
  if (name === 'feast_life_play') nextActions = [call(name, { activity: '刚读完两章书', note: '填写真实刚做过的事' })];
  if (name === 'feast_life_adjust') {
    current.format = 'date：today/tomorrow/YYYY-MM-DD；start/end：HH:MM，end 晚于 start，结束可用 24:00；category：sleep/work/commute/meal/personal 或空字符串；scene：40 字内文本。';
    if (day?.items?.length) {
      const slot = future[0];
      nextActions = slot ? [call(name, { date: target, start: slot.start, end: slot.end, activity: '在家读书', category: 'personal' })]
        : [call('feast_life_play', { activity: '刚读完两章书' })];
      if (args.fillRequest !== undefined) {
        const slots = fillSlots(world, day, now);
        delete current.futureSlots;
        current.fillSlots = slots;
        current.fillRequest = slots.length ? day.freePlanRequest.id : null;
        message += slots.length ? ' 当前补充请求仍有效，只能填写下方仍空闲的区间；activity 不可为空，不得取消或安排工作。' : ' 当前无有效补充请求；不要携带旧 fillRequest 提交。';
        if (slots.length) nextActions = [call(name, { date: target, fillRequest: day.freePlanRequest.id, ...slots[0], activity: '在家读书', category: 'personal' })];
        else nextActions = [{ action: 'wait', text: '保留现有安排，等待主人发起新的补充请求。' }];
      } else if (target === z.date && world.cfg.lifeAdjustPast !== true && parseClock(args.end) !== null && parseClock(args.end) <= z.minute) {
        message += ' feast_life_now 的此刻安排摘要已附；补记刚做的事可直接调用 feast_life_play。';
        nextActions = [call('feast_life_play', { activity: String(args.activity ?? '').trim() || '刚读完两章书' }), ...nextActions].slice(0, 2);
      }
    } else if (args.fillRequest !== undefined) {
      delete current.futureSlots;
      current.fillRequest = null;
      current.fillSlots = [];
      message += ' 当前无有效补充请求。';
    }
  }
  try {
    if (await world.workBlocked(target, now)) {
      current.workSchedulingEnabled = false;
      current.allowedDayTypes = world.lifeDayTypes().filter((type) => !isWorkDayType(type)).map(({ id, name }) => ({ id, name }));
      message += ' 主人已关闭工作排程；请选择非上班日型，work: false，并去除上班、加班和工作通勤段。';
    }
  } catch (error) {
    current.workPolicyError = error.message;
    nextActions = [{ action: 'recover', panel: 'today', text: '工作排程设置读取失败，请主人恢复设置后再提交。' }];
  }
  return receipt(out, message, current, nextActions);
}
