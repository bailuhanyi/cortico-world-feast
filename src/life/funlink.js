/**
 * 「她自己的时间」↔ 娱乐时间（`cortico-world-fun`）的那一行例子。
 */
import { placeLinks } from './places.js';

/**
 * 要拼进「例子」的那一行。
 *
 * 写法照 feast 配置描述里的官方建议（「想让她真用上某个工具，在这里写明」）：
 * 一行里把四个动作串成一句，别写成四条——`lifeFreeMenu` 是「例子」，不是待办清单。
 *
 * **刻意不点名具体场所**：娱乐时间的场所库以后还会加（0.1.0 已从 4 处扩到 12 处），
 * 写死「游乐场 / 海洋馆 / 庙会 / 漫展」的话，每加一处都得回来改这行。
 * 让 `fun_places` 自己去列，这一行就长期有效。
 */
export const FUN_LINE = '- 出门去逛逛：fun_places 看今天能去哪 → 确定现在出发先用 feast_life_start({destination:"地点正名"}) → fun_go 进门 → fun_wander 逛一处 → fun_home 到家后再记这一趟，nowLocation 填「家」';

/**
 * 判断这一行是不是「已经在菜单里了」。
 *
 * 不按整行比：用户可能手改过（比如把「游乐场」补进去、或者把箭头改成「→」以外的写法），
 * 那时整行匹配不上，会再追加一条，菜单里就出现两条几乎一样的。
 * 判据取「提到 fun_go」——那一行只要指向娱乐时间就够了，怎么措辞是用户的自由。
 */
const HAS_FUN_RE = /fun_[a-z]+/;

/**
 * 该不该把那一行加进「例子」里。
 *
 * 两个条件都满足才加：
 *   1. 地点来源允许故事地点提示时；
 *   2. **现有菜单里还没有指向 fun_* 的一行**——用户自己抄过的话就别再叠一条。
 *
 * @param {string} menu 现有菜单（`cfg.lifeFreeMenu` 或 DEFAULTS）
 * @param {object} cfg 配置段（判地点来源）
 * @returns {string} 要追加的一行；不该加就是空串
 */
export function funMenuLine(menu, cfg = {}) {
  if (!placeLinks(cfg).fun) return '';
  if (HAS_FUN_RE.test(typeof menu === 'string' ? menu : '')) return '';
  return FUN_LINE;
}

/**
 * 把那一行接到菜单末尾（没有要加的就不动原样）。
 *
 * 只追加，不改写、不排序、不动用户原有的任何一条——那是用户自己写的话。
 */
export function withFunLine(menu, cfg = {}) {
  const base = typeof menu === 'string' ? menu : '';
  const line = funMenuLine(base, cfg);
  if (!line) return base;
  const head = base.replace(/\s+$/, '');
  // 空菜单时别拼出以换行开头的东西。
  return head ? `${head}\n${line}` : line;
}
