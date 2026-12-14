import { el } from '../shared.js';
import { COTTAGE_DEFAULT_ITEMS } from './geometry.js';
import { createCottageRenderer } from './renderer.js';
import { createCottageCompanion } from './companion.js';
import { createCottageEditor } from './editor.js';
import { createCottageDrawer } from './drawer.js';

const COTTAGE_DEFAULT_BY_ID = Object.freeze(Object.fromEntries(COTTAGE_DEFAULT_ITEMS.map((item) => [item.id, item])));
const COTTAGE_BASE_ASSETS = Object.freeze([
  'room-cutout', 'weather-sunny', 'window-mask',
  ...COTTAGE_DEFAULT_ITEMS.map((item) => `furniture:${item.id}`), 'chibi:idle',
]);
const COTTAGE_QUICK_NAV = Object.freeze([
  ['current', '此刻安排', 'Right now'], ['actual-list', '今日手账', "Today's log"],
  ['timeline', '日程时间线', 'Timeline'], ['controls', '计划与设置', 'Plans & settings'],
]);
const COTTAGE_WIDGET_TEXT = Object.freeze({
  zh: {
    title: '鱼的家', arrange: '布置家具', dark: '深色底板', collapse: '收起', expand: '展开小屋', tapHint: '点点鱼可以陪伴互动，点家具或窗户切换活动',
    tod: { morning: '清晨', day: '白天', dusk: '黄昏', night: '夜晚' },
    src: { interaction: '陪伴中', temp: '临时活动', away: '外出中', schedule: '跟随日程', default: '柔和默认' },
    energy: { 饱满: '精力饱满', 平稳: '状态平稳', 有点累: '有点累', 犯困: '有点犯困' },
    stale: '小屋状态已更新，正在刷新…', savedLayout: '已保存家具布置。', resetLayout: '已恢复默认布置。',
    savedMeta: '已保存备注与小心愿。', savedArt: '已更新自定义素材。', clearedArt: '已恢复该位置默认素材。',
    exported: '已导出小屋备份 JSON。', imported: '已导入小屋数据。', failed: '操作未能完成，请稍后重试。',
    returned: '已恢复跟随日程。', switched: (label) => `已切换为「${label}」。`,
  },
  en: {
    title: "Fish's Cottage", arrange: 'Arrange', dark: 'Dark backdrop', collapse: 'Collapse', expand: 'Expand cottage', tapHint: 'Tap Fish to hang out, or furniture/window to switch',
    tod: { morning: 'Morning', day: 'Day', dusk: 'Dusk', night: 'Night' },
    src: { interaction: 'Together', temp: 'Temporary', away: 'Out', schedule: 'Schedule', default: 'Gentle default' },
    energy: { 饱满: 'Energized', 平稳: 'Steady', 有点累: 'A bit tired', 犯困: 'Sleepy' },
    stale: 'Cottage updated elsewhere, refreshing…', savedLayout: 'Layout saved.', resetLayout: 'Layout reset to default.',
    savedMeta: 'Note & wish saved.', savedArt: 'Custom art updated.', clearedArt: 'Art slot reset to default.',
    exported: 'Cottage backup exported.', imported: 'Cottage backup imported.', failed: 'Action failed, please try again.',
    returned: 'Returned to schedule.', switched: (label) => `Switched to ${label}.`,
  },
});

function cottageSetClass(node, cls, on) { if (on) node.classList.add(cls); else node.classList.remove(cls); }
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
function cottageDeriveState(cottage, activeInteraction) {
  const raw = cottage?.state || {}, rawEnv = raw.environment || {}, away = Boolean(raw.away);
  const interacting = Boolean(!away && activeInteraction?.active && activeInteraction.activity);
  const activity = interacting ? activeInteraction.activity : (raw.activity || 'idle');
  const match = (cottage?.activities || []).find((a) => a.id === activity);
  const label = away ? (raw.awayActivity || raw.label || activity) : (interacting ? (match?.label || raw.label || activity) : (raw.label || match?.label || activity));
  const spot = away ? (raw.awayPlace || raw.spot || '') : (interacting ? (match?.spot || raw.spot || '') : (raw.spot || match?.spot || ''));
  const source = away ? 'away' : (interacting ? 'interaction' : (raw.source || 'schedule'));
  const environment = interacting ? { ...rawEnv, tvOn: activity === 'watching' || activity === 'gaming', consoleOn: activity === 'gaming', hideTableController: activity === 'gaming' } : rawEnv;
  return { ...raw, activity, label, spot, source, away, environment, expression: raw.expression || {} };
}

