import { el } from '../shared.js';
import { COTTAGE_DEFAULT_ITEMS } from './geometry.js';
import { createCottageRenderer } from './renderer.js';
import { createCottageEditor } from './editor.js';
import { createCottageDrawer } from './drawer.js';

const COTTAGE_DEFAULT_BY_ID = Object.freeze(Object.fromEntries(COTTAGE_DEFAULT_ITEMS.map((item) => [item.id, item])));
const COTTAGE_BASE_ASSETS = Object.freeze([
  'room-cutout', 'weather-sunny', 'window-mask',
  ...COTTAGE_DEFAULT_ITEMS.map((item) => `furniture:${item.id}`), 'chibi:idle',
]);
const COTTAGE_QUICK_NAV = Object.freeze([
  ['current', '此刻安排', 'Current plan'], ['actual-list', '今日手账', "Today's log"],
  ['timeline', '日程时间线', 'Timeline'], ['controls', '计划与设置', 'Plans & settings'],
]);
const COTTAGE_SPOT_ENTRIES = Object.freeze([
  ['kitchenette', '料理台', 'Kitchenette'],
  ['coffee-table', '圆茶几', 'Coffee table'],
  ['bookshelf', '书柜', 'Bookshelf'],
  ['window', '海景窗', 'Sea window'],
  ['wall-whale-art', '鲸鱼画', 'Whale art'],
  ['sofa', '沙发', 'Sofa'],
  ['bed', '小床', 'Bed'],
  ['television', '电视', 'TV'],
]);
const COTTAGE_WIDGET_TEXT = Object.freeze({
  zh: {
    title: '鱼的家', arrange: '布置家具', dark: '深色底板', collapse: '收起', expand: '展开小屋', tapHint: '点家具、窗户或画作查看详情',
    tod: { morning: '清晨', day: '白天', dusk: '黄昏', night: '夜晚' },
    src: { temp: '临时活动', away: '外出安排', schedule: '跟随日程', default: '柔和默认', moment: '正在做', table: '同桌' },
    stale: '小屋状态已更新，正在刷新…', savedLayout: '已保存家具布置。', resetLayout: '已恢复默认布置。',
    savedMeta: '已保存备注与小心愿。', savedArt: '已更新自定义素材。', clearedArt: '已恢复该位置默认素材。',
    exported: '已导出小屋备份 JSON。', imported: '已导入小屋数据。', failed: '操作未能完成，请稍后重试。',
    follow: '恢复跟随日程', returned: '已恢复跟随日程。', switched: (label) => `已切换为「${label}」。`,
    close: '关闭', spotsLabel: '小屋位置与痕迹',
    awayInspect: '她现在外出中，仍可随时查看留食、手账、天气和挂画。',
    awayGeneral: '她现在外出中。',
    spotKitchenette: '料理台 · 冰箱与零食柜', spotKitchenShelf: '厨房挂架 · 冰箱与零食柜',
    kitchenEmpty: '冰箱和零食柜目前空空的，可以在菜单里点开一道菜留一份。',
    kitchenSummary: (n, names) => `冰箱与零食柜现有 ${n} 份留食：${names}`,
    kitchenNotes: (n) => `还有 ${n} 张厨房相关纸条，已在下方展开。`,
    focusKitchen: '定位到冰箱与零食柜', goCook: '去料理台做饭',
    spotCoffeeTable: '圆茶几 · 今日小桌',
    tableTogether: '正在同桌吃饭', tablePending: '正在等你一起吃', tableFood: '桌上留着一份菜',
    savedOnTable: '桌上留着', viewSaved: '查看留食',
    tableIdea: (names) => `今日配餐预览：${names}`,
    tableEmpty: '圆茶几现在空着，可以在今日小桌看看配餐。',
    viewCurrentTable: '去查看当前这桌', viewTodayTable: '查看今日小桌',
    playCards: '去茶几玩牌',
    spotBookshelf: '书柜 · 今日手账', keepsakesTitle: '书柜里的外部物件', readHere: '在书柜旁读书',
    spotWindow: '海景窗 · 窗外与天气', weatherNone: '天气未开启或暂无数据', lookSea: '去窗边看海',
    spotPainting: '墙面挂画', defaultPaintingLabel: '默认装饰画', defaultPaintingOrigin: '小屋自带装饰画（并非桌宠作品）',
    uploadPainting: '上传 / 替换挂画', resetPainting: '恢复默认挂画', jumpToDay: '回到那一天', paintHere: '在画前画画',
    readArtFailed: '图片读取失败，请重新选择。',
    collectiblesTitle: '已核验的外部藏品', collectibleInvalid: '该外部藏品资源已失效，可收起隐藏。',
    dismissCollectible: '收起', dismissedCollectible: '已收起该失效藏品。',
    goWatch: '去沙发看剧', goRest: '去小床休息', goGame: '去地毯打游戏', goTvWatch: '去电视前看剧', goRead: '去灯下读书',
    spotNow: (label) => `当前状态：${label}`,
  },
  en: {
    title: "Fish's Cottage", arrange: 'Arrange', dark: 'Dark backdrop', collapse: 'Collapse', expand: 'Expand cottage', tapHint: 'Select furniture, the window or artwork to inspect it',
    tod: { morning: 'Morning', day: 'Day', dusk: 'Dusk', night: 'Night' },
    src: { temp: 'Temporary', away: 'Outing plan', schedule: 'Schedule', default: 'Gentle default', moment: 'Happening now', table: 'At the table' },
    stale: 'Cottage updated elsewhere, refreshing…', savedLayout: 'Layout saved.', resetLayout: 'Layout reset to default.',
    savedMeta: 'Note & wish saved.', savedArt: 'Custom art updated.', clearedArt: 'Art slot reset to default.',
    exported: 'Cottage backup exported.', imported: 'Cottage backup imported.', failed: 'Action failed, please try again.',
    follow: 'Return to schedule', returned: 'Returned to schedule.', switched: (label) => `Switched to ${label}.`,
    close: 'Close', spotsLabel: 'Cottage spots and traces',
    awayInspect: 'She is currently out; you can still check saved food, journal, weather, and art.',
    awayGeneral: 'She is currently out.',
    spotKitchenette: 'Kitchenette · Fridge & pantry', spotKitchenShelf: 'Kitchen rack · Fridge & pantry',
    kitchenEmpty: 'Fridge and snack shelf are empty — open any dish in the menu to save a portion.',
    kitchenSummary: (n, names) => `${n} saved portion${n === 1 ? '' : 's'} in fridge & pantry: ${names}`,
    kitchenNotes: (n) => `${n} kitchen note${n === 1 ? '' : 's'} expanded below.`,
    focusKitchen: 'Jump to fridge & pantry', goCook: 'Cook at kitchenette',
    spotCoffeeTable: "Coffee table · Today's table",
    tableTogether: 'Eating together now', tablePending: 'Waiting to eat together', tableFood: 'Dish on the table',
    savedOnTable: 'Saved at the table', viewSaved: 'View saved food',
    tableIdea: (names) => `Today's meal preview: ${names}`,
    tableEmpty: "The coffee table is clear. Open today's table to preview a meal.",
    viewCurrentTable: 'View current table', viewTodayTable: "View today's table",
    playCards: 'Play cards here',
    spotBookshelf: "Bookshelf · Today's journal", keepsakesTitle: 'Keepsakes on the shelf', readHere: 'Read by bookshelf',
    spotWindow: 'Sea window · Outside & weather', weatherNone: 'Weather is off or unavailable right now.', lookSea: 'Look out at the sea',
    spotPainting: 'Wall painting', defaultPaintingLabel: 'Default whale print', defaultPaintingOrigin: 'Built-in cottage decor (not drawn by Fish)',
    uploadPainting: 'Upload / Replace art', resetPainting: 'Reset to default', jumpToDay: 'Go to that day', paintHere: 'Paint here',
    readArtFailed: 'Could not read that image file.',
    collectiblesTitle: 'Verified external collectibles', collectibleInvalid: 'This external item resource is no longer available.',
    dismissCollectible: 'Dismiss', dismissedCollectible: 'Dismissed broken collectible.',
    goWatch: 'Watch on sofa', goRest: 'Rest on bed', goGame: 'Game on rug', goTvWatch: 'Watch TV', goRead: 'Read by lamp',
    spotNow: (label) => `Current activity: ${label}`,
  },
});

