export const LIFE_PLACE_SOURCES = Object.freeze(['story', 'off']);

export function resolvePlaceSource(cfg = {}) {
  const value = cfg?.lifePlaceSource;
  if (value === 'story' || value === 'off') return value;
  if (value === 'legacy' || value === undefined || value === null) {
    return cfg?.lifeStoryOn === true ? 'story' : 'off';
  }
  return 'off';
}

export function placeLinks(cfg) {
  const story = resolvePlaceSource(cfg) === 'story';
  return { story, fun: story };
}
