import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { readStoredJson, writeStoredJson } from '../storage.js';
import { lifeDir } from '../life/index.js';
import { PRESETS, comboIdFrom, normalizeCombo } from '../combos.js';
import { dayIn, newState, normalizeState } from '../state.js';
import { rememberCompany, tablePortion, newMealId } from '../household.js';

export const persistenceMethods = {
  stateFile() {
    return join(this.dataDir, 'feast', 'state.json');
  },

  combosFile() {
    return join(this.dataDir, 'feast', 'combos.json');
  },

  lifeDirectory() {
    return lifeDir(this.dataDir);
  },

  async load() {
    const day = dayIn(this.timezone, this.now());
    const raw = await readStoredJson(this.stateFile());
    return raw === null ? newState(day) : normalizeState(raw, day);
  },

  invalidateCalendar(date = null) {
    if (!date) {
      this.calendarCache.clear();
      return;
    }
    this.calendarCache.delete(String(date).slice(0, 7));
  },

  stateDraft() {
    return structuredClone(this.state);
  },

  async save(state = this.state) {
    if (!state || !this.stateLoaded) throw new Error('吃过的记录读取失败，请先恢复后再保存。');
    const file = this.stateFile();
    for (const food of state.home?.foods ?? []) {
      const previous = tablePortion(this.state, food.dish);
      if (previous?.id === food.id && previous.revision === food.revision && !tablePortion(state, food.dish)) food.revision = newMealId();
    }
    rememberCompany(state);
    await mkdir(dirname(file), { recursive: true });
    await writeStoredJson(file, state);
    if (state.together?.at || state.eaten?.at(-1)?.at !== this.state?.eaten?.at(-1)?.at) this.liveAt = null;
    const changed = state.together?.at !== this.state?.together?.at || state.eaten?.at(-1)?.at !== this.state?.eaten?.at(-1)?.at
      || JSON.stringify(state.home) !== JSON.stringify(this.state?.home) || state.served?.at !== this.state?.served?.at;
    // Candidate state becomes visible only after the durable write succeeds.
    this.state = state;
    if (changed) this.notifyToday();
    for (const [month, cached] of this.calendarCache) {
      if (!cached.recordsAvailable || cached.meals !== this.calendarMealKey(state.eaten, month)) {
        this.calendarCache.delete(month);
      }
    }
  },

  async loadCombos() {
    if (Array.isArray(this.combos)) return this.combos;
    const raw = await readStoredJson(this.combosFile(), { allowArray: true });
    const list = Array.isArray(raw?.combos) ? raw.combos : Array.isArray(raw) ? raw : [];
    const out = [];
    const seen = new Set();
    for (const item of list) {
      const c = normalizeCombo(item);
      if (!c) continue;
      // 没有 id 的（手写的）补一个；撞了加序号。
      if (!c.id) c.id = comboIdFrom(c.name, seen);
      if (seen.has(c.id)) c.id = comboIdFrom(`${c.id}-2`, seen);
      seen.add(c.id);
      out.push(c);
    }
    this.combos = out;
    return out;
  },

  async saveCombos(list) {
    const file = this.combosFile();
    await mkdir(dirname(file), { recursive: true });
    await writeStoredJson(file, { combos: list }, { allowArray: true });
    this.combos = list;
  },

  async allCombos() {
    const custom = await this.loadCombos();
    return [...PRESETS.map((c) => ({ ...c, kind: 'preset' })), ...custom];
  },
};
