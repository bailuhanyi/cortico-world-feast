/** Pure 2.5D seaside cottage geometry, layout constraints, and walk-path helpers. */
export const COTTAGE_CANVAS_SPEC = Object.freeze({
  width: 1344, height: 756, viewX: 177, viewY: 82, viewWidth: 990, viewHeight: 663,
  roomBounds: Object.freeze({ minX: 207, maxX: 1137, minY: 101, maxY: 728 }),
});
export const COTTAGE_SCALE_RANGE = Object.freeze({ min: 0.5, max: 1.7 });
export const COTTAGE_ROOM_POLY = Object.freeze([[672, 101], [1136, 245], [1136, 495], [672, 726], [208, 495], [208, 245]]);

export const COTTAGE_DEFAULT_ITEMS = Object.freeze([
  { id: 'wall-fairy-lights', name: '灯串', en: 'Fairy lights', layer: 'wall', parent: null, x: 466, y: 121, width: 412, height: 91, zIndex: 1, action: null },
  { id: 'wall-whale-art', name: '鲸鱼画', en: 'Whale art', layer: 'wall', parent: null, x: 496, y: 203, width: 78, height: 92, zIndex: 2, action: 'painting' },
  { id: 'wall-clock', name: '挂钟', en: 'Wall clock', layer: 'wall', parent: null, x: 852, y: 225, width: 56, height: 63, zIndex: 3, action: null },
  { id: 'kitchen-wall-shelf', name: '厨房挂架', en: 'Kitchen rack', layer: 'wall', parent: null, x: 983, y: 282, width: 122, height: 107, zIndex: 4, action: 'cooking' },
  { id: 'rug', name: '编织地毯', en: 'Woven rug', layer: 'rug', parent: null, x: 625, y: 424, width: 257, height: 122, zIndex: 5, action: 'gaming' },
  { id: 'nightstand', name: '贝壳床头柜', en: 'Shell nightstand', layer: 'floor', parent: null, x: 588, y: 285, width: 75, height: 94, zIndex: 6, action: 'sleeping' },
  { id: 'bookshelf', name: '书柜', en: 'Bookshelf', layer: 'floor', parent: null, x: 685, y: 201, width: 115, height: 184, zIndex: 7, action: 'reading' },
  { id: 'floor-lamp', name: '落地灯', en: 'Floor lamp', layer: 'floor', parent: null, x: 916, y: 300, width: 58, height: 158, zIndex: 8, action: 'reading' },
  { id: 'bed', name: '小床', en: 'Bed', layer: 'floor', parent: null, x: 482, y: 295, width: 226, height: 166, zIndex: 9, action: 'sleeping' },
  { id: 'sofa', name: '双人沙发', en: 'Sofa', layer: 'floor', parent: null, x: 761, y: 316, width: 181, height: 139, zIndex: 10, action: 'watching' },
  { id: 'kitchenette', name: '料理台', en: 'Kitchenette', layer: 'floor', parent: null, x: 946, y: 366, width: 175, height: 153, zIndex: 11, action: 'cooking' },
  { id: 'coffee-table', name: '圆茶几', en: 'Coffee table', layer: 'floor', parent: null, x: 777, y: 459, width: 96, height: 67, zIndex: 12, action: 'cards' },
  { id: 'controller', name: '手柄', en: 'Gamepad', layer: 'prop', parent: 'coffee-table', x: 808, y: 462, width: 35, height: 27, zIndex: 13, action: 'gaming' },
  { id: 'tv-cabinet', name: '电视柜', en: 'TV cabinet', layer: 'floor', parent: null, x: 542, y: 520, width: 184, height: 143, zIndex: 14, action: 'watching' },
  { id: 'television', name: '电视', en: 'Television', layer: 'prop', parent: 'tv-cabinet', x: 570, y: 448, width: 102, height: 119, zIndex: 15, action: 'watching' },
  { id: 'game-console', name: '游戏主机', en: 'Game console', layer: 'prop', parent: 'tv-cabinet', x: 653, y: 557, width: 40, height: 28, zIndex: 16, action: 'gaming' },
].map((item) => Object.freeze(item)));

const COTTAGE_DEFAULT_MAP = Object.freeze(Object.fromEntries(COTTAGE_DEFAULT_ITEMS.map((item) => [item.id, item])));