function cottageSetClass(node, cls, on) { if (on) node.classList.add(cls); else node.classList.remove(cls); }
function cottageWidgetReadDataUrl(file) {
  if (!file || typeof FileReader !== 'function') return Promise.resolve('');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('read_failed'));
    reader.readAsDataURL(file);
  });
}
function cottageTraceSpotLabel(trace, lang) {
  const en = lang === 'en', meta = trace?.meta || {};
  const places = en ? { fridge: 'fridge', shelf: 'pantry', table: 'table', window: 'window' } : { fridge: '冰箱', shelf: '零食柜', table: '餐桌', window: '窗边' };
  if (trace?.kind === 'note') return en ? `Note: ${places[meta.place] || 'cottage'}` : `纸条：${places[meta.place] || '小屋'}`;
  if (trace?.kind === 'food') return `${en ? 'Saved: ' : '留食：'}${meta.name || trace.label || ''}`;
  if (trace?.kind === 'plate') return `${en ? 'Table: ' : '桌上：'}${meta.name || trace.label || ''}`;
  return `${en ? 'Journal: ' : '手账：'}${trace?.label || ''}`;
}
function cottageEnrichItems(items) {
  return (Array.isArray(items) && items.length ? items : COTTAGE_DEFAULT_ITEMS).map((it) => ({ ...(COTTAGE_DEFAULT_BY_ID[it.id] || {}), ...it }));
}
function cottageBuildCustomArt(art, cache) {
  const src = art && typeof art === 'object' ? art : {};
  const resolve = (ref) => { const s = typeof ref === 'string' ? ref.trim() : ''; return s ? (s.startsWith('data:') ? s : (cache.get(s) || '')) : ''; };
  const out = { background: resolve(src.background), foreground: resolve(src.foreground), painting: resolve(src.painting), characters: {} };
  if (src.characters && typeof src.characters === 'object') {
    for (const [act, ref] of Object.entries(src.characters)) out.characters[act] = resolve(ref);
  }
  for (const [k, v] of cache.entries()) {
    if ((k === 'background' || k === 'foreground' || k === 'painting') && typeof v === 'string' && v.startsWith('data:') && !out[k]) out[k] = v;
  }
  return out;
}
function cottageDownloadJson(data, trackedUrls) {
  if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof document === 'undefined') return false;
  const url = URL.createObjectURL(new Blob([JSON.stringify(data ?? {}, null, 2)], { type: 'application/json' }));
  trackedUrls.add(url);
  const a = document.createElement('a');
  a.href = url; a.download = `fish-cottage-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click?.();
  return true;
}
function cottageDeriveState(cottage) {
  const raw = cottage?.state || {}, away = Boolean(raw.away);
  const activity = raw.activity || 'idle';
  const match = (cottage?.activities || []).find((a) => a.id === activity);
  const label = away ? (raw.awayActivity || raw.label || activity) : (raw.label || match?.label || activity);
  const spot = away ? (raw.awayPlace || '') : (raw.spot ?? match?.spot ?? '');
  const source = away ? 'away' : (raw.source || 'schedule');
  return { ...raw, activity, label, spot, source, away };
}

export function createCottageWidget({ ctx, language = 'zh', collapsed: initialCollapsed = false, onToggleCollapsed, onRefresh, onQuickNav, onClickTrace, onInspectSpot, onBookshelfToggle, onOpenDay } = {}) {
  const lang = language === 'en' ? 'en' : 'zh', t = COTTAGE_WIDGET_TEXT[lang];
  let disposed = false, busy = false, editing = false, darkBackdrop = false, lastVisible = true;
  let collapsed = Boolean(initialCollapsed);
  let currentCottage = null, currentTodayData = null, effectiveState = cottageDeriveState(null);
  let draftItems = [], selectedId = null, hoverText = '', actKey = '', actButtons = [], activeTraceId = '';
  let activeSpot = null, spotsTraceKey = '', spotButtons = [], traceButtons = [];
  const loadedAssets = new Set(), loadedCustom = new Set(), inFlight = new Set(), customCache = new Map(), assetCache = new Map(), objectUrls = new Set();

  const activityLabel = (id) => (currentCottage?.activities || []).find((a) => a.id === id)?.label || id || '';
  const setStatus = (text, bad = false) => { statusEl.textContent = text ? String(text) : ''; cottageSetClass(statusEl, 'is-bad', Boolean(bad && text)); };

  const root = el('section', 'feast-cottage'); root.setAttribute('aria-label', t.title);
  const head = el('div', 'feast-cottage-head'), titleRow = el('div', 'feast-cottage-title-row');
  const actPill = el('span', 'feast-cottage-pill'), srcPill = el('span', 'feast-cottage-pill');
  titleRow.append(el('h2', 'feast-cottage-title', t.title), actPill, srcPill);
  const actions = el('div', 'feast-cottage-actions'), editBtn = el('button', null, t.arrange), darkBtn = el('button', null, t.dark);
  const collapseBtn = el('button', 'feast-cottage-collapse', collapsed ? t.expand : t.collapse);
  editBtn.type = 'button'; editBtn.setAttribute('aria-pressed', 'false');
  darkBtn.type = 'button'; darkBtn.setAttribute('aria-pressed', 'false');
  collapseBtn.type = 'button'; collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  actions.append(editBtn, darkBtn, collapseBtn); head.append(titleRow, actions);
  const body = el('div', 'feast-cottage-body');

  const warnEl = el('div', 'feast-cottage-warning'); warnEl.hidden = true;
  const stage = el('div', 'feast-cottage-stage'), canvas = el('canvas', 'feast-cottage-canvas'), fallback = el('div', 'feast-cottage-fallback');
  const bubble = el('div', 'feast-cottage-bubble'), bubbleText = el('p', 'feast-cottage-bubble-text'), bubbleHint = el('p', 'feast-cottage-bubble-hint');
  const momentSlot = el('div', 'feast-cottage-moment');
  bubble.append(bubbleText, bubbleHint); stage.append(canvas, fallback, momentSlot, bubble);
  const statusEl = el('p', 'feast-cottage-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
  const spotsEl = el('div', 'feast-cottage-spots');
  const locations = el('details', 'feast-cottage-locations');
  const locationsTitle = el('summary', null, lang === 'en' ? 'More places' : '更多位置');
  locations.append(locationsTitle, spotsEl);
  spotsEl.setAttribute('role', 'toolbar');
  spotsEl.setAttribute('aria-label', t.spotsLabel);
  const contextEl = el('section', 'feast-cottage-context'); contextEl.hidden = true;
  const contextHead = el('div', 'feast-cottage-context-head');
  const contextTitle = el('h3', 'feast-cottage-context-title');
  const contextClose = el('button', 'feast-cottage-context-close', '×');
  contextClose.type = 'button'; contextClose.setAttribute('type', 'button'); contextClose.setAttribute('aria-label', t.close);
  contextClose.onclick = () => { closeSpot(); locationsTitle.focus?.({ preventScroll: true }); };
  contextHead.append(contextTitle, contextClose);
  const contextBody = el('div', 'feast-cottage-context-body');
  const journalHost = el('div', 'feast-cottage-journal-host');
  const bookshelfExtra = el('div', 'feast-cottage-bookshelf-extra');
  const contextActions = el('div', 'feast-cottage-context-actions');
  contextEl.append(contextHead, contextBody, contextActions);
  const activityStrip = el('div', 'feast-cottage-activity-strip'), quickbar = el('div', 'feast-cottage-quickbar');
  const poses = el('details', 'feast-cottage-poses');
  poses.append(el('summary', null, lang === 'en' ? 'Temporary poses' : '临时切换动作'), activityStrip);
  const followBtn = el('button', 'feast-cottage-pill', t.follow);
  followBtn.type = 'button';
  followBtn.onclick = () => runAction('cottageTempActivity', { followSchedule: true, revision: currentCottage?.revision }, () => {
    setStatus(t.returned); onRefresh?.();
  });
  for (const [key, zhLabel, enLabel] of COTTAGE_QUICK_NAV) {
    const btn = el('button', 'feast-cottage-pill', lang === 'en' ? enLabel : zhLabel);
    btn.type = 'button'; btn.onclick = () => onQuickNav?.(key); quickbar.appendChild(btn);
  }

  const syncEditor = () => editor.sync({ editing, items: cottageEnrichItems(draftItems.length ? draftItems : currentCottage?.layout?.items), selectedId, busy });
  const makeCtxBtn = (label, onClick, { primary = false, disabled = false } = {}) => {
    const btn = el('button', primary ? 'feast-btn-primary' : null, label);
    btn.type = 'button'; btn.setAttribute('type', 'button');
    btn.disabled = Boolean(disabled);
    btn.onclick = onClick;
    return btn;
  };
  const renderCollectiblesBlock = (items, heading) => {
    const sec = el('div', 'feast-cottage-collectibles');
    sec.appendChild(el('p', 'feast-cottage-context-subtitle', heading));
    const list = el('div', 'feast-cottage-collectibles-list');
    for (const item of items) {
      const row = el('div', `feast-cottage-collectible-item${item.invalid ? ' is-invalid' : ''}`);
      row.setAttribute('data-collectible-id', item.key || item.id || '');
      if (!item.invalid && item.imageUrl) {
        const thumb = el('img', 'feast-cottage-collectible-thumb');
        thumb.src = item.imageUrl; thumb.alt = item.title || '';
        row.appendChild(thumb);
      }
      const meta = el('div', 'feast-cottage-collectible-meta');
      meta.appendChild(el('strong', null, item.title || item.id || ''));
      const sub = [item.source, item.date].filter(Boolean).join(' · ');
      if (sub) meta.appendChild(el('small', 'feast-dim', sub));
      if (item.experience) meta.appendChild(el('p', null, item.experience));
      if (item.invalid) {
        meta.appendChild(el('p', 'feast-cottage-collectible-invalid', t.collectibleInvalid));
        meta.appendChild(makeCtxBtn(t.dismissCollectible, () => {
          runAction('cottageDismissCollectible', { id: item.key || item.id, revision: currentCottage?.revision }, () => {
            setStatus(t.dismissedCollectible); onRefresh?.();
          });
        }, { disabled: Boolean(busy || currentCottage?.damaged) }));
      }
      row.appendChild(meta);
      list.appendChild(row);
    }
    sec.appendChild(list);
    return sec;
  };
  function renderSpots() {
    spotsEl.hidden = Boolean(editing || !currentCottage);
    locations.hidden = spotsEl.hidden;
    const traces = Array.isArray(currentCottage?.traces) ? currentCottage.traces : [];
    const nextKey = traces.map((tr) => `${tr?.id || ''}:${tr?.kind || ''}:${tr?.label || ''}`).join('|');
    if (!spotButtons.length || nextKey !== spotsTraceKey) {
      spotsTraceKey = nextKey;
      spotButtons = COTTAGE_SPOT_ENTRIES.map(([id, zhLabel, enLabel]) => {
        const btn = el('button', 'feast-cottage-spot', lang === 'en' ? enLabel : zhLabel);
        btn.type = 'button'; btn.setAttribute('type', 'button'); btn.setAttribute('data-spot-id', id);
        btn.onclick = () => {
          openSpot(id);
          if (renderer.supported) locations.open = false;
          if (!contextEl.hidden) contextClose.focus?.({ preventScroll: false });
          else locationsTitle.focus?.({ preventScroll: true });
        };
        return { id, btn };
      });
      traceButtons = traces.map((tr) => {
        const btn = el('button', 'feast-cottage-spot is-trace', cottageTraceSpotLabel(tr, lang));
        btn.type = 'button'; btn.setAttribute('type', 'button'); btn.setAttribute('data-trace-id', tr.id || '');
        btn.onclick = () => {
          if (renderer.supported) locations.open = false;
          handleTraceClick(tr);
        };
        return { id: tr.id || '', btn };
      });
      spotsEl.replaceChildren(...spotButtons.map((s) => s.btn), ...traceButtons.map((tr) => tr.btn));
    }
    const dis = Boolean(busy || editing);
    for (const { id, btn } of spotButtons) {
      const on = activeSpot === id;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      cottageSetClass(btn, 'is-active', on);
      btn.disabled = dis;
    }
    for (const { id, btn } of traceButtons) {
      const on = Boolean(activeTraceId && activeTraceId === id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      cottageSetClass(btn, 'is-active', on);
      btn.disabled = dis;
    }
  }
  function renderContext({ preserveJournal = false } = {}) {
    if (!activeSpot || !currentCottage || editing || collapsed) {
      contextEl.hidden = true;
      return;
    }
    contextEl.hidden = false;
    contextEl.setAttribute('data-spot-id', activeSpot);
    const away = Boolean(effectiveState.away);
    const env = effectiveState.environment || {};
    const home = currentTodayData?.home || {};
    const foods = Array.isArray(home.foods) ? home.foods : [];
    const notes = Array.isArray(home.notes) ? home.notes : [];
    const actDisabled = Boolean(busy || editing);
    const offerPose = (activity, label) => {
      if (away || effectiveState.activity === activity) return;
      contextActions.appendChild(makeCtxBtn(label, () => switchTempActivity(activity), { disabled: actDisabled }));
    };
    const sep = lang === 'en' ? ', ' : '、';
    const showBookmark = (host, poses) => {
      const active = currentTodayData?.moment;
      if (active && poses.includes(active.pose)) return;
      const last = currentTodayData?.lastByThread?.find(record => poses.includes(record.pose) && record.lastNote);
      if (!last) return;
      const date = last.lastNote.date;
      const ago = lang === 'en' ? `Last entry · ${date}` : `上次记到 · ${date}`;
      const title = currentTodayData?.threads?.items?.find(thread => thread.id === last.id)?.text;
      const detail = el('div', 'feast-cottage-bookmark');
      detail.append(el('small', 'feast-dim', ago), el('strong', null, title || last.activity),
        el('p', 'feast-cottage-context-text', last.lastNote.text));
      if (typeof onOpenDay === 'function') detail.appendChild(makeCtxBtn(lang === 'en' ? 'View day' : '回到那天', () => onOpenDay(date)));
      host.appendChild(detail);
    };

    if (activeSpot === 'bookshelf') {
      contextTitle.textContent = t.spotBookshelf;
      if (!preserveJournal || !contextBody.contains(journalHost)) {
        contextBody.replaceChildren(journalHost, bookshelfExtra);
      }
      bookshelfExtra.replaceChildren();
      showBookmark(bookshelfExtra, ['reading']);
      if (currentCottage.collectibles?.available === true) {
        const keepsakes = (currentCottage.collectibles.items || []).filter((it) => it?.kind === 'keepsake');
        if (keepsakes.length) bookshelfExtra.appendChild(renderCollectiblesBlock(keepsakes, t.keepsakesTitle));
      }
      if (away) bookshelfExtra.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      contextActions.replaceChildren();
      offerPose('reading', t.readHere);
      return;
    }

    contextBody.replaceChildren();
    contextActions.replaceChildren();

    if (activeSpot === 'kitchenette' || activeSpot === 'kitchen-wall-shelf') {
      contextTitle.textContent = activeSpot === 'kitchen-wall-shelf' ? t.spotKitchenShelf : t.spotKitchenette;
      const storedFoods = foods.filter(food => !food.onTable && food.place !== 'table');
      const kitchenNotes = notes.filter((n) => !n?.folded && (n.place === 'fridge' || n.place === 'shelf'));
      if (storedFoods.length) {
        const names = storedFoods.map((f) => f.name).filter(Boolean).join(sep);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', t.kitchenSummary(storedFoods.length, names)));
      } else {
        contextBody.appendChild(el('p', 'feast-cottage-context-text', t.kitchenEmpty));
      }
      if (kitchenNotes.length) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.kitchenNotes(kitchenNotes.length)));
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      if (storedFoods.length || kitchenNotes.length) {
        contextActions.appendChild(makeCtxBtn(t.focusKitchen, () => onInspectSpot?.('kitchenette'), { disabled: actDisabled }));
      }
      offerPose('cooking', t.goCook);
      return;
    }

    if (activeSpot === 'coffee-table') {
      contextTitle.textContent = t.spotCoffeeTable;
      const pending = currentTodayData?.pending || null;
      const together = currentTodayData?.together || null;
      const tableFoods = foods.filter((f) => f?.onTable);
      const saved = foods.filter(food => !food.onTable && food.place === 'table');
      const hasMeal = Boolean(pending || together?.active || tableFoods.length);
      if (hasMeal) {
        const names = [...new Set([
          ...(Array.isArray(pending?.left) ? pending.left : (pending?.name ? [pending.name] : [])),
          ...(Array.isArray(together?.dishes) ? together.dishes.map((d) => (typeof d === 'string' ? d : d?.name)) : []),
          ...tableFoods.map((f) => f?.name),
        ].filter(Boolean))];
        const statusText = together?.active ? t.tableTogether : (pending ? t.tablePending : t.tableFood);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', names.length ? `${statusText}：${names.join(sep)}` : statusText));
        contextActions.appendChild(makeCtxBtn(t.viewCurrentTable, () => onInspectSpot?.('coffee-table'), { disabled: actDisabled }));
      } else if (!saved.length) {
        const ideaItems = (Array.isArray(currentTodayData?.mealIdea?.items) ? currentTodayData.mealIdea.items : [])
          .map((it) => (typeof it === 'string' ? it : (it?.name || it?.dish || ''))).filter(Boolean);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', ideaItems.length ? t.tableIdea(ideaItems.join(sep)) : t.tableEmpty));
        contextActions.appendChild(makeCtxBtn(t.viewTodayTable, () => onInspectSpot?.('coffee-table'), { disabled: actDisabled }));
      }
      if (saved.length) {
        const names = saved.map(food => food.name).join(sep);
        contextBody.appendChild(el('p', 'feast-cottage-context-text', `${t.savedOnTable} · ${names}`));
        contextActions.appendChild(makeCtxBtn(t.viewSaved, () => handleTraceClick({
          id: `food:${saved[0].id}`, action: { type: 'open-food', id: saved[0].id },
        }), { disabled: actDisabled }));
      }
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      offerPose('cards', t.playCards);
      return;
    }

    if (activeSpot === 'window') {
      contextTitle.textContent = t.spotWindow;
      const todLabel = t.tod[env.timeOfDay] || env.timeOfDay || '';
      const weatherText = (typeof env.weatherText === 'string' && env.weatherText.trim())
        || (typeof currentTodayData?.weather?.text === 'string' && currentTodayData.weather.text.trim()) || '';
      const line = weatherText ? [todLabel, weatherText].filter(Boolean).join(' · ') : [todLabel, t.weatherNone].filter(Boolean).join(' · ');
      contextBody.appendChild(el('p', 'feast-cottage-context-text', line));
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      offerPose('looking_outside', t.lookSea);
      return;
    }

    if (activeSpot === 'wall-whale-art') {
      contextTitle.textContent = t.spotPainting;
      const pInfo = currentCottage.paintingInfo || {};
      const customPainting = cottageBuildCustomArt(currentCottage.customArt, customCache).painting;
      const previewSrc = customPainting || assetCache.get('furniture:wall-whale-art') || '';
      const wrap = el('div', 'feast-cottage-painting-wrap');
      const img = el('img', 'feast-cottage-painting-preview');
      img.alt = pInfo.label || t.defaultPaintingLabel;
      if (previewSrc) img.src = previewSrc; else img.hidden = true;
      const meta = el('div', 'feast-cottage-painting-meta');
      meta.appendChild(el('strong', 'feast-cottage-painting-label', pInfo.label || t.defaultPaintingLabel));
      meta.appendChild(el('p', 'feast-cottage-painting-origin', pInfo.originText || t.defaultPaintingOrigin));
      wrap.append(img, meta);
      contextBody.appendChild(wrap);
      showBookmark(contextBody, ['painting']);
      if (away) contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayInspect));
      if (currentCottage.collectibles?.available === true && Array.isArray(currentCottage.collectibles.items) && currentCottage.collectibles.items.length > 0) {
        contextBody.appendChild(renderCollectiblesBlock(currentCottage.collectibles.items, t.collectiblesTitle));
      }
      const writeDisabled = Boolean(busy || currentCottage.damaged);
      const uploadLabel = el('label', `feast-cottage-upload-btn${writeDisabled ? ' is-disabled' : ''}`);
      const fileInput = el('input');
      fileInput.type = 'file'; fileInput.setAttribute('type', 'file');
      fileInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
      fileInput.setAttribute('accept', 'image/png,image/jpeg,image/webp,image/gif');
      fileInput.disabled = writeDisabled;
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file || fileInput.disabled) return;
        try {
          const dataUrl = await cottageWidgetReadDataUrl(file);
          if (!disposed && dataUrl) {
            runAction('cottageCustomArt', { slot: 'painting', dataUrl, revision: currentCottage?.revision }, () => {
              loadedCustom.clear(); customCache.clear(); setStatus(t.savedArt); onRefresh?.();
            });
          } else if (!disposed) setStatus(t.readArtFailed, true);
        } catch { if (!disposed) setStatus(t.readArtFailed, true); }
        finally { fileInput.value = ''; }
      });
      uploadLabel.append(el('span', null, t.uploadPainting), fileInput);
      contextActions.appendChild(uploadLabel);
      if (pInfo.isCustom === true) {
        contextActions.appendChild(makeCtxBtn(t.resetPainting, () => {
          runAction('cottageCustomArt', { slot: 'painting', clear: true, revision: currentCottage?.revision }, () => {
            loadedCustom.clear(); customCache.clear(); setStatus(t.clearedArt); onRefresh?.();
          });
        }, { disabled: writeDisabled }));
      }
      if (pInfo.canJumpToDay && pInfo.sourceDate) {
        contextActions.appendChild(makeCtxBtn(t.jumpToDay, () => onOpenDay?.(pInfo.sourceDate), { primary: true }));
      }
      offerPose('painting', t.paintHere);
      return;
    }

    const item = COTTAGE_DEFAULT_BY_ID[activeSpot];
    contextTitle.textContent = item ? (lang === 'en' ? (item.en || item.name) : (item.name || item.en)) : activeSpot;
    const screen = ['sofa', 'television', 'tv-cabinet'].includes(activeSpot);
    if (screen) showBookmark(contextBody, activeSpot === 'sofa' ? ['watching'] : ['watching', 'gaming']);
    if (['game-console', 'controller', 'rug'].includes(activeSpot)) showBookmark(contextBody, ['gaming']);
    if (away) {
      contextBody.appendChild(el('p', 'feast-cottage-context-note', t.awayGeneral));
      return;
    }
    if (!contextBody.children.length) contextBody.appendChild(el('p', 'feast-cottage-context-text', t.spotNow([effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '))));
    if (screen) offerPose('watching', activeSpot === 'sofa' ? t.goWatch : t.goTvWatch);
    else if (activeSpot === 'bed' || activeSpot === 'nightstand') offerPose('sleeping', t.goRest);
    else if (['game-console', 'controller', 'rug'].includes(activeSpot)) offerPose('gaming', t.goGame);
    else if (activeSpot === 'floor-lamp') offerPose('reading', t.goRead);
  }
  function closeSpot() {
    if (!activeSpot) return;
    const wasBookshelf = activeSpot === 'bookshelf';
    activeSpot = null;
    contextEl.hidden = true;
    contextEl.removeAttribute('data-spot-id');
    if (wasBookshelf) onBookshelfToggle?.(false, journalHost);
    contextBody.replaceChildren();
    contextActions.replaceChildren();
    renderSpots();
  }
  function openSpot(spotId) {
    if (disposed || editing || busy || collapsed || !currentCottage || !spotId) return;
    if (activeSpot === spotId) { closeSpot(); return; }
    if (activeSpot === 'bookshelf') onBookshelfToggle?.(false, journalHost);
    activeSpot = spotId;
    renderContext({ preserveJournal: false });
    if (spotId === 'bookshelf') onBookshelfToggle?.(true, journalHost);
    if (spotId === 'kitchenette' || spotId === 'kitchen-wall-shelf') onInspectSpot?.('kitchenette');
    renderSpots();
  }
  function handleTraceClick(trace) {
    if (editing || busy || !trace) return;
    closeSpot();
    activeTraceId = trace?.id || '';
    renderer.update({ activeTraceId });
    renderSpots();
    onClickTrace?.(trace);
  }
  const renderBubble = () => {
    const onSchedule = effectiveState.source === 'schedule' || effectiveState.away;
    bubbleText.textContent = effectiveState.away ? '' : effectiveState.expression?.bubble || '';
    bubbleHint.textContent = hoverText || (onSchedule ? effectiveState.scheduleRange || '' : '');
    bubble.hidden = !bubbleText.textContent && !bubbleHint.textContent;
    canvas.setAttribute('aria-label', effectiveState.away ? t.spotsLabel : t.tapHint);
  };
  const renderControls = () => {
    editBtn.setAttribute('aria-pressed', editing ? 'true' : 'false');
    editBtn.disabled = Boolean(busy || (!editing && currentCottage?.damaged));
    darkBtn.setAttribute('aria-pressed', darkBackdrop ? 'true' : 'false');
    cottageSetClass(stage, 'is-dark-backdrop', darkBackdrop);
    cottageSetClass(canvas, 'is-editing', editing);
    poses.hidden = Boolean(effectiveState.away || editing);
    followBtn.hidden = poses.hidden || effectiveState.source !== 'temp';
    followBtn.disabled = busy;
    for (const { id, btn } of actButtons) {
      const pressed = !effectiveState.away && effectiveState.activity === id;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false'); cottageSetClass(btn, 'is-active', pressed);
      btn.disabled = Boolean(effectiveState.away || busy || editing);
    }
    syncEditor();
    renderSpots();
    if (activeSpot) renderContext({ preserveJournal: true });
    if (currentCottage) {
      drawer.sync({ note: currentCottage.note, wish: currentCottage.wish, customArt: currentCottage.customArt, activityLabel: effectiveState.label, busy, damaged: currentCottage.damaged });
    }
  };

  async function runAction(method, payload, onSuccess, onFail) {
    if (disposed || busy || typeof ctx?.invoke !== 'function') return;
    busy = true; renderControls();
    try {
      const res = await ctx.invoke(method, payload === undefined ? [] : [payload]);
      if (disposed) return;
      if (res?.code === 'STALE_COTTAGE') { setStatus(res.message || t.stale, true); onFail?.(res, res.message || t.stale); onRefresh?.(); return; }
      if (!res?.ok) { const msg = res?.message || res?.error || t.failed; setStatus(msg, true); onFail?.(res, msg); return; }
      onSuccess?.(res);
    } catch (err) {
      if (!disposed) { const msg = err?.message || t.failed; setStatus(msg, true); onFail?.(null, msg); }
    } finally { busy = false; if (!disposed) renderControls(); }
  }
  const switchTempActivity = (activity) => runAction('cottageTempActivity', { activity, revision: currentCottage?.revision }, () => {
    setStatus(t.switched(activityLabel(activity))); onRefresh?.();
  });

  const renderer = createCottageRenderer(canvas, {
    onClickFurniture: (item) => { if (!editing && !busy && item?.id && currentCottage) openSpot(item.id); },
    onClickWindow: () => { if (!editing && !busy && currentCottage) openSpot('window'); },
    onClickTrace: (trace) => handleTraceClick(trace),
    onSelectItem: (id) => { selectedId = id || null; syncEditor(); },
    onLayoutDraftChange: (items) => { if (Array.isArray(items)) draftItems = items; syncEditor(); },
    onHoverChange: (info) => { hoverText = typeof info === 'string' ? info : (info?.hint || info?.text || ''); renderBubble(); },
  });
  canvas.hidden = !renderer.supported; fallback.hidden = Boolean(renderer.supported);
  locations.open = !renderer.supported;

  const editStep = (fn) => { fn?.(); const next = renderer.getDraftLayout?.(); if (Array.isArray(next)) draftItems = next; syncEditor(); };
  const exitEdit = (msg) => { editing = false; selectedId = null; renderer.setEditing(false); if (msg) setStatus(msg); onRefresh?.(); };
  const editor = createCottageEditor({
    language: lang,
    onSelect: (id) => { selectedId = id; renderer.selectItem?.(id); syncEditor(); },
    onNudge: (dx, dy) => editStep(() => renderer.nudgeSelected?.(dx, dy)),
    onScale: (dir) => editStep(() => renderer.scaleSelected?.(dir)),
    onLayer: (dir) => editStep(() => renderer.moveLayerSelected?.(dir)),
    onReset: () => runAction('cottageSaveLayout', { reset: true, revision: currentCottage?.revision }, () => exitEdit(t.resetLayout)),
    onSave: () => runAction('cottageSaveLayout', { items: renderer.getDraftLayout?.() || draftItems, revision: currentCottage?.revision }, () => exitEdit(t.savedLayout)),
    onCancel: () => { editing = false; selectedId = null; renderer.setEditing(false); renderControls(); },
  });
  const drawer = createCottageDrawer({
    language: lang,
    onSaveMeta: ({ note, wish }) => runAction('cottageUpdateMeta', { note, wish, revision: currentCottage?.revision }, () => { setStatus(t.savedMeta); onRefresh?.(); }),
    onUploadArt: ({ slot, dataUrl }) => runAction('cottageCustomArt', { slot, ...(slot === 'character' ? { activity: effectiveState.activity || 'idle' } : {}), dataUrl, revision: currentCottage?.revision }, () => { loadedCustom.clear(); customCache.clear(); setStatus(t.savedArt); onRefresh?.(); }),
    onClearArt: ({ slot }) => runAction('cottageCustomArt', { slot, ...(slot === 'character' ? { activity: effectiveState.activity || 'idle' } : {}), clear: true, revision: currentCottage?.revision }, () => { loadedCustom.clear(); customCache.clear(); setStatus(t.clearedArt); onRefresh?.(); }),
    onExport: () => runAction('cottageExport', undefined, (res) => { cottageDownloadJson(res.bundle, objectUrls); setStatus(t.exported); drawer.setImportResult(t.exported, false); }),
    onImport: ({ data, replace }) => runAction('cottageImport', { data, replace, revision: currentCottage?.revision }, (res) => {
      loadedCustom.clear(); customCache.clear();
      const extra = res.unbundledArtRefs?.length ? (lang === 'en' ? ` (${res.unbundledArtRefs.length} unbundled art refs skipped)` : `（已略过 ${res.unbundledArtRefs.length} 项未打包素材引用）`) : '';
      const msg = `${res.message || t.imported}${extra}`; setStatus(msg); drawer.setImportResult(msg, false); onRefresh?.();
    }, (_res, msg) => drawer.setImportResult(msg || t.failed, true)),
  });

  editBtn.onclick = () => {
    if (busy || (!editing && currentCottage?.damaged)) return;
    editing = !editing;
    if (editing) { closeSpot(); draftItems = renderer.setEditing(true) || currentCottage?.layout?.items || COTTAGE_DEFAULT_ITEMS; selectedId = draftItems[0]?.id ?? 'tv-cabinet'; renderer.selectItem?.(selectedId); }
    else { selectedId = null; renderer.setEditing(false); }
    renderControls();
  };
  const applyCollapsed = (next, notify = false) => {
    collapsed = Boolean(next);
    if (collapsed && editing) {
      editing = false; selectedId = null; draftItems = [];
      renderer.setEditing(false);
    }
    if (collapsed) closeSpot();
    body.hidden = collapsed;
    cottageSetClass(root, 'is-collapsed', collapsed);
    collapseBtn.textContent = collapsed ? t.expand : t.collapse;
    collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    editBtn.hidden = collapsed;
    darkBtn.hidden = collapsed;
    const activeVisible = Boolean(lastVisible && !collapsed && currentCottage?.enabled === true);
    renderer.setVisible?.(activeVisible);
    if (activeVisible) { renderer.redraw?.(); loadAssets(true); }
    if (notify) onToggleCollapsed?.(collapsed);
  };
  collapseBtn.onclick = () => { applyCollapsed(!collapsed, true); renderControls(); };
  darkBtn.onclick = () => { darkBackdrop = !darkBackdrop; renderControls(); };
  const links = el('div', 'feast-cottage-links');
  const homeSlot = el('div', 'feast-cottage-home');
  const navigation = el('details', 'feast-cottage-navigation');
  navigation.append(el('summary', null, lang === 'en' ? 'Jump to' : '快速查看'), quickbar);
  links.append(locations, poses, followBtn, navigation);
  body.append(warnEl, stage, statusEl, homeSlot, links, contextEl, editor.element, drawer.element);
  root.append(head, body);
  applyCollapsed(collapsed, false);

  function loadAssets(visible) {
    if (disposed || !visible || collapsed || !currentCottage?.enabled || typeof ctx?.invoke !== 'function') return;
    const desiredIds = effectiveState.away || !effectiveState.activity ? COTTAGE_BASE_ASSETS : [...COTTAGE_BASE_ASSETS, `chibi:${effectiveState.activity}`];
    const needIds = [...new Set(desiredIds)].filter((id) => !loadedAssets.has(id) && !inFlight.has(`a:${id}`));
    const art = currentCottage.customArt || {};
    const rawRefs = [art.background, art.foreground, art.painting, art.characters?.[effectiveState.activity], art.characters?.idle];
    const needRefs = [...new Set(rawRefs.filter((r) => typeof r === 'string' && r.trim() && !r.trim().startsWith('data:')).map((r) => r.trim()))].filter((r) => !loadedCustom.has(r) && !inFlight.has(`c:${r}`));
    if (!needIds.length && !needRefs.length) return;
    for (const id of needIds) inFlight.add(`a:${id}`);
    for (const ref of needRefs) inFlight.add(`c:${ref}`);
    ctx.invoke('cottageAssets', [{ ids: needIds, customRefs: needRefs }]).then((res) => {
      for (const id of needIds) inFlight.delete(`a:${id}`);
      for (const ref of needRefs) inFlight.delete(`c:${ref}`);
      if (disposed || !res?.ok) return;
      for (const id of needIds) loadedAssets.add(id);
      for (const ref of needRefs) loadedCustom.add(ref);
      if (res.assets && typeof res.assets === 'object') for (const [k, v] of Object.entries(res.assets)) if (typeof v === 'string' && v) assetCache.set(k, v);
      if (res.custom && typeof res.custom === 'object') for (const [k, v] of Object.entries(res.custom)) customCache.set(k, v);
      const builtCustom = cottageBuildCustomArt(currentCottage?.customArt, customCache);
      renderer.setAssets(res.assets || {}, builtCustom);
      renderer.update({ customArt: builtCustom });
      if (activeSpot === 'wall-whale-art') renderContext({ preserveJournal: true });
    }).catch(() => { for (const id of needIds) inFlight.delete(`a:${id}`); for (const ref of needRefs) inFlight.delete(`c:${ref}`); });
  }

  function renderAll() {
    effectiveState = cottageDeriveState(currentCottage);
    const env = effectiveState.environment || {}, expr = effectiveState.expression || {};
    actPill.textContent = [effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '); actPill.hidden = !actPill.textContent;
    const rem = effectiveState.source === 'temp' && Number(effectiveState.tempRemainingMin) > 0 ? ` · ${Math.round(effectiveState.tempRemainingMin)}m` : '';
    srcPill.textContent = `${t.src[effectiveState.source] || ''}${rem}`; srcPill.hidden = !srcPill.textContent || effectiveState.source === 'default';
    warnEl.hidden = !currentCottage.damaged; warnEl.textContent = currentCottage.warning || '';
    cottageSetClass(stage, 'is-night', env.timeOfDay === 'night'); cottageSetClass(stage, 'is-dusk', env.timeOfDay === 'dusk');
    fallback.textContent = [effectiveState.label, effectiveState.spot, expr.bubble].filter(Boolean).join(' · ');
    renderBubble();
    const acts = Array.isArray(currentCottage.activities) ? currentCottage.activities : [];
    const nextKey = acts.map((a) => `${a.id}:${a.label}`).join('|');
    if (nextKey !== actKey) {
      actKey = nextKey;
      actButtons = acts.map((a) => { const btn = el('button', null, a.label || a.id); btn.type = 'button'; btn.onclick = () => switchTempActivity(a.id); return { id: a.id, btn }; });
      activityStrip.replaceChildren(...actButtons.map((entry) => entry.btn));
    }
    const traces = Array.isArray(currentCottage.traces) ? currentCottage.traces : [];
    if (activeTraceId && !traces.some((tr) => tr?.id === activeTraceId)) activeTraceId = '';
    renderer.update({ activity: effectiveState.activity, away: effectiveState.away, environment: env, expression: expr, layout: currentCottage.layout, motion: currentCottage.motion !== false, language: lang, customArt: cottageBuildCustomArt(currentCottage.customArt, customCache), traces, activeTraceId });
    renderControls();
  }

  return {
    element: root,
    momentSlot,
    homeSlot,
    sync(todayData, { visible = true } = {}) {
      if (disposed) return;
      lastVisible = Boolean(visible); currentTodayData = todayData || null; currentCottage = todayData?.cottage || null;
      if (!currentCottage || currentCottage.enabled === false) { closeSpot(); root.hidden = true; renderer.setVisible?.(false); return; }
      if (!visible) closeSpot();
      root.hidden = false;
      if (currentCottage.damaged && editing) { editing = false; selectedId = null; renderer.setEditing(false); }
      renderAll(); applyCollapsed(collapsed, false);
    },
    isEditing: () => editing,
    isCollapsed: () => collapsed,
    isCanvasSupported: () => Boolean(renderer.supported),
    setCollapsed(next) { applyCollapsed(next, false); renderControls(); },
    setActiveTrace(id) { activeTraceId = id || ''; renderer.update({ activeTraceId }); renderSpots(); },
    getTraceBoxes: () => renderer.getTraceBoxes?.() || [],
    openSpot,
    closeSpot,
    getActiveSpot: () => activeSpot,
    getJournalHost: () => journalHost,
    hitTest: (pt) => renderer.hitTest?.(pt) || null,
    dispose() {
      closeSpot();
      disposed = true; editing = false;
      renderer.dispose?.(); editor.dispose?.(); drawer.dispose?.();
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') for (const url of objectUrls) URL.revokeObjectURL(url);
      objectUrls.clear();
    },
  };
}
