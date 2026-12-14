/**
 * 鱼的家（2.5D 分层海边小屋）素材目录、默认布局与空间几何定义。
 *
 * 坐标系固定为 1344×756 完整画布（左上原点，单位 px），显示区裁剪为 (177, 82, 990×663)。
 * 本模块为纯常量与纯校验函数，不读写磁盘、不依赖任何其他 World。
 */

export const COTTAGE_CANVAS = Object.freeze({
  width: 1344,
  height: 756,
  viewX: 177,
  viewY: 82,
  viewWidth: 990,
  viewHeight: 663,
  roomBounds: Object.freeze({ minX: 207, maxX: 1137, minY: 101, maxY: 728 }),
});

/** 家具缩放倍率允许范围（相对默认尺寸）。 */
export const COTTAGE_SCALE_LIMITS = Object.freeze({ min: 0.5, max: 1.7 });

/** 10 种居家活动（与原版 Q 版立绘 1:1 对应）。 */
export const COTTAGE_ACTIVITIES = Object.freeze([
  'idle',
  'looking_outside',
  'reading',
  'gaming',
  'watching',
  'cooking',
  'sleeping',
  'cards',
  'painting',
  'chatting',
]);

export const COTTAGE_ACTIVITY_META = Object.freeze({
  idle: {
    id: 'idle', label: '发呆', en: 'Relaxing', spot: '客厅地板', spotEn: 'Living floor',
    anchor: null, dx: 445, dy: 543, h: 146, depth: 'foot',
    hint: '在暖木地板上慢悠悠地待着。', hintEn: 'Taking a quiet breather on the warm wooden floor.',
  },
  looking_outside: {
    id: 'looking_outside', label: '看海', en: 'By the window', spot: '拱窗边', spotEn: 'Window side',
    anchor: null, dx: 364, dy: 499, h: 134, depth: 'foot',
    hint: '靠在拱窗边，看海风和云朵飘过去。', hintEn: 'Looking out the arched window at the sea and clouds.',
  },
  reading: {
    id: 'reading', label: '读书', en: 'Reading', spot: '书柜旁', spotEn: 'By the bookshelf',
    anchor: 'bookshelf', dx: -0.15, dy: 62, h: 123, depth: 'after:bookshelf',
    hint: '站在书柜旁翻一本喜欢的书。', hintEn: 'Flipping through a book by the bookshelf.',
  },
  gaming: {
    id: 'gaming', label: '打游戏', en: 'Gaming', spot: '奶油地毯', spotEn: 'On the rug',
    anchor: 'rug', dx: -0.097, dy: -33, h: 99, depth: 'foot',
    hint: '盘腿坐在地毯上，握着手柄盯着电视屏幕。', hintEn: 'Sitting on the rug with the gamepad, focused on the screen.',
  },
  watching: {
    id: 'watching', label: '看剧', en: 'Watching TV', spot: '双人沙发', spotEn: 'On the sofa',
    anchor: 'sofa', dx: -0.03, dy: -38, h: 100, depth: 'after:sofa',
    hint: '窝在软软的浅蓝沙发上追剧。', hintEn: 'Curled up on the light-blue sofa watching a show.',
  },
  cooking: {
    id: 'cooking', label: '做饭', en: 'Cooking', spot: '料理台前', spotEn: 'At the kitchenette',
    anchor: 'kitchenette', dx: -0.21, dy: 17, h: 138, depth: 'after:kitchenette',
    hint: '在海边小料理台前准备热乎乎的一餐。', hintEn: 'Cooking something warm at the kitchenette.',
  },
  sleeping: {
    id: 'sleeping', label: '睡觉', en: 'Sleeping', spot: '海边小床', spotEn: 'In bed',
    anchor: 'bed', dx: -0.08, dy: -55, h: 92, depth: 'after:bed',
    hint: '抱着鲸鱼抱枕，在小床上安心睡着了。', hintEn: 'Sound asleep on the bed with the whale cushions.',
  },
  cards: {
    id: 'cards', label: '打牌', en: 'Card game', spot: '圆茶几旁', spotEn: 'By the coffee table',
    anchor: 'coffee-table', dx: -0.58, dy: 14, h: 98, depth: 'foot',
    hint: '坐在地毯和茶几旁，摊开一副小牌。', hintEn: 'Dealing a deck of cards beside the coffee table.',
  },
  painting: {
    id: 'painting', label: '画画', en: 'Painting', spot: '窗边画画角', spotEn: 'Sunny art corner',
    anchor: null, dx: 468, dy: 536, h: 132, depth: 'foot',
    hint: '在窗边洒满光线的空地上调色涂鸦。', hintEn: 'Painting in the sunlit corner near the window.',
  },
  chatting: {
    id: 'chatting', label: '聊天', en: 'Chatting', spot: '客厅中央', spotEn: 'Living area',
    anchor: 'rug', dx: 0.02, dy: 24, h: 118, depth: 'foot',
    hint: '转过身来，笑眯眯地看着主人。', hintEn: 'Facing you with a warm wave and a smile.',
  },
});