export const COTTAGE_ACTIVITY_SPOTS = Object.freeze({
  idle: Object.freeze({ anchor: null, dx: 445, dy: 543, h: 146, depth: 'foot' }),
  looking_outside: Object.freeze({ anchor: null, dx: 364, dy: 499, h: 134, depth: 'foot' }),
  reading: Object.freeze({ anchor: 'bookshelf', dx: -0.15, dy: 62, h: 123, depth: 'after:bookshelf' }),
  gaming: Object.freeze({ anchor: 'rug', dx: -0.097, dy: -33, h: 99, depth: 'foot' }),
  watching: Object.freeze({ anchor: 'sofa', dx: -0.03, dy: -38, h: 100, depth: 'after:sofa' }),
  cooking: Object.freeze({ anchor: 'kitchenette', dx: -0.21, dy: 17, h: 138, depth: 'after:kitchenette' }),
  sleeping: Object.freeze({ anchor: 'bed', dx: -0.08, dy: -55, h: 92, depth: 'after:bed' }),
  cards: Object.freeze({ anchor: 'coffee-table', dx: -0.58, dy: 14, h: 98, depth: 'foot' }),
  painting: Object.freeze({ anchor: null, dx: 468, dy: 536, h: 132, depth: 'foot' }),
  chatting: Object.freeze({ anchor: 'rug', dx: 0.02, dy: 24, h: 118, depth: 'foot' }),
});

const COTTAGE_WALK_HUBS = Object.freeze([[445, 540], [590, 505], [730, 485], [845, 445]]);

function cottageSizeRange(base) {
  return {
    minW: Math.max(16, Math.round(base.width * COTTAGE_SCALE_RANGE.min)), maxW: Math.round(base.width * COTTAGE_SCALE_RANGE.max),
    minH: Math.max(12, Math.round(base.height * COTTAGE_SCALE_RANGE.min)), maxH: Math.round(base.height * COTTAGE_SCALE_RANGE.max),
  };
}

export function cottagePointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi) inside = !inside;
  }
  return inside;
}

export function cottageItemInBounds(item) {
  const base = item && COTTAGE_DEFAULT_MAP[item.id];
  if (!base) return false;
  const { x, y, width, height } = item;
  if (![x, y, width, height].every(Number.isFinite)) return false;
  const { minX, maxX, minY, maxY } = COTTAGE_CANVAS_SPEC.roomBounds;
  if (x < minX || y < minY || x + width > maxX || y + height > maxY) return false;
  const { minW, maxW, minH, maxH } = cottageSizeRange(base);
  if (width < minW || width > maxW || height < minH || height > maxH) return false;
  return cottagePointInPoly(x + width * 0.5, (item.layer ?? base.layer) === 'wall' ? y + height * 0.5 : y + height * 0.82, COTTAGE_ROOM_POLY);
}

export function cottageCloneLayout(items) {
  const byId = new Map();
  if (Array.isArray(items)) for (const raw of items) if (raw && typeof raw === 'object' && COTTAGE_DEFAULT_MAP[raw.id] && !byId.has(raw.id)) byId.set(raw.id, raw);
  const merged = COTTAGE_DEFAULT_ITEMS.map((base, idx) => {
    const src = byId.get(base.id);
    if (!src) return { ...base };
    const cand = {
      ...base, x: Math.round(Number(src.x)), y: Math.round(Number(src.y)), width: Math.round(Number(src.width)), height: Math.round(Number(src.height)),
      zIndex: src.zIndex != null && Number.isFinite(Number(src.zIndex)) ? Math.round(Number(src.zIndex)) : idx + 1,
    };
    return cottageItemInBounds(cand) ? cand : { ...base };
  });
  merged.sort((a, b) => a.zIndex - b.zIndex || COTTAGE_DEFAULT_MAP[a.id].zIndex - COTTAGE_DEFAULT_MAP[b.id].zIndex);
  return merged.map((item, i) => ({ ...item, zIndex: i + 1 }));
}

export function cottageStripLayout(items) {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((it) => {
    if (!COTTAGE_DEFAULT_MAP[it?.id] || seen.has(it.id)) return false;
    seen.add(it.id); return true;
  }).map(({ id, x, y, width, height }, i) => ({
    id, x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height), zIndex: i + 1,
  }));
}

