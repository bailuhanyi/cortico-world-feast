import { el, option, tasteRows, tasteTags, tasteRadar, block, withPlace, line, viewMemory, viewScrollTop, setViewScrollTop, replaceViewIsland, MENU_PAGE, toast } from '../shared.js';
import { INSIGHT_CSS, VISUAL_CSS } from '../styles.js';
import { flavorBand, dominantTaste } from '../shared.js';
export const comboPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    const firstLoad = el('div', 'feast-empty', t.loading);
    root.appendChild(firstLoad);
    const memory = await viewMemory(ctx, 'combo');
    const browse = memory.browse ?? {};
    const draft = memory.drafts.combo ?? {};
    const PAGE = 8;
    const picked = new Map((Array.isArray(draft.picked) ? draft.picked : []).filter((id) => typeof id === 'string').map((id) => [id, true]));
    let editing = typeof draft.editing === 'string' ? draft.editing : null;
    let activeSubtab = editing || picked.size || draft.name ? 'build' : 'presets';
    const build = {
      filter: {
        category: typeof browse.filter?.category === 'string' ? browse.filter.category : undefined,
        cuisine: typeof browse.filter?.cuisine === 'string' ? browse.filter.cuisine : undefined,
      },
      q: typeof browse.q === 'string' ? browse.q : '',
    };
    // Start legacy browse state compactly; remember explicit expansion in this layout.
    let shown = browse.candidatePageSize === PAGE ? Math.max(PAGE, Math.floor(Number(browse.shown) || PAGE)) : PAGE;
    let outerScroll = Math.max(0, Number(browse.scrollTop) || 0);
    let pickScroll = Math.max(0, Number(browse.pickScrollTop) || 0);
    let data = null;
    const seeds = new Map();
    let pendingBox = null;
    let confirmId = null;
    let disposed = false;
    let request = 0;
    let loading = false;
    let writing = false;
    let refreshAfterWrite = false;
    let rendered = false;
    let ticker = null;
    let actionFocus = null;
    const alive = () => !disposed && !ctx.signal?.aborted;
    const busy = () => loading || writing;
    if (!alive()) return { dispose() {} };
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);
    const status = el('div', 'feast-line');
    status.setAttribute('role', 'status');
    status.setAttribute('data-combo-status', 'true');
    const wrap = el('div', 'feast-combo-page');
    root.appendChild(status);
    root.appendChild(wrap);
    firstLoad.remove();

    const nameInput = el('input');
    nameInput.className = 'feast-search';
    nameInput.placeholder = t.comboNamePh;
    nameInput.setAttribute('aria-label', t.comboNamePh);
    nameInput.value = typeof draft.name === 'string' ? draft.name : '';
    nameInput.oninput = () => syncDraft();
    const searchInput = el('input');
    searchInput.type = 'search';
    searchInput.setAttribute('type', 'search');
    searchInput.className = 'feast-search';
    searchInput.placeholder = t.comboSearchPh;
    searchInput.setAttribute('aria-label', t.comboSearchPh);
    searchInput.value = build.q;
    function searchChanged(e) {
      if (!alive() || writing || e?.isComposing) return;
      build.q = String(searchInput.value ?? '').trim();
      shown = PAGE;
      pickScroll = 0;
      render({ resetPick: true });
    }
    searchInput.oninput = searchChanged;
    searchInput.addEventListener('compositionend', searchChanged);

    function syncDraft() {
      const next = { name: String(nameInput.value ?? ''), picked: [...picked.keys()], editing };
      const previous = memory.drafts.combo;
      if (previous?.name === next.name && previous.editing === next.editing
        && Array.isArray(previous.picked) && previous.picked.length === next.picked.length
        && previous.picked.every((id, index) => id === next.picked[index])) return previous;
      memory.drafts.combo = next;
      return next;
    }
    function clearDraft(submitted = memory.drafts.combo) {
      // A result from an old mount must not erase a newer mount's edits.
      if (memory.drafts.combo !== submitted) return;
      delete memory.drafts.combo;
      if (!alive()) return;
      editing = null;
      picked.clear();
      nameInput.value = '';
      activeSubtab = 'custom';
    }
    function rememberBrowse(capture = true) {
      if (capture && rendered) {
        outerScroll = viewScrollTop(root, wrap);
        const pick = wrap.querySelector('.feast-pick');
        if (pick) pickScroll = pick.scrollTop;
      }
      memory.saveBrowse({ filter: { ...build.filter }, q: build.q, scrollTop: outerScroll, pickScrollTop: pickScroll, shown, candidatePageSize: PAGE });
    }
    function onScroll() { if (alive() && rendered) rememberBrowse(); }
    const scrollNodes = [wrap];
    for (let node = root; node && node !== document.body && node !== document.documentElement; node = node.parentElement ?? node.host) {
      if (typeof node.addEventListener === 'function') scrollNodes.push(node);
    }
    for (const node of scrollNodes) node.addEventListener('scroll', onScroll, { passive: true });
    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = `feast-line${bad ? ' is-bad' : ''}`;
      status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      if (bad) {
        const retry = el('button', null, t.uiRetry);
        retry.onclick = () => { if (!busy()) void refresh(); };
        status.appendChild(retry);
      }
    }
    function syncBusy() {
      if (!alive()) return;
      for (const button of wrap.querySelectorAll('button')) button.disabled = busy();
      for (const input of wrap.querySelectorAll('input, select')) input.disabled = writing;
    }
    function remainMin(p) {
      const ttl = Number(p?.ttlMin) || 30;
      const at = Number(p?.at) || 0;
      const leftMs = at + ttl * 60_000 - Date.now();
      return leftMs <= 0 ? 0 : Math.ceil(leftMs / 60_000);
    }
    function newSeed(id) { return `${id}|${Date.now().toString(36)}`; }

    function rememberActionFocus() {
      const active = root.activeElement ?? document.activeElement;
      actionFocus = active?.getAttribute?.('data-combo-action') ?? actionFocus;
    }
    function restoreActionFocus() {
      if (!actionFocus || !alive()) return;
      const active = root.activeElement ?? document.activeElement;
      if (active && root.contains(active) && !active.getAttribute?.('data-combo-action')) { actionFocus = null; return; }
      const node = Array.from(wrap.querySelectorAll('[data-combo-action]')).find((button) => button.getAttribute('data-combo-action') === actionFocus && !button.closest('[role="tabpanel"]')?.hidden) ?? wrap.querySelector('[aria-selected="true"]');
      if (!node) return;
      if (node.disabled) return;
      node.focus({ preventScroll: true });
      actionFocus = null;
    }
    async function refresh({ afterWrite = false, previewId = null } = {}) {
      if (!alive()) return false;
      const current = ++request;
      rememberActionFocus();
      loading = true;
      refreshAfterWrite = refreshAfterWrite || afterWrite;
      if (!data) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      showStatus(data ? t.uiUpdating : '');
      syncBusy();
      try {
        // Commit data and seeds together, so a failed preview cannot change the served table.
        const bare = await ctx.invoke('list', [{ resolve: false }]);
        if (!alive() || current !== request) return false;
        const cards = [...(bare.presets ?? []), ...(bare.custom ?? [])];
        const nextSeeds = new Map();
        for (const c of cards) nextSeeds.set(c.id, c.id === previewId ? newSeed(c.id) : (seeds.get(c.id) ?? newSeed(c.id)));
        const next = await ctx.invoke('list', [{ seeds: Object.fromEntries(nextSeeds) }]);
        if (!alive() || current !== request) return false;
        data = next;
        seeds.clear();
        for (const [id, seed] of nextSeeds) seeds.set(id, seed);
        const liveDishes = new Set((data.items ?? []).map((d) => d.id));
        for (const id of picked.keys()) if (!liveDishes.has(id)) picked.delete(id);
        if (editing && !(data.custom ?? []).some((c) => c.id === editing)) editing = null;
        if (build.filter.category && !(data.categories ?? []).includes(build.filter.category)) build.filter.category = undefined;
        const cuisines = build.filter.category ? (data.categoryCuisines?.[build.filter.category] ?? []) : (data.cuisines ?? []);
        if (build.filter.cuisine && !cuisines.includes(build.filter.cuisine)) build.filter.cuisine = undefined;
        if (picked.size || editing || nameInput.value) syncDraft();
        else delete memory.drafts.combo;
        loading = false;
        refreshAfterWrite = false;
        confirmId = null;
        showStatus();
        render();
        return true;
      } catch {
        if (!alive() || current !== request) return false;
        loading = false;
        if (!data) wrap.replaceChildren();
        showStatus(refreshAfterWrite ? t.uiSavedRefreshFailed : t.uiRefreshFailed, true);
        syncBusy();
        restoreActionFocus();
        return false;
      }
    }
    async function writeAction(method, args, { message, clearBuilder = false } = {}) {
      if (!alive() || busy()) return;
      const submitted = memory.drafts.combo;
      rememberActionFocus();
      writing = true;
      confirmId = null;
      showStatus(method === 'save' ? t.comboSaving : t.uiUpdating);
      syncBusy();
      let result;
      try {
        result = await ctx.invoke(method, args);
      } catch (err) {
        if (alive()) toast(root, ctx, t.failed(err?.message ?? err), true);
        writing = false;
        if (alive()) { showStatus(); render(); }
        return;
      }
      if (!result?.ok) {
        if (alive()) toast(root, ctx, result?.message ?? t.sayNo, true);
        writing = false;
        if (alive()) { showStatus(); render(); }
        return;
      }
      if (clearBuilder) clearDraft(submitted);
      if (!alive()) { writing = false; return; }
      const receipt = method === 'save' ? (args[0]?.id ? t.comboUpdated : t.comboSaved)(result.combo?.name ?? args[0]?.name ?? '')
        : method === 'remove' ? t.comboDeleted : (result.message ?? t.sayOk);
      toast(root, ctx, message ? message(result) : receipt);
      // The write has completed. Retry below is read-only even when this refresh fails.
      render();
      await refresh({ afterWrite: true });
      writing = false;
      syncBusy();
      restoreActionFocus();
    }

    function pendingStrip(p) {
      const strip = el('div', 'feast-strip');
      const isTable = p.isTable || (p.total ?? 1) > 1;
      const title = isTable ? `${t.comboTable}${p.tableName ? ` · ${p.tableName}` : ''}` : p.name;
      strip.appendChild(el('b', null, `🍽 ${title}`));
      if (isTable) {
        const n = Number(p.remaining ?? p.left?.length ?? 0);
        const total = Number(p.total ?? n);
        strip.appendChild(el('span', 'feast-dim', t.comboLeft(n, total)));
        if (p.left?.length) strip.appendChild(el('span', 'feast-dim', p.left.join('、')));
      } else {
        strip.appendChild(el('span', 'feast-dim', `${t.pending} · ${t.pendingHint}`));
      }
      const left = el('span', 'feast-left', t.pendingLeft(remainMin(p)));
      strip.appendChild(left);
      pendingBox = { el: left, p };
      return strip;
    }
    function setCard(c, isCustom) {
      const card = el('div', 'feast-set');
      const flavor = dominantTaste(c) || (c.dishes ?? []).map(dominantTaste).find(Boolean);
      if (flavor) flavorBand(card, { flavor });
      if (data?.pending?.comboId && data.pending.comboId === c.id) card.className += ' is-cur';
      const h = el('div', 'feast-set-h');
      h.appendChild(el('span', 'feast-set-n', c.name));
      h.appendChild(el('span', 'feast-set-m', [t.comboSize(c.size), c.line].filter(Boolean).join(' · ')));
      card.appendChild(h);
      if (c.desc) card.appendChild(el('div', 'feast-set-d', c.desc));
      if (c.dishes?.length) {
        const row = el('div', 'feast-set-dishes');
        for (const d of c.dishes) row.appendChild(el('span', null, d.name));
        card.appendChild(row);
      } else if (c.missing?.length) {
        card.appendChild(el('div', 'feast-miss', t.comboMissing(c.missing.join('；'))));
      }
      const acts = el('div', 'feast-set-acts');
      const preview = el('button', null, t.comboPick);
      preview.setAttribute('aria-label', `${t.comboPick}: ${c.name}`);
      preview.setAttribute('data-combo-action', `preview:${c.id}`);
      preview.onclick = () => { if (alive() && !busy()) void refresh({ previewId: c.id }); };
      acts.appendChild(preview);
      const serve = el('button', 'feast-btn-primary', t.comboServe);
      serve.setAttribute('aria-label', `${t.comboServe}: ${c.name}`);
      serve.setAttribute('data-combo-action', `serve:${c.id}`);
      serve.onclick = () => void writeAction('serve', [{ id: c.id, seed: seeds.get(c.id) }], {
        message: (r) => t.served(`${c.name}（${r.dishes?.length ?? c.size}）`),
      });
      acts.appendChild(serve);
      if (isCustom) {
        const edit = el('button', null, t.comboEdit);
        edit.setAttribute('aria-label', `${t.comboEdit}: ${c.name}`);
        edit.setAttribute('data-combo-action', `edit:${c.id}`);
        edit.onclick = () => {
          if (!alive() || busy()) return;
          editing = c.id;
          activeSubtab = 'build';
          picked.clear();
          const live = new Set((data.items ?? []).map((d) => d.id));
          for (const id of c.picked ?? (c.dishes ?? []).map((d) => d.id)) if (live.has(id)) picked.set(id, true);
          nameInput.value = c.name;
          syncDraft();
          render();
        };
        acts.appendChild(edit);
        const del = el('button', null, confirmId === c.id ? t.comboConfirmRemove : t.comboRemove);
        del.setAttribute('aria-label', `${confirmId === c.id ? t.comboConfirmRemove : t.comboRemove}: ${c.name}`);
        del.setAttribute('data-combo-action', `remove:${c.id}`);
        del.onclick = () => {
          if (!alive() || busy()) return;
          if (confirmId !== c.id) { confirmId = c.id; render(); return; }
          void writeAction('remove', [c.id]);
        };
        acts.appendChild(del);
      }
      card.appendChild(acts);
      return card;
    }
    function buildZone() {
      const box = el('div', 'feast-build');
      box.appendChild(el('h2', 'feast-block-t', editing ? `${t.comboEdit} · ${t.comboBuild}` : t.comboBuild));
      const bar = el('div', 'feast-build-bar');
      const catSel = el('select');
      catSel.setAttribute('aria-label', t.allCats);
      catSel.setAttribute('data-combo-filter', 'category');
      catSel.appendChild(option(t.allCats, ''));
      for (const c of data?.categories ?? []) catSel.appendChild(option(c, c));
      catSel.value = build.filter.category ?? '';
      catSel.onchange = () => {
        if (!alive() || writing) return;
        build.filter.category = catSel.value || undefined;
        const ok = build.filter.category ? (data?.categoryCuisines?.[catSel.value] ?? []) : (data?.cuisines ?? []);
        if (build.filter.cuisine && !ok.includes(build.filter.cuisine)) build.filter.cuisine = undefined;
        shown = PAGE;
        render({ resetPick: true });
      };
      bar.appendChild(catSel);
      const cuiSel = el('select');
      cuiSel.setAttribute('aria-label', t.allCuisines);
      cuiSel.setAttribute('data-combo-filter', 'cuisine');
      cuiSel.appendChild(option(t.allCuisines, ''));
      const cuisines = build.filter.category ? (data?.categoryCuisines?.[build.filter.category] ?? []) : (data?.cuisines ?? []);
      for (const c of cuisines) cuiSel.appendChild(option(c, c));
      cuiSel.value = build.filter.cuisine ?? '';
      cuiSel.onchange = () => {
        if (!alive() || writing) return;
        build.filter.cuisine = cuiSel.value || undefined;
        shown = PAGE;
        render({ resetPick: true });
      };
      bar.appendChild(cuiSel);
      bar.appendChild(searchInput);
      box.appendChild(bar);
      const list = (data?.items ?? []).filter((d) => {
        if (build.filter.category && d.category !== build.filter.category) return false;
        if (build.filter.cuisine && d.cuisine !== build.filter.cuisine) return false;
        if (build.q) {
          const query = build.q.toLocaleLowerCase();
          const fields = [d.name, d.cuisine, d.category, d.region, ...(d.keywords ?? [])];
          if (!fields.some((value) => String(value ?? '').toLocaleLowerCase().includes(query))) return false;
        }
        return true;
      });
      box.appendChild(el('h3', 'feast-block-t', t.comboCandidates));
      const grid = el('div', 'feast-pick');
      grid.addEventListener('scroll', onScroll, { passive: true });
      for (const d of list.slice(0, shown)) {
        const on = picked.has(d.id);
        const chip = el('button', `feast-chip${on ? ' is-on' : ''}`);
        chip.setAttribute('data-combo-candidate-id', d.id);
        chip.setAttribute('aria-pressed', String(on));
        chip.appendChild(el('span', 'feast-chip-n', `${on ? '✓ ' : ''}${d.name}`));
        chip.appendChild(el('span', 'feast-chip-m', `${d.cuisine} · ${d.category}`));
        chip.onclick = () => {
          if (!alive() || busy()) return;
          if (picked.has(d.id)) picked.delete(d.id);
          else if (picked.size >= (data?.max ?? 12)) {
            toast(root, ctx, t.comboLimit(data?.max ?? 12), true);
            return;
          } else picked.set(d.id, true);
          syncDraft();
          render({ focusCandidateId: d.id });
        };
        grid.appendChild(chip);
      }
      if (!list.length) grid.appendChild(el('div', 'feast-empty', t.comboNoCandidates));
      box.appendChild(grid);
      box.appendChild(el('div', 'feast-count', t.comboCandidateCount(Math.min(shown, list.length), list.length)));
      if (shown < list.length) {
        const more = el('button', null, t.more(Math.min(PAGE, list.length - shown)));
        more.setAttribute('data-combo-more', 'true');
        more.onclick = () => {
          if (!alive() || busy()) return;
          shown = Math.min(list.length, shown + PAGE);
          render({ focusMore: true });
        };
        box.appendChild(more);
      }

      const selectedBox = el('div', 'feast-block');
      selectedBox.appendChild(el('h3', 'feast-block-t', t.comboSelected));
      const selectedList = el('div', 'feast-combo-selected');
      const selectedDishes = [...picked.keys()].map((id) => data?.items?.find((dish) => dish.id === id)).filter(Boolean);
      if (!selectedDishes.length) selectedList.appendChild(el('div', 'feast-count', t.comboNoSelected));
      for (const dish of selectedDishes) {
        const row = el('div', 'feast-combo-selected-item');
        row.appendChild(el('span', null, `${dish.name} · ${dish.cuisine} · ${dish.category}`));
        const remove = el('button', null, t.comboRemoveOne);
        remove.setAttribute('data-combo-remove-id', dish.id);
        remove.setAttribute('aria-label', t.comboRemoveDish(dish.name));
        remove.onclick = () => {
          if (!alive() || busy()) return;
          const ids = [...picked.keys()];
          const index = ids.indexOf(dish.id);
          picked.delete(dish.id);
          syncDraft();
          render({ focusSelectedId: ids[index + 1] ?? ids[index - 1] ?? null, focusSearch: !ids[index + 1] && !ids[index - 1] });
        };
        row.appendChild(remove);
        selectedList.appendChild(row);
      }
      selectedBox.appendChild(selectedList);
      box.appendChild(selectedBox);
      box.appendChild(el('div', 'feast-count', t.comboPicked(picked.size, data?.max ?? 12)));
      box.appendChild(nameInput);
      const acts = el('div', 'feast-set-acts');
      const save = el('button', 'feast-btn-primary', editing ? t.comboEdit : t.comboBuild);
      save.setAttribute('data-combo-action', 'save');
      save.onclick = () => {
        const payload = { name: String(nameInput.value ?? '').trim(), dishes: [...picked.keys()] };
        if (editing) payload.id = editing;
        void writeAction('save', [payload], { clearBuilder: true });
      };
      acts.appendChild(save);
      const serveNow = el('button', null, t.comboServe);
      serveNow.setAttribute('data-combo-action', 'serve-selected');
      serveNow.setAttribute('aria-label', `${t.comboServe}: ${t.comboSelected}`);
      serveNow.onclick = () => {
        if (!alive() || busy()) return;
        if (!picked.size) { toast(root, ctx, t.comboNoDish, true); return; }
        const count = picked.size;
        void writeAction('serve', [{ dishes: [...picked.keys()], name: String(nameInput.value ?? '').trim() || undefined }], {
          clearBuilder: true,
          message: (r) => t.served(`${r.combo?.name ?? t.comboTable}（${r.dishes?.length ?? count}）`),
        });
      };
      acts.appendChild(serveNow);
      if (editing) {
        const cancel = el('button', null, t.sayCancel);
        cancel.setAttribute('data-combo-action', 'cancel-edit');
        cancel.onclick = () => {
          if (!alive() || busy()) return;
          clearDraft();
          render();
        };
        acts.appendChild(cancel);
      }
      box.appendChild(acts);
      box.appendChild(el('div', 'feast-set-d', t.comboHint));
      return box;
    }
    function render({ resetPick = false, focusCandidateId = null, focusSelectedId = null, focusSearch = false, focusMore = false } = {}) {
      if (!alive() || !data) return;
      if (rendered) rememberBrowse();
      if (resetPick) pickScroll = 0;
      const a = root.activeElement ?? document.activeElement;
      const focusNode = (a === searchInput || a === nameInput) ? a : null;
      const focusFilter = a?.getAttribute?.('data-combo-filter') ?? null;
      rememberActionFocus();
      const focusSel = focusNode ? { start: focusNode.selectionStart, end: focusNode.selectionEnd } : null;
      wrap.replaceChildren();
      pendingBox = null;
      if (data.pending) wrap.appendChild(pendingStrip(data.pending));
      const tabs = el('div', 'feast-combo-tabs');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', t.comboTable);
      const panels = new Map();
      const tabButtons = [];
      const selectTab = (key, focus = false) => {
        activeSubtab = key;
        for (const button of tabButtons) {
          const selected = button.getAttribute('data-combo-tab') === key;
          button.setAttribute('aria-selected', String(selected));
          button.tabIndex = selected ? 0 : -1;
          if (selected && focus) button.focus({ preventScroll: true });
        }
        for (const [panelKey, panel] of panels) panel.hidden = panelKey !== key;
      };
      for (const [key, label] of [['presets', `${t.comboPresetTab} (${data.presets?.length ?? 0})`], ['custom', `${t.comboCustomTab} (${data.custom?.length ?? 0})`], ['build', t.comboBuild]]) {
        const tab = el('button', null, label);
        tab.id = `feast-combo-tab-${key}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('data-combo-tab', key);
        tab.setAttribute('aria-controls', `feast-combo-panel-${key}`);
        tab.onclick = () => { if (!busy()) selectTab(key); };
        tab.onkeydown = (event) => {
          if (busy() || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const index = tabButtons.indexOf(tab);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
          selectTab(tabButtons[next].getAttribute('data-combo-tab'), true);
        };
        tabButtons.push(tab);
        tabs.appendChild(tab);
        const panel = el('section');
        panel.id = `feast-combo-panel-${key}`;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panels.set(key, panel);
      }
      wrap.appendChild(tabs);
      for (const [key, cards, custom] of [['presets', data.presets, false], ['custom', data.custom, true]]) {
        const grid = el('div', 'feast-combo-grid');
        if (cards?.length) for (const card of cards) grid.appendChild(setCard(card, custom));
        else grid.appendChild(el('div', 'feast-empty', custom ? t.comboNone : t.comboEmpty));
        panels.get(key).appendChild(grid);
      }
      panels.get('build').appendChild(buildZone());
      for (const panel of panels.values()) wrap.appendChild(panel);
      selectTab(activeSubtab);
      syncBusy();
      setViewScrollTop(root, wrap, outerScroll);
      const candidates = Array.from(wrap.querySelectorAll('.feast-chip'));
      const selectedButtons = Array.from(wrap.querySelectorAll('[data-combo-remove-id]'));
      const focusTarget = focusCandidateId
        ? candidates.find((node) => node.getAttribute('data-combo-candidate-id') === focusCandidateId)
        : focusSelectedId
          ? selectedButtons.find((node) => node.getAttribute('data-combo-remove-id') === focusSelectedId)
          : focusSearch || (focusMore && !wrap.querySelector('[data-combo-more="true"]'))
            ? searchInput
            : focusMore
              ? wrap.querySelector('[data-combo-more="true"]')
              : focusFilter
                ? Array.from(wrap.querySelectorAll('select')).find((node) => node.getAttribute('data-combo-filter') === focusFilter)
                : focusNode;
      if (focusTarget) {
        try { focusTarget.focus({ preventScroll: true }); } catch { /* Older hosts may not retain focus. */ }
        if (focusTarget === focusNode && typeof focusSel?.start === 'number') {
          try { focusTarget.setSelectionRange(focusSel.start, focusSel.end); } catch { /* Ignore a stale cursor range. */ }
        }
      }
      restoreActionFocus();
      const pick = wrap.querySelector('.feast-pick');
      if (pick) pick.scrollTop = pickScroll;
      rendered = true;
      rememberBrowse(false);
    }
    function dispose() {
      if (disposed) return;
      if (rendered) rememberBrowse();
      disposed = true;
      request++;
      ticker?.dispose?.();
      for (const node of scrollNodes) node.removeEventListener('scroll', onScroll);
      ctx.signal?.removeEventListener?.('abort', dispose);
    }
    ctx.signal?.addEventListener?.('abort', dispose, { once: true });
    await refresh();
    if (alive()) {
      // Retain the pre-existing waiting-strip ticker; no new polling timer is added.
      ticker = ctx.interval?.(() => {
        if (!alive() || !pendingBox) return;
        const left = remainMin(pendingBox.p);
        if (left <= 0) {
          pendingBox.el.textContent = t.pendingGone;
          pendingBox = null;
          return;
        }
        pendingBox.el.textContent = t.pendingLeft(left);
      }, 20_000);
    }
    return { dispose };
  },
};