/** 16 件独立透明家具与道具（坐标与尺寸取自定稿电视小屋布局）。 */
export const DEFAULT_FURNITURE_ITEMS = Object.freeze([
  { id: 'wall-fairy-lights', name: '灯串', en: 'Fairy lights', layer: 'wall', parent: null, nativeWidth: 608, nativeHeight: 194, x: 466, y: 121, width: 412, height: 91, zIndex: 1, action: null },
  { id: 'wall-whale-art', name: '鲸鱼画', en: 'Whale art', layer: 'wall', parent: null, nativeWidth: 272, nativeHeight: 320, x: 496, y: 203, width: 78, height: 92, zIndex: 2, action: 'painting' },
  { id: 'wall-clock', name: '挂钟', en: 'Wall clock', layer: 'wall', parent: null, nativeWidth: 227, nativeHeight: 254, x: 852, y: 225, width: 56, height: 63, zIndex: 3, action: null },
  { id: 'kitchen-wall-shelf', name: '厨房挂架', en: 'Kitchen rack', layer: 'wall', parent: null, nativeWidth: 329, nativeHeight: 289, x: 983, y: 282, width: 122, height: 107, zIndex: 4, action: 'cooking' },
  { id: 'rug', name: '编织地毯', en: 'Woven rug', layer: 'rug', parent: null, nativeWidth: 568, nativeHeight: 269, x: 625, y: 424, width: 257, height: 122, zIndex: 5, action: 'gaming' },
  { id: 'nightstand', name: '贝壳床头柜', en: 'Shell nightstand', layer: 'floor', parent: null, nativeWidth: 184, nativeHeight: 231, x: 588, y: 285, width: 75, height: 94, zIndex: 6, action: 'sleeping' },
  { id: 'bookshelf', name: '书柜', en: 'Bookshelf', layer: 'floor', parent: null, nativeWidth: 222, nativeHeight: 356, x: 685, y: 201, width: 115, height: 184, zIndex: 7, action: 'reading' },
  { id: 'floor-lamp', name: '落地灯', en: 'Floor lamp', layer: 'floor', parent: null, nativeWidth: 112, nativeHeight: 305, x: 916, y: 300, width: 58, height: 158, zIndex: 8, action: 'reading' },
  { id: 'bed', name: '小床', en: 'Bed', layer: 'floor', parent: null, nativeWidth: 435, nativeHeight: 320, x: 482, y: 295, width: 226, height: 166, zIndex: 9, action: 'sleeping' },
  { id: 'sofa', name: '双人沙发', en: 'Sofa', layer: 'floor', parent: null, nativeWidth: 353, nativeHeight: 271, x: 761, y: 316, width: 181, height: 139, zIndex: 10, action: 'watching' },
  { id: 'kitchenette', name: '料理台', en: 'Kitchenette', layer: 'floor', parent: null, nativeWidth: 396, nativeHeight: 347, x: 946, y: 366, width: 175, height: 153, zIndex: 11, action: 'cooking' },
  { id: 'coffee-table', name: '圆茶几', en: 'Coffee table', layer: 'floor', parent: null, nativeWidth: 293, nativeHeight: 206, x: 777, y: 459, width: 96, height: 67, zIndex: 12, action: 'cards' },
  { id: 'controller', name: '手柄', en: 'Gamepad', layer: 'prop', parent: 'coffee-table', nativeWidth: 312, nativeHeight: 243, x: 808, y: 462, width: 35, height: 27, zIndex: 13, action: 'gaming' },
  { id: 'tv-cabinet', name: '电视柜', en: 'TV cabinet', layer: 'floor', parent: null, nativeWidth: 434, nativeHeight: 337, x: 542, y: 520, width: 184, height: 143, zIndex: 14, action: 'watching' },
  { id: 'television', name: '电视', en: 'Television', layer: 'prop', parent: 'tv-cabinet', nativeWidth: 305, nativeHeight: 356, x: 570, y: 448, width: 102, height: 119, zIndex: 15, action: 'watching' },
  { id: 'game-console', name: '游戏主机', en: 'Game console', layer: 'prop', parent: 'tv-cabinet', nativeWidth: 356, nativeHeight: 250, x: 653, y: 557, width: 40, height: 28, zIndex: 16, action: 'gaming' },
].map((item) => Object.freeze(item)));

export const FURNITURE_BY_ID = Object.freeze(
  Object.fromEntries(DEFAULT_FURNITURE_ITEMS.map((item) => [item.id, item])),
);

export const FURNITURE_IDS = Object.freeze(DEFAULT_FURNITURE_ITEMS.map((item) => item.id));

/** 房间 6 边外轮廓与等距地板菱形边界（用于摆放约束与行走走廊，防止家具漂出房间或穿墙）。 */
export const ROOM_SILHOUETTE_POLYGON = Object.freeze([
  [672, 101],
  [1136, 245],
  [1136, 495],
  [672, 726],
  [208, 495],
  [208, 245],
]);

export const FLOOR_DIAMOND_POLYGON = Object.freeze([
  [672, 326],
  [1124, 494],
  [672, 722],
  [220, 494],
]);

