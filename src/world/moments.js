import { isDeepStrictEqual } from 'node:util';
import { addDays, parseClock, zonedNow } from '../life/time.js';
import { readThreads } from '../life/threads.js';
import { readPlay, writePlay } from '../life/store.js';
import { newPlay, recordPlay } from '../life/free.js';
import { playDates, recentChoices } from '../life/album.js';
import { canChoose, chooseMoment, intentionOnly, localPose, momentKey, momentView, personalTime } from '../life/moments.js';
import { isAwayScheduleItem, mapScheduleItemToActivity, scheduleSegmentKey } from '../cottage/activity.js';

export const momentMethods = {
  resetMoments(now) {
    this.lifePulse = { at: now, slot: '', due: 0 };
    this.liveAt = null;
  },

  async resumeMoment(now) {
    const entry = this.play?.done.at(-1);
    if (!this.lifeOn() || this.cfg.enabled === false || !this.stateLoaded || entry?.moment?.source !== 'coo') return;
    const { item } = this.lifeNow(now);
    if (!momentView(this.play, item, now, entry.at)) return;
    const started = zonedNow(this.timezone, entry.at);
    if (started.date !== this.play.date || started.date !== this.lifeToday.date || started.hm < item.start
      || this.state.eaten.some(meal => meal.at >= entry.at)
      || this.state.together?.lastEnd?.at >= entry.at
      || (entry.threadId && !this.meetingState.items.some(thread =>
        thread.id === entry.threadId && thread.status === 'active' && !thread.meeting))
      || await this.momentBlocked(now, item, { resuming: true })) return;
    this.liveAt = entry.at;
  },

  async interruptMoment(now) {
    const play = this.play;
    const entry = play?.done.at(-1);
    const active = this.liveAt;
    this.liveAt = null;
    if (entry?.moment?.source !== 'coo' || entry.at !== active || entry.moment.until <= now) return;
    try {
      if (this.freePendingSave && !await this.flushFreeReminder()) return;
      if (!isDeepStrictEqual(await readPlay(this.dataDir, play.date), play)) throw new Error('活动记录已变动，已保留原档。');
      const next = structuredClone(play);
      next.done.at(-1).moment.interrupted = true;
      await writePlay(this.dataDir, next);
      this.play = next;
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：活动已切换，中断标记未保存', { err: err.message });
    }
  },

  liveMoment(now, item, play = this.play) {
    if (!this.lifeOn() || this.cfg.enabled === false || this.liveAt == null || play?.date !== zonedNow(this.timezone, now).date
      || this.state?.together?.at || this.outingPreview || this.lifePulse?.at > now) return null;
    const moment = momentView(play, item, now, this.liveAt);
    if (moment?.source === 'local' && (!this.freeOn() || play.skipped
      || now - this.lifePulse.at > Math.max(120000, this.tickMs() * 2.5))) return null;
    return moment;
  },

  async linkedProgress(play, threads, now) {
    const pending = new Map(threads.items.filter(thread => thread.status === 'active' && !thread.meeting && thread.createdAt <= now)
      .map(thread => [thread.id, thread]));
    const progress = new Map();
    const knownPose = new Set();
    if (!pending.size) return [];
    const earliest = [...pending.values()].map(thread => thread.sourceDate).sort()[0];
    const past = earliest < play.date ? await playDates(this.dataDir, addDays(play.date, -1), earliest) : [];
    for (const date of [play.date, ...past.slice(0, 60)]) {
      for (const [id, thread] of pending) if (thread.sourceDate > date) pending.delete(id);
      if (!pending.size) break;
      let day = play;
      if (date !== play.date) {
        try { day = await readPlay(this.dataDir, date); }
        catch (err) {
          this.host?.log?.warn?.('鱼的每一天：过往活动读取失败，保留原档', { date, err: err.message });
          continue;
        }
      }
      for (const entry of [...(day?.done ?? [])].reverse()) {
        const thread = pending.get(entry.threadId);
        if (!thread || entry.at < thread.createdAt || entry.at > now || zonedNow(this.timezone, entry.at).date !== date) continue;
        const pose = entry.moment?.pose ?? mapScheduleItemToActivity({ activity: entry.activity }, 'free', { fallback: localPose(entry.activity) });
        if (!progress.has(thread.id)) progress.set(thread.id, {
          thread, date, activity: entry.activity, note: entry.note, startedOnly: Boolean(entry.moment && !entry.phase), pose, phase: entry.phase,
        });
        const last = progress.get(thread.id);
        if (entry.moment && !knownPose.has(thread.id)) {
          if (last.pose === 'idle' || last.activity === entry.activity) last.pose = pose;
          knownPose.add(thread.id);
        }
        if (!last.lastNote && !entry.piece && (!entry.moment || entry.phase) && entry.note) last.lastNote = { date, text: entry.note };
        if (last.lastNote && (knownPose.has(thread.id) || (!last.phase && last.pose !== 'idle'))) pending.delete(thread.id);
      }
    }
    return [...progress.values()];
  },

  async choiceHint(now, play) {
    const active = this.liveMoment(now, this.lifeNow(now).item, play);
    const lines = [];
    if (active) lines.push(`正在${active.activity}，可以继续、换一件事或休息。`);
    try {
      const threads = await readThreads(this.dataDir);
      const records = await this.linkedProgress(play, threads, now);
      const last = records.find(record => record.thread.id === active?.threadId)
        ?? records.find(record => record.date < play.date && record.lastNote) ?? records[0];
      const thread = last?.thread ?? threads.items.find(entry => entry.status === 'active' && !entry.meeting);
      if (thread) {
        lines.push(`可接着做的小事「${thread.text}」 threadId=${thread.id}${last?.lastNote ? `，${last.lastNote.date} 记到「${last.lastNote.text.slice(0, 72)}」` : ''}。`);
      }
      if (!active && !thread) {
        const [pattern] = await recentChoices(this.dataDir, now, this.timezone);
        if (pattern) lines.push(`近两周有${pattern.days}天记过「${pattern.title}」，只是记录，今天随意。`);
      }
      if (this.stateLoaded) {
        const food = this.savedFoodHint(now);
        if (food) lines.push(food);
      }
    } catch (err) {
      this.host?.log?.warn?.('鱼的每一天：未附加小事线索', { err: err.message });
    }
    lines.push('居家开始用 feast_life_start(activity)，真实进展用 feast_life_play，仍在做填 phase=continue。想留到以后可先用 feast_life_thread add，两者都带 threadId。优先用已有工具，无结果不编造，也可以歇着。');
    return lines.join('\n');
  },

  async momentBlocked(now, item, { resuming = false } = {}) {
    if (!this.stateLoaded || !personalTime(item) || isAwayScheduleItem(item, this.lifeToday)
      || this.outingPreview || this.state.together?.at
      || (!resuming && (this.togetherView().invite?.leftMin > 0 || this.servedView()))) return true;
    if (!this.cottageOn()) return false;
    const { tempActivity, damaged } = await this.cottage().snapshot();
    return damaged || Boolean(tempActivity && tempActivity.expiresAt > now
      && (!tempActivity.scheduleKey || tempActivity.scheduleKey === scheduleSegmentKey(this.lifeToday.date, item)));
  },

  async startMoment({ now, item, play, activity, pose, thread, prior, source, nextMeeting }) {
    const local = zonedNow(this.timezone, now);
    const key = momentKey(item);
    const active = this.liveMoment(now, item, play);
    if (active && active.activity === activity && active.threadId === thread?.id) {
      return { text: `已经开始${activity}，没有重复记录。`, unchanged: true };
    }
    const stored = await readPlay(this.dataDir, local.date) ?? newPlay(local.date);
    if (this.freePendingSave || !isDeepStrictEqual(stored, play)) {
      if (!this.freePendingSave) this.play = stored;
      throw new Error('今日活动记录已变动，已保留原记录，请稍后再试。');
    }
    const minutes = pose === 'sleeping' ? 10 + Math.floor(this.random() * 16) : 30 + Math.floor(this.random() * 38);
    const end = Math.min(parseClock(item.end), nextMeeting ?? Infinity);
    const boundary = Math.floor(now / 60000) * 60000 + (end - local.minute) * 60000;
    const until = Math.min(boundary, now + minutes * 60000);
    const moment = { key, source, pose, until, ...(prior ? { fromDate: prior.date } : {}) };
    const next = { ...play, done: [...play.done] };
    recordPlay(next, { nowMs: now, activity, moment, threadId: thread?.id });
    await writePlay(this.dataDir, next);
    this.play = next;
    if (this.freePendingSave === play) this.freePendingSave = null;
    this.liveAt = now;
    this.lifePulse.at = now;
    this.invalidateCalendar(local.date);
    this.notifyToday();
    return { text: `已开始${activity}。只记开始，进展按实际情况用 feast_life_play 记${thread ? '，带同一 threadId' : ''}。` };
  },

  async startChosenMoment(args, now) {
    const activity = typeof args.activity === 'string' ? args.activity.replace(/\s+/g, ' ').trim() : '';
    if (!activity || activity.length > 80 || intentionOnly(activity) || args.destination !== undefined) {
      return { failed: true, text: '请单独填写此刻真正开始的居家 activity（1–80 字）。出行只填 destination。' };
    }
    const { item } = this.lifeNow(now);
    const requested = localPose(activity);
    if (this.cfg.enabled === false || this.lifeToday?.date !== zonedNow(this.timezone, now).date
      || await this.momentBlocked(now, item) || (requested !== 'sleeping' && !personalTime({ activity })) || isAwayScheduleItem({ activity })) {
      return { failed: true, text: '现在没有可切换的居家空档，未记录。已经发生的事可以用 feast_life_play 记。' };
    }
    const play = await this.freePlay(now);
    let thread, prior;
    if (args.threadId !== undefined) {
      thread = await this.activeThread(args.threadId);
      prior = (await this.linkedProgress(play, { items: [thread] }, now))[0];
    }
    const pose = mapScheduleItemToActivity({ activity }, 'free', { fallback: requested });
    return this.startMoment({ now, item, play, activity, pose, thread, prior, source: 'coo' });
  },

  async activeThread(id) {
    const thread = (await readThreads(this.dataDir)).items.find(entry => entry.id === id && entry.status === 'active');
    if (!thread) throw new Error('threadId 必须是仍在进行的小事，先用 feast_life_thread list 查看。');
    if (thread.meeting) throw new Error('共同邀请单独保留，双方确认且真实赴约后再用 feast_life_thread done。');
    return thread;
  },

  async momentTick(now) {
    const pulse = this.lifePulse;
    const local = zonedNow(this.timezone, now);
    const { item } = this.lifeNow(now);
    if (now < pulse.at || now - pulse.at > Math.max(120000, this.tickMs() * 2.5)) {
      const live = this.liveMoment(now, item);
      this.resetMoments(now);
      this.liveAt = live?.at ?? null;
      this.notifyToday();
      return;
    }
    pulse.at = now;
    if (this.liveAt !== null && !this.liveMoment(now, item)) {
      this.liveAt = null;
      this.notifyToday();
    }
    if (!this.freeOn() || this.lifeToday?.date !== local.date || this.freePendingSave
      || !canChoose(this.lifeToday, item, local.minute) || this.outingPreview) {
      pulse.slot = '';
      return;
    }
    const slot = local.date + momentKey(item);
    if (slot !== pulse.slot) {
      pulse.slot = slot;
      pulse.due = now + (2 + Math.floor(this.random() * 4)) * 60000;
      return;
    }
    if (now < pulse.due || this.liveAt !== null) return;
    const play = await this.freePlay(now);
    const recent = play.done.filter(entry => entry.at <= now);
    const last = recent.at(-1);
    const inSlot = recent.filter(entry => entry.moment?.key === momentKey(item));
    if (play.skipped || play.done.length >= 45 || inSlot.length >= 2
      || inSlot.some(entry => entry.moment.source === 'coo') || recent.filter(entry => entry.moment?.source === 'local').length >= 4) {
      pulse.due = Infinity;
      return;
    }
    if (last && (now - last.at < 15 * 60000 || last.moment?.until > now)
      || now - (this.state.eaten.at(-1)?.at ?? 0) < 10 * 60000
      || await this.momentBlocked(now, item)) {
      pulse.due = now + 2 * 60000;
      return;
    }
    const threads = await readThreads(this.dataDir);
    const nextMeeting = threads.items.filter(entry => entry.status === 'active' && entry.meeting?.confirmed
      && entry.meeting.when.startsWith(`${local.date} `)).map(entry => parseClock(entry.meeting.when.slice(11)))
      .filter(minute => minute >= local.minute - 15).sort((first, second) => first - second)[0];
    if (nextMeeting !== undefined && nextMeeting <= local.minute + 12) {
      pulse.due = now + (nextMeeting + 16 - local.minute) * 60000;
      return;
    }
    const previous = await this.linkedProgress(play, threads, now);
    const lastMeal = this.state.eaten.findLast(entry => !entry.bite && entry.at <= now);
    const choice = chooseMoment({ item, previous, recent, minute: local.minute, date: local.date,
      lastMealMinutes: lastMeal ? (now - lastMeal.at) / 60000 : Infinity,
      weather: this.weather?.ok ? this.weather.kind : '', random: this.random });
    if (choice && choice.pose !== inSlot.at(-1)?.moment.pose) {
      await this.startMoment({ now, item, play, ...choice, thread: choice.prior?.thread, source: 'local', nextMeeting });
      pulse.due = now + 72 * 60000;
    } else {
      pulse.due = Infinity;
    }
  },
};
