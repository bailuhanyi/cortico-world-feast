/**
 * 鱼的家内置运行素材按需读取器（仅在 cottageEnabled 开启且面板请求时加载）。
 *
 * 严格白名单映射，绝不接受任意路径；结果按 assetId 进程内缓存，避免重复读盘。
 */
import { readFile } from 'node:fs/promises';
import { COTTAGE_ACTIVITIES, FURNITURE_IDS } from './catalog.js';

const ASSET_ROOT = new URL('../../assets/cottage/', import.meta.url);

const STATIC_MAP = Object.freeze({
  'room-cutout': { rel: 'room-cutout.webp', mime: 'image/webp' },
  'weather-sunny': { rel: 'weather-sunny.webp', mime: 'image/webp' },
  'window-mask': { rel: 'window-mask.png', mime: 'image/png' },
  ...Object.fromEntries(FURNITURE_IDS.map((id) => [
    `furniture:${id}`,
    { rel: `furniture/${id}.webp`, mime: 'image/webp' },
  ])),
  ...Object.fromEntries(COTTAGE_ACTIVITIES.map((id) => [
    `chibi:${id}`,
    { rel: `chibi/chibi-${id}.webp`, mime: 'image/webp' },
  ])),
});

export const COTTAGE_ASSET_IDS = Object.freeze(Object.keys(STATIC_MAP));

const cache = new Map();

/** 清空内存缓存（仅测试用）。 */
export function resetCottageAssetCache() {
  cache.clear();
}

/** 按白名单读取单个素材 Data URL；未命中白名单或缺失返回 null。 */
export async function readCottageAsset(id) {
  const entry = STATIC_MAP[String(id ?? '')];
  if (!entry) return null;
  if (cache.has(id)) return cache.get(id);
  try {
    const bytes = await readFile(new URL(entry.rel, ASSET_ROOT));
    const dataUrl = `data:${entry.mime};base64,${bytes.toString('base64')}`;
    const item = { id, mime: entry.mime, bytes: bytes.length, dataUrl };
    cache.set(id, item);
    return item;
  } catch (err) {
    if (err?.code === 'ENOENT') return null;
    throw err;
  }
}

/**
 * 批量读取素材：未指定 ids 时默认读取「房间+16件家具」基础包（立绘按需增量取），
 * 减少单次 RPC 往返同时避免加载当前用不到的立绘。
 */
export async function readCottageAssets(ids) {
  const list = Array.isArray(ids) && ids.length
    ? [...new Set(ids.map(String))].filter((id) => id in STATIC_MAP).slice(0, 32)
    : ['room-cutout', 'weather-sunny', 'window-mask', ...FURNITURE_IDS.map((id) => `furniture:${id}`)];
  const entries = await Promise.all(list.map(async (id) => [id, await readCottageAsset(id)]));
  const assets = {};
  for (const [id, item] of entries) {
    if (item) assets[id] = item.dataUrl;
  }
  return assets;
}