/** Ephemeral scene geometry only; never part of the saved furniture layout. */
export function cottageResolveTraceBoxes(traces, items, opts = {}) {
  const furniture = Array.isArray(items) ? items : [], boxes = [], counts = new Map();
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const ctrl = !opts.hideController && furniture.find(it => it.id === 'controller');
  const obstacle = ctrl ? { x: ctrl.x - 4, y: ctrl.y - 4, w: ctrl.width + 8, h: ctrl.height + 8 } : null;
  const bounds = COTTAGE_CANVAS_SPEC.roomBounds;
  for (const trace of Array.isArray(traces) ? traces : []) {
    if (!trace) continue;
    const anchorId = trace.furnitureId, kind = trace.kind;
    const it = furniture.find(item => item.id === anchorId);
    if (!it && anchorId !== 'window') continue;
    const tableDish = anchorId === 'coffee-table' && (kind === 'plate' || kind === 'food');
    const key = `${anchorId}:${tableDish ? 'plate' : kind}`, index = counts.get(key) || 0;
    counts.set(key, index + 1);
    let rx, ry, vw, vh, baseWidth;
    if (anchorId === 'kitchenette') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.28, 0.40, 28, 26];
      else if (kind === 'food') [rx, ry, vw, vh] = [0.62, 0.34, 34, 30];
      baseWidth = 175;
    } else if (anchorId === 'kitchen-wall-shelf') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.28, 0.56, 26, 24];
      else if (kind === 'food') [rx, ry, vw, vh] = [0.68, 0.50, 30, 26];
      baseWidth = 122;
    } else if (anchorId === 'coffee-table') {
      if (kind === 'note') [rx, ry, vw, vh] = [0.24, 0.54, 26, 24];
      else if (tableDish && index < 3) [rx, ry, vw, vh] = [...[[0.28, 0.28], [0.56, 0.56], [0.74, 0.36]][index], 30, 22];
      else if (kind === 'cup') [rx, ry, vw, vh] = [0.76, 0.54, 20, 22];
      baseWidth = 96;
    } else if (anchorId === 'bookshelf' && (kind === 'book' || kind === 'bookmark')) {
      [rx, ry, vw, vh, baseWidth] = [0.64, 0.78, 30, 22, 115];
    } else if (anchorId === 'window' && kind === 'sketch') {
      [vw, vh] = [38, 29];
    } else if (anchorId === 'window' && kind === 'note') [vw, vh] = [26, 24];
    if (!vw) continue;
    const scale = baseWidth ? Math.max(0.7, Math.min(1.5, it.width / baseWidth)) : 1;
    const w = vw * scale, h = vh * scale;
    let cx = anchorId === 'window' ? 358 : it.x + it.width * rx;
    let cy = anchorId === 'window' ? 390 : it.y + it.height * ry;
    if (kind === 'sketch') { cx = 407; cy = 374; }
    if (anchorId === 'kitchenette' && kind === 'food' && index) cx += Math.ceil(index / 2) * (index % 2 ? -24 : 24) * scale;
    if (anchorId === 'coffee-table') {
      const placed = boxes.filter(box => box.anchorId === anchorId);
      const candidates = [
        [rx, ry], [0.22, 0.52], [0.24, 0.26], [0.76, 0.56], [0.48, 0.60], [0.20, 0.38],
        [0.22, 0.74], [0.52, 0.74], [0.80, 0.74], [0.14, 0.44], [0.86, 0.44],
        [0.22, 0.82], [0.52, 0.82], [0.80, 0.82],
      ]
        .map(([sx, sy]) => ({ x: it.x + it.width * sx - w / 2, y: it.y + it.height * sy - h / 2, w, h }))
        .filter(box => !obstacle || overlap(box, obstacle) === 0);
      // No safe table space: retain the text entry instead of covering the controller.
      if (!candidates.length) continue;
      const score = box => placed.reduce((area, other) => area + overlap(box, other), 0);
      const best = candidates.reduce((a, b) => score(b) < score(a) ? b : a);
      cx = best.x + w / 2; cy = best.y + h / 2;
    }
    const hitW = Math.max(w + 10, 36), hitH = Math.max(h + 10, 36);
    const hitX = Math.max(bounds.minX, Math.min(bounds.maxX, cx - hitW / 2));
    const hitY = Math.max(bounds.minY, Math.min(bounds.maxY, cy - hitH / 2));
    boxes.push({ trace, anchorId, drawAfter: anchorId, x: cx - w / 2, y: cy - h / 2, w, h,
      hitX, hitY, hitW: Math.max(0, Math.min(bounds.maxX, cx + hitW / 2) - hitX),
      hitH: Math.max(0, Math.min(bounds.maxY, cy + hitH / 2) - hitY), zOrder: it?.zIndex ?? 0 });
  }
  return boxes;
}

export function cottageLinkedChildren(items, parentId) {
  return Array.isArray(items) ? items.filter((item) => item.parent === parentId) : [];
}

export function cottageMoveGroup(items, id, dx, dy) {
  const mx = Math.round(dx), my = Math.round(dy);
  if (!items.some((it) => it.id === id)) return { ok: false, items };
  const next = items.map((it) => (it.id === id || it.parent === id ? { ...it, x: Math.round(it.x + mx), y: Math.round(it.y + my) } : { ...it }));
  return next.every((it) => (it.id !== id && it.parent !== id) || cottageItemInBounds(it)) ? { ok: true, items: next } : { ok: false, items };
}

