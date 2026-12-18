import { el, option, tasteRows, tasteTags, tasteRadar, block, withPlace, line, viewMemory, viewScrollTop, setViewScrollTop, replaceViewIsland, MENU_PAGE, toast } from '../shared.js';
import { historyInsights, weeklySummaryCard } from '../insights.js';
import { INSIGHT_CSS, VISUAL_CSS } from '../styles.js';
import { historyVisuals } from '../shared.js';
import { groupMealEntries, mealGroupContent } from '../shared.js';
import { sharedMealsView } from '../household.js';
import { DAY_DINING_CSS } from '../day-dining-styles.js';
export const historyPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const memories = t === TABLE.zh
      ? { title: '她喜欢过的菜', count: (count) => `吃过 ${count} 次` }
      : { title: 'Dishes she liked', count: (count) => `Eaten ${count} ${count === 1 ? 'time' : 'times'}` };
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    const firstLoad = el('div', 'feast-empty', t.loading);
    root.appendChild(firstLoad);
    const memory = await viewMemory(ctx, 'history');
    let disposed = false;
    let request = 0;
    let loading = false;
    let data = null;
    let recentExpanded = false;
    let profileExpanded = false;
    let selectedHeatDate = null;
    let savedScroll = Math.max(0, Number(memory.browse?.scrollTop) || 0);
    const alive = () => !disposed && !ctx.signal?.aborted;
    if (!alive()) { firstLoad.remove(); return { dispose() {} }; }
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS;
    root.appendChild(style);
    const tools = el('div', 'feast-history-tools');
    const refresh = el('button', null, t.historyRefresh);
    refresh.type = 'button';
    refresh.onclick = () => void load();
    tools.appendChild(refresh);
    const status = el('div', 'feast-feedback feast-history-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    const wrap = el('div', 'feast-history');
    root.appendChild(tools);
    root.appendChild(status);
    root.appendChild(wrap);
    firstLoad.remove();
    const scrollNodes = [wrap];
    for (let node = root; node && node !== document.body && node !== document.documentElement; node = node.parentElement ?? node.host) {
      if (typeof node.addEventListener === 'function') scrollNodes.push(node);
    }
    function keepScroll() {
      if (!data) return;
      savedScroll = viewScrollTop(root, wrap);
      memory.saveBrowse({ scrollTop: savedScroll });
    }
    function onScroll() { if (alive()) keepScroll(); }
    for (const node of scrollNodes) node.addEventListener('scroll', onScroll, { passive: true });
    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = `feast-feedback feast-history-status${bad ? ' is-bad' : ''}`;
      status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      // The initial load and every failed refresh share this one retry action.
      refresh.hidden = bad;
      if (bad) {
        const retry = el('button', null, t.uiRetry);
        retry.type = 'button';
        retry.onclick = () => void load();
        status.appendChild(retry);
      }
    }
    async function load() {
      if (!alive() || loading) return;
      loading = true;
      const current = ++request;
      const hadData = data !== null;
      const restoreActionFocus = tools.contains(document.activeElement) || status.contains(document.activeElement);
      refresh.disabled = true;
      wrap.setAttribute('aria-busy', 'true');
      if (!hadData) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      showStatus(hadData ? t.uiUpdating : t.loading);
      try {
        const next = await ctx.invoke('list', []);
        if (!alive() || current !== request) return;
        if (!next || typeof next !== 'object' || Array.isArray(next) || next.ok === false || !Array.isArray(next.recent) || !Number.isFinite(next.total)) {
          throw new Error('Invalid history response');
        }
        if (hadData) keepScroll();
        data = next;
        render();
        showStatus(hadData ? t.historyUpdated : '');
        setViewScrollTop(root, wrap, savedScroll);
        refresh.disabled = false;
        if (restoreActionFocus) refresh.focus({ preventScroll: true });
      } catch {
        if (!alive() || current !== request) return;
        if (!hadData) wrap.replaceChildren();
        showStatus(hadData ? t.uiRefreshFailed : t.historyLoadFailed, true);
        if (restoreActionFocus) status.querySelector('button')?.focus({ preventScroll: true });
      } finally {
        if (alive() && current === request) {
          loading = false;
          refresh.disabled = false;
          wrap.setAttribute('aria-busy', 'false');
        }
      }
    }
    function recentWhen(at) {
      const when = new Date(at);
      if (!Number.isFinite(when.getTime())) return { key: 'unknown', label: t.historyUnknownDate, time: t.historyUnknownTime, iso: '' };
      let key;
      try {
        if (data.heatmapTimezone) {
          const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
            timeZone: data.heatmapTimezone, year: 'numeric', month: '2-digit', day: '2-digit',
          }).formatToParts(when).map((part) => [part.type, part.value]));
          key = `${parts.year}-${parts.month}-${parts.day}`;
        }
      } catch {}
      key ??= `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}-${String(when.getDate()).padStart(2, '0')}`;
      const labelDate = new Date(`${key}T12:00:00Z`);
      const label = labelDate.toLocaleDateString(ctx.language === 'zh' || ctx.language === 'zh-Hant' ? 'zh-CN' : 'en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      let time = `${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
      if (data.heatmapTimezone) try {
        time = when.toLocaleTimeString('en-GB', { timeZone: data.heatmapTimezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      } catch {}
      return { key, label, time, iso: when.toISOString() };
    }
    function renderRecent() {
      const content = el('div');
      const count = el('p', 'feast-count');
      const groups = el('div', 'feast-history-groups');
      content.appendChild(groups);
      const entries = groupMealEntries(data.recent, (at) => recentWhen(at).key);
      let initialCount = 0, initialEnd = 0;
      while (initialEnd < entries.length && initialCount < 10) initialCount += entries[initialEnd++].length;
      const toggle = initialEnd < entries.length ? el('button', 'feast-history-toggle') : null;
      function paint() {
        groups.replaceChildren();
        const visible = recentExpanded ? entries : entries.slice(0, initialEnd);
        count.textContent = t.historyRecentCount.replace('{shown}', String(visible.reduce((sum, group) => sum + group.length, 0))).replace('{total}', String(data.recent.length));
        // Keep the server's reverse append order, including records with equal timestamps.
        // Consecutive records share a date heading; rows show only their local time.
        let previousDate = null;
        let list = null;
        for (const meals of visible) {
          const entry = meals[0];
          const when = recentWhen(entry.at);
          if (when.key !== previousDate) {
            const group = el('div', 'feast-history-date-group');
            const heading = el('h3', 'feast-history-date');
            const date = el('time', null, when.label);
            if (when.iso) date.setAttribute('datetime', when.key);
            heading.appendChild(date);
            group.appendChild(heading);
            list = el('ul', 'feast-list feast-history-list');
            group.appendChild(list);
            groups.appendChild(group);
            previousDate = when.key;
          }
          const row = el('li', 'feast-item feast-history-entry');
          const time = el('time', 'feast-item-t', when.time);
          if (when.iso) time.setAttribute('datetime', when.iso);
          row.appendChild(time);
          if (meals.length > 1) row.appendChild(mealGroupContent(meals, t));
          else {
            row.appendChild(el('span', 'feast-item-n', entry.name || entry.id));
            if (entry.bite) row.appendChild(el('span', 'feast-flag is-owner', t.ownerBite));
            else if (entry.by === 'owner') row.appendChild(el('span', 'feast-flag is-owner', t.owner));
            if (entry.miss) row.appendChild(el('span', 'feast-flag', t.miss));
          }
          list.appendChild(row);
        }
        if (toggle) {
          toggle.textContent = recentExpanded ? t.historyCollapseRecent : t.historyExpandRecent;
          toggle.setAttribute('aria-expanded', String(recentExpanded));
        }
      }
      if (toggle) {
        content.appendChild(count);
        toggle.type = 'button';
        toggle.onclick = () => {
          if (!alive()) return;
          recentExpanded = !recentExpanded;
          paint();
          toggle.focus({ preventScroll: true });
          keepScroll();
        };
        content.appendChild(toggle);
      }
      paint();
      return content;
    }
    function render() {
      if (!alive()) return;
      const focusedHeatDate = wrap.contains(document.activeElement) && document.activeElement?.classList.contains('feast-heat-cell')
        ? document.activeElement.getAttribute('data-date') : null;
      const sections = [];
      const front = [];
      const hasMeals = data.total > 0 || data.recent.length || data.heatmapDays?.some(day => day?.meals?.length);
      if (hasMeals) front.push(weeklySummaryCard(data, ctx.language));
      if (data.shared?.length) front.push(sharedMealsView(data.shared, data.heatmapTimezone, ctx.language === 'en',
        Boolean(wrap.querySelector('.feast-shared-history')?.open)));
      if (data.recent.length) front.push(block(t.recent, renderRecent()));
      const stats = el('span', 'feast-stats feast-history-stats');
      // known is the server's full distinct count; top is capped to twelve rows.
      for (const [label, value] of [[t.statTotal, data.total], [t.statToday, data.today], [t.statKnown, data.known ?? 0]]) {
        const stat = el('span', 'feast-stat');
        stat.appendChild(el('span', 'feast-stat-v', value));
        stat.appendChild(el('span', 'feast-stat-k', label));
        stats.appendChild(stat);
      }
      const overview = el('span', 'feast-block feast-history-overview');
      overview.append(el('span', 'feast-block-t', t.historyOverview), stats);
      const { heatmap, recentTaste, days } = historyVisuals(data.recent, t, Date.now(), data.heatmapDays, data.heatmapTimezone);
      const heat = el('div');
      heat.appendChild(heatmap);
      const detail = el('section', 'feast-heatmap-detail');
      detail.setAttribute('aria-label', t.historyDayTitle);
      detail.setAttribute('aria-live', 'polite');
      heat.appendChild(detail);
      if (!days.some((day) => day.date === selectedHeatDate)) selectedHeatDate = null;
      const cells = [...heatmap.querySelectorAll('.feast-heat-cell')];
      function paintDay() {
        detail.replaceChildren();
        const day = days.find((entry) => entry.date === selectedHeatDate);
        detail.hidden = !day;
        for (const cell of cells) cell.setAttribute('aria-pressed', String(cell.getAttribute('data-date') === selectedHeatDate));
        if (!day) return;
        detail.appendChild(el('h3', 'feast-history-subtitle', `${day.date} · ${t.historyDayTitle}`));
        const meals = Array.isArray(day.meals) ? day.meals : [];
        const notes = Array.isArray(day.notes) ? day.notes : [];
        if (!meals.length && !notes.length) {
          detail.appendChild(el('p', 'feast-note', t.historyDayEmpty));
          return;
        }
        if (data.heatmapTimezone) detail.appendChild(el('p', 'feast-note', `${t.historyDayTimeHint} · ${data.heatmapTimezone}`));
        if (meals.length) {
          detail.appendChild(el('h4', 'feast-history-subtitle', t.historyDayMeals));
          const list = el('ul', 'feast-list feast-history-list');
          for (const entries of groupMealEntries(meals, (at) => recentWhen(at).key)) {
            const meal = entries[0];
            const row = el('li', 'feast-item');
            const when = recentWhen(meal.at);
            const time = el('time', 'feast-item-t', when.time);
            if (when.iso) time.setAttribute('datetime', when.iso);
            row.appendChild(time);
            if (entries.length > 1) row.appendChild(mealGroupContent(entries, t, true));
            else {
              row.appendChild(el('span', 'feast-item-n', meal.name || meal.id));
              if (meal.by === 'owner' || meal.by === 'self') row.appendChild(el('span', 'feast-flag', meal.by === 'owner' ? t.historyDayOwner : t.historyDaySelf));
              if (meal.bite) row.appendChild(el('span', 'feast-flag is-owner', t.historyDayBite));
              if (meal.miss) row.appendChild(el('span', 'feast-flag', t.miss));
            }
            list.appendChild(row);
          }
          detail.appendChild(list);
        }
        detail.appendChild(el('h4', 'feast-history-subtitle', t.historyDayNotes));
        if (!notes.length) detail.appendChild(el('p', 'feast-note', t.historyDayNoNotes));
        for (const note of notes) {
          const memory = el('div', 'feast-heatmap-note');
          const when = recentWhen(note.at);
          memory.appendChild(el('p', 'feast-note', `${when.time} · ${note.name || note.id}`));
          memory.appendChild(el('blockquote', 'feast-memory-note', note.note));
          detail.appendChild(memory);
        }
      }
      for (const cell of cells) {
        cell.onclick = () => {
          if (!alive()) return;
          const date = cell.getAttribute('data-date');
          selectedHeatDate = selectedHeatDate === date ? null : date;
          paintDay();
          keepScroll();
        };
        cell.onkeydown = (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          if (!event.repeat) cell.click();
        };
      }
      paintDay();
      const heatLegend = el('div', 'feast-chart-legend');
      t.historyHeatLevels.forEach((label, index) => {
        const entry = el('span');
        const key = el('i', 'feast-heat-key');
        key.setAttribute('data-level', index);
        key.setAttribute('aria-hidden', 'true');
        entry.append(key, document.createTextNode(label));
        heatLegend.appendChild(entry);
      });
      heat.appendChild(heatLegend);
      heat.appendChild(el('p', 'feast-note feast-history-note', days === data.heatmapDays ? t.historyHeatmapHint : t.historyHeatmapFallbackHint));
      sections.push(block(t.historyHeatmap, heat));
      if(ctx.language==='en')sections.push(el('p','feast-history-note',t.uiContentLanguage));
      if (!hasMeals) {
        const empty = el('div');
        empty.appendChild(el('p', 'feast-history-note', t.historyEmpty));
        const steps = el('ol', 'feast-history-steps');
        steps.appendChild(el('li', null, t.historyEmptyMenu));
        steps.appendChild(el('li', null, t.historyEmptyReturn));
        empty.appendChild(steps);
        front.push(block(t.historyStart, empty));
      }
      const profile = el('div');
      if (data.profile?.avg) {
        profile.appendChild(el('h3', 'feast-history-subtitle', t.historyEatenChart));
        profile.appendChild(tasteRadar(data.profile.avg, t, recentTaste));
        if (recentTaste) {
          const legend = el('div', 'feast-chart-legend feast-radar-legend');
          for (const [label, className] of [[t.historyTasteAll, 'feast-radar-key'], [t.historyTasteRecent, 'feast-radar-key is-recent']]) {
            const entry = el('span');
            const key = el('i', className);
            key.setAttribute('aria-hidden', 'true');
            entry.append(key, document.createTextNode(label));
            legend.appendChild(entry);
          }
          profile.appendChild(legend);
        }
        const graph = tasteRows(data.profile.avg);
        graph.classList.add('feast-history-chart');
        graph.setAttribute('role', 'group');
        graph.setAttribute('aria-label', t.historyEatenChart);
        for (let index = 0; index < graph.children.length; index += 1) {
          const row = graph.children[index];
          row.querySelector('.feast-taste-k').textContent = t.historyTasteLabels[TASTE_ORDER[index]];
          row.querySelector('.feast-taste-bar').setAttribute('aria-hidden', 'true');
        }
        profile.appendChild(graph);
        profile.appendChild(el('p', 'feast-note feast-history-note', t.historyExperienceSummary));
      } else {
        profile.appendChild(el('p', 'feast-line feast-history-note', t.historyNoGraph));
      }
      profile.appendChild(historyInsights(data, ctx.language));
      const likeCount = Number.isFinite(data.profile?.preferenceCount) ? data.profile.preferenceCount : null;
      if (likeCount !== null) {
        profile.appendChild(el('p', 'feast-line feast-history-note', t.historyExplicitLikes.replace('{count}', String(likeCount))));
      }
      const profileLines = Array.isArray(data.profile?.lines) ? data.profile.lines : [];
      if (profileLines.length) {
        const details = el('details', 'feast-history-profile-details');
        details.open = profileExpanded;
        details.appendChild(el('summary', null, t.historyProfileDetails));
        const exact = el('ul', 'feast-history-profile-lines');
        // Keep every backend line exactly as supplied, even in the English UI.
        for (const value of profileLines) exact.appendChild(el('li', 'feast-line', value));
        details.appendChild(exact);
        details.addEventListener('toggle', () => { if (alive()) profileExpanded = details.open; });
        profile.appendChild(details);
      }
      sections.push(block(t.profile, profile));
      if (data.favorites?.length) {
        const cards = el('div', 'feast-memory-cards');
        for (const memory of data.favorites.slice(0, 6)) {
          const card = el('article', 'feast-liked-memory');
          card.setAttribute('data-memory-id', memory.id);
          card.appendChild(el('h3', 'feast-history-subtitle', memory.name));
          card.appendChild(el('p', 'feast-note', [memory.cuisine, memories.count(memory.count)].filter(Boolean).join(' · ')));
          if (memory.note) card.appendChild(el('blockquote', 'feast-memory-note', memory.note));
          cards.appendChild(card);
        }
        sections.push(block(memories.title, cards));
      }
      if (data.top?.length) {
        const list = el('ul', 'feast-list feast-history-list');
        for (const item of data.top) {
          const row = el('li', 'feast-item');
          row.appendChild(el('span', 'feast-item-n', item.name));
          row.appendChild(el('span', 'feast-item-t', `×${item.n}`));
          list.appendChild(row);
        }
        const content = el('div');
        content.appendChild(el('p', 'feast-note feast-history-note', t.historyMostEatenHint));
        content.appendChild(list);
        if (Math.max(...data.top.map((item) => item.n)) <= 1 && data.top.length > 4) {
          let expanded = false;
          const toggle = el('button', 'feast-history-top-toggle', t.historyExpandTop);
          const update = () => {
            [...list.children].forEach((row, index) => { row.hidden = !expanded && index >= 4; });
            toggle.setAttribute('aria-expanded', String(expanded));
            toggle.textContent = expanded ? t.historyCollapseTop : t.historyExpandTop;
          };
          toggle.onclick = () => { expanded = !expanded; update(); };
          update();
          content.appendChild(toggle);
        }
        sections.push(block(t.top, content));
      }
      if (data.reactions?.length) {
        const content = el('div');
        const list = el('ul', 'feast-list feast-history-list');
        for (const reaction of data.reactions) {
          const row = el('li', 'feast-item');
          const word = reaction.liked === true ? t.like : reaction.liked === false ? t.dislike : t.ok;
          row.appendChild(el('span', 'feast-item-t', word));
          row.appendChild(el('span', 'feast-item-n', `${reaction.name || reaction.id}${reaction.note ? `——${reaction.note}` : ''}`));
          list.appendChild(row);
        }
        content.appendChild(list);
        front.push(block(t.reactions, content));
      }
      const archive = el('details', 'feast-history-archive');
      archive.open = Boolean(wrap.querySelector('.feast-history-archive')?.open);
      const summary = el('summary', null, t === TABLE.zh ? '饮食日历、口味与统计' : 'Food calendar, tastes and stats');
      summary.appendChild(overview);
      archive.append(summary, ...sections);
      if (hasMeals || data.reactions?.length || data.heatmapDays?.some(day => day?.notes?.length) || data.profile?.lines?.length) front.unshift(archive);
      wrap.replaceChildren(...front);
      if (focusedHeatDate) cells.find((cell) => cell.getAttribute('data-date') === focusedHeatDate)?.focus({ preventScroll: true });
    }
    function dispose() {
      if (disposed) return;
      keepScroll();
      disposed = true;
      request += 1;
      for (const node of scrollNodes) node.removeEventListener('scroll', onScroll);
      ctx.signal?.removeEventListener?.('abort', dispose);
    }
    ctx.signal?.addEventListener?.('abort', dispose, { once: true });
    await load();
    return { dispose };
  },
};

// ---------------------------------------------------------------------------
// 今天面板（她的一天）
// ---------------------------------------------------------------------------

/**
 * 她自己写下的这一天。
 *
 * 与别的面板不同，这一页是**读**为主：今天/明天的时间线、此刻落在哪一段、
 * 有几天往期。能动手的只有两处——请她写明天、临时改一段。
 *
 * 「此刻」不调 momentLine：那是给模型看的，末尾带着「不用特意跟主人汇报」。
 * 服务端 list 给的是 nowItem（当前那一段）和 nowMinute，这里自己拼句子。
 */