export function createCottageWidget({ ctx, language = 'zh', collapsed: initialCollapsed = false, onToggleCollapsed, onRefresh, onQuickNav } = {}) {
  const lang = language === 'en' ? 'en' : 'zh', t = COTTAGE_WIDGET_TEXT[lang];
  let disposed = false, busy = false, editing = false, darkBackdrop = false, lastVisible = true;
  let collapsed = Boolean(initialCollapsed);
  let currentCottage = null, effectiveState = cottageDeriveState(null, null), activeInteraction = null;
  let draftItems = [], selectedId = null, hoverText = '', actKey = '', actButtons = [];
  const loadedAssets = new Set(), loadedCustom = new Set(), inFlight = new Set(), customCache = new Map(), objectUrls = new Set();

  const activityLabel = (id) => (currentCottage?.activities || []).find((a) => a.id === id)?.label || id || '';
  const setStatus = (text, bad = false) => { statusEl.textContent = text ? String(text) : ''; cottageSetClass(statusEl, 'is-bad', Boolean(bad && text)); };

  const root = el('section', 'feast-cottage'); root.setAttribute('aria-label', t.title);
  const head = el('div', 'feast-cottage-head'), titleRow = el('div', 'feast-cottage-title-row');
  const actPill = el('span', 'feast-cottage-pill'), srcPill = el('span', 'feast-cottage-pill'), envPill = el('span', 'feast-cottage-pill'), energyPill = el('span', 'feast-cottage-pill');
  titleRow.append(el('h2', 'feast-cottage-title', t.title), actPill, srcPill, envPill, energyPill);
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
  bubble.append(bubbleText, bubbleHint); stage.append(canvas, fallback, bubble);
  const statusEl = el('p', 'feast-cottage-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
  const activityStrip = el('div', 'feast-cottage-activity-strip'), quickbar = el('div', 'feast-cottage-quickbar');
  for (const [key, zhLabel, enLabel] of COTTAGE_QUICK_NAV) {
    const btn = el('button', 'feast-cottage-pill', lang === 'en' ? enLabel : zhLabel);
    btn.type = 'button'; btn.onclick = () => onQuickNav?.(key); quickbar.appendChild(btn);
  }

  const syncEditor = () => editor.sync({ editing, items: cottageEnrichItems(draftItems.length ? draftItems : currentCottage?.layout?.items), selectedId, busy });
  const renderBubble = () => {
    bubbleText.textContent = effectiveState.expression?.bubble || '';
    const sched = [effectiveState.scheduleRange, effectiveState.scheduleActivity].filter(Boolean).join(' · ');
    bubbleHint.textContent = hoverText || sched || t.tapHint;
  };
  const renderControls = () => {
    editBtn.setAttribute('aria-pressed', editing ? 'true' : 'false');
    editBtn.disabled = Boolean(busy || (!editing && currentCottage?.damaged));
    darkBtn.setAttribute('aria-pressed', darkBackdrop ? 'true' : 'false');
    cottageSetClass(stage, 'is-dark-backdrop', darkBackdrop);
    cottageSetClass(canvas, 'is-clickable', !editing); cottageSetClass(canvas, 'is-editing', editing);
    for (const { id, btn } of actButtons) {
      const pressed = !effectiveState.away && effectiveState.activity === id;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false'); cottageSetClass(btn, 'is-active', pressed);
      btn.disabled = Boolean(effectiveState.away || busy || editing);
    }
    syncEditor();
    if (currentCottage) {
      if (!companion.isActive()) companion.sync({ activity: effectiveState.activity, away: effectiveState.away, source: currentCottage.state?.source, energy: effectiveState.expression?.energy, isBusy: busy });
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
    if (companion.isActive()) companion.end();
    setStatus(t.switched(activityLabel(activity))); onRefresh?.();
  });

  const renderer = createCottageRenderer(canvas, {
    onClickFish: () => { if (!editing && currentCottage && !effectiveState.away) companion.join(effectiveState.activity); },
    onClickFurniture: (item) => { if (!editing && !busy && item?.action && currentCottage && !effectiveState.away) switchTempActivity(item.action); },
    onClickWindow: () => { if (!editing && !busy && currentCottage && !effectiveState.away) switchTempActivity('looking_outside'); },
    onSelectItem: (id) => { selectedId = id || null; syncEditor(); },
    onLayoutDraftChange: (items) => { if (Array.isArray(items)) draftItems = items; syncEditor(); },
    onHoverChange: (info) => { hoverText = typeof info === 'string' ? info : (info?.hint || info?.text || ''); renderBubble(); },
  });
  canvas.hidden = !renderer.supported; fallback.hidden = Boolean(renderer.supported);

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
  const companion = createCottageCompanion({
    language: lang, activityLabel,
    onInteractionChange: (info) => { activeInteraction = info?.active ? info : null; if (currentCottage && !disposed) { renderAll(false); loadAssets(lastVisible); } },
    onFollowSchedule: () => runAction('cottageTempActivity', { followSchedule: true, revision: currentCottage?.revision }, () => { setStatus(t.returned); onRefresh?.(); }),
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
    if (editing) { draftItems = renderer.setEditing(true) || currentCottage?.layout?.items || COTTAGE_DEFAULT_ITEMS; selectedId = draftItems[0]?.id ?? 'tv-cabinet'; renderer.selectItem?.(selectedId); }
    else { selectedId = null; renderer.setEditing(false); }
    renderControls();
  };
  const applyCollapsed = (next, notify = false) => {
    collapsed = Boolean(next);
    if (collapsed && editing) {
      editing = false; selectedId = null; draftItems = [];
      renderer.setEditing(false);
    }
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
  body.append(warnEl, stage, statusEl, editor.element, companion.element, activityStrip, quickbar, drawer.element);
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
      if (res.custom && typeof res.custom === 'object') for (const [k, v] of Object.entries(res.custom)) customCache.set(k, v);
      renderer.setAssets(res.assets || {}, cottageBuildCustomArt(currentCottage?.customArt, customCache));
    }).catch(() => { for (const id of needIds) inFlight.delete(`a:${id}`); for (const ref of needRefs) inFlight.delete(`c:${ref}`); });
  }

  function renderAll(syncCompanion = true) {
    effectiveState = cottageDeriveState(currentCottage, activeInteraction);
    const env = effectiveState.environment || {}, expr = effectiveState.expression || {};
    actPill.textContent = [effectiveState.label, effectiveState.spot].filter(Boolean).join(' · '); actPill.hidden = !actPill.textContent;
    const rem = effectiveState.source === 'temp' && Number(effectiveState.tempRemainingMin) > 0 ? ` · ${Math.round(effectiveState.tempRemainingMin)}m` : '';
    srcPill.textContent = `${t.src[effectiveState.source] || effectiveState.source || ''}${rem}`; srcPill.hidden = !srcPill.textContent;
    envPill.textContent = [t.tod[env.timeOfDay] || env.timeOfDay, env.weatherText].filter(Boolean).join(' · '); envPill.hidden = !envPill.textContent;
    energyPill.textContent = t.energy[expr.energy] || expr.energy || t.energy['平稳'];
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
    if (syncCompanion) companion.sync({ activity: effectiveState.activity, away: effectiveState.away, source: currentCottage.state?.source, energy: expr.energy, isBusy: busy });
    renderer.update({ activity: effectiveState.activity, away: effectiveState.away, environment: env, expression: expr, layout: currentCottage.layout, motion: currentCottage.motion !== false, language: lang, customArt: cottageBuildCustomArt(currentCottage.customArt, customCache) });
    renderControls();
  }

  return {
    element: root,
    sync(todayData, { visible = true } = {}) {
      if (disposed) return;
      lastVisible = Boolean(visible); currentCottage = todayData?.cottage || null;
      if (!currentCottage || currentCottage.enabled === false) { root.hidden = true; renderer.setVisible?.(false); return; }
      root.hidden = false;
      if (currentCottage.damaged && editing) { editing = false; selectedId = null; renderer.setEditing(false); }
      renderAll(true); applyCollapsed(collapsed, false);
    },
    isEditing: () => editing,
    isCollapsed: () => collapsed,
    setCollapsed(next) { applyCollapsed(next, false); renderControls(); },
    dispose() {
      disposed = true; editing = false;
      renderer.dispose?.(); editor.dispose?.(); drawer.dispose?.();
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') for (const url of objectUrls) URL.revokeObjectURL(url);
      objectUrls.clear();
    },
  };
}
