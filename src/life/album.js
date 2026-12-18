import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { decodeCustomImage } from '../cottage/store.js';
import { readStoredJson, writeStoredJson } from '../storage.js';
import { dayIn, hmIn } from '../state.js';
import { addDays, isDateKey } from './time.js';
import { lifeDir, readPlay } from './store.js';
import { actualForDate } from './actual.js';

const photoFile = directory => join(lifeDir(directory), 'album.json');
const photoLimit = 24;
const maxImageLength = 524320;

export function attachPiece(entry, args, linked) {
  if (!['writing', 'souvenir'].includes(args.piece) || typeof args.note !== 'string' || !entry.note
    || args.note.trim().length > 300 || typeof args.activity !== 'string' || args.activity.trim().length > 80) {
    throw new Error('短作请用 activity 写标题，note 放已写的原文（至多 300 字）。纪念品只填实际获得的物名。');
  }
  if (args.piece === 'souvenir' && (!linked || !entry.sourceRef || entry.sourceRef.length > 120
    || entry.note.length > 80 || /[\\/\x00-\x1f]|^(?:候选|计划|未获得|想要|想买|可能|打算|未取得|preview|candidate|planned)/i.test(entry.note))) {
    throw new Error('仅在外出联动开启后，按实际行程回执填写已获纪念品名称与 sourceRef 行程 ID。');
  }
  if (args.piece === 'writing') {
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(args.note)) throw new Error('作品含无效字符。');
    entry.note = args.note.trim().replace(/\r\n?/g, '\n');
  }
  entry.piece = args.piece;
}

export async function playDates(directory, latest, earliest = '') {
  let names;
  try { names = await readdir(lifeDir(directory)); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  return names.filter(name => /^play-\d{4}-\d\d-\d\d\.json$/.test(name))
    .map(name => name.slice(5, 15)).filter(date => date >= earliest && date <= latest && isDateKey(date)).sort().reverse();
}

export function repeatedChoices(days, now, timezone) {
  const today = dayIn(timezone, now);
  const start = addDays(today, -13);
  const choices = new Map();
  for (const day of days) {
    if (!day || day.date < start || day.date > today) continue;
    for (const entry of day.done) {
      if (entry.at > now || dayIn(timezone, entry.at) !== day.date || entry.phase || entry.piece
        || entry.moment?.source === 'local' || !entry.activity || entry.activity.length > 32) continue;
      const title = entry.activity;
      if (!choices.has(title)) choices.set(title, new Set());
      choices.get(title).add(day.date);
    }
  }
  return [...choices].filter(([, dates]) => dates.size >= 3)
    .map(([title, dates]) => ({ title, days: dates.size, date: [...dates].sort().at(-1) }))
    .sort((first, second) => second.days - first.days || second.date.localeCompare(first.date)).slice(0, 2);
}

export async function recentChoices(directory, now, timezone) {
  const today = dayIn(timezone, now);
  const dates = await playDates(directory, today, addDays(today, -13));
  if (dates.length < 3) return [];
  const days = await Promise.all(dates.map(date => readPlay(directory, date)));
  return repeatedChoices(days, now, timezone);
}

async function readPhotos(directory) {
  const record = await readStoredJson(photoFile(directory));
  if (!record) return { version: 1, items: [] };
  if (record.version !== 1 || !Array.isArray(record.items) || record.items.length > photoLimit
    || record.items.some(item => !item || !isDateKey(item.date) || typeof item.sourceId !== 'string'
      || typeof item.dataUrl !== 'string' || item.dataUrl.length > maxImageLength
      || !Number.isSafeInteger(item.at) || decodeCustomImage(item.dataUrl).ref !== item.id)) {
    throw new Error('相片记录损坏，已保留原档。');
  }
  return record;
}

export async function albumPhoto(directory, options, { eaten, now, timezone }) {
  const photos = await readPhotos(directory);
  const { action, id, date, dataUrl, sourceId } = options ?? {};
  if (action === 'remove') {
    const existing = photos.items.find(item => item.id === id && item.sourceId === sourceId && item.date === date);
    if (!existing) throw new Error('相片已变化，请重新打开手账。');
    photos.items = photos.items.filter(item => item !== existing);
  } else if (action === 'add') {
    if (!isDateKey(date) || date > dayIn(timezone, now) || typeof dataUrl !== 'string' || dataUrl.length > maxImageLength) {
      throw new Error('请选择已有经历与合适大小的图片。');
    }
    const { ref } = decodeCustomImage(dataUrl);
    const facts = actualForDate(eaten, await readPlay(directory, date), date, timezone);
    const fact = facts.find(item => item.id === sourceId && item.at <= now);
    if (!fact) throw new Error('找不到对应的实际经历，未添加相片。');
    if (photos.items.some(item => item.id === ref)) throw new Error('已经收好这张相片了。');
    if (photos.items.length >= photoLimit) throw new Error('已经有 24 张相片了，请先移除一张。');
    photos.items.unshift({ date, id: ref, sourceId, at: fact.at, dataUrl });
  } else throw new Error('无效的相片操作。');
  await mkdir(lifeDir(directory), { recursive: true });
  await writeStoredJson(photoFile(directory), photos, { mirrorBackup: action === 'remove' });
}

export async function readAlbum(directory, { now, timezone, eaten, before, linked }) {
  const today = dayIn(timezone, now);
  if (before !== undefined && (!isDateKey(before) || before > today)) throw new Error('请核对日期。');
  const latest = before ? addDays(before, -1) : today;
  const dates = await playDates(directory, latest);
  const items = [];
  const days = [];
  let incomplete = false;
  let photos = [];
  try { photos = (await readPhotos(directory)).items.filter(item => item.date <= latest && item.at <= now); }
  catch { incomplete = true; }
  const page = [...new Set([...dates, ...photos.map(item => item.date)])].sort().reverse();
  for (const date of page.slice(0, 30)) {
    let play;
    try { play = await readPlay(directory, date); }
    catch { incomplete = true; }
    if (play) days.push(play);
    const facts = actualForDate(eaten, play, date, timezone).filter(entry => entry.at <= now);
    for (const entry of facts) {
      const joined = entry.joinedAt && entry.joinedAt <= now && dayIn(timezone, entry.joinedAt) === date;
      if (!joined && !entry.piece) continue;
      if (entry.piece === 'souvenir' && !linked) continue;
      const at = joined ? entry.joinedAt : entry.at;
      items.push({ date, at, hm: hmIn(timezone, at), id: entry.id, kind: entry.piece || 'joined',
        title: entry.piece === 'souvenir' ? entry.note : entry.text,
        detail: entry.piece === 'souvenir' ? entry.text : entry.piece ? entry.note : '' });
    }
    for (const photo of photos.filter(item => item.date === date)) {
      const fact = facts.find(item => item.id === photo.sourceId);
      items.push({ ...photo, hm: hmIn(timezone, photo.at), kind: 'photo', title: fact?.text ?? '', detached: !fact });
    }
  }
  items.sort((first, second) => second.at - first.at);
  return { items, patterns: before ? [] : repeatedChoices(days, now, timezone), incomplete,
    before: page.length > 30 ? page[29] : null };
}