export function cottageScaleGroup(items, id, direction) {
  const dir = direction > 0 ? 1 : direction < 0 ? -1 : 0;
  const p = dir ? items.find((it) => it.id === id) : null;
  const base = p ? COTTAGE_DEFAULT_MAP[id] : null;
  if (!p || !base) return { ok: false, items };
  const { minW, maxW, minH, maxH } = cottageSizeRange(base);
  const newW = Math.max(minW, Math.min(maxW, Math.round(p.width + dir * base.width * 0.05)));
  const newH = Math.max(minH, Math.min(maxH, Math.round((newW * base.height) / base.width)));
  if (newW === p.width && newH === p.height) return { ok: false, items };
  const newX = Math.round(p.x + (p.width - newW) / 2), newY = Math.round(p.y + p.height - newH);
  const ratio = newW / p.width, anchorX = p.x + p.width / 2, anchorY = p.y + p.height;
  const next = items.map((it) => {
    if (it.id === id) return { ...it, x: newX, y: newY, width: newW, height: newH };
    if (it.parent !== id) return { ...it };
    const cb = COTTAGE_DEFAULT_MAP[it.id], r = cottageSizeRange(cb);
    const cw = Math.max(r.minW, Math.min(r.maxW, Math.round(it.width * ratio)));
    const ch = Math.max(r.minH, Math.min(r.maxH, Math.round((cw * cb.height) / cb.width)));
    const cx = anchorX + (it.x + it.width / 2 - anchorX) * ratio, cy = anchorY + (it.y + it.height - anchorY) * ratio;
    return { ...it, x: Math.round(cx - cw / 2), y: Math.round(cy - ch), width: cw, height: ch };
  });
  return next.every((it) => (it.id !== id && it.parent !== id) || cottageItemInBounds(it)) ? { ok: true, items: next } : { ok: false, items };
}

export function cottageReorderLayer(items, id, direction) {
  if (!direction) return { ok: false, items };
  const idx = items.findIndex((it) => it.id === id), swap = idx + (direction > 0 ? 1 : -1);
  if (idx < 0 || swap < 0 || swap >= items.length) return { ok: false, items };
  const next = items.map((it) => ({ ...it }));
  [next[idx], next[swap]] = [next[swap], next[idx]];
  return { ok: true, items: next.map((it, i) => ({ ...it, zIndex: i + 1 })) };
}

export function cottageResolveFishTarget(activity, items) {
  const spot = COTTAGE_ACTIVITY_SPOTS[activity] ?? COTTAGE_ACTIVITY_SPOTS.idle;
  const a = spot.anchor ? ((Array.isArray(items) ? items.find((it) => it.id === spot.anchor) : null) ?? COTTAGE_DEFAULT_MAP[spot.anchor]) : null;
  if (a) {
    const base = COTTAGE_DEFAULT_MAP[spot.anchor];
    const scale = base ? Math.max(0.75, Math.min(1.25, a.height / base.height)) : 1;
    return { x: Math.round(a.x + a.width * (0.5 + spot.dx)), y: Math.round(a.y + a.height + spot.dy), h: Math.round(spot.h * scale), depth: spot.depth, anchorId: spot.anchor };
  }
  return { x: spot.dx, y: spot.dy, h: spot.h, depth: spot.depth, anchorId: spot.anchor };
}

export function cottageBuildWalkPath(fromPt, toPt) {
  const toXY = (p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y });
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const start = toXY(fromPt), end = toXY(toPt);
  if (dist(start, end) < 110) return [start, end];
  const nearest = (pt) => COTTAGE_WALK_HUBS.reduce((best, [hx, hy], i) => {
    const d = Math.hypot(hx - pt.x, hy - pt.y);
    return d < best.d ? { i, d } : best;
  }, { i: 0, d: Infinity }).i;
  const i0 = nearest(start), i1 = nearest(end), step = i0 <= i1 ? 1 : -1, out = [start];
  for (let i = i0; ; i += step) {
    const hub = { x: COTTAGE_WALK_HUBS[i][0], y: COTTAGE_WALK_HUBS[i][1] };
    if (dist(out[out.length - 1], hub) >= 18) out.push(hub);
    if (i === i1) break;
  }
  if (out.length > 1 && dist(out[out.length - 1], end) < 18) out[out.length - 1] = end;
  else out.push(end);
  return out;
}
