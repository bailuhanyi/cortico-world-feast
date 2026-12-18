export function mealTotals(records, shared, dateOf, firstDay, lastDay, now) {
  const tables = new Map();
  const seen = new Set();
  const unlinked = new Map();
  let bites = 0;
  let together = 0;
  for (const table of Array.isArray(shared) ? shared : []) {
    if (!table?.id || !table.owner?.length || !table.pet?.length || !Number.isSafeInteger(table.at)
      || table.at > now || Math.abs(table.at) > 8_640_000_000_000_000) continue;
    tables.set(table.id, dateOf(table.at));
  }
  const ordered = [];
  for (const entry of Array.isArray(records) ? records : []) {
    const raw = entry?.at;
    const at = typeof raw === 'string' ? Date.parse(raw) : raw;
    if (!Number.isSafeInteger(at) || at > now || Math.abs(at) > 8_640_000_000_000_000) continue;
    ordered.push({ entry, at });
  }
  ordered.sort((left, right) => left.at - right.at);
  let meals = 0;
  for (const { entry, at } of ordered) {
    const id = typeof entry.mealId === 'string' ? entry.mealId.trim() : '';
    const full = entry.bite !== true;
    if (full && id && seen.has(id)) continue;
    if (full && id) seen.add(id);
    const day = (full && id && tables.get(id)) || dateOf(at);
    if (day < firstDay || day > lastDay) continue;
    if (!full) {
      bites++;
    } else if (id) {
      meals++;
      if (tables.has(id)) together++;
    } else if (at - (unlinked.get(day) ?? -Infinity) >= 90 * 60_000) {
      unlinked.set(day, at);
      meals++;
    }
  }
  return { meals, bites, together };
}
