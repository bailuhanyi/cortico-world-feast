export const LIFE_PLACE_SOURCES = Object.freeze(['legacy', 'story', 'off']);

/** Resolve an explicit source or infer the one-time migration choice for old configs. */
export function resolvePlaceSource(cfg = {}) {
  const value = cfg?.lifePlaceSource;
  if (LIFE_PLACE_SOURCES.includes(value)) return value;
  if (value !== undefined && value !== null) return 'off';
  if (cfg?.lifeStoryOn === true && cfg?.lifeFreeFunOn !== false) return 'story';
  if (cfg?.lifeFreeFunOn === false && cfg?.lifeFreeMapOn === false) return 'off';
  return 'legacy';
}

/** In legacy mode preserve pre-migration per-hint choices; a fresh legacy
 * choice after an old all-off config restores the legacy default pair. */
export function placeLinks(cfg) {
  const source = resolvePlaceSource(cfg);
  const neither = cfg?.lifeFreeFunOn === false && cfg?.lifeFreeMapOn === false;
  return {
    story: source === 'story',
    fun: source === 'legacy' && (neither || cfg?.lifeFreeFunOn !== false),
    map: source === 'legacy' && (neither || cfg?.lifeFreeMapOn !== false),
  };
}
