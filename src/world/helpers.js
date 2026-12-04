import { fileURLToPath } from 'node:url';

export const ENV_PROMPT = fileURLToPath(new URL('../ENV_PROMPT.md', import.meta.url));
export const msg = (err) => (err instanceof Error ? err.message : String(err));

export const ACTIONS = ['like', 'ok', 'dislike'];

/** 「重新想想」同一份明天的冷却窗口：连点不该连推（她还没回，催第二遍没意义）。 */
export const REWRITE_COOLDOWN_MS = 10 * 60_000;

/** 端来的菜还剩多久（四舍五入到分钟；不到一分钟就说不到一分钟）。 */
export function shelfLifeText(remainMs) {
  const min = Math.round(remainMs / 60_000);
  return min >= 1 ? `还剩约 ${min} 分钟` : '只剩不到一分钟';
}

export function clampInt(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

