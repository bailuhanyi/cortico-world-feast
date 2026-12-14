import { COTTAGE_CANVAS_SPEC, cottageCloneLayout, cottageStripLayout, cottageLinkedChildren, cottageMoveGroup, cottageScaleGroup, cottageReorderLayer, cottageResolveFishTarget, cottageBuildWalkPath } from './geometry.js';
import { cottageNormalizeWeather, cottageDrawWindowLayer, cottageDrawInteriorLighting, cottageDrawMicroCue } from './effects.js';

const cottageReadyImg = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
const cottageMakeCanvas = (w, h) => {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};
function cottageBuildAlphaMask(img) {
  if (!cottageReadyImg(img)) return null;
  const w = Math.max(1, Math.round(img.naturalWidth / 2)), h = Math.max(1, Math.round(img.naturalHeight / 2));
  const c = cottageMakeCanvas(w, h), g = typeof c?.getContext === 'function' ? c.getContext('2d', { willReadFrequently: true }) : null;
  if (!g) return null;
  try {
    g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, bits = new Uint8Array(w * h);
    for (let i = 0; i < bits.length; i++) bits[i] = d[i * 4 + 3] > 20 ? 1 : 0;
    return { w, h, bits };
  } catch { return null; }
}

export function createCottageRenderer(canvas, callbacks = {}) {
  const { width: W, height: H, viewX, viewY, viewWidth, viewHeight } = COTTAGE_CANVAS_SPEC;
  const ctx = typeof canvas?.getContext === 'function' ? canvas.getContext('2d') : null;
  const sceneCanvas = ctx ? cottageMakeCanvas(W, H) : null, winCanvas = ctx ? cottageMakeCanvas(W, H) : null;
  const sceneCtx = typeof sceneCanvas?.getContext === 'function' ? sceneCanvas.getContext('2d') : null;
  const winCtx = typeof winCanvas?.getContext === 'function' ? winCanvas.getContext('2d') : null;
  const supported = Boolean(ctx && sceneCtx && winCtx);
  const images = new Map(), sources = new Map(), masks = new Map();
  let items = cottageCloneLayout(), selectedId = 'tv-cabinet', visible = true, disposed = false;
  let fishPos = null, hasInitialPos = false, walk = null, drag = null, lastFishBox = null, rafId = 0, lastTickTs = 0, lastDrawTs = 0, lastHover = '';
  const state = { activity: 'idle', away: false, env: {}, expression: {}, customArt: null, motion: true, editing: false, language: 'zh' };

  const syncImage = (key, url) => {
    if (typeof url !== 'string' || !url) { images.delete(key); sources.delete(key); masks.delete(key); return; }
    if (sources.get(key) === url) return;
    sources.set(key, url);
    if (typeof Image !== 'function') return;
    const img = new Image(); let doneFlag = false;
    const done = () => {
      if (doneFlag || disposed || sources.get(key) !== url) return;
      doneFlag = true;
      if (key === 'window-mask' || key.startsWith('furniture:')) { const m = cottageBuildAlphaMask(img); if (m) masks.set(key, m); }
      redraw();
    };
    img.onload = done; img.onerror = () => { if (sources.get(key) === url) images.delete(key); };
    images.set(key, img); img.src = url;
    if (cottageReadyImg(img)) done();
  };
  const syncCustom = (map) => {
    if (!map || typeof map !== 'object') return;
    for (const [k, v] of Object.entries(map)) {
      if (typeof v === 'string' && v.startsWith('data:')) syncImage(`customref:${k}`, v);
    }
  };
  const getCustom = (slot) => {
    const ref = state.customArt?.[slot];
    if (typeof ref !== 'string' || !ref) return null;
    const img = images.get(`customref:${ref}`) || images.get(`custom:${slot}`);
    return cottageReadyImg(img) ? img : null;
  };
  const getCharImg = (act) => {
    const ref = state.customArt?.characters?.[act];
    const c = (typeof ref === 'string' && ref) ? (images.get(`customref:${ref}`) || null) : null;
    return cottageReadyImg(c) ? c : (images.get(`chibi:${act}`) || null);
  };
  const effectiveMotion = () => state.motion !== false && state.motion !== 'off' && state.motion !== 'reduced' && !(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  const itemLabel = (it) => (state.language === 'en' ? (it.en || it.name || it.id) : (it.name || it.en || it.id));
  const setClass = (node, cls, on) => { if (!node?.classList) return; if (on) node.classList.add(cls); else node.classList.remove(cls); };
  const setHover = (text, clickable = false) => { setClass(canvas, 'is-clickable', !state.editing && clickable); if (text !== lastHover) { lastHover = text; callbacks.onHoverChange?.(text); } };
  const needsLoop = () => {
    if (!supported || disposed || !visible || !effectiveMotion() || (typeof document !== 'undefined' && document.hidden) || typeof requestAnimationFrame !== 'function') return false;
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather), cue = state.expression?.cue || 'none';
    return Boolean(walk || drag || w === 'rain' || w === 'snow' || state.env.lampsOn || state.env.tvOn || cue !== 'none');
  };
  const stepWalk = (dt) => {
    if (!walk || !fishPos) return;
    let move = walk.speed * Math.min(0.1, Math.max(0, dt));
    while (move > 0 && walk.seg < walk.pts.length - 1) {
      const nxt = walk.pts[walk.seg + 1], dx = nxt.x - fishPos.x, dy = nxt.y - fishPos.y, d = Math.hypot(dx, dy);
      if (d <= move) { fishPos.x = nxt.x; fishPos.y = nxt.y; walk.dist += d; move -= d; walk.seg += 1; }
      else { fishPos.x += (dx / d) * move; fishPos.y += (dy / d) * move; walk.dist += move; move = 0; }
    }
    fishPos.h = walk.fromH + (walk.target.h - walk.fromH) * Math.min(1, walk.dist / Math.max(1, walk.total));
    if (walk.seg >= walk.pts.length - 1) { fishPos = { x: walk.target.x, y: walk.target.y, h: walk.target.h }; walk = null; }
  };
  const tick = (ts) => {
    rafId = 0; if (!needsLoop()) return;
    if (!walk && !drag && ts - lastDrawTs < 80) { rafId = requestAnimationFrame(tick); return; }
    const dt = lastTickTs ? (ts - lastTickTs) / 1000 : 0.016; lastTickTs = ts; lastDrawTs = ts;
    if (walk) stepWalk(dt); redraw();
    if (needsLoop()) rafId = requestAnimationFrame(tick);
  };
  const syncLoop = () => {
    if (needsLoop()) { if (!rafId) { lastTickTs = 0; rafId = requestAnimationFrame(tick); } }
    else if (rafId) { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0; }
  };
  const drawItem = (it) => {
    const img = images.get(`furniture:${it.id}`);
    if (cottageReadyImg(img)) sceneCtx.drawImage(img, it.x, it.y, it.width, it.height);
    if (it.id === 'wall-whale-art') {
      const p = getCustom('painting');
      if (p) {
        const ix = it.x + it.width * 0.14, iy = it.y + it.height * 0.16, iw = it.width * 0.72, ih = it.height * 0.68;
        const sc = Math.max(iw / p.naturalWidth, ih / p.naturalHeight), dw = p.naturalWidth * sc, dh = p.naturalHeight * sc;
        sceneCtx.save(); sceneCtx.beginPath(); sceneCtx.rect(ix, iy, iw, ih); sceneCtx.clip();
        sceneCtx.drawImage(p, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh); sceneCtx.restore();
      }
    }
  };
  function redraw() {
    if (!supported || disposed) return;
    const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const timeOfDay = state.env.timeOfDay || 'day', windowWeather = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const hideCtrl = !state.editing && state.env.hideTableController === true, sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
    sceneCtx.clearRect(0, 0, W, H);
    cottageDrawWindowLayer(winCtx, { timeOfDay, windowWeather, sunnyImg: images.get('weather-sunny') || images.get('window-sunny') || null, maskImg: images.get('window-mask') || null, nowSec });
    sceneCtx.drawImage(winCanvas, 0, 0);
    const bg = getCustom('background') || images.get('room-cutout'); if (cottageReadyImg(bg)) sceneCtx.drawImage(bg, 0, 0, W, H);
    for (const it of sorted) if (it.layer === 'wall') drawItem(it);
    for (const it of sorted) if (it.layer === 'rug') drawItem(it);
    const target = cottageResolveFishTarget(state.activity, items), pos = fishPos || { x: target.x, y: target.y, h: target.h };
    const showFish = !state.editing && !state.away, afterId = !walk && typeof target.depth === 'string' && target.depth.startsWith('after:') ? target.depth.slice(6) : null;
    let fishDrawn = !showFish; if (!showFish) lastFishBox = null;
    const drawFish = () => {
      const fImg = walk ? getCharImg('idle') : (getCharImg(state.activity) || getCharImg('idle'));
      const fh = pos.h || target.h || 120, fw = fh * (cottageReadyImg(fImg) ? fImg.naturalWidth / fImg.naturalHeight : 0.72);
      const bob = walk ? Math.abs(Math.sin(walk.dist * 0.08)) * 5 : 0, fx = pos.x - fw / 2, fy = pos.y - fh - bob;
      lastFishBox = { x: fx, y: fy, w: fw, h: fh, topY: fy };
      sceneCtx.save(); sceneCtx.fillStyle = 'rgba(42,32,24,0.22)'; sceneCtx.beginPath();
      sceneCtx.ellipse(pos.x, pos.y - 2, fw * 0.34, Math.max(5, fh * 0.08), 0, 0, Math.PI * 2); sceneCtx.fill(); sceneCtx.restore();
      if (cottageReadyImg(fImg)) sceneCtx.drawImage(fImg, fx, fy, fw, fh);
    };
    for (const it of sorted) {
      if (it.layer !== 'floor') continue;
      if (!fishDrawn && !afterId && it.y + it.height * 0.86 > pos.y) { drawFish(); fishDrawn = true; }
      for (const g of [it, ...cottageLinkedChildren(items, it.id)].sort((a, b) => a.zIndex - b.zIndex)) if (!(hideCtrl && g.id === 'controller')) drawItem(g);
      if (!fishDrawn && afterId === it.id) { drawFish(); fishDrawn = true; }
    }
    if (!fishDrawn) drawFish();
    const fg = getCustom('foreground'); if (cottageReadyImg(fg)) sceneCtx.drawImage(fg, 0, 0, W, H);
    cottageDrawInteriorLighting(sceneCtx, { timeOfDay, lampsOn: Boolean(state.env.lampsOn), tvOn: Boolean(state.env.tvOn), consoleOn: Boolean(state.env.consoleOn), items, nowSec });
    if (showFish) cottageDrawMicroCue(sceneCtx, { cue: state.expression?.cue || 'none', fishX: pos.x, fishTopY: lastFishBox ? lastFishBox.topY : pos.y - pos.h, nowSec });
    if (state.editing) {
      const sel = items.find((it) => it.id === selectedId);
      if (sel) {
        sceneCtx.save(); sceneCtx.strokeStyle = '#0f9d8a'; sceneCtx.lineWidth = 3; sceneCtx.setLineDash([7, 5]); sceneCtx.strokeRect(sel.x - 2, sel.y - 2, sel.width + 4, sel.height + 4);
        sceneCtx.strokeStyle = 'rgba(15,157,138,0.55)'; sceneCtx.lineWidth = 2; sceneCtx.setLineDash([4, 4]);
        for (const c of cottageLinkedChildren(items, selectedId)) sceneCtx.strokeRect(c.x - 1, c.y - 1, c.width + 2, c.height + 2);
        sceneCtx.restore();
      }
    }
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2), tw = Math.round(viewWidth * dpr), th = Math.round(viewHeight * dpr);
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    ctx.clearRect(0, 0, tw, th); ctx.drawImage(sceneCanvas, viewX, viewY, viewWidth, viewHeight, 0, 0, tw, th);
  }
  const maskHit = (m, u, v) => !m || Boolean(m.bits[Math.min(m.h - 1, Math.max(0, Math.floor(v * m.h))) * m.w + Math.min(m.w - 1, Math.max(0, Math.floor(u * m.w)))]);
  const toLogical = (e) => { const r = typeof canvas?.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null; return r?.width && r?.height ? { x: viewX + ((e.clientX - r.left) / r.width) * viewWidth, y: viewY + ((e.clientY - r.top) / r.height) * viewHeight } : null; };
  const hitItem = (pt) => {
    const hideCtrl = !state.editing && state.env.hideTableController === true;
    for (const it of [...items].sort((a, b) => b.zIndex - a.zIndex)) {
      if ((hideCtrl && it.id === 'controller') || pt.x < it.x || pt.x > it.x + it.width || pt.y < it.y || pt.y > it.y + it.height) continue;
      if (maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / Math.max(1, it.width), (pt.y - it.y) / Math.max(1, it.height))) return it;
    }
    return null;
  };
  const hitFish = (pt) => Boolean(!state.editing && !state.away && lastFishBox && pt.x >= lastFishBox.x && pt.x <= lastFishBox.x + lastFishBox.w && pt.y >= lastFishBox.y && pt.y <= lastFishBox.y + lastFishBox.h);
  const hitWindow = (pt) => pt.x >= 280 && pt.x <= 432 && pt.y >= 245 && pt.y <= 405 && maskHit(masks.get('window-mask'), pt.x / W, pt.y / H);
  const evs = [
    ['pointerdown', (e) => { if (!state.editing) return; const pt = toLogical(e), hit = pt ? hitItem(pt) : null; if (!hit) return; selectedId = hit.id; callbacks.onSelectItem?.(hit.id); drag = { id: hit.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, baseItems: items.map((it) => ({ ...it })) }; try { canvas.setPointerCapture?.(e.pointerId); } catch {} e.preventDefault?.(); syncLoop(); redraw(); }],
    ['pointermove', (e) => { const pt = toLogical(e); if (!pt) return; if (drag) { const res = cottageMoveGroup(drag.baseItems, drag.id, pt.x - drag.startX, pt.y - drag.startY); if (res.ok) { items = res.items; callbacks.onLayoutDraftChange?.(items, drag.id); redraw(); } return; } if (state.editing) { const hit = hitItem(pt); setHover(hit ? itemLabel(hit) : '', false); return; } if (hitFish(pt)) setHover(state.language === 'en' ? 'Little Fish' : '小鱼', true); else { const hit = hitItem(pt); if (hit) setHover(itemLabel(hit), true); else if (hitWindow(pt)) setHover(state.language === 'en' ? 'Sea window' : '海景窗', true); else setHover('', false); } }],
    ['pointerup', () => { if (!drag) return; try { canvas.releasePointerCapture?.(drag.pointerId); } catch {} drag = null; syncLoop(); redraw(); }],
    ['pointerleave', () => { if (!drag) setHover('', false); }],
    ['click', (e) => { if (state.editing) return; const pt = toLogical(e); if (!pt) return; if (hitFish(pt)) callbacks.onClickFish?.(state.activity); else { const hit = hitItem(pt); if (hit) callbacks.onClickFurniture?.(hit); else if (hitWindow(pt)) callbacks.onClickWindow?.(); } }],
  ];
  const onVis = () => { syncLoop(); if (visible && !(typeof document !== 'undefined' && document.hidden)) redraw(); };
  if (typeof canvas?.addEventListener === 'function') { for (const [t, fn] of evs) canvas.addEventListener(t, fn); canvas.addEventListener('pointercancel', evs[2][1]); }
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', onVis);
  const applyEdit = (res) => { if (res.ok) { items = res.items; callbacks.onLayoutDraftChange?.(items, selectedId); redraw(); } return res; };
  return {
    supported,
    setAssets(assetMap = {}, customMap) {
      if (assetMap && typeof assetMap === 'object') for (const [k, u] of Object.entries(assetMap)) syncImage(k, u);
      if (customMap && typeof customMap === 'object') syncCustom(customMap);
      redraw();
    },
    update(snapshot = {}) {
      const prevAct = state.activity;
      if (snapshot.editing !== undefined && Boolean(snapshot.editing) !== state.editing) { state.editing = Boolean(snapshot.editing); drag = null; setClass(canvas, 'is-editing', state.editing); }
      if (snapshot.selectedId) selectedId = snapshot.selectedId;
      if (snapshot.away !== undefined) state.away = Boolean(snapshot.away);
      if (snapshot.motion !== undefined) state.motion = snapshot.motion;
      if (snapshot.language) state.language = snapshot.language;
      if (snapshot.environment && typeof snapshot.environment === 'object') state.env = { ...state.env, ...snapshot.environment };
      if (snapshot.expression !== undefined) state.expression = snapshot.expression || {};
      if (snapshot.customArt !== undefined) state.customArt = snapshot.customArt;
      const rawLayout = Array.isArray(snapshot.layout) ? snapshot.layout : snapshot.layout?.items;
      if (!state.editing && rawLayout) items = cottageCloneLayout(rawLayout);
      if (snapshot.activity) state.activity = snapshot.activity;
      const target = cottageResolveFishTarget(state.activity, items), tempo = Number(state.expression?.tempo) || 1;
      if (state.activity !== prevAct && !state.away && !state.editing && effectiveMotion() && hasInitialPos && fishPos && Math.hypot(target.x - fishPos.x, target.y - fishPos.y) >= 2) {
        const pts = cottageBuildWalkPath([fishPos.x, fishPos.y], [target.x, target.y]).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
        let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        walk = { pts, seg: 0, dist: 0, total, fromH: fishPos.h || target.h, target, speed: 185 * tempo };
      } else if (!walk || state.away || state.editing || !effectiveMotion() || !hasInitialPos) { fishPos = { x: target.x, y: target.y, h: target.h }; walk = null; hasInitialPos = true; }
      else { walk.target = target; walk.speed = 185 * tempo; }
      syncLoop(); redraw();
    },
    setEditing(nextEditing, nextSelectedId) {
      state.editing = Boolean(nextEditing); drag = null; if (state.editing) walk = null;
      selectedId = nextSelectedId || selectedId || 'tv-cabinet';
      setClass(canvas, 'is-editing', state.editing); if (state.editing) setHover('', false);
      syncLoop(); redraw(); return cottageStripLayout(items);
    },
    selectItem(id) { selectedId = id || 'tv-cabinet'; redraw(); },
    getDraftLayout() { return cottageStripLayout(items); },
    nudgeSelected(dx, dy) { return applyEdit(cottageMoveGroup(items, selectedId, dx, dy)); },
    scaleSelected(direction) { return applyEdit(cottageScaleGroup(items, selectedId, direction)); },
    moveLayerSelected(direction) { return applyEdit(cottageReorderLayer(items, selectedId, direction)); },
    setVisible(nextVisible) { visible = Boolean(nextVisible); syncLoop(); if (visible) redraw(); },
    redraw,
    dispose() {
      disposed = true; drag = null; walk = null;
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0;
      if (typeof canvas?.removeEventListener === 'function') { for (const [t, fn] of evs) canvas.removeEventListener(t, fn); canvas.removeEventListener('pointercancel', evs[2][1]); }
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('visibilitychange', onVis);
      images.clear(); sources.clear(); masks.clear();
    },
  };
}