/** 点是否在凸/简单多边形内（含边界容差）。 */
export function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = ((yi > py) !== (yj > py))
      && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * 校验并规整单个家具项（严格按白名单 ID、尺寸范围和房间边界）。
 * 不接受试玩 JSON 里的任意外部路径或未知字段。
 */
export function normalizeFurnitureItem(raw, fallback) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id : '';
  const base = fallback ?? FURNITURE_BY_ID[id];
  if (!base) return null;
  const x = Math.round(Number(raw.x));
  const y = Math.round(Number(raw.y));
  const width = Math.round(Number(raw.width));
  const height = Math.round(Number(raw.height));
  const zIndex = Math.round(Number(raw.zIndex ?? base.zIndex));
  if (![x, y, width, height, zIndex].every(Number.isFinite)) return null;
  const minW = Math.max(16, Math.round(base.width * COTTAGE_SCALE_LIMITS.min));
  const maxW = Math.round(base.width * COTTAGE_SCALE_LIMITS.max);
  const minH = Math.max(12, Math.round(base.height * COTTAGE_SCALE_LIMITS.min));
  const maxH = Math.round(base.height * COTTAGE_SCALE_LIMITS.max);
  if (width < minW || width > maxW || height < minH || height > maxH) return null;
  const { minX, maxX, minY, maxY } = COTTAGE_CANVAS.roomBounds;
  if (x < minX || y < minY || x + width > maxX || y + height > maxY) return null;
  // 校验中心/落脚点位于房间 6 边轮廓内，防止家具被拖进透明外围空白区。
  const footX = x + width * 0.5;
  const footY = base.layer === 'wall' ? y + height * 0.5 : y + height * 0.82;
  if (!pointInPolygon(footX, footY, ROOM_SILHOUETTE_POLYGON)) return null;
  return {
    id: base.id,
    x,
    y,
    width,
    height,
    zIndex: Math.max(1, Math.min(FURNITURE_IDS.length, zIndex)),
  };
}

/** 构造默认 16 件布局（仅存可变布局字段，静态元数据从目录合并）。 */
export function defaultLayoutItems() {
  return DEFAULT_FURNITURE_ITEMS.map(({ id, x, y, width, height, zIndex }) => ({
    id, x, y, width, height, zIndex,
  }));
}

/** 将持久化的精简布局条目与目录静态元数据合并，按 zIndex 排序。 */
export function hydrateLayoutItems(storedItems) {
  const byId = new Map();
  if (Array.isArray(storedItems)) {
    for (const raw of storedItems) {
      const clean = normalizeFurnitureItem(raw);
      if (clean && !byId.has(clean.id)) byId.set(clean.id, clean);
    }
  }
  const merged = DEFAULT_FURNITURE_ITEMS.map((base) => {
    const saved = byId.get(base.id);
    return {
      ...base,
      ...(saved ? { x: saved.x, y: saved.y, width: saved.width, height: saved.height, zIndex: saved.zIndex } : {}),
    };
  });
  merged.sort((a, b) => a.zIndex - b.zIndex || FURNITURE_IDS.indexOf(a.id) - FURNITURE_IDS.indexOf(b.id));
  return merged.map((item, idx) => ({ ...item, zIndex: idx + 1 }));
}

/**
 * 严格校验完整 16 件家具布局提交（拒收不完整、重复、未知 ID 或原始试玩 JSON 壳）。
 * 返回规整后的精简持久化数组；不合法时抛 Error。
 */
export function validateLayoutSubmission(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length !== DEFAULT_FURNITURE_ITEMS.length) {
    throw Object.assign(new Error(`家具布局必须完整包含全部 ${DEFAULT_FURNITURE_ITEMS.length} 件物品。`), { status: 400, code: 'INVALID_LAYOUT' });
  }
  const seen = new Set();
  const out = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw Object.assign(new Error('家具项格式不对。'), { status: 400, code: 'INVALID_LAYOUT' });
    }
    // 明确拒绝直接把试玩 JSON（含 file/nativeWidth 路径字段）原样写入房间布局。
    if ('file' in raw) {
      throw Object.assign(new Error('不能直接把试玩 JSON 写入正式房间布局，请使用导入功能或面板保存。'), { status: 400, code: 'INVALID_LAYOUT' });
    }
    const clean = normalizeFurnitureItem(raw);
    if (!clean) {
      throw Object.assign(new Error(`家具「${String(raw.id ?? '')}」位置、尺寸或边界无效。`), { status: 400, code: 'INVALID_LAYOUT' });
    }
    if (seen.has(clean.id)) {
      throw Object.assign(new Error(`家具「${clean.id}」重复出现。`), { status: 400, code: 'INVALID_LAYOUT' });
    }
    seen.add(clean.id);
    out.push(clean);
  }
  out.sort((a, b) => a.zIndex - b.zIndex || FURNITURE_IDS.indexOf(a.id) - FURNITURE_IDS.indexOf(b.id));
  return out.map((item, idx) => ({ ...item, zIndex: idx + 1 }));
}
