import { COTTAGE_CANVAS_SPEC, cottageCloneLayout, cottageStripLayout, cottageLinkedChildren, cottageMoveGroup, cottageScaleGroup, cottageReorderLayer, cottageResolveFishTarget, cottageBuildWalkPath, cottageResolveTraceBoxes } from './geometry.js';
import { cottageNormalizeWeather, cottagePageTurnProgress, cottageBreathOffset, cottageDrawWindowLayer, cottageDrawInteriorLighting, cottageDrawMicroCue } from './effects.js';
import { cottageDrawDaylight, cottageDrawCurtain } from './effects.js';
import { cottageBodyFrame, cottageDrawFigure } from './motion.js';

const COTTAGE_RESTING_ACTS = new Set(['reading', 'sleeping', 'idle', 'watching', 'looking_outside']);
const COTTAGE_SEATED_ACTS = new Set(['sleeping', 'watching']);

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

function cottageDrawTrace(g, box, highlighted, opts = {}) {
  const { trace, x, y, w, h } = box, meta = trace.meta || {};
  const pageTurn = Number(opts.pageTurn) || 0;
  g.save();
  g.translate(x + w / 2, y + h / 2); g.scale(w / 32, h / 28);
  if (trace.kind === 'cup') g.globalAlpha = Number.isFinite(meta.opacity) ? Math.max(0, Math.min(1, meta.opacity)) : 1;
  const oval = (cx, cy, rx, ry, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const line = (points, color, width = 1) => {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    points.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
  };
  oval(0, 9, 14, 4, 'rgba(104,70,41,0.20)');
  if (trace.kind === 'note') {
    g.rotate(-0.08);
    g.fillStyle = '#fff2ce'; g.fillRect(-13, -11, 26, 23);
    g.strokeStyle = highlighted ? '#459e96' : '#ceac79'; g.lineWidth = highlighted ? 2 : 0.7; g.strokeRect(-13, -11, 26, 23);
    g.fillStyle = '#e6c79b'; g.fillRect(-6, -13, 12, 5);
    line([[-8, -2], [7, -2]], '#ac9274'); line([[-8, 4], [3, 4]], '#ac9274');
    if (meta.favorite) {
      g.fillStyle = '#dba64b'; g.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 1.8 : 4; const px = 8 + Math.cos(a) * r, py = -6 + Math.sin(a) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
      g.closePath(); g.fill();
    }
  } else if (trace.kind === 'food') {
    const half = meta.parts === 2, left = half ? -10 : -14, width = half ? 20 : 28;
    g.fillStyle = '#e7c49e'; g.fillRect(left, -3, width, 14);
    g.fillStyle = '#fff0d4'; g.fillRect(left - 1, -8, width + 2, 10);
    g.fillStyle = '#d78569'; g.fillRect(-2, -8, 4, 19);
    line([[-1, -6], [-7, -12], [-9, -7], [0, -5], [7, -12], [9, -7], [1, -5]], '#c47764', 1.8);
    if (/蛋糕|甜|草莓|樱桃|cake|dessert/i.test(meta.name || meta.dish || '')) { oval(8, -5, 3, 3.5, '#b95851'); line([[8, -8], [10, -11]], '#779278'); }
  } else if (trace.kind === 'plate') {
    oval(0, 1, 15, 11, '#e3c9a7'); oval(0, -1, 15, 10, '#fff6e4'); oval(0, -1, 11, 7, '#f0dfc5');
    g.fillStyle = '#bd805e'; g.beginPath();
    if (meta.parts === 4) { g.moveTo(-6, 5); g.lineTo(-5, -7); g.lineTo(9, 4); }
    else if (meta.parts === 2) { g.moveTo(-9, 3); g.lineTo(-9, -4); g.lineTo(8, -4); g.lineTo(8, 3); }
    else { g.ellipse(0, -1, 9, 6, 0, 0, Math.PI * 2); }
    g.closePath(); g.fill(); line([[-5, 1], [5, 1]], '#ffe2b6', 2); oval(0, -4, 2.2, 2.2, '#b75c51');
  } else if (trace.kind === 'bookmark') {
    g.rotate(-0.19);
    g.fillStyle = '#487d80'; g.fillRect(-12, -10, 24, 20);
    g.fillStyle = '#fff1d4'; g.fillRect(-10, 4, 22, 4);
    line([[-8, -10], [-8, 5]], '#a4c1aa', 1.6);
    line([[5, 5], [5, 13]], '#dc7955', 3);
  } else if (trace.kind === 'sketch') {
    oval(0, 2, 15, 9, '#b68452'); oval(0, 0, 15, 9, '#ffe0a7');
    oval(-9, -1, 2.8, 2.2, '#6cabb5'); oval(-4, -5, 2.5, 2, '#e7905c');
    oval(3, -5, 2.4, 2, '#c35652'); oval(8, 1, 2.5, 2, '#7da782');
    line([[-8, 11], [9, -10]], '#834739', 2.6);
    line([[8, -9], [12, -13]], '#455978', 3);
  } else if (trace.kind === 'book') {
    g.fillStyle = '#d8ba96'; g.fillRect(-15, -9, 30, 20);
    g.strokeStyle = '#a88766'; g.lineWidth = 0.7; g.strokeRect(-15, -9, 30, 20);
    g.fillStyle = '#fff5df'; g.fillRect(-14, -10, 13, 18); g.fillRect(1, -10, 13, 18);
    line([[0, -10], [0, 10]], '#b09070', 1.1);
    line([[6, -10], [6, meta.resumed ? 13 : 8]], '#c46458', meta.resumed ? 3 : 2);
    line([[-11, -4], [-4, -4]], '#c3ad8d'); line([[-11, 1], [-4, 1]], '#c3ad8d'); line([[-11, 5], [-6, 5]], '#cfb99a');
    line([[3, -4], [11, -4]], '#cdb796'); line([[3, 1], [10, 1]], '#cdb796');
    if (pageTurn > 0) {
      const p = Math.max(0, Math.min(1, pageTurn)), arch = Math.sin(p * Math.PI);
      const tipX = 13 * Math.cos(p * Math.PI), liftY = -arch * 5.2;
      g.fillStyle = `rgba(128,96,68,${(0.18 * arch).toFixed(3)})`;
      g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(tipX * 0.5, -10 + liftY * 0.35, tipX, -10); g.lineTo(tipX, 8); g.lineTo(0, 8); g.closePath(); g.fill();
      g.fillStyle = '#fff9ec'; g.strokeStyle = '#d4bc96'; g.lineWidth = 0.85;
      g.beginPath();
      g.moveTo(0, -10); g.quadraticCurveTo(tipX * 0.5, -10 + liftY, tipX, -9 + liftY * 0.35);
      g.lineTo(tipX, 8 + liftY * 0.35); g.quadraticCurveTo(tipX * 0.5, 8 + liftY, 0, 8);
      g.closePath(); g.fill(); g.stroke();
    }
  } else if (trace.kind === 'cup') {
    oval(0, 9, 15, 4.2, '#ded0b8'); oval(0, 8.5, 11.5, 2.8, '#f6ecd8');
    g.strokeStyle = '#8ab0ae'; g.lineWidth = 3; g.beginPath(); g.ellipse(10, 0, 5, 6, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#dff0ea'; g.fillRect(-11, -8, 20, 16); oval(-1, 7, 10, 4, '#dff0ea');
    g.fillStyle = 'rgba(110,148,144,0.22)'; g.fillRect(3, -7, 6, 15);
    g.fillStyle = 'rgba(255,255,255,0.62)'; g.fillRect(-9, -6, 2.6, 12);
    g.strokeStyle = 'rgba(94,128,126,0.46)'; g.lineWidth = 0.85; g.strokeRect(-11, -8, 20, 16);
    oval(-1, -8, 10, 4, '#fff9ec'); oval(-1, -8, 7.2, 2.3, '#c6976c');
    line([[-5, -8.3], [-1, -9.1], [2, -8.5]], 'rgba(255,246,228,0.52)', 0.9);
  }
  if (highlighted && trace.kind !== 'note') { g.strokeStyle = '#59a69c'; g.lineWidth = 1.4; g.strokeRect(-15, -13, 30, 26); }
  g.restore();
}

function cottageDrawReadingPageHint(g, x, y, pageTurn) {
  if (!(pageTurn > 0)) return;
  const p = Math.max(0, Math.min(1, pageTurn)), arch = Math.sin(p * Math.PI), tipX = 9 * Math.cos(p * Math.PI);
  g.save();
  g.translate(x, y);
  g.globalAlpha = 0.72 * arch;
  g.fillStyle = '#fff8e6'; g.strokeStyle = '#d9be93'; g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(0, -6); g.quadraticCurveTo(tipX * 0.5, -6 - arch * 5, tipX, -5 - arch * 2);
  g.lineTo(tipX, 5 - arch * 2); g.quadraticCurveTo(tipX * 0.5, 5 - arch * 5, 0, 5);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
}

function cottageDrawNightTraceLift(g, box) {
  const { trace, x, y, w, h } = box, meta = trace.meta || {};
  const alpha = trace.kind === 'cup' && Number.isFinite(meta.opacity) ? Math.max(0, Math.min(1, meta.opacity)) : 1;
  if (alpha <= 0.02) return;
  const cx = x + w / 2, cy = y + h / 2, rad = Math.max(w, h) * 0.75;
  g.save();
  g.globalAlpha = alpha;
  const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
  rg.addColorStop(0, 'rgba(255,242,210,0.20)'); rg.addColorStop(1, 'rgba(255,232,188,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,245,222,0.24)'; g.lineWidth = 1; g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
  g.restore();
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
  let lastTraceBoxes = [], lastDrawItems = [], drawSeq = 0, hoverTraceId = '';
  const state = { activity: 'idle', away: false, env: {}, expression: {}, customArt: null, motion: true, editing: false, language: 'zh', traces: [], activeTraceId: '' };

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
      if (typeof v === 'string' && v.startsWith('data:')) {
        syncImage(`customref:${k}`, v);
        if (k === 'background' || k === 'foreground' || k === 'painting') syncImage(`custom:${k}`, v);
      } else if (k === 'characters' && v && typeof v === 'object') {
        for (const [act, url] of Object.entries(v)) {
          if (typeof url === 'string' && url.startsWith('data:')) syncImage(`customchar:${act}`, url);
        }
      }
    }
  };
  const getCustom = (slot) => {
    const ref = state.customArt?.[slot];
    if (typeof ref !== 'string' || !ref) return null;
    const img = images.get(`customref:${ref}`) || images.get(`custom:${slot}`) || images.get(`customref:${slot}`);
    return cottageReadyImg(img) ? img : null;
  };
  const getCharImg = (act) => {
    const ref = state.customArt?.characters?.[act];
    const c = (typeof ref === 'string' && ref) ? (images.get(`customref:${ref}`) || images.get(`customchar:${act}`) || null) : null;
    if (cottageReadyImg(c)) return { img: c, isCustom: true };
    return { img: images.get(`chibi:${act}`) || null, isCustom: false };
  };
  const effectiveMotion = () => state.motion !== false && state.motion !== 'off' && state.motion !== 'reduced' && !(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  const itemLabel = (it) => (state.language === 'en' ? (it.en || it.name || it.id) : (it.name || it.en || it.id));
  const setClass = (node, cls, on) => { if (!node?.classList) return; if (on) node.classList.add(cls); else node.classList.remove(cls); };
  const setHover = (text, clickable = false) => { setClass(canvas, 'is-clickable', !state.editing && clickable); if (text !== lastHover) { lastHover = text; callbacks.onHoverChange?.(text); } };
  const needsLoop = () => {
    if (!supported || disposed || !visible || !effectiveMotion() || (typeof document !== 'undefined' && document.hidden) || typeof requestAnimationFrame !== 'function') return false;
    if (state.editing) return Boolean(drag);
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather), cue = state.expression?.cue || 'none';
    return Boolean(
      walk || drag || w === 'rain' || w === 'snow' || state.env.lampsOn || state.env.tvOn || cue !== 'none'
      || (!state.away && COTTAGE_RESTING_ACTS.has(state.activity))
    );
  };
  const stepWalk = (dt) => {
    if (!walk || !fishPos) return;
    const safeDt = Math.min(0.1, Math.max(0, dt));
    walk.elapsed = (walk.elapsed || 0) + safeDt;
    if (walk.elapsed < 0.27) return;
    if (walk.arrived !== undefined) {
      walk.arrived += safeDt;
      if (walk.arrived >= 0.34) walk = null;
      return;
    }
    const p = walk.dist / Math.max(1, walk.total), settle = Math.max(0.01, walk.settleDur || 0.18);
    const startFactor = walk.elapsed < settle ? 0.22 + 0.78 * (walk.elapsed / settle) : 1;
    let phaseFactor = 1;
    if (p < 0.15) phaseFactor = 0.45 + 0.55 * Math.sin((p / 0.15) * (Math.PI / 2));
    else if (p > 0.80) phaseFactor = 0.30 + 0.70 * Math.cos(((p - 0.80) / 0.20) * (Math.PI / 2));
    let move = walk.speed * Math.max(0.22, Math.min(1, startFactor * phaseFactor)) * safeDt;
    while (move > 0 && walk.seg < walk.pts.length - 1) {
      const nxt = walk.pts[walk.seg + 1], dx = nxt.x - fishPos.x, dy = nxt.y - fishPos.y, d = Math.hypot(dx, dy);
      if (d <= move) { fishPos.x = nxt.x; fishPos.y = nxt.y; walk.dist += d; move -= d; walk.seg += 1; }
      else { fishPos.x += (dx / d) * move; fishPos.y += (dy / d) * move; walk.dist += move; move = 0; }
    }
    fishPos.h = walk.fromH + (walk.target.h - walk.fromH) * Math.min(1, walk.dist / Math.max(1, walk.total));
    if (walk.seg >= walk.pts.length - 1) {
      fishPos = { x: walk.target.x, y: walk.target.y, h: walk.target.h };
      walk.arrived = 0;
    }
  };
  const tick = (ts) => {
    rafId = 0; if (!needsLoop()) return;
    const w = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const fastEnv = w === 'rain' || w === 'snow' || (state.activity === 'reading' && !state.away && cottagePageTurnProgress(ts / 1000, true) > 0);
    const minGap = (walk || drag) ? 0 : (fastEnv ? 50 : 100);
    if (minGap > 0 && lastDrawTs && ts - lastDrawTs < minGap) { rafId = requestAnimationFrame(tick); return; }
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
    if (cottageReadyImg(img)) {
      sceneCtx.drawImage(img, it.x, it.y, it.width, it.height);
      lastDrawItems.push({ ...it, drawIndex: drawSeq++ });
    }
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
    lastTraceBoxes = []; lastDrawItems = []; drawSeq = 0;
    if (!supported || disposed) return;
    const nowSec = effectiveMotion() && !state.editing ? (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 : 1;
    const timeOfDay = state.env.timeOfDay || 'day', windowWeather = cottageNormalizeWeather(state.env.windowWeather ?? state.env.weather);
    const hideCtrl = !state.editing && state.env.hideTableController === true, sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
    const traceBoxes = state.editing ? [] : cottageResolveTraceBoxes(state.traces, items, { hideController: hideCtrl });
    const motionOn = effectiveMotion(), readingTurn = (!state.editing && !state.away && !walk && state.activity === 'reading') ? cottagePageTurnProgress(nowSec, motionOn) : 0;
    const hasBookTrace = traceBoxes.some((b) => b.trace.kind === 'book');
    const drawTraces = id => {
      for (const box of traceBoxes) if (box.drawAfter === id) {
        const pageTurn = box.trace.kind === 'book' ? readingTurn : 0;
        cottageDrawTrace(sceneCtx, box, box.trace.id === hoverTraceId || box.trace.id === state.activeTraceId, { pageTurn });
        lastTraceBoxes.push({ ...box, drawIndex: drawSeq++ });
      }
    };
    sceneCtx.clearRect(0, 0, W, H);
    cottageDrawWindowLayer(winCtx, { timeOfDay, windowWeather, sunnyImg: images.get('weather-sunny') || images.get('window-sunny') || null, maskImg: images.get('window-mask') || null, nowSec });
    sceneCtx.drawImage(winCanvas, 0, 0);
    const bg = getCustom('background') || images.get('room-cutout'); if (cottageReadyImg(bg)) sceneCtx.drawImage(bg, 0, 0, W, H);
    if (!state.editing && !getCustom('background')) {
      cottageDrawDaylight(sceneCtx, { ...state.env, windowWeather, timeOfDay }, nowSec, motionOn && !state.away);
      if (motionOn && !state.away) cottageDrawCurtain(sceneCtx, nowSec, windowWeather);
    }
    for (const it of sorted) if (it.layer === 'wall') { drawItem(it); drawTraces(it.id); }
    drawTraces('window');
    for (const it of sorted) if (it.layer === 'rug') drawItem(it);
    const target = cottageResolveFishTarget(state.activity, items), pos = fishPos || { x: target.x, y: target.y, h: target.h };
    const frame = cottageBodyFrame(state.activity, nowSec, walk, motionOn);
    const depth = walk && walk.elapsed < 0.27 ? cottageResolveFishTarget(walk.previous, items).depth
      : !walk || walk.arrived !== undefined ? target.depth : null;
    const showFish = !state.editing && !state.away, afterId = depth?.startsWith('after:') ? depth.slice(6) : null;
    let fishDrawn = !showFish; if (!showFish) lastFishBox = null;
    const drawFish = () => {
      const primary = getCharImg(frame.pose);
      const resolved = primary.img ? primary : getCharImg('idle');
      const fImg = resolved.img, ready = cottageReadyImg(fImg);
      const fh = pos.h || target.h || 120, natAspect = ready ? fImg.naturalWidth / fImg.naturalHeight : 0.72;
      let drawW = fh * natAspect, drawH = fh, boxW = drawW;
      if (resolved.isCustom && ready) {
        boxW = Math.max(fh * 0.45, Math.min(fh * 1.15, drawW));
        if (drawW > fh * 1.15) { const sc = (fh * 1.15) / drawW; drawW *= sc; drawH *= sc; }
      }
      const tempo = Number(state.expression?.tempo) || 1;
      const breathY = walk ? 0 : cottageBreathOffset(state.activity, nowSec, tempo, motionOn);
      const bob = frame.lift;
      const fx = pos.x - drawW / 2, fy = pos.y - drawH - bob + breathY;
      lastFishBox = { x: pos.x - boxW / 2, y: fy, w: boxW, h: drawH, topY: fy };
      const seated = !walk && COTTAGE_SEATED_ACTS.has(state.activity);
      const shScale = walk ? (1 - (bob / 4.5) * 0.16) : (1 - Math.max(0, -breathY) * 0.02);
      sceneCtx.save(); sceneCtx.fillStyle = seated ? 'rgba(42,32,24,0.18)' : 'rgba(42,32,24,0.22)'; sceneCtx.beginPath();
      sceneCtx.ellipse(pos.x, pos.y - 2, boxW * (seated ? 0.38 : 0.33) * shScale, Math.max(4.5, fh * (seated ? 0.072 : 0.078)) * shScale, 0, 0, Math.PI * 2); sceneCtx.fill(); sceneCtx.restore();
      if (ready) cottageDrawFigure(sceneCtx, fImg, frame, fx, fy, drawW, drawH, resolved.isCustom || !primary.img);
      if (readingTurn > 0 && (!resolved.isCustom || !hasBookTrace)) {
        cottageDrawReadingPageHint(sceneCtx, fx + drawW * 0.35, fy + drawH * 0.72, readingTurn);
      }
    };
    for (const it of sorted) {
      if (it.layer !== 'floor') continue;
      if (!fishDrawn && !afterId && it.y + it.height * 0.86 > pos.y) { drawFish(); fishDrawn = true; }
      for (const g of [it, ...cottageLinkedChildren(items, it.id)].sort((a, b) => a.zIndex - b.zIndex)) if (!(hideCtrl && g.id === 'controller')) drawItem(g);
      drawTraces(it.id);
      if (!fishDrawn && afterId === it.id) { drawFish(); fishDrawn = true; }
    }
    if (!fishDrawn) drawFish();
    const fg = getCustom('foreground'); if (cottageReadyImg(fg)) sceneCtx.drawImage(fg, 0, 0, W, H);
    cottageDrawInteriorLighting(sceneCtx, { timeOfDay, windowWeather, lampsOn: Boolean(state.env.lampsOn), tvOn: Boolean(state.env.tvOn), consoleOn: Boolean(state.env.consoleOn), items, nowSec });
    if (timeOfDay === 'night' && !state.editing && lastTraceBoxes.length) {
      for (const box of lastTraceBoxes) {
        if (!traceOccluder(box, { x: box.x + box.w / 2, y: box.y + box.h / 2 })) cottageDrawNightTraceLift(sceneCtx, box);
      }
    }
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
    const pool = (state.editing || !lastDrawItems.length) ? [...items].sort((a, b) => b.zIndex - a.zIndex) : [...lastDrawItems].reverse();
    for (const it of pool) {
      if ((hideCtrl && it.id === 'controller') || pt.x < it.x || pt.x > it.x + it.width || pt.y < it.y || pt.y > it.y + it.height) continue;
      if (maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / Math.max(1, it.width), (pt.y - it.y) / Math.max(1, it.height))) return it;
    }
    return null;
  };
  const traceOccluder = (box, pt) => [...lastDrawItems].reverse().find(it => it.drawIndex > box.drawIndex
    && pt.x >= it.x && pt.x <= it.x + it.width && pt.y >= it.y && pt.y <= it.y + it.height
    && maskHit(masks.get(`furniture:${it.id}`), (pt.x - it.x) / it.width, (pt.y - it.y) / it.height));
  const hitTrace = pt => {
    if (state.editing) return null;
    for (const box of [...lastTraceBoxes].reverse()) {
      if (pt.x < box.hitX || pt.x > box.hitX + box.hitW || pt.y < box.hitY || pt.y > box.hitY + box.hitH) continue;
      if (!traceOccluder(box, pt)) return box;
    }
    return null;
  };
  const coveredTraceItem = pt => state.editing ? null : lastTraceBoxes.reduce((hit, box) => hit || (
    pt.x >= box.hitX && pt.x <= box.hitX + box.hitW && pt.y >= box.hitY && pt.y <= box.hitY + box.hitH ? traceOccluder(box, pt) : null), null);
  const traceLabel = trace => {
    const en = state.language === 'en', meta = trace.meta || {};
    const places = en ? { fridge: 'fridge', shelf: 'snack shelf', table: 'table', window: 'window' } : { fridge: '冰箱', shelf: '零食柜', table: '餐桌', window: '窗边' };
    if (trace.kind === 'note') return en ? `Open note: ${places[meta.place] || 'cottage'}` : `点开查看：${places[meta.place] || '小屋'}的纸条`;
    const portion = meta.parts === 2 ? (en ? '½ ' : '半份') : meta.parts === 4 ? (en ? '¼ ' : '四分之一份') : '';
    if (trace.kind === 'food') return `${en ? 'Saved food: ' : '留食：'}${portion}${meta.name || trace.label}`;
    if (trace.kind === 'plate') return `${en ? 'On the table: ' : '桌上的菜：'}${portion}${meta.name || trace.label}`;
    return `${en ? 'View journal: ' : '回看：'}${trace.label || ''}`;
  };
  const hoverTrace = trace => { const id = trace?.id || ''; if (id !== hoverTraceId) { hoverTraceId = id; redraw(); } };
  const hitFish = (pt) => Boolean(!state.editing && !state.away && lastFishBox && pt.x >= lastFishBox.x && pt.x <= lastFishBox.x + lastFishBox.w && pt.y >= lastFishBox.y && pt.y <= lastFishBox.y + lastFishBox.h);
  const hitWindow = (pt) => pt.x >= 280 && pt.x <= 432 && pt.y >= 245 && pt.y <= 405 && maskHit(masks.get('window-mask'), pt.x / W, pt.y / H);
  const inspectLabel = (label) => (state.language === 'en' ? `Inspect: ${label}` : `点开查看：${label}`);
  const hitTest = pt => {
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return null;
    const box = hitTrace(pt);
    if (box) return { type: 'trace', trace: box.trace };
    const front = coveredTraceItem(pt);
    if (front) return { type: 'furniture', item: { ...front } };
    if (hitFish(pt)) return null;
    const item = hitItem(pt);
    if (item) return { type: 'furniture', item: { ...item } };
    if (!state.editing && hitWindow(pt)) return { type: 'window' };
    return null;
  };
  const evs = [
    ['pointerdown', (e) => { if (!state.editing) return; const pt = toLogical(e), hit = pt ? hitItem(pt) : null; if (!hit) return; selectedId = hit.id; callbacks.onSelectItem?.(hit.id); drag = { id: hit.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, baseItems: items.map((it) => ({ ...it })) }; try { canvas.setPointerCapture?.(e.pointerId); } catch {} e.preventDefault?.(); syncLoop(); redraw(); }],
    ['pointermove', (event) => {
      const point = toLogical(event);
      if (!point) return;
      if (drag) {
        const moved = cottageMoveGroup(drag.baseItems, drag.id, point.x - drag.startX, point.y - drag.startY);
        if (moved.ok) { items = moved.items; callbacks.onLayoutDraftChange?.(items, drag.id); redraw(); }
        return;
      }
      const hit = hitTest(point);
      if (state.editing) { setHover(hit ? itemLabel(hit.item) : ''); return; }
      hoverTrace(hit?.trace);
      if (hit?.type === 'trace') setHover(traceLabel(hit.trace), true);
      else if (hit?.type === 'furniture') setHover(inspectLabel(itemLabel(hit.item)), true);
      else if (hit?.type === 'window') setHover(inspectLabel(state.language === 'en' ? 'Sea window' : '海景窗'), true);
      else setHover('');
    }],
    ['pointerup', () => { if (!drag) return; try { canvas.releasePointerCapture?.(drag.pointerId); } catch {} drag = null; syncLoop(); redraw(); }],
    ['pointerleave', () => { if (!drag) { hoverTrace(null); setHover('', false); } }],
    ['click', (event) => {
      if (state.editing) return;
      const hit = hitTest(toLogical(event));
      if (hit?.type === 'trace') callbacks.onClickTrace?.(hit.trace);
      else if (hit?.type === 'furniture') callbacks.onClickFurniture?.(hit.item);
      else if (hit?.type === 'window') callbacks.onClickWindow?.();
    }],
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
      if (snapshot.traces !== undefined) { state.traces = Array.isArray(snapshot.traces) ? snapshot.traces : []; if (!state.traces.some(trace => trace.id === hoverTraceId)) { hoverTraceId = ''; setHover('', false); } }
      if (snapshot.activeTraceId !== undefined) state.activeTraceId = snapshot.activeTraceId || '';
      if (snapshot.environment && typeof snapshot.environment === 'object') state.env = { ...state.env, ...snapshot.environment };
      if (snapshot.expression !== undefined) state.expression = snapshot.expression || {};
      if (snapshot.customArt !== undefined) { state.customArt = snapshot.customArt; syncCustom(state.customArt); }
      const rawLayout = Array.isArray(snapshot.layout) ? snapshot.layout : snapshot.layout?.items;
      if (!state.editing && rawLayout) items = cottageCloneLayout(rawLayout);
      if (snapshot.activity) state.activity = snapshot.activity;
      const target = cottageResolveFishTarget(state.activity, items), tempo = Number(state.expression?.tempo) || 1;
      if (state.activity !== prevAct && !state.away && !state.editing && effectiveMotion() && hasInitialPos && fishPos && Math.hypot(target.x - fishPos.x, target.y - fishPos.y) >= 2) {
        const pts = cottageBuildWalkPath([fishPos.x, fishPos.y], [target.x, target.y]).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
        let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        walk = { pts, previous: walk ? 'idle' : prevAct, seg: 0, dist: 0, total, fromH: fishPos.h || target.h, target, speed: 185 * tempo, elapsed: 0, settleDur: 0.18 };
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
    getTraceBoxes() { return [...lastTraceBoxes]; },
    hitTest,
    nudgeSelected(dx, dy) { return applyEdit(cottageMoveGroup(items, selectedId, dx, dy)); },
    scaleSelected(direction) { return applyEdit(cottageScaleGroup(items, selectedId, direction)); },
    moveLayerSelected(direction) { return applyEdit(cottageReorderLayer(items, selectedId, direction)); },
    setVisible(nextVisible) { visible = Boolean(nextVisible); syncLoop(); if (visible) redraw(); },
    isLoopRunning() { return Boolean(rafId); },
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
