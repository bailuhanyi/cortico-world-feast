import { el, option, tasteRows, tasteTags, tasteRadar, block, withPlace, line, viewMemory, viewScrollTop, setViewScrollTop, replaceViewIsland, MENU_PAGE, toast } from '../shared.js';
import { rhythmStrip } from '../insights.js';
import { INSIGHT_CSS, VISUAL_CSS } from '../styles.js';
import { svgNode } from '../shared.js';
import { groupMealEntries, mealGroupContent } from '../shared.js';
import { COTTAGE_CSS } from '../cottage/styles.js';
import { createCottageWidget } from '../cottage/widget.js';
export const todayPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const root = ctx.root;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + COTTAGE_CSS;
    root.appendChild(style);

    const navHost = el('div', 'feast-date-navigation'); root.appendChild(navHost);
    const viewStatus = el('div', 'feast-feedback feast-view-status'); viewStatus.tabIndex = -1; viewStatus.setAttribute('role','status'); viewStatus.setAttribute('aria-live','polite'); root.appendChild(viewStatus);
    const cottageHost = el('div', 'feast-cottage-host'); cottageHost.hidden = true; root.appendChild(cottageHost);
    let cottageWidget = null;
    let wrap = el('div', 'feast-today-content'); root.appendChild(wrap);
    wrap.appendChild(el('div','feast-empty',t.loading));
    const memory = await viewMemory(ctx, 'today');
    const browse = memory.browse || {};
    const session = memory.drafts;
    let disposed = false; const alive = () => !disposed && !ctx.signal?.aborted;
    let requestSequence = 0, reviewSequence = 0, calendarSequence = 0;
    let currentReview = null, latestDate = memory.context.date || '', pendingDayData = null;
    let calendarOpen = false, calendarData = null, calendarLoading = false, calendarError = '';
    let lastNavigationSignature='';
    let calendarMonth = validViewDate((browse.month || '') + '-01') ? browse.month : '';
    let staging = false;
    let viewPainted = false;
    const changeDrafts = session.changeDrafts instanceof Map ? session.changeDrafts : new Map(); session.changeDrafts = changeDrafts;
    const positions = browse.positions && typeof browse.positions === 'object' ? {...browse.positions} : {};
    let changeInputDate = '';
    let actionNotice = '', actionBad = false, actionReadPending = false, refreshing = false, actionUncertain = false;
    function notify(text, bad = false) {
      actionNotice = text || ''; actionBad = bad; actionUncertain = false;
      if (alive()) setViewStatus(actionNotice, bad);
    }
    function unconfirmed(err) {
      actionUncertain=true;actionReadPending=true;actionBad=true;actionNotice=t.uiActionUncertain+' '+t.failed(err?.message ?? err);
      setViewStatus(actionNotice,true,()=>refresh());lockActions();
    }
    function lockActions() {
      for (const button of wrap.querySelectorAll('button')) {
        if (!button.classList.contains('feast-timeline-toggle')) button.disabled = true;
      }
    }
    function mark(node, key) { node.setAttribute('data-ux-island',key); return node; }
    function island(container,key) { return [...container.querySelectorAll('[data-ux-island]')].find((node)=>node.getAttribute('data-ux-island')===key) || null; }
    function syncAtmosphere(node) {
      const phase = data?.rhythm?.phase;
      const weather = typeof data?.weather?.kind === 'string' ? data.weather.kind.trim() : '';
      if (['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night', 'lateNight'].includes(phase)) node.setAttribute('data-phase', phase);
      else node.removeAttribute('data-phase');
      if (weather) node.setAttribute('data-weather', weather);
      else node.removeAttribute('data-weather');
    }

    /** 面板数据（list 的整份回执）。 */
    let data = null;
    /** 正在看哪一天；null = 就用服务端给的今天。 */
    let viewing = browse.mode === 'history' && validViewDate(browse.date) ? browse.date : null;
    /** 「请她写明天」正在等回执，按钮别连点。 */
    let asking = false;
    /** 改主意表单里有没有没提交的草稿：有就说明人正在打字，别重画。 */
    let draftNode = null;
    const hasDraft = () => {
      const changeDraft = changeInputs && [changeInputs.startIn, changeInputs.endIn, changeInputs.actIn, changeInputs.categoryIn]
        .some((node) => node.value || node === document.activeElement);
      const threadInput = wrap.querySelector('input.feast-activity');
      return Boolean(changeDraft || threadDraft || presetPreview || (threadInput && threadInput === document.activeElement) || cottageWidget?.isEditing?.());
    };

    /** 改主意表单的三个输入框，点时间线时往里填。 */
    let changeInputs = null;
    let threadDraft = typeof session.threadDraft === 'string' ? session.threadDraft : '';
    let operating = false;
    let todayTimelineOpen = browse.timelineOpen === true;
    let tomorrowTimelineOpen = browse.tomorrowOpen === true;
    let controlsOpen = browse.controlsOpen === true;
    let pastOpen = browse.pastOpen === true;
    let cottageCollapsed = browse.cottageCollapsed === true;
    let presetPreview = null;
    let presetMessage = '';
    let presetBad = false;
    let presetId = ['quiet','daily','lively'].includes(browse.presetId) ? browse.presetId : 'daily';
    const downloadUrls = new Set();
    const dateLabel = (v) => v?.sourceDate ?? v?.date ?? '';

    const sourceLabel = (s) => (s === 'coo' ? t.daySourceCoo
      : s === 'template' ? t.daySourceTemplate
        : s === 'pending' ? t.daySourcePending
          : s === 'manual' ? t.daySourceManual : '');
    // 睡觉判据跟服务端对齐：/睡/ 认不出「回笼觉」「打盹」。

    /** 'HH:MM' → 当天第几分钟；坏值给 null（时间线不该因为一行脏数据整页不画）。 */
    function minuteOf(hm) {
      const m = /^\s*(\d{1,2})\s*[:：]\s*(\d{2})\s*$/.exec(String(hm ?? ''));
      if (!m) return null;
      const h = Number(m[1]);
      const mi = Number(m[2]);
      if (mi > 59 || h > 24 || (h === 24 && mi !== 0)) return null;
      return h * 60 + mi;
    }
    /** 服务端给的 nowMinute 只对「今天」有意义；看往期时不能高亮。 */
    const isToday = () => (viewing ?? data?.date) === data?.date;

    function daylightRibbon(day, now) {
      const host = mark(el('div', 'feast-daylight-host'), 'daylight');
      const segments = [];
      for (const item of Array.isArray(day?.items) ? day.items : []) {
        const start = minuteOf(item?.start), end = minuteOf(item?.end);
        if (start === null || end === null || end <= start) continue;
        const segment = el('span', 'feast-daylight-segment');
        const category = [item.category, item.displayCategory].find((value) => ['sleep', 'work', 'commute', 'meal', 'personal'].includes(value));
        if (category) segment.setAttribute('data-category', category);
        segment.style.left = `${start / 1440 * 100}%`;
        segment.style.width = `${(end - start) / 1440 * 100}%`;
        segment.title = `${item.start}–${item.end} ${typeof item.activity === 'string' ? item.activity : ''}`.trim();
        segments.push(segment);
      }
      if (!segments.length) return host;
      const ribbon = el('div', 'feast-daylight');
      ribbon.setAttribute('role', 'group');
      ribbon.setAttribute('aria-label', t.daylightRibbon);
      const labels = el('div', 'feast-daylight-labels');
      labels.append(el('span', null, '00:00'), el('span', null, '12:00'), el('span', null, '24:00'));
      ribbon.appendChild(labels);
      const track = el('div', 'feast-daylight-track');
      track.append(...segments);
      if (isToday() && !viewing && Number.isFinite(now) && now >= 0 && now < 1440) {
        const cursor = el('span', 'feast-daylight-now');
        const time = `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(Math.floor(now % 60)).padStart(2, '0')}`;
        cursor.style.left = `${now / 1440 * 100}%`;
        cursor.setAttribute('role', 'img');
        cursor.setAttribute('aria-label', `${t.dayNow} · ${time}`);
        cursor.title = `${t.dayNow} · ${time}`;
        track.appendChild(cursor);
      }
      ribbon.appendChild(track);
      host.appendChild(ribbon);
      return host;
    }

    function currentBadge(item, minute) {
      const category = item?.category || item?.displayCategory;
      const hasTime = Number.isFinite(minute) && minute >= 0 && minute < 1440;
      if (!hasTime && !['sleep', 'meal'].includes(category)) return null;
      const kind = category === 'sleep' ? 'moon' : category === 'meal' ? 'cup'
        : minute < 360 || minute >= 1080 ? 'moon' : minute < 660 ? 'sun' : 'cup';
      const badge = svgNode('svg', { class: 'feast-current-badge', viewBox: '0 0 24 24', role: 'img', 'aria-label': t.currentBadge[kind], 'data-kind': kind });
      const title = svgNode('title');
      title.textContent = t.currentBadge[kind];
      badge.appendChild(title);
      const paths = {
        moon: 'M19 15.5A8 8 0 0 1 8.5 5 8 8 0 1 0 19 15.5Z',
        sun: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
        cup: 'M5 9h12v5a6 6 0 0 1-12 0ZM17 10h2a2.5 2.5 0 0 1 0 5h-2M4 21h14M9 3v3M13 2v3',
      };
      badge.appendChild(svgNode('path', { d: paths[kind] }));
      return badge;
    }

    /**
     * 一天的时间线。now 给了就高亮落在 now 上的那一段、并把过去的压暗。
     *
     * `meals` 给了就在对应的段上标出饭点（服务端手上本来就有档位，以前只在顶上写一句话）；
     * `clickable` 为真时点一行会把起止和活动名填进「临时改主意」——以前那儿得手抄时间。
     */
    function timeline(day, now = null, opts = {}) {
      const list = el('div', 'feast-tl');
      const meals = opts.meals ?? [];
      const eatenMin = new Set((opts.eatenAt ?? []).map((at) => {
        // 吃过的那一刻落在哪一档：取档位里最近的、且在她吃之后的。
        const d = new Date(at);
        return d.getHours() * 60 + d.getMinutes();
      }));
      for (const it of day?.items ?? []) {
        const row = el('div', 'feast-tl-row');row.setAttribute('data-start',it.start);row.setAttribute('data-end',it.end);
        const category = ['sleep', 'work', 'commute', 'meal', 'personal'].includes(it.displayCategory) ? it.displayCategory : '';
        if (category) row.setAttribute('data-category', category);
        const dot = el('span', 'feast-tl-dot');
        dot.setAttribute('aria-hidden', 'true');
        row.appendChild(dot);
        row.appendChild(el('span', 'feast-tl-t', `${it.start}–${it.end}`));
        const mid = el('div', 'feast-tl-n');
        const where = it.scene || it.location;
        const activity = el('div', 'feast-tl-a');
        activity.appendChild(document.createTextNode(withPlace(it.activity, where, ctx.language)));
        mid.appendChild(activity);
        // 精简：一行活动名 +（有的话）一行她写的细节；穿着只在她真写了时并进这一行。
        const bits = [];
        if (it.detail) bits.push(it.detail);
        if (it.outfit) bits.push(`${t.outfitLabel} ${it.outfit}`);
        if (bits.length) mid.appendChild(el('div', 'feast-tl-d', bits.join(ctx.language === 'en' ? '; ' : '；')));
        row.appendChild(mid);

        // 饭点标记：这一段时间里落进了哪一档，就在行尾挂一个小标。
        const s0 = minuteOf(it.start);
        const e0 = minuteOf(it.end);
        if (s0 !== null && e0 !== null) {
          for (const hm of meals) {
            const m = minuteOf(hm);
            if (m === null || m < s0 || m >= e0) continue;
            const did = eatenMin.has(m) || eatenMin.has(m + 1) || eatenMin.has(m - 1)
              || eatenMin.has(m + 2) || eatenMin.has(m - 2);
            row.appendChild(el('span', `feast-meal${did ? ' is-done' : ''}`,
              `${did ? '✓ ' : ''}${t.dayMeal} ${hm}`));
          }
        }

        if (now !== null) {
          const s = minuteOf(it.start);
          const e = minuteOf(it.end);
          if (s !== null && e !== null) {
            if (s <= now && now < e) row.classList.add('is-now');
            else if (e <= now) row.classList.add('is-past');
          }
        }
        if (opts.clickable && it.start && it.end) {
          row.classList.add('is-click');
          row.title = t.dayClickHint;
          row.tabIndex = 0;
          row.setAttribute('role', 'button');
          row.setAttribute('aria-label', `${t.dayChange}: ${it.start}–${it.end} ${it.activity ?? ''}`);
          row.onclick = () => fillChange(it);
          row.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fillChange(it); }
          });
        }
        list.appendChild(row);
      }
      return list;
    }

    /** 点时间线某一段：把起止和活动名填进「临时改主意」，并滚过去。 */
    function fillChange(it) {
      if (!changeInputs) return;
      const { startIn, endIn, actIn } = changeInputs;
      startIn.value = String(it.start ?? '');
      endIn.value = String(it.end ?? '');
      actIn.value = String(it.activity ?? '');
      if (changeInputs.categoryIn) changeInputs.categoryIn.value = String(it.category ?? '');
      draftNode = actIn;
      draftNode.value = actIn.value; // 有草稿就别让走表重画把人打断
      notify(t.dayChangePicked(it.start, it.end, it.activity));
      controlsOpen = true; const controls = wrap.querySelector('.feast-management'); if (controls) controls.open = true;
      const box = changeInputs.box;
      if (box?.scrollIntoView) {
        try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* 老宿主没有就算了 */ }
      }
      try { actIn.focus(); } catch { /* 同上 */ }
    }

    /** 一天的头：日期、日型、她写的标题与心情、来源。 */
    function dayHead(day, label) {
      const head = el('div', 'feast-day');
      if (label) head.appendChild(el('h3', 'feast-block-t', label));
      head.appendChild(el('span', 'feast-dim', day?.dayType?.name ?? ''));
      if (day?.title) head.appendChild(el('span', null, `——${day.title}`));
      if (day?.mood) head.appendChild(el('span', 'feast-dim', t.todayMood(day.mood)));
      const src = sourceLabel(day?.source);
      if (src) head.appendChild(el('span', 'feast-flag', src));
      if (day?.changes?.length) head.appendChild(el('span', 'feast-flag', t.dayChanges(day.changes.length)));
      return head;
    }

    /** Persistent work-policy switch plus the existing, date-scoped preview/undo controls. */
    let workPreview = null;
    let workPreviewDate = null;
    let workDailyOpen = browse.workDailyOpen === true;
    async function setWork(on, button, revision = null) {
      if(operating || actionReadPending)return;
      button.disabled = true; operating = true;lockActions();
      try {
        const r = await ctx.invoke('work', [{ date: data.date, work: on, ...(revision ? { revision } : {}) }]);
        if (r?.ok === false) { notify(r.message ?? t.sayNo, true); workPreview = null; workPreviewDate = null; }
        else { workPreview = null; workPreviewDate = null; notify(r?.message ?? t.sayOk); await refresh({saved:true}); }
      } catch (err) { workPreview = null; workPreviewDate = null; unconfirmed(err); }
      finally { operating = false; render(); }
    }
    async function previewWork(button) {
      if (workPreview) return;
      button.disabled = true; operating = true;
      try {
        const r = await ctx.invoke('work', [{ date: data.date, work: false, action: 'preview' }]);
        if (r?.ok === false) throw new Error(r.message ?? t.sayNo);
        workPreview = r; workPreviewDate = data.date;
      } catch (err) { notify(t.failed(err?.message ?? err), true); }
      finally { operating = false; render(); }
    }
    async function setWorkScheduling(enabled, button) {
      if (operating || actionReadPending || data.workSchedulingError || typeof data.workSchedulingEnabled !== 'boolean') return;
      button.disabled = true; operating = true;
      try {
        const r = await ctx.invoke('workPolicy', [{ enabled }]);
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else notify(r?.message ?? t.sayOk);
        await refresh({saved:!actionBad});
      } catch (err) {
        unconfirmed(err);
        await refresh({saved:false});
      } finally { operating = false; render(); }
    }

    function workSection() {
      if (!data?.enabled) return el('div');
      const box = mark(el('div', 'feast-block'),'work');
      box.appendChild(el('h2', 'feast-block-t', t.workTitle));

      const scheduleError = Boolean(data.workSchedulingError) || typeof data.workSchedulingEnabled !== 'boolean';
      const policyRow = el('div', 'feast-act');
      const onBtn = el('button', data.workSchedulingEnabled === true ? 'feast-btn-primary' : null, t.workOn);
      const offBtn = el('button', data.workSchedulingEnabled === false ? 'feast-btn-primary' : null, t.workOff);
      onBtn.disabled = operating || scheduleError || data.workSchedulingEnabled === true;
      offBtn.disabled = operating || scheduleError || data.workSchedulingEnabled === false;
      onBtn.onclick = () => void setWorkScheduling(true, onBtn);
      offBtn.onclick = () => void setWorkScheduling(false, offBtn);
      policyRow.appendChild(onBtn); policyRow.appendChild(offBtn);
      box.appendChild(policyRow);
      const statusText = scheduleError ? t.workPolicyError
        : data.workSchedulingEnabled ? t.workPolicyEnabled : t.workPolicyDisabled;
      box.appendChild(el('div', scheduleError ? 'feast-note is-bad' : 'feast-note', statusText));
      box.appendChild(el('div', 'feast-note', t.workPolicyHint));

      const daily = el('details', 'feast-work-daily');
      daily.open = Boolean(workDailyOpen || workPreview);
      daily.addEventListener('toggle', () => { if(staging||!root.contains(daily))return;workDailyOpen=daily.open;rememberView(); });
      const dailySummary = el('summary', null, t.workDailyTitle);
      daily.appendChild(dailySummary);
      if (!scheduleError && data.workSchedulingEnabled === false && data.retainedWork?.today) {
        const notice = el('div', 'feast-act feast-work-retained');
        notice.appendChild(el('span', null, t.todayWorkRetained));
        const adjust = el('button', null, t.todayWorkAdjust);
        adjust.onclick = () => {
          daily.open = workDailyOpen = true;
          dailySummary.focus();
        };
        notice.appendChild(adjust);
        box.appendChild(notice);
      }
      const day = data.today;
      const ready = Boolean(day?.items?.length) && day.source !== 'pending';
      if (!ready) {
        daily.appendChild(el('div', 'feast-empty', t.workNone));
      } else {
        const row = el('div', 'feast-act');
        const todayOn = el('button', data.work ? 'feast-btn-primary' : null, t.workTodayOn);
        const todayOff = el('button', !data.work ? 'feast-btn-primary' : null, t.workTodayOff);
        todayOn.disabled = operating || scheduleError || data.workSchedulingEnabled === false || data.work === true;
        todayOff.disabled = operating || scheduleError || (data.work === false && !data.workConflicts?.length);
        todayOn.onclick = () => void setWork(true, todayOn);
        todayOff.onclick = () => void previewWork(todayOff);
        row.appendChild(todayOn); row.appendChild(todayOff);
        daily.appendChild(row);
        daily.appendChild(el('div', 'feast-note', t.workHint));
        if (data.workConflicts?.length) daily.appendChild(el('div', 'feast-note', t.workConflictNote(data.workConflicts.length)));
        if (data.workUndoAvailable) {
          const undo = el('button', 'feast-btn', t.workUndo);
          undo.disabled = operating || data.workSchedulingEnabled === false || scheduleError;
          undo.onclick = async () => {
            undo.disabled = true;
            try {
              const r = await ctx.invoke('work', [{ date: data.date, action: 'undo' }]);
              notify(r?.message ?? t.sayOk, r?.ok === false);
              await refresh({saved:!actionBad});
            } catch (err) { notify(t.failed(err?.message ?? err), true); undo.disabled = false; }
          };
          daily.appendChild(undo);
        }
      }

      if (workPreview) {
        const panel = el('div', 'feast-work-preview');
        panel.appendChild(el('b', null, t.workPreviewTitle));
        const compare = el('div', 'feast-work-compare');
        const affected = workPreview.affected ?? [];
        const personalAfter = affected.map((item) => ({ ...item, activity: t.personalActivity, location: t.homeLabel, scene: '' }));
        for (const [label, items, showLocation] of [[t.workBefore, affected, true], [t.workAfter, personalAfter, false]]) {
          const side = el('div', 'feast-work-side'); side.appendChild(el('b', null, label));
          const ul = el('ul');
          if (!items.length) ul.appendChild(el('li', null, t.workNoChanges));
          for (const item of items) ul.appendChild(el('li', null, `${item.start}–${item.end} ${item.activity ?? ''}${showLocation && item.location ? `（${item.location}）` : ''}${!showLocation ? `（${t.homeLabel}）` : ''}`));
          side.appendChild(ul); compare.appendChild(side);
        }
        panel.appendChild(compare);
        const actions = el('div', 'feast-work-actions');
        const cancel = el('button', null, t.workPreviewCancel); cancel.onclick = () => { workPreview = null; workPreviewDate = null; render(); };
        const confirm = el('button', 'feast-btn-primary', t.workPreviewConfirm);
        confirm.disabled = operating;
        confirm.onclick = () => {
          if (!workPreview?.revision) { workPreview = null; notify(t.workPreviewStale, true); render(); return; }
          void setWork(false, confirm, workPreview.revision);
        };
        actions.appendChild(cancel); actions.appendChild(confirm); panel.appendChild(actions); daily.appendChild(panel);
      }
      box.appendChild(daily);

      // Meal times are informational and remain visible outside the collapsed day-only editor.
      const slots = data.mealSlots ?? [];
      if (slots.length) {
        const line = el('div', 'feast-day');
        line.appendChild(el('span', 'feast-flag', data.mealSlotsByHer ? t.mealByHer : t.mealByConfig));
        line.appendChild(el('span', 'feast-dim',
          data.mealSlotsByHer ? t.mealHerSlots(slots.join('、')) : t.mealDefaultSlots(slots.join('、'))));
        box.appendChild(line);
      }
      return box;
    }

    function nowStrip() {
      const box = el('div', 'feast-strip');
      box.appendChild(el('b', null, t.dayNow));
      const it = data?.nowItem;
      if (!data?.enabled) {
        box.appendChild(el('span', 'feast-dim', t.dayOff));
        return box;
      }
      if (!it) {
        box.appendChild(el('span', 'feast-dim', t.dayNothingNow));
      } else if (data?.nowKind === 'asleep') {
        box.appendChild(el('span', null, t.daySleeping));
        box.appendChild(el('span', 'feast-dim', `${it.start}–${it.end}`));
      } else {
        const where = it.scene || it.location;
        box.appendChild(el('span', null, `${it.activity}${where ? `（${where}）` : ''}`));
        box.appendChild(el('span', 'feast-dim', `${it.start}–${it.end}`));
      }
      if (data?.nowHm) box.appendChild(el('span', 'feast-left', t.dayNowAt(data.nowHm)));
      return box;
    }

    /** 一句话的空日程说明，别让面板只剩一片白。 */
    function emptyDay(text) {
      const list = el('div', 'feast-list');
      list.appendChild(el('div', 'feast-empty', text));
      return list;
    }

    function daySection(label, day, now, opts = {}) {
      const box = el('div');
      box.appendChild(dayHead(day, label));
      box.appendChild(day?.items?.length ? timeline(day, now, opts) : emptyDay(t.dayNoDay));
      return box;
    }

    /** 临时改主意的表单：起止时间 + 做什么。点时间线会自动填进来。 */
    function changeForm(date) {
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.dayChange));
      const form = el('div', 'feast-form');
      const startIn = el('input', 'feast-time');
      startIn.placeholder = '20:00'; startIn.setAttribute('aria-label', t.todayStartLabel);
      startIn.value = '';
      const endIn = el('input', 'feast-time');
      endIn.placeholder = '21:30'; endIn.setAttribute('aria-label', t.todayEndLabel);
      endIn.value = '';
      const actIn = el('input', 'feast-activity');
      actIn.placeholder = t.dayChangePh; actIn.setAttribute('aria-label', t.todayActivityLabel);
      actIn.value = '';
      const categoryIn = el('select');
      categoryIn.setAttribute('aria-label', t.todayCategoryLabel);
      categoryIn.addEventListener('change', () => { draftNode = categoryIn; });
      categoryIn.appendChild(option(t.todayCategoryAuto, ''));
      for (const key of ['sleep', 'work', 'commute', 'meal', 'personal']) categoryIn.appendChild(option(t.todayCategory[key], key));
      categoryIn.value = '';
      actIn.addEventListener('input', () => { draftNode = actIn; });
      startIn.addEventListener('input', () => { draftNode = startIn; });
      endIn.addEventListener('input', () => { draftNode = endIn; });
      draftNode = actIn;
      changeInputs = { box, startIn, endIn, actIn, categoryIn }; changeInputDate = date;
      const go = el('button', 'feast-btn-primary', t.dayChangeGo);
      form.appendChild(startIn);
      form.appendChild(el('span', 'feast-dim', '–'));
      form.appendChild(endIn);
      form.appendChild(actIn);
      form.appendChild(categoryIn);
      form.appendChild(go);
      box.appendChild(form);
      box.appendChild(el('div', 'feast-note', t.dayChangeHint));

      go.onclick = async () => {
        const start = String(startIn.value ?? '').trim();
        const end = String(endIn.value ?? '').trim();
        const activity = String(actIn.value ?? '').trim();
        if (operating || actionReadPending) return;
        operating = true; go.disabled = true;
        try {
          const r = await ctx.invoke('adjust', [{ date, start, end, activity, category: categoryIn.value }]);
          if (r?.ok) {
            notify(r.message ?? t.sayOk);
            await refresh({saved:!actionBad});
          } else {
            notify(r?.message ?? t.sayNo, true);
            go.disabled = false;
          }
        } catch (err) {
          unconfirmed(err);
          go.disabled = false;
        } finally { operating = false; if (alive()) { render(); } }
      };
      return box;
    }

    /** 她自己的时间：今天记了几件、下一档几点、她刚做了什么。 */
    function freeSection() {
      const f = data?.free;
      if (!f) return null;
      const manualAvailable = f.manualAvailable ?? f.enabled;
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.freeTitle));

      const head = el('div', 'feast-day');
      if (!f.enabled) {
        head.appendChild(el('span', 'feast-dim', t.freeOff));
      } else if (f.skipped) {
        head.appendChild(el('span', 'feast-dim', t.freeSkipped));
      } else {
        head.appendChild(el('b', null, t.freeDone(f.done.length)));
        if (f.next) head.appendChild(el('span', 'feast-left', f.next === '没排档' || !f.slots.length ? t.freeNone : t.freeNext(f.next)));
      }
      box.appendChild(head);

      if (f.done.length) {
        const list = el('div', 'feast-list');
        for (const d of f.done) {
          const row = el('div', 'feast-item');
          // 时刻只写本地 HH:MM：服务端给的是毫秒，面板自己截。
          const when = new Date(d.at);
          const hh = String(when.getHours()).padStart(2, '0');
          const mm = String(when.getMinutes()).padStart(2, '0');
          row.appendChild(el('span', 'feast-item-t', `${hh}:${mm}`));
          row.appendChild(el('span', 'feast-item-n', `${d.activity}${d.note ? `——${d.note}` : ''}`));
          list.appendChild(row);
        }
        box.appendChild(list);
      } else if (f.enabled && !f.skipped) {
        box.appendChild(el('div', 'feast-empty', t.freeNotYet));
      }

      // 到点了、但日程说她被占着所以没叫的那几档。不写出来，面板上就只剩「今天没有了」，
      // 用户以为功能坏了（0.7.1 就是这样，实测她一天 13 段里 11 段都被判成"不算"）。
      // 0.8.0：忙时叫不叫由「忙着的时候也叫」决定，所以这栏现在是唯一会出现的沉默。
      if (f.skippedSlots?.length) {
        const list = el('div', 'feast-list');
        for (const s of f.skippedSlots) {
          const row = el('div', 'feast-item');
          row.appendChild(el('span', 'feast-item-t', s.slot));
          row.appendChild(el('span', 'feast-item-n', t.freeSkippedSlot(s.doing)));
          list.appendChild(row);
        }
        box.appendChild(list);
        if (!f.busyCall) box.appendChild(el('div', 'feast-note', t.freeSkippedHint));
      }
      // 面板上替她开口：0.7.1 只有一个「今天不叫了」是工具，主人点不到。
      if (manualAvailable || (f.enabled && !f.skipped)) {
        const acts = el('div', 'feast-act');
        if (manualAvailable) {
          const start = el('button', null, t.freeStart);
          start.onclick = async () => {
            if(operating || actionReadPending)return;operating=true;lockActions();
            start.disabled = true;
            try {
              const r = await ctx.invoke('freeStart', []);
              if (r?.ok) notify(r.message ?? t.freeStartDone);
              else notify(r?.message ?? t.sayNo, true);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating=false;start.disabled = false;
              await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(start);
        }
        if (f.enabled && !f.skipped) {
          const skip = el('button', null, t.freeSkipToday);
          skip.onclick = async () => {
            if(operating || actionReadPending)return;operating=true;lockActions();
            skip.disabled = true;
            try {
              const r = await ctx.invoke('freeSkip', []);
              if (r?.ok) notify(r.message ?? t.freeSkipDone);
              else notify(r?.message ?? t.sayNo, true);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating=false;await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(skip);
        }
        box.appendChild(acts);
      }

      box.appendChild(el('div', 'feast-note', t.freeHint));
      return box;
    }

    function storageSection() {
      const issues = data?.storageIssues ?? [];
      if (!issues.length) return null;
      const box = el('div', 'feast-block');
      box.appendChild(el('h2', 'feast-block-t', t.todayStorage));
      for (const issue of issues) {
        const row = el('div', 'feast-item');
        row.appendChild(el('span', 'feast-item-n', `${issue.label}: ${issue.message}`));
        const reload = el('button', null, t.todayReload);
        reload.disabled = operating;
        reload.onclick = () => void recovery(issue, 'reload');
        row.appendChild(reload);
        if (issue.backupAvailable) {
          const restore = el('button', null, t.todayRestore);
          restore.disabled = operating;
          restore.onclick = () => { if (window.confirm(t.todayRestoreConfirm(issue.label))) void recovery(issue, 'restore'); };
          row.appendChild(restore);
        }
        box.appendChild(row);
      }
      return box;
    }

    async function recovery(issue, action) {
      if (operating || actionReadPending) return;
      operating = true;
      try {
        const r = await ctx.invoke('recovery', [{ key: issue.key, action }]);
        operating = false;
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else {notify(r?.message ?? t.uiActionDone);await refresh({saved:true});}
      } catch (err) { unconfirmed(err); }
      finally { operating = false;if(alive())render(); }
    }

    function threadsSection() {
      const items = data?.threads?.items ?? [];
      const box = mark(el('div', 'feast-block'), 'threads');
      box.appendChild(el('h2', 'feast-block-t', t.todayThreadTitle));
      const list = mark(el('div', 'feast-list'), 'thread-list');
      let previousDate = '';
      for (const thread of items) {
        if (thread.status !== 'active' && thread.status !== 'done' && thread.status !== 'dropped') continue;
        const row = el('div', 'feast-item');
        const date = dateLabel(thread);
        if (date && date !== previousDate) { list.appendChild(el('h3', 'feast-thread-day', date)); previousDate = date; }
        row.appendChild(el('span', 'feast-item-n', thread.text));
        const context = `${dateLabel(thread)} · ${thread.source === 'coo' ? t.todayThreadCoo : t.todayThreadOwner} · ${thread.text}${thread.sourceActivity ? ` · ${thread.sourceActivity}` : ''}`;
        row.setAttribute('aria-label', context);row.title = context;
        if (thread.status === 'active') {
          const done = el('button', null, t.todayThreadDone);
          done.setAttribute('aria-label', `${t.todayThreadDone}: ${thread.text}`);
          done.disabled = operating || actionReadPending;
          done.onclick = () => void threadAction({ id: thread.id, status: 'done' });
          const drop = el('button', null, t.todayThreadDrop);
          drop.setAttribute('aria-label', `${t.todayThreadDrop}: ${thread.text}`);
          drop.disabled = operating || actionReadPending;
          drop.onclick = () => void threadAction({ id: thread.id, status: 'dropped' });
          row.appendChild(done); row.appendChild(drop);
        } else row.appendChild(el('span', 'feast-flag', thread.status === 'done' ? t.todayThreadDoneLabel : t.todayThreadDropLabel));
        list.appendChild(row);
      }
      box.appendChild(list);
      const form = el('div', 'feast-form feast-thread-form');
      const input = el('input', 'feast-activity');
      input.placeholder = t.todayThreadPh; input.setAttribute('aria-label', t.todayThreadPh);
      input.maxLength = 120;
      input.value = threadDraft;
      input.oninput = () => { threadDraft = String(input.value ?? ''); draftNode = input; };
      draftNode = input;
      const add = el('button', 'feast-btn-primary', t.todayThreadAdd);
      add.disabled = operating;
      add.onclick = () => { const text = threadDraft.trim(); if (text) void threadAction({ text }); };
      form.appendChild(input); form.appendChild(add); box.appendChild(form);
      return box;
    }

    async function threadAction(payload) {
      if (operating || actionReadPending) return;
      operating = true; lockActions();
      try {
        const r = await ctx.invoke('thread', [payload]);
        operating = false;
        if (r?.ok === false) notify(r.message ?? t.sayNo, true);
        else { notify(r?.message ?? t.uiActionDone); if (Object.hasOwn(payload, 'text')) threadDraft = ''; await refresh({saved:true}); }
      } catch (err) { unconfirmed(err); }
      finally { operating = false; if (alive()) render(); }
    }

    function pastSection() {
      const box = el('div');
      box.appendChild(el('h2', 'feast-combo-h', t.dayPast));
      const days = (data?.recent ?? []).filter((d) => d.date < data?.date);
      if (!days.length) {
        box.appendChild(el('div', 'feast-empty', t.dayNoPast));
        return box;
      }
      const list = el('div', 'feast-list');
      for (const d of days) {
        const row = el('div', 'feast-item is-click');
        const [, mo, dd] = String(d.date ?? '').split('-');
        row.appendChild(el('span', 'feast-item-t', mo && dd ? `${Number(mo)}/${Number(dd)}` : d.date));
        row.appendChild(el('span', 'feast-item-n',
          `${d.dayType || ''}${d.title ? ` · ${d.title}` : ''}`));
        const src = sourceLabel(d.source);
        if (src) row.appendChild(el('span', 'feast-flag', src));
        row.appendChild(el('span', 'feast-item-t', t.dayCount(d.count ?? 0)));
        row.tabIndex = 0; row.setAttribute('role', 'button');
        row.onclick = async () => { await openDay(d.date); };
        row.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void openDay(d.date); } });
        list.appendChild(row);
      }
      box.appendChild(list);
      return box;
    }

    function validViewDate(value) {
      if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))return false;
      const time=Date.parse(value+'T12:00:00Z');return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value;
    }
    function shiftDate(value, amount) { const date=new Date(value+'T12:00:00Z'); date.setUTCDate(date.getUTCDate()+amount); return date.toISOString().slice(0,10); }
    function shiftMonth(value, amount) { const date=new Date(value+'-01T12:00:00Z'); date.setUTCMonth(date.getUTCMonth()+amount); return date.toISOString().slice(0,7); }
    function viewKey(){return viewing||'today';}
    function stashCurrent() {
      if(staging||!viewPainted)return;
      if(data)positions[viewKey()]=viewScrollTop(root,wrap);
      if(changeInputs&&changeInputDate)changeDrafts.set(changeInputDate,{start:changeInputs.startIn.value,end:changeInputs.endIn.value,activity:changeInputs.actIn.value,category:changeInputs.categoryIn.value});
      session.threadDraft=threadDraft;
    }
    function rememberView() {
      if(staging||!alive()||!viewPainted)return;
      stashCurrent();
      const safePositions={};for(const [key,value]of Object.entries(positions).slice(-14))if((key==='today'||validViewDate(key))&&Number.isFinite(Number(value)))safePositions[key]=Math.max(0,Math.min(1e7,Number(value)));
      memory.saveBrowse({mode:viewing?'history':'today',date:viewing||'today',month:calendarMonth,positions:safePositions,timelineOpen:todayTimelineOpen,tomorrowOpen:tomorrowTimelineOpen,controlsOpen,pastOpen,workDailyOpen,presetId,cottageCollapsed});
    }
    function setViewStatus(message='',bad=false,retry=null) {
      if(!alive())return;
      viewStatus.className='feast-feedback feast-view-status'+(bad?' is-bad':'');
      viewStatus.setAttribute('role',bad?'alert':'status');viewStatus.setAttribute('aria-live',bad?'assertive':'polite');viewStatus.replaceChildren();
      if(message)viewStatus.appendChild(document.createTextNode(message));
      if(retry){const button=el('button',null,t.uiRetry);button.onclick=async()=>{if(button.disabled||refreshing)return;button.disabled=true;try{await retry();}finally{if(alive())button.disabled=false;}};viewStatus.appendChild(button);}
    }
    function renderDateNavigation() {
      if(!alive()||staging)return;
      const selected=viewing||data?.date||latestDate;if(!validViewDate(selected))return;
      const signature=JSON.stringify([selected,latestDate,Boolean(pendingDayData),calendarOpen,calendarMonth,calendarLoading,calendarError,calendarData]);
      if(signature===lastNavigationSignature)return;lastNavigationSignature=signature;
      const active=document.activeElement;const focused=navHost.contains(active)?{date:active.getAttribute?.('data-date'),label:active.getAttribute?.('aria-label')}:null;
      const restoreFocus=()=>{if(!focused)return;const buttons=[...navHost.querySelectorAll('button')];const target=buttons.find(button=>!button.disabled&&(focused.date?button.getAttribute('data-date')===focused.date:button.getAttribute('aria-label')===focused.label))||buttons.find(button=>button.getAttribute('aria-label')===t.uiOpenCalendar);target?.focus();};
      navHost.replaceChildren();
      const bar=el('div','feast-datebar');
      const prev=el('button',null,'‹');prev.setAttribute('aria-label',t.uiPreviousDay);prev.disabled=selected==='0001-01-01';prev.onclick=()=>void openDay(shiftDate(selected,-1));
      const label=el('button','feast-date-current',new Intl.DateTimeFormat(ctx.language==='en'?'en':'zh-CN',{month:'long',day:'numeric',weekday:'short',timeZone:'UTC'}).format(new Date(selected+'T12:00:00Z')));
      label.setAttribute('aria-label',t.uiOpenCalendar);label.setAttribute('aria-expanded',String(calendarOpen));label.title=selected;
      label.onclick=()=>{calendarOpen=!calendarOpen;if(calendarOpen){if(!calendarMonth)calendarMonth=selected.slice(0,7);void loadMonth(calendarMonth);}else{calendarSequence++;calendarLoading=false;renderDateNavigation();}rememberView();};
      const next=el('button',null,'›');next.setAttribute('aria-label',t.uiNextDay);next.disabled=selected>=latestDate;next.onclick=()=>void openDay(shiftDate(selected,1));
      const today=el('button',null,t.uiReturnToday);today.disabled=!viewing&&selected===latestDate&&!pendingDayData;today.onclick=()=>void openDay(latestDate);
      bar.appendChild(prev);bar.appendChild(label);bar.appendChild(next);bar.appendChild(today);navHost.appendChild(bar);
      if(!calendarOpen){restoreFocus();return;}
      const calendar=el('div','feast-calendar');
      const head=el('div','feast-calendar-head');
      const pm=el('button',null,'‹');pm.setAttribute('aria-label',t.uiPreviousMonth);pm.disabled=calendarMonth==='0001-01';pm.onclick=()=>void loadMonth(shiftMonth(calendarMonth,-1));
      const nm=el('button',null,'›');nm.setAttribute('aria-label',t.uiNextMonth);nm.disabled=calendarMonth>=latestDate.slice(0,7);nm.onclick=()=>void loadMonth(shiftMonth(calendarMonth,1));
      head.appendChild(pm);head.appendChild(el('b',null,calendarMonth));head.appendChild(nm);calendar.appendChild(head);
      if(calendarLoading)calendar.appendChild(el('div','feast-note',t.uiCalendarLoading));
      const grid=el('div','feast-calendar-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',calendarMonth);
      for(let i=0;i<7;i++){const date=new Date('2026-11-'+String(16+i)+'T12:00:00Z');grid.appendChild(el('span',null,new Intl.DateTimeFormat(ctx.language==='en'?'en':'zh-CN',{weekday:'short',timeZone:'UTC'}).format(date)));}
      const first=new Date(calendarMonth+'-01T12:00:00Z');for(let i=0;i<(first.getUTCDay()+6)%7;i++){const gap=el('span');gap.setAttribute('aria-hidden','true');grid.appendChild(gap);}
      const end=new Date(first);end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0);
      const markers=new Map(calendarData?.month===calendarMonth?(calendarData.days||[]).map(day=>[day.date,day]):[]);
      for(let i=1;i<=end.getUTCDate();i++){
        const date=calendarMonth+'-'+String(i).padStart(2,'0');const marker=markers.get(date);const future=date>latestDate;
        const day=el('button');day.setAttribute('data-date',date);day.setAttribute('aria-pressed',String(date===selected));day.disabled=future;
        const labels=[date];if(marker?.hasActual===true)labels.push(t.uiHasActual);
        const unknown=!future&&marker?.hasActual===null;if(unknown)labels.push(t.uiUnknownRecords);else if(marker&&marker.hasActual===false)labels.push(t.uiNoAvailableRecords);
        day.setAttribute('aria-label',labels.join(' · '));day.title=labels.join(' · ');day.appendChild(el('span',null,String(i)));
        day.appendChild(el('span','feast-calendar-marks',(marker?.hasActual===true?'● ':'')+(unknown?'?':'')));
        day.onclick=()=>{calendarOpen=false;calendarSequence++;void openDay(date);};
        day.addEventListener('keydown',(event)=>{const amount={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];if(!amount)return;event.preventDefault();const destination=shiftDate(date,amount);const button=[...grid.querySelectorAll('button')].find(item=>item.getAttribute('data-date')===destination&&!item.disabled);button?.focus();});
        grid.appendChild(day);
      }
      calendar.appendChild(grid);calendar.appendChild(el('div','feast-note',t.uiCalendarLegend));
      if(calendarError){const issue=el('div','feast-note is-bad',calendarError);issue.setAttribute('role','alert');const retry=el('button',null,t.uiRetry);retry.onclick=()=>void loadMonth(calendarMonth);issue.appendChild(retry);calendar.appendChild(issue);}
      navHost.appendChild(calendar);restoreFocus();
    }
    async function loadMonth(month) {
      if(!alive()||!/^\d{4}-\d{2}$/.test(month))return false;
      const sequence=++calendarSequence;calendarMonth=month;calendarLoading=true;calendarError='';renderDateNavigation();rememberView();
      try{const result=await ctx.invoke('calendar',[month]);if(!alive()||sequence!==calendarSequence||!calendarOpen)return false;if(!result?.ok||result.month!==month)throw Error(result?.message||t.uiCalendarFailed);calendarData=result;latestDate=result.today||latestDate;return true;}
      catch(err){if(alive()&&sequence===calendarSequence)calendarError=t.uiCalendarFailed;return false;}
      finally{if(alive()&&sequence===calendarSequence){calendarLoading=false;renderDateNavigation();}}
    }
    async function openDay(date,{saved=false}={}) {
      if(!alive()||!validViewDate(date)||date>latestDate)return false;
      stashCurrent();rememberView();const targetPosition=Number(positions[date===latestDate?'today':date])||0;const sequence=++reviewSequence;requestSequence++;calendarSequence++;calendarOpen=false;
      setViewStatus(t.uiReviewLoading(date));
      try{
        if(date===latestDate){
          const next=await ctx.invoke('list',[]);if(!alive()||sequence!==reviewSequence)return false;
          data=next;latestDate=next.date;pendingDayData=null;viewing=null;currentReview=null;
        }else{
          const review=await ctx.invoke('review',[date]);if(!alive()||sequence!==reviewSequence)return false;
          if(!review?.ok||review.date!==date)throw Error(review?.message||t.uiRefreshFailed);
          currentReview=review;viewing=date;
        }
        calendarMonth=date.slice(0,7);workPreview=null;workPreviewDate=null;presetPreview=null;
        render();setViewScrollTop(root,wrap,targetPosition);setViewStatus();rememberView();return true;
      }catch(err){if(alive()&&sequence===reviewSequence){setViewStatus(saved?t.uiSavedRefreshFailed:t.uiRefreshFailed,true,()=>openDay(date));renderDateNavigation();}return false;}
    }
    function paintHistory() {
      root.insertBefore(navHost, viewStatus);
      wrap.replaceChildren();changeInputs=null;changeInputDate='';
      const seen=el('div','feast-seen');seen.appendChild(el('h2','feast-today-title',t.uiReviewTitle(viewing)));
      if(!currentReview){seen.appendChild(el('div','feast-empty',t.uiNothingSelected));wrap.appendChild(seen);return;}
      const plan=el('details');plan.open=browse.historyPlanOpen===true;plan.appendChild(el('summary',null,t.uiHistoryPlan));plan.appendChild(daySection(viewing,currentReview.day,null));seen.appendChild(plan);
      for(const issue of currentReview.issues||[])seen.appendChild(el('div','feast-note is-bad',issue.message));
      const actual=el('div','feast-today-actual');actual.appendChild(el('h2','feast-block-t',t.uiHistoryActual));actual.appendChild(actualSection(viewing,currentReview.actual||[]));seen.appendChild(actual);wrap.appendChild(seen);
    }

    function feedback(text = '', bad = false) {
      const node = el('div', 'feast-feedback' + (bad ? ' is-bad' : ''), text);
      node.setAttribute('role', 'status'); node.setAttribute('aria-live', 'polite');
      return node;
    }

    /** 实际记录：只列已经发生的事，不提供勾选、标题或纪念卡。 */
    function actualSection(date, actual) {
      const box = mark(el('div', 'feast-journal'), 'actual-list');
      const list = Array.isArray(actual) ? actual : [];
      if (!list.length) { box.appendChild(el('div', 'feast-empty', t.actualEmpty)); return box; }
      const stream = el('div', 'feast-actual-stream');
      for (const entries of groupMealEntries(list)) {
        const entry = entries[0];
        const row = el('div', 'feast-actual-row');
        row.appendChild(el('span', 'feast-item-t', entry.hm || ''));
        row.appendChild(el('span', 'feast-category', entry.kind === 'meal' ? t.todayActualMeal : t.todayActualActivity));
        row.appendChild(entries.length > 1 ? mealGroupContent(entries, t)
          : el('span', 'feast-item-n', (entry.text || '') + (entry.note ? ' · ' + entry.note : '')));
        stream.appendChild(row);
      }
      box.appendChild(stream);
      box.appendChild(el('div', 'feast-note', t.actualCoverage));
      return box;
    }

    function presetSection() {
      const box = mark(el('div', 'feast-block'),'preset');
      box.appendChild(el('h2', 'feast-block-t', t.presetTitle));
      box.appendChild(el('div', 'feast-note', t.presetHint));
      const choose = el('select'); choose.setAttribute('aria-label', t.presetTitle);
      for (const [id, label] of [['quiet', t.presetQuiet], ['daily', t.presetDaily], ['lively', t.presetLively]]) choose.appendChild(option(label, id));
      choose.value = presetId;
      choose.onchange = () => { presetId = choose.value; presetPreview = null; presetMessage = ''; render(); };
      const row = el('div', 'feast-form'); row.appendChild(choose);
      const preview = el('button', null, t.presetPreview); preview.disabled = operating;
      preview.onclick = async () => {
        if (operating || actionReadPending) return;
        operating = true; preview.disabled = true; preview.textContent = t.previewing;
        try {
          const result = await ctx.invoke('style', [{ action: 'preview', preset: presetId }]);
          if (result?.ok === false) throw new Error(result.message || t.sayNo);
          presetPreview = result; presetMessage = ''; presetBad = false;
        } catch (err) { presetMessage = t.failed(err?.message ?? err); presetBad = true; }
        finally { operating = false; render(); }
      };
      row.appendChild(preview); box.appendChild(row);
      const description = data.lifePresets?.find((item) => item.id === presetId)?.labels?.[ctx.language === 'en' ? 'en' : 'zh']?.description;
      if (description) box.appendChild(el('div', 'feast-note', description));
      if (data.canApplyLifePreset === false) box.appendChild(el('div', 'feast-note', t.presetUnavailable));
      if (presetPreview) {
        const panel = el('div', 'feast-preset-preview');
        const valueText = (value) => value === true ? t.presetOn : value === false ? t.presetOff : value === '' || value == null ? t.presetEmpty : String(value);
        for (const change of presetPreview.changes ?? []) panel.appendChild(el('div', 'feast-note', (t.presetFields[change.key] || change.key) + ': ' + t.presetCurrent + ' ' + valueText(change.from) + ' → ' + t.presetAfter + ' ' + valueText(change.to)));
        if (!presetPreview.changes?.length) panel.appendChild(el('div', 'feast-note', t.presetNoChanges));
        const apply = el('button', 'feast-btn-primary feast-preset-apply', t.presetApply);
        apply.disabled = operating || !presetPreview.canApply || !presetPreview.changes?.length;
        const message = feedback(presetMessage, presetBad);
        apply.onclick = async () => {
          if (operating || actionReadPending || apply.disabled) return;
          operating = true; let applied=false; apply.disabled = true; apply.textContent = t.saving; message.textContent = t.saving;
          try {
            const result = await ctx.invoke('style', [{ action: 'apply', preset: presetPreview.id, revision: presetPreview.revision }]);
            if (result?.ok === false) { if (result.stale) presetPreview = null; throw new Error(result.message || t.sayNo); }
            applied=true;const names={quiet:t.presetQuiet,daily:t.presetDaily,lively:t.presetLively};presetMessage=t.uiPresetSaved(names[presetPreview.id]||presetPreview.id);presetPreview=null;presetBad=false;
          } catch (err) { presetMessage = t.failed(err?.message ?? err); presetBad = true; }
          finally { operating=false;if(alive()){message.textContent=presetMessage;apply.disabled=false;apply.textContent=t.presetApply;await refresh({saved:applied});} }
        };
        const cancel = el('button', null, t.presetCancel); cancel.disabled = operating;
        cancel.onclick = () => { presetPreview = null; presetMessage = ''; render(); };
        panel.appendChild(apply); panel.appendChild(cancel); panel.appendChild(message); box.appendChild(panel);
      } else box.appendChild(feedback(presetMessage, presetBad));
      return box;
    }

    function reminderSection() {
      const block = el('div', 'feast-reminders');
      const { meal, free } = data.reminders ?? {};
      const states = {
        off: t.reminderOff, unavailable: t.reminderUnavailable, unconfigured: t.reminderUnconfigured,
        finished: t.reminderFinished, busy: t.reminderBusy, asleep: t.reminderAsleep, checkIn: t.reminderCheckIn,
        due: t.reminderDue, catchUp: t.reminderCatchUp, retry: t.reminderRetry, waiting: t.reminderWaiting,
      };
      for (const [label, reminder, paused] of [[t.reminderMeal, meal, t.reminderMealPaused], [t.reminderFree, free, t.reminderFreePaused]]) {
        if (!reminder) continue;
        let detail = states[reminder.status];
        if (reminder.status === 'paused') detail = paused;
        if (reminder === meal && ['scheduled', 'due', 'catchUp', 'retry', 'waiting'].includes(reminder.status)) {
          const source = meal.source === 'her' ? t.reminderHer : t.reminderConfig;
          detail = detail ? `${detail} · ${source}` : source;
        }
        const row = el('div', 'feast-note');
        const slot = reminder.slot === '补' ? t.reminderCatchUpSlot : reminder.slot;
        row.appendChild(el('b', null, slot ? `${label} ${slot}` : label));
        if (detail) row.appendChild(document.createTextNode(` · ${detail}`));
        block.appendChild(row);
      }
      if (free?.lastSkipped) {
        const { slot, doing } = free.lastSkipped;
        block.appendChild(el('div', 'feast-note', t.reminderFreeSkipped(slot, doing)));
      }
      return block;
    }

    function paintFull() {
      const scrollTop = viewScrollTop(root,wrap);
      if (!staging) root.insertBefore(navHost, viewStatus);
      if (workPreview && workPreviewDate !== data?.date) workPreview = null;
      const savedChange = changeInputs && changeInputDate===data?.date ? {
        start: changeInputs.startIn.value, end: changeInputs.endIn.value, activity: changeInputs.actIn.value, category: changeInputs.categoryIn.value,
      } : changeDrafts.get(data?.date) || null;
      draftNode = null;
      changeInputs = null;
      wrap.replaceChildren();

      if (!data) return;

      const storageHost=mark(el('div'),'storage');const storage=storageSection();if(storage)storageHost.appendChild(storage);wrap.appendChild(storageHost);
      if (!data.enabled) {
        wrap.appendChild(el('div', 'feast-empty', t.dayOff));
        wrap.appendChild(actualSection(data.date, data.actual ?? []));
        wrap.appendChild(pastSection());
        return;
      }

      // 首页先呈现生活摘要。计划与实际记录明确分开，绝不把安排写成已发生。
      const home = el('div', 'feast-stats feast-today-home');
      const todayTop = mark(el('div', 'feast-today-top'),'header');
      const topDay = data.today ?? {};
      todayTop.setAttribute('aria-label', data.date ?? '');
      if (topDay.dayType?.name) todayTop.appendChild(el('span', 'feast-flag', topDay.dayType.name));
      if (topDay.mood) todayTop.appendChild(el('span', 'feast-today-mood', t.todayMood(topDay.mood)));
      if (topDay.title) todayTop.appendChild(el('h2', 'feast-today-title', topDay.title));
      const todayReady = topDay.source !== 'pending' && Boolean(topDay.items?.length);
      const workLabel = data.storageIssues?.some((issue) => issue.key === 'today') ? t.todayWorkReadError
        : !todayReady ? t.todayWorkUnknown
        : data.work ? t.todayWorking : t.todayNotWorking;
      todayTop.appendChild(el('span', `feast-work-pill${todayReady && data.work ? ' is-on' : ''}`, workLabel));
      const weatherText = typeof data.weather?.text === 'string' ? data.weather.text.trim() : '';
      if (weatherText) todayTop.appendChild(el('span', 'feast-weather-pill', weatherText));
      if (!data.workSchedulingError && data.workSchedulingEnabled === false && data.retainedWork?.today) {
        todayTop.appendChild(el('span', 'feast-note', t.todayWorkRetained));
      }
      if(ctx.language==='en')todayTop.appendChild(el('p','feast-note',t.uiContentLanguage));
      const identity = el('div', 'feast-today-identity');
      syncAtmosphere(identity);
      if (!staging) identity.appendChild(navHost);
      identity.appendChild(todayTop);
      identity.appendChild(mark(rhythmStrip(data.rhythm, ctx.language), 'rhythm'));
      if (!data.workSchedulingError && typeof data.workSchedulingEnabled === 'boolean') {
        const workSwitch = el('button', null, data.workSchedulingEnabled ? t.workOff : t.workOn);
        workSwitch.setAttribute('aria-pressed', String(data.workSchedulingEnabled));
        workSwitch.onclick = () => void setWorkScheduling(!data.workSchedulingEnabled, workSwitch);
        todayTop.appendChild(workSwitch);
      }
      home.appendChild(identity);
      const work = workSection();
      work.classList.add('feast-today-status');
      // 工作规则和编辑器放在下方的管理折叠区，先展示她的一天。
      const planCard = mark(el('div', 'feast-stat feast-current-plan'),'current');
      syncAtmosphere(planCard);
      const currentHeading = el('div', 'feast-current-heading');
      currentHeading.appendChild(el('h2', 'feast-block-t', t.todayPlanTitle));
      planCard.appendChild(currentHeading);
      planCard.appendChild(el('div', 'feast-note', t.todayPlanDisclaimer));
      const nowMinute = Number.isFinite(data.nowMinute) ? data.nowMinute : minuteOf(data.nowHm);
      const now = data.nowItem ?? (data.today?.items ?? []).find((item) => {
        const start = minuteOf(item.start); const end = minuteOf(item.end);
        return start !== null && end !== null && nowMinute !== null && start <= nowMinute && nowMinute < end;
      });
      const badge = currentBadge(now, nowMinute);
      if (badge) currentHeading.appendChild(badge);
      const current = el('div', 'feast-stat-v');
      current.appendChild(document.createTextNode(now ? `${now.start}–${now.end} ${now.activity ?? ''}` : t.dayNothingNow));
      if (data.nowHm) current.appendChild(document.createTextNode(` · ${t.dayNowAt(data.nowHm)}`));
      planCard.appendChild(current);
      if (now?.location || now?.scene) current.appendChild(document.createTextNode(withPlace('', now.scene || now.location, ctx.language)));
      const labels = el('div', 'feast-current-labels');
      for (const [key, label, value] of [
        ['outfit', t.outfitLabel, now?.outfit],
        ['category', t.todayCategoryLabel, typeof now?.category === 'string' ? t.todayCategory[now.category] || now.category : ''],
      ]) {
        if (typeof value !== 'string' || !value.trim()) continue;
        const tag = el('span', 'feast-current-label', `${label} · ${value.trim()}`);
        tag.setAttribute('data-current-label', key);
        labels.appendChild(tag);
      }
      if (labels.children.length) planCard.appendChild(labels);
      const timelineCard = el('section', 'feast-timeline-card');
      timelineCard.setAttribute('data-today-island', 'timeline');
      timelineCard.appendChild(daylightRibbon(data.today, nowMinute));
      timelineCard.appendChild(planCard);
      home.appendChild(timelineCard);
      const tomorrow = mark(el('div', 'feast-stat feast-tomorrow-preview'),'tomorrow');
      tomorrow.appendChild(el('h2', 'feast-combo-h', t.dayTomorrow));
      const tomorrowMeta = el('div', 'feast-tomorrow-state');
      const tomorrowSource = sourceLabel(data.tomorrow?.source);
      tomorrowMeta.appendChild(el('span', 'feast-flag', tomorrowSource || t.todaySourceMissing));
      if (data.tomorrow?.generatedAt && ['pending', 'coo', 'template', 'manual'].includes(data.tomorrow.source)) {
        const at = Number(data.tomorrow.generatedAt);
        const formatted = Number.isFinite(at) ? new Intl.DateTimeFormat(ctx.language === 'en' ? 'en' : 'zh-CN', {
          timeZone: data.timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
        }).format(new Date(at)) : String(data.tomorrow.generatedAt);
        tomorrowMeta.appendChild(el('span', 'feast-dim', data.tomorrow.source === 'pending'
          ? t.todayTomorrowRequestAt(formatted) : t.todayTomorrowUpdatedAt(formatted)));
      }
      // 没请求、也没有安排时，只显示邀请按钮，不单独挂一条空状态。
      if (data.tomorrow?.source === 'pending' || data.tomorrow?.items?.length) tomorrow.appendChild(tomorrowMeta);
      if (data.tomorrow?.title || data.tomorrow?.dayType?.name || data.tomorrow?.items?.length) {
        const summary = el('div', 'feast-tomorrow-state');
        summary.appendChild(el('b', null, t.todayTomorrowSummary));
        if (data.tomorrow?.dayType?.name) summary.appendChild(el('span', 'feast-flag', data.tomorrow.dayType.name));
        if (data.tomorrow?.title) summary.appendChild(el('span', null, data.tomorrow.title));
        const major = (data.tomorrow?.items ?? []).filter((item) => item.displayCategory !== 'sleep').slice(0, 3);
        if (major.length) summary.appendChild(el('span', 'feast-dim', major.map((item) => `${item.start} ${item.activity}`).join(' · ')));
        else summary.appendChild(el('span', 'feast-dim', t.todayTomorrowNoActivities));
        tomorrow.appendChild(summary);
      }
      if (!data.workSchedulingError && data.workSchedulingEnabled === false && data.retainedWork?.tomorrow) {
        tomorrow.appendChild(el('div', 'feast-note feast-work-retained', t.tomorrowWorkRetained));
      }

      // 按钮跟着明天的状态走：没写 = 请她写；等她写 = 灰掉；已经写好 = 重写（要确认）。
      // 0.7.1 无脑渲染「请她写明天」，而服务端会无条件覆盖——点一下就抹掉她写好的明天。
      const tomorrowState = data.tomorrow?.source === 'pending'
        ? 'pending'
        : (data.tomorrow?.items?.length ?? 0) > 0 ? 'written' : 'empty';

      const acts = el('div', 'feast-act');
      if (tomorrowState === 'pending') {
        const ask = el('button', null, t.dayAsking);
        ask.disabled = true;
        acts.appendChild(ask);
        acts.appendChild(el('span', 'feast-dim', t.dayWaiting));
        if (data.planRetryAvailable) {
          const retry = el('button', null, t.todayPlanRetry);
          retry.onclick = async () => {
            if(operating || actionReadPending)return;
            if (!window.confirm(t.todayPlanRetryConfirm)) return;
            retry.disabled = true;
            operating = true;
            try {
              const result = await ctx.invoke('plan', [{ retry: true }]);
              if (result?.ok === false) notify(result.message ?? t.sayNo, true);
              else if (result?.message) notify(result.message);
            } catch (err) {
              unconfirmed(err);
            } finally {
              operating = false;
              await refresh({saved:!actionBad});
            }
          };
          acts.appendChild(retry);
        }
      } else {
        const rewrite = tomorrowState === 'written';
        const ask = el('button', rewrite ? null : 'feast-btn-primary',
          asking ? t.dayAsking : (rewrite ? t.dayAskAgain : t.dayAsk));
        ask.disabled = asking;
        ask.onclick = async () => {
          if (rewrite && !window.confirm(t.dayRewriteConfirm)) return;
          if (asking || operating || actionReadPending) return;
          asking = true; operating = true;
          render();
          try {
            const r = await ctx.invoke('plan', []);
            if (r?.ok) notify(r.message ?? t.dayAsking);
            else notify(r?.message ?? t.sayNo, true);
          } catch (err) {
            unconfirmed(err);
          } finally {
            asking = false; operating = false;
            await refresh({saved:!actionBad});
          }
        };
        acts.appendChild(ask);
        if (rewrite) acts.appendChild(el('span', 'feast-dim', t.dayAskAgainHint));
      }
      if (tomorrowState === 'written') {
        tomorrowMeta.prepend(el('b', null, t.todayTomorrowReady));
        const edit = el('details'); edit.appendChild(el('summary', null, t.todayTomorrowEdit)); edit.appendChild(acts); tomorrow.appendChild(edit);
      } else tomorrow.appendChild(acts);
      const tomorrowToggle = el('button', 'feast-timeline-toggle', t.todayTomorrowOpen);
      const tomorrowBody = daySection('', data.tomorrow, null);
      tomorrowBody.hidden = !tomorrowTimelineOpen;
      tomorrowToggle.textContent = tomorrowTimelineOpen ? t.todayTomorrowClose : t.todayTomorrowOpen;
      tomorrowToggle.onclick = () => { tomorrowTimelineOpen = !tomorrowTimelineOpen; tomorrowBody.hidden = !tomorrowTimelineOpen; tomorrowToggle.setAttribute('aria-expanded', String(tomorrowTimelineOpen)); tomorrowToggle.textContent = tomorrowTimelineOpen ? t.todayTomorrowClose : t.todayTomorrowOpen; rememberView(); };
      tomorrowToggle.setAttribute('aria-expanded', String(tomorrowTimelineOpen));

      tomorrow.appendChild(tomorrowToggle);
      tomorrow.appendChild(tomorrowBody);
      home.appendChild(tomorrow);
      const nextCard = mark(el('div', 'feast-stat'),'next');
      nextCard.appendChild(el('h2', 'feast-block-t', t.todayNextTitle));
      for (const item of (data.upcoming ?? []).slice(0, 3)) nextCard.appendChild(el('div', 'feast-item', withPlace(`${item.start ?? item.hm ?? ''} ${item.activity ?? item.text ?? ''}`, item.scene || item.location, ctx.language)));
      nextCard.appendChild(reminderSection());
      if (data.pending) nextCard.appendChild(el('div', 'feast-note', t.todayPendingMeal));
      const togetherActive = Boolean(data.together?.active ?? data.together?.isTogether);
      if (data.together?.invite || togetherActive) {
        const invitation = el('div', 'feast-invitation');
        invitation.appendChild(el('b', null, togetherActive ? t.todayTogetherActive : t.togetherHerAsk(data.together.invite.leftMin)));
        invitation.appendChild(el('div', 'feast-note', t.todayInviteHint)); nextCard.appendChild(invitation);
      }
      timelineCard.appendChild(nextCard);
      const actualCard = el('div', 'feast-stat feast-today-actual');
      actualCard.appendChild(el('h2', 'feast-block-t', t.todayActualTitle));
      actualCard.appendChild(actualSection(data.date, data.actual ?? []));
      home.appendChild(actualCard);
      wrap.appendChild(home);

      // 今天：只有看今天时才给 nowMinute 高亮。点任意一段能填进下面的改主意表单。
      const canChangeToday = Boolean(data.today?.items?.length) && data.today.source !== 'pending';
      const oldTimeline = mark(el('div'),'timeline');
      oldTimeline.appendChild(el('h2', 'feast-combo-h', t.dayToday));
      const todayTimeline = daySection('', data.today, isToday() && !viewing ? data.nowMinute : null, {
        meals: data.mealSlots ?? [], eatenAt: (data.eatenToday ?? []).map((e) => e.at),
        clickable: canChangeToday && !viewing,
      });
      todayTimeline.hidden = !todayTimelineOpen;
      const todayToggle = el('button', 'feast-timeline-toggle', todayTimelineOpen ? t.todayTodayClose : t.todayTodayOpen);
      todayToggle.onclick = () => { todayTimelineOpen = !todayTimelineOpen; todayTimeline.hidden = !todayTimelineOpen; todayToggle.setAttribute('aria-expanded', String(todayTimelineOpen)); todayToggle.textContent = todayTimelineOpen ? t.todayTodayClose : t.todayTodayOpen; rememberView(); };
      todayToggle.setAttribute('aria-expanded', String(todayTimelineOpen));

      oldTimeline.appendChild(todayToggle); oldTimeline.appendChild(todayTimeline);
      timelineCard.appendChild(oldTimeline);


      const controls = mark(el('details', 'feast-today-controls feast-management'),'controls');
      controls.open = Boolean(controlsOpen || workPreview);
      controls.addEventListener('toggle', () => { if(staging||!root.contains(controls))return;controlsOpen=controls.open;rememberView(); });
      controls.appendChild(el('summary', null, t.controlsTitle));
      controls.appendChild(work);
      controls.appendChild(presetSection());
      const changeHost=mark(el('div'),'change');if(canChangeToday)changeHost.appendChild(changeForm(data.date));controls.appendChild(changeHost);
      wrap.appendChild(controls);

      const threads = threadsSection();
      wrap.appendChild(threads);

      if (savedChange && changeInputs) {
        changeInputs.startIn.value = savedChange.start;
        changeInputs.endIn.value = savedChange.end;
        changeInputs.actIn.value = savedChange.activity;
        changeInputs.categoryIn.value = savedChange.category;
      }
      const freePlanHost=mark(el('div'),'free-plan');wrap.appendChild(freePlanHost);
      const freePlanSlots = data.freePlanSlots ?? [];
      if (freePlanSlots.length) {
        const freePlan = el('div', 'feast-free-plan');
        freePlan.appendChild(el('span', null, `${t.todayFreePlan}: ${freePlanSlots.map((s) => `${s.start}–${s.end}`).join('、')}`));
        const fill = el('button', null, data.fillFreePending ? t.todayFreePending : t.todayFreePlan);
        fill.disabled = !data.fillFreeAvailable || data.fillFreePending;
        fill.onclick = async () => {
          if (operating || !data.fillFreeAvailable || !freePlanSlots.length) return;
          operating = true; fill.disabled = true;
          try {
            const result = await ctx.invoke('fillFree', []);
            if (result?.ok === false) notify(result.message ?? t.sayNo, true);
            else notify(result?.message ?? t.todayFreePending);
          } catch (err) { unconfirmed(err); }
          finally { operating = false; await refresh({saved:!actionBad}); }
        };
        freePlan.appendChild(fill); freePlanHost.appendChild(freePlan);
      }
      const freeHost=mark(el('div'),'free');const free=freeSection();if(free)freeHost.appendChild(free);wrap.appendChild(freeHost);

      const past = mark(el('details', 'feast-today-controls'),'past');
      past.open = pastOpen; past.addEventListener('toggle', () => { if(staging||!root.contains(past))return;pastOpen=past.open;rememberView(); });
      past.appendChild(el('summary', null, t.pastTitle)); past.appendChild(pastSection());
      wrap.appendChild(past);
      setViewScrollTop(root,wrap,scrollTop);
    }

    function navigateFromCottage(key) {
      const target = island(wrap, key);
      if (key === 'controls' && target) { target.open = true; controlsOpen = true; rememberView(); }
      if (key === 'timeline' && !todayTimelineOpen) target?.querySelector?.('.feast-timeline-toggle')?.click?.();
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
    function syncCottage(nextData = data) {
      if (nextData?.cottage?.enabled === false) {
        if (cottageWidget) {
          cottageWidget.dispose?.();
          cottageWidget = null;
          cottageHost.replaceChildren();
        }
        cottageHost.hidden = true;
        return;
      }
      const show = Boolean(!viewing && nextData?.cottage?.enabled === true);
      if (show) {
        if (!cottageWidget) {
          cottageWidget = createCottageWidget({
            ctx,
            language: ctx.language,
            collapsed: cottageCollapsed,
            onToggleCollapsed: (next) => { cottageCollapsed = Boolean(next); rememberView(); },
            onRefresh: () => refresh({ saved: true }),
            onQuickNav: navigateFromCottage,
          });
          cottageHost.appendChild(cottageWidget.element);
        }
        cottageHost.hidden = false;
        cottageWidget.sync(nextData, { visible: true });
      } else {
        cottageHost.hidden = true;
        cottageWidget?.sync?.(nextData, { visible: false });
      }
    }

    function render() {
      if(!alive()||staging)return;
      const scroll=viewPainted?viewScrollTop(root,wrap):(Number(positions[viewKey()])||0);
      const active = root.contains(document.activeElement) ? document.activeElement : null;
      const focusName = active?.getAttribute?.('aria-label') || active?.textContent;
      if(viewing)paintHistory();else paintFull();
      syncCottage(data);
      if (active && !root.contains(active)) {
        const target = [...wrap.querySelectorAll('button,input,select,summary,[role="button"]')].find(node => (node.getAttribute('aria-label') || node.textContent) === focusName);
        (target || viewStatus).focus?.({preventScroll:true});
      }
      if(actionReadPending || operating)lockActions();
      viewPainted=true;setViewScrollTop(root,wrap,scroll);renderDateNavigation();rememberView();
    }
    function passiveSnapshot(next) {
      latestDate=next.date||latestDate;
      if(viewing){data=next;syncCottage(next);renderDateNavigation();return;}
      if(data&&next.date!==data.date&&(hasDraft()||operating)){pendingDayData=next;setViewStatus(t.uiNewDay,false,()=>openDay(latestDate));renderDateNavigation();return;}
      if(!data||next.date!==data.date||next.enabled!==data.enabled){pendingDayData=null;data=next;render();return;}
      const previous=data;const live=wrap;const oldChange=changeInputs,oldDate=changeInputDate,oldDraft=draftNode;
      const detached=el('div');const scroll=viewScrollTop(root,live);
      data=next;staging=true;wrap=detached;
      try{paintFull();}finally{wrap=live;staging=false;changeInputs=oldChange;changeInputDate=oldDate;draftNode=oldDraft;}
      const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      const replace=(key,changed,protect=false)=>{if(!changed||protect)return;const old=island(live,key),fresh=island(detached,key);if(old&&fresh)replaceViewIsland(old,fresh);};
      replace('header',!equal([previous.today?.title,previous.today?.mood,previous.today?.dayType,previous.work,previous.workSchedulingEnabled,previous.retainedWork,previous.storageIssues,previous.weather?.text],[next.today?.title,next.today?.mood,next.today?.dayType,next.work,next.workSchedulingEnabled,next.retainedWork,next.storageIssues,next.weather?.text]));
      replace('current',!equal([previous.nowItem,previous.nowHm,previous.nowMinute,previous.today?.items],[next.nowItem,next.nowHm,next.nowMinute,next.today?.items]));
      for (const node of live.querySelectorAll('.feast-today-identity,.feast-current-plan')) syncAtmosphere(node);
      replace('daylight',!equal([previous.today?.items,previous.nowMinute,previous.nowHm],[next.today?.items,next.nowMinute,next.nowHm]));
      replace('rhythm',!equal(previous.rhythm,next.rhythm));
      replace('next',!equal([previous.upcoming,previous.reminders,previous.pending,previous.together],[next.upcoming,next.reminders,next.pending,next.together]));
      replace('storage',!equal(previous.storageIssues,next.storageIssues));
      replace('actual-list',!equal(previous.actual,next.actual));
      const timelineChanged=!equal([previous.today?.items,previous.mealSlots,previous.eatenToday],[next.today?.items,next.mealSlots,next.eatenToday]);
      if(timelineChanged){
        const expanded=new Set([...island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]].filter(row=>row.querySelector('details')?.open).map(row=>row.getAttribute('data-start')+'|'+row.getAttribute('data-end')));
        replace('timeline',true);
        for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[])if(expanded.has(row.getAttribute('data-start')+'|'+row.getAttribute('data-end'))){const details=row.querySelector('details');if(details)details.open=true;}
      }else for(const row of island(live,'timeline')?.querySelectorAll('.feast-tl-row')||[]){const start=minuteOf(row.getAttribute('data-start')),end=minuteOf(row.getAttribute('data-end'));row.classList.remove('is-now','is-past');if(start<=next.nowMinute&&next.nowMinute<end)row.classList.add('is-now');else if(end<=next.nowMinute)row.classList.add('is-past');}
      replace('tomorrow',!equal([previous.tomorrow,previous.planRetryAvailable],[next.tomorrow,next.planRetryAvailable]),asking||operating);
      replace('work',!equal([previous.work,previous.workConflicts,previous.workUndoAvailable,previous.workSchedulingEnabled,previous.workSchedulingError,previous.mealSlots],[next.work,next.workConflicts,next.workUndoAvailable,next.workSchedulingEnabled,next.workSchedulingError,next.mealSlots]),operating||Boolean(workPreview));
      replace('thread-list',!equal(previous.threads,next.threads),operating);
      replace('free-plan',!equal([previous.freePlanSlots,previous.fillFreePending,previous.fillFreeAvailable],[next.freePlanSlots,next.fillFreePending,next.fillFreeAvailable]),operating);
      replace('free',!equal(previous.free,next.free),operating);
      syncCottage(next);
      setViewScrollTop(root,live,scroll);renderDateNavigation();rememberView();
    }
    async function refresh({saved=false,passive=false}={}) {
      if(!alive())return false;
      const sequence=++requestSequence;const navigation=reviewSequence;refreshing=true;
      try{
        const next=await ctx.invoke('list',[]);if(!alive()||sequence!==requestSequence||navigation!==reviewSequence)return false;
        const wasPending=actionReadPending;actionReadPending=false;
        if(actionUncertain){actionUncertain=false;actionNotice=t.uiReadUpdated;actionBad=false;}
        if(passive&&!wasPending)passiveSnapshot(next);else{data=next;latestDate=next.date;if(viewing){renderDateNavigation();}else render();}
        if(calendarOpen&&(!passive||!equalCalendarSource(next)))void loadMonth(calendarMonth);
        navHost.hidden=false;
        if(!pendingDayData)setViewStatus(actionNotice,actionBad);return true;
      }catch(err){if(alive()&&sequence===requestSequence){
        actionReadPending=actionReadPending||saved;
        if(!data){wrap.replaceChildren();navHost.hidden=true;cottageHost.hidden=true;}
        const message=!data?t.uiInitialFailed:actionUncertain?t.uiActionUncertain:actionReadPending?t.uiSavedRefreshFailed:t.uiRefreshFailed;
        setViewStatus((actionBad&&actionNotice?actionNotice+' ':'')+message,true,()=>refresh());
        if(actionReadPending)lockActions();
      }return false;}finally{if(sequence===requestSequence)refreshing=false;}
    }
    let lastCalendarSource='';
    function equalCalendarSource(next){const value=JSON.stringify(next.actual);const same=value===lastCalendarSource;lastCalendarSource=value;return same;}
    try{
      data=await ctx.invoke('list',[]);if(!alive())return{dispose(){disposed=true;}};latestDate=data.date;
      if(viewing&&viewing<latestDate){const target=viewing;viewing=null;await openDay(target);}else{viewing=null;render();}
    }catch(err){if(alive()){wrap.replaceChildren();navHost.hidden=true;cottageHost.hidden=true;setViewStatus(t.uiInitialFailed,true,()=>refresh());}}
    const ticker=ctx.interval?.(()=>{if(alive())void refresh({passive:true});},60_000);
    const scroller=viewScrollOwner(root,wrap);
    let scrollSaveHandle=null;
    const onScroll=()=>{scrollSaveHandle?.dispose?.();if(ctx.timeout)scrollSaveHandle=ctx.timeout(()=>{scrollSaveHandle=null;rememberView();},160);else rememberView();};scroller?.addEventListener?.('scroll',onScroll,{passive:true});
    return{dispose(){if(disposed)return;stashCurrent();rememberView();disposed=true;requestSequence++;reviewSequence++;calendarSequence++;ticker?.dispose?.();scrollSaveHandle?.dispose?.();scroller?.removeEventListener?.('scroll',onScroll);cottageWidget?.dispose?.();for(const url of downloadUrls)URL.revokeObjectURL(url);downloadUrls.clear();}};
  },
};

// ---------------------------------------------------------------------------
// 套餐面板
// ---------------------------------------------------------------------------

/**
 * 一桌一桌地端。
 *
 * 分两半：上面是现成的套餐（预设 + 你攒的），下面是攒新的一桌。
 * 预设是「槽位现配」，每次配出来可能不一样，所以每张卡都带「换一桌」——
 * 端之前得看得到具体是哪几道。
 */
/* -------------------------------------------------------------------------
 * 一起吃饭（0.16.0）：独立面板。
 * 菜单面板顶部还留着一条快捷会话条；把邀请、喂一口、加菜、散桌都放这里。
 * ------------------------------------------------------------------------- */
