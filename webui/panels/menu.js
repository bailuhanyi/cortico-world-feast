import { el, option, tasteRows, tasteTags, tasteRadar, block, withPlace, line, viewMemory, viewScrollTop, setViewScrollTop, replaceViewIsland, MENU_PAGE, toast } from '../shared.js';
import { insightTags, sceneFilters } from '../insights.js';
import { INSIGHT_CSS, VISUAL_CSS } from '../styles.js';
import { flavorBand } from '../shared.js';
export const menuPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const wishes = t === TABLE.zh
      ? { filter: '想端清单', title: '下次想端给她', want: '⭐ 想端', wanted: '⭐ 已在清单', added: '已经记下，下次想端给她。', removed: '已从想端清单移出，随时可以再添。', empty: '看到想端给她的菜，轻点「⭐ 想端」就能留在这里。' }
      : { filter: 'Wishlist', title: 'To serve her next time', want: '⭐ Save for later', wanted: '⭐ On the list', added: 'Saved for a meal with her another time.', removed: 'Removed from the list. You can add it again anytime.', empty: 'See a dish you would like to serve her? Tap “⭐ Save for later” to keep it here.' };
    const root = ctx.root;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS;
    root.appendChild(style);

    const memory = await viewMemory(ctx, 'menu');
    if (ctx.signal?.aborted) return { dispose() {} };
    const browse = memory.browse ?? {};
    const drafts = memory.drafts;
    const filter = {};
    for (const key of ['query', 'cuisine', 'category', 'quick']) {
      if (typeof browse.filter?.[key] === 'string') filter[key] = browse.filter[key];
    }
    if (sceneFilters(ctx.language).some(([value]) => value === browse.filter?.quickFilter)) filter.quickFilter = browse.filter.quickFilter;
    const state = { filter, cuisines: [], categories: [], categoryCuisines: {}, wishlist: [], detail: typeof browse.detailId === 'string' ? browse.detailId : null, pending: null, together: null, last: null, recommendations: null };
    let shownCount = Math.max(MENU_PAGE, Math.floor(Number(browse.shownCount) || MENU_PAGE));
    let listScroll = browse.listScroll && typeof browse.listScroll === 'object' ? { ...browse.listScroll } : {};
    let anchorDishId = typeof browse.anchorDishId === 'string' ? browse.anchorDishId : null;
    let listScrollOwner = null;
    let disposed = false;
    let listSeq = 0;
    let detailSeq = 0;
    let recommendSeq = 0;
    let searchTimer = null;
    let composing = false;
    let pendingBox = null;
    let wishlistWriting = false;
    let wishlistReadPending = false;
    let wishlistVersion = 0;
    const alive = () => !disposed && !ctx.signal?.aborted;
    const feedback = el('div', 'feast-note');
    feedback.setAttribute('data-menu-feedback', 'true');
    const updating = el('div', 'feast-note');
    updating.setAttribute('role', 'status');
    root.appendChild(feedback);
    root.appendChild(updating);
    const wrap = el('div', 'feast-menu-page');
    const view = el('div');
    wrap.appendChild(view);
    root.appendChild(wrap);

    // 浏览位置可落盘；自由文字只留在共享会话对象里，回执也不写入 browse。
    function scrollOwner() {
      let node = root;
      while (node) {
        if (Number(node.scrollHeight) > Number(node.clientHeight) && Number(node.clientHeight) > 0) return node;
        node = node.parentNode ?? node.host;
      }
      return root;
    }
    function captureList() {
      if (state.detail) return;
      const owner = scrollOwner();
      listScrollOwner = owner;
      listScroll = { top: Number(owner.scrollTop) || viewScrollTop(root, wrap) };
      const cards = Array.from(view.querySelectorAll('.feast-card'));
      const top = owner.getBoundingClientRect?.().top ?? 0;
      const visible = cards.find((card) => (card.getBoundingClientRect?.().bottom ?? -1) > top);
      if (visible) {
        anchorDishId = visible.getAttribute('data-dish-id');
        listScroll.anchorOffset = (visible.getBoundingClientRect?.().top ?? top) - top;
      }
    }
    function persist() {
      const next = { filter: { ...state.filter }, shownCount, detailId: state.detail, listScroll: { ...listScroll }, anchorDishId };
      try { memory.saveBrowse(next)?.catch?.(() => {}); } catch { /* 浏览状态存储不可阻断菜单操作。 */ }
    }
    function restoreList(focusCard = false) {
      const card = Array.from(view.querySelectorAll('.feast-card')).find((node) => node.getAttribute('data-dish-id') === anchorDishId);
      if (focusCard && card) card.focus({ preventScroll: true });
      const owner = listScrollOwner ?? scrollOwner();
      owner.scrollTop = Number(listScroll.top) || 0;
      if (card && typeof listScroll.anchorOffset === 'number' && card.getBoundingClientRect && owner.getBoundingClientRect) {
        owner.scrollTop = Math.max(0, (Number(owner.scrollTop) || 0) + card.getBoundingClientRect().top - owner.getBoundingClientRect().top - listScroll.anchorOffset);
      }
    }
    function report(text, bad = false, retry = null) {
      if (!alive()) return;
      feedback.replaceChildren(el('span', null, text));
      feedback.setAttribute('role', bad ? 'alert' : 'status');
      feedback.className = bad ? 'feast-note is-bad' : 'feast-note';
      if (retry) {
        const button = el('button', null, t.uiRetry);
        button.onclick = async () => {
          if (!alive()) return;
          button.disabled = true;
          try {
            const ok = await retry();
            if (alive() && ok === true) report(t.sayOk);
          } finally { if (alive()) button.disabled = false; }
        };
        feedback.appendChild(button);
      }
    }
    function busy(value) {
      if (!alive()) return;
      updating.textContent = value ? t.uiUpdating : '';
      view.setAttribute('aria-busy', String(value));
    }
    let focusSave = null;
    let searchNode = null;
    let noteNode = null;
    let inviteNode = null;
    const saveFocus = () => {
      focusSave = null;
      const a = document.activeElement;
      if (a && (a === searchNode || a === noteNode || a === inviteNode)) {
        focusSave = { kind: a === noteNode ? 'note' : a === inviteNode ? 'invite' : 'search', start: a.selectionStart, end: a.selectionEnd };
      } else if (a?.getAttribute?.('data-dish-id')) {
        focusSave = { kind: 'card', id: a.getAttribute('data-dish-id') };
      } else if (a?.getAttribute?.('data-menu-control')) {
        focusSave = { kind: 'control', key: a.getAttribute('data-menu-control') };
      }
    };
    const loadFocus = () => {
      const f = focusSave;
      focusSave = null;
      if (!f || !alive()) return;
      const node = f.kind === 'card' ? Array.from(view.querySelectorAll('.feast-card')).find((card) => card.getAttribute('data-dish-id') === f.id)
        : f.kind === 'control' ? Array.from(view.querySelectorAll('[data-menu-control]')).find((control) => control.getAttribute('data-menu-control') === f.key)
          ?? (f.key === 'more' ? Array.from(view.querySelectorAll('.feast-card')).at(-1) : null)
          : f.kind === 'note' ? noteNode : f.kind === 'invite' ? inviteNode : searchNode;
      if (!node) return;
      node.focus({ preventScroll: true });
      if (typeof f.start === 'number') {
        try { node.setSelectionRange(f.start, f.end); } catch { /* 非文字输入框无需恢复光标。 */ }
      }
    };

    /** 还剩几分钟（向上取整：不到一分钟也算"1 分钟"，别显示 0）。 */
    function remainMin(p) {
      const ttl = Number(p?.ttlMin) || 30;
      const at = Number(p?.at) || 0;
      const leftMs = at + ttl * 60_000 - Date.now();
      return leftMs <= 0 ? 0 : Math.ceil(leftMs / 60_000);
    }

    /** 详情里的两个动作（喂一口 / 我也吃这道）共用：成功就报一句，失败如实说。 */
    async function act(method, args = [], button = null) {
      if (!alive() || button?.disabled) return false;
      const snapshot = args.map((arg) => arg && typeof arg === 'object' ? { ...arg } : arg);
      if (button) button.disabled = true;
      let result;
      try {
        result = await ctx.invoke(method, snapshot);
        if (result?.ok !== true) {
          report(result?.message ?? t.sayNo, true);
          return false;
        }
      } catch (err) {
        report(t.failed(err?.message ?? err), true);
        return false;
      } finally {
        if (alive() && button) button.disabled = false;
      }
      if (!alive()) return true;
      report(result?.message ?? t.sayOk);
      return true;
    }

    function syncWishlistButtons() {
      if (!alive()) return;
      for (const button of view.querySelectorAll('[data-menu-wishlist]')) {
        const wanted = state.wishlist.includes(button.getAttribute('data-menu-wishlist'));
        button.textContent = wanted ? wishes.wanted : wishes.want;
        button.setAttribute('aria-pressed', String(wanted));
        button.setAttribute('aria-label', `${button.textContent}: ${button.getAttribute('data-wishlist-name')}`);
        button.disabled = wishlistWriting || wishlistReadPending;
      }
    }

    function wishlistButton(dish) {
      const wanted = state.wishlist.includes(dish.id);
      const button = el('button', 'feast-wishlist-button', wanted ? wishes.wanted : wishes.want);
      button.type = 'button';
      button.setAttribute('data-menu-wishlist', dish.id);
      button.setAttribute('data-wishlist-name', dish.name);
      button.setAttribute('data-menu-control', `wishlist-${dish.id}`);
      button.setAttribute('aria-pressed', String(wanted));
      button.setAttribute('aria-label', `${button.textContent}: ${dish.name}`);
      button.disabled = wishlistWriting || wishlistReadPending;
      button.onclick = () => void setWishlist(dish);
      return button;
    }

    async function refreshWishlist() {
      const refreshed = await load({ report: false });
      if (alive() && (!refreshed || wishlistReadPending)) {
        report(t.uiSavedRefreshFailed, true, refreshWishlist);
        return false;
      }
      return refreshed;
    }

    async function setWishlist(dish) {
      if (!alive() || wishlistWriting || wishlistReadPending) return;
      const wanted = !state.wishlist.includes(dish.id);
      wishlistWriting = true;
      ++wishlistVersion;
      ++listSeq;
      busy(false);
      syncWishlistButtons();
      let reread = false;
      let uncertain = false;
      try {
        const result = await ctx.invoke('wishlist', [{ dishId: dish.id, wanted }]);
        if (!alive()) return;
        if (result?.ok !== true) {
          report(result?.message ?? t.sayNo, true);
          return;
        }
        if (Array.isArray(result.wishlist)) state.wishlist = [...result.wishlist];
        reread = true;
      } catch {
        uncertain = true;
        reread = true;
      } finally {
        wishlistWriting = false;
        if (reread) wishlistReadPending = true;
        syncWishlistButtons();
      }
      if (!alive() || !reread) return;
      state.recommendations = null;
      const refreshed = await refreshWishlist();
      if (!alive()) return;
      if (!refreshed) report(uncertain ? t.uiActionUncertain : t.uiSavedRefreshFailed, true, refreshWishlist);
      else report(uncertain ? t.uiReadUpdated : wanted ? wishes.added : wishes.removed);
    }

    function changeFilter() {
      clearTimeout(searchTimer);
      searchTimer = null;
      ++detailSeq;
      ++recommendSeq;
      state.detail = null;
      state.recommendations = null;
      shownCount = MENU_PAGE;
      listScroll = {};
      anchorDishId = null;
      persist();
      void load({ reset: true });
    }
    async function load(opts = {}) {
      if (!alive()) return false;
      const seq = ++listSeq;
      const filterSnapshot = { ...state.filter };
      const filterKey = JSON.stringify(filterSnapshot);
      busy(true);
      if (!state.last && !state.detail) view.replaceChildren(el('div', 'feast-empty', t.loading));
      try {
        const data = await ctx.invoke('list', [filterSnapshot]);
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (data?.ok === false || !Array.isArray(data?.items)) throw new Error(data?.message ?? t.sayNo);
        if (wishlistReadPending && !Array.isArray(data.wishlist)) throw new Error(t.uiRefreshFailed);
        if (state.last && !state.detail && !opts.reset) captureList();
        state.cuisines = data.cuisines ?? [];
        state.categories = data.categories ?? [];
        state.categoryCuisines = data.categoryCuisines ?? {};
        state.pending = data.pending ?? null;
        if (Array.isArray(data.wishlist)) {
          state.wishlist = [...data.wishlist];
          wishlistReadPending = false;
        }
        state.last = data;
        if (state.recommendations === null) {
          const recommendationToken = ++recommendSeq;
          try {
            const result = await ctx.invoke('recommend', [filterSnapshot]);
            if (!alive() || seq !== listSeq || recommendationToken !== recommendSeq || filterKey !== JSON.stringify(state.filter)) return false;
            if (result?.ok === false) throw new Error(result.message || t.sayNo);
            state.recommendations = (result.items ?? []).slice(0, 3);
          } catch (err) {
            if (alive() && seq === listSeq) report(t.failed(err?.message ?? err), true);
          }
        }
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (!state.detail && !composing) render(data, { focusCard: opts.focusCard });
        syncWishlistButtons();
        persist();
        return true;
      } catch (err) {
        if (!alive() || seq !== listSeq || filterKey !== JSON.stringify(state.filter)) return false;
        if (!state.last && !state.detail) view.replaceChildren(el('div', 'feast-empty is-bad', t.failed(err?.message ?? err)));
        if (opts.report !== false) report(`${t.uiRefreshFailed} ${t.failed(err?.message ?? err)}`, true, () => load());
        return false;
      } finally {
        if (alive() && seq === listSeq) busy(false);
      }
    }

    function render(data, opts = {}) {
      if (!alive() || state.detail) return;
      saveFocus();
      view.replaceChildren();
      pendingBox = null;
      searchNode = null;

      const wrap = view;
      // 工具条
      const bar = el('div', 'feast-bar feast-menu-controls');
      const search = el('input', 'feast-search');
      search.type = 'search';
      search.placeholder = t.search;
      search.setAttribute('aria-label', t.search);
      search.value = state.filter.query ?? '';
      searchNode = search;
      const queueSearch = () => {
        if (!alive()) return;
        state.filter.query = String(search.value ?? '').trim();
        ++listSeq;
        ++recommendSeq;
        clearTimeout(searchTimer);
        persist();
        searchTimer = setTimeout(() => {
          searchTimer = null;
          if (alive() && !state.detail) changeFilter();
        }, 260);
      };
      search.oninput = (e) => {
        composing = !!e.isComposing;
        state.filter.query = String(search.value ?? '').trim();
        ++listSeq;
        ++recommendSeq;
        clearTimeout(searchTimer);
        persist();
        if (!composing) queueSearch();
      };
      search.addEventListener('compositionend', () => { composing = false; queueSearch(); });
      bar.appendChild(search);

      // 先形态，后菜系。菜系下拉跟着已选类别收窄——选了「汤羹」就不该再列「墨西哥菜」，
      // 那种选项按下去必然是空的。菜系轴上 0.3.0 起只有地域/传统，形态全在这边。
      const cat = el('select');
      cat.setAttribute('aria-label', t.allCats);
      cat.setAttribute('data-menu-control', 'category');
      cat.appendChild(option(t.allCats, ''));
      for (const c of state.categories) cat.appendChild(option(c, c));
      cat.value = state.filter.category ?? '';
      cat.onchange = () => {
        state.filter.category = cat.value;
        // 换类别后原来选的菜系可能已经不在这一类里了，直接清掉，别让她看到空结果。
        const allowed = state.filter.category
          ? (state.categoryCuisines[state.filter.category] ?? [])
          : state.cuisines;
        if (state.filter.cuisine && !allowed.includes(state.filter.cuisine)) state.filter.cuisine = '';
        cuisine.replaceChildren(option(t.allCuisines, ''), ...allowed.map((c) => option(c, c)));
        cuisine.value = state.filter.cuisine ?? '';
        changeFilter();
      };
      bar.appendChild(cat);

      const cuisine = el('select');
      cuisine.setAttribute('aria-label', t.allCuisines);
      cuisine.setAttribute('data-menu-control', 'cuisine');
      cuisine.appendChild(option(t.allCuisines, ''));
      const pool = state.filter.category
        ? (state.categoryCuisines[state.filter.category] ?? [])
        : state.cuisines;
      for (const c of pool) cuisine.appendChild(option(c, c));
      cuisine.value = state.filter.cuisine ?? '';
      cuisine.onchange = () => {
        state.filter.cuisine = cuisine.value;
        changeFilter();
      };
      bar.appendChild(cuisine);

      const dice = el('button', 'feast-btn-primary', t.random);
      dice.onclick = async () => {
        if (!alive()) return;
        const seq = ++detailSeq;
        const snapshot = { ...state.filter };
        dice.disabled = true;
        try {
          const r = await ctx.invoke('random', [snapshot]);
          if (!alive() || seq !== detailSeq || JSON.stringify(snapshot) !== JSON.stringify(state.filter)) return;
          if (r?.ok && r.dish) void openDetail(r.dish.id);
          else report(r?.message ?? t.empty, true);
        } catch (err) {
          if (alive() && seq === detailSeq) report(t.failed(err?.message ?? err), true);
        } finally {
          if (alive()) dice.disabled = false;
        }
      };
      bar.appendChild(dice);
      wrap.appendChild(bar);

      const shortcuts = el('div', 'feast-menu-shortcuts');
      shortcuts.setAttribute('aria-label', t.menuFilterGroup);
      for (const [quick, label] of [['all', t.quickAll], ['liked', t.quickLiked], ['untried', t.quickUntried], ['recent', t.quickRecent], ['wishlist', wishes.filter]]) {
        const button = el('button', (state.filter.quick || 'all') === quick ? 'is-on' : null, label);
        button.setAttribute('aria-pressed', String((state.filter.quick || 'all') === quick));
        button.setAttribute('data-menu-control', `quick-${quick}`);
        button.onclick = () => { state.filter.quick = quick; changeFilter(); };
        shortcuts.appendChild(button);
      }
      wrap.appendChild(shortcuts);
      if (state.filter.quick === 'wishlist') wrap.appendChild(el('h2', 'feast-block-t', wishes.title));

      const scenes = el('div', 'feast-scene-filters');
      scenes.setAttribute('role', 'group');
      scenes.setAttribute('aria-label', t === TABLE.zh ? '用餐场景' : 'Meal mood');
      for (const [value, label] of sceneFilters(ctx.language)) {
        const button = el('button', null, label);
        button.setAttribute('aria-pressed', String((state.filter.quickFilter ?? '') === value));
        button.setAttribute('data-menu-control', `scene-${value || 'all'}`);
        button.onclick = () => { state.filter.quickFilter = value; changeFilter(); };
        scenes.appendChild(button);
      }
      wrap.appendChild(scenes);

      const discovery = el('section', 'feast-menu-discover');
      discovery.setAttribute('aria-label', t.discover);
      const discoverHead = el('div', 'feast-menu-discover-head');
      discoverHead.appendChild(el('h2', 'feast-block-t', t.discover));
      discoverHead.appendChild(el('div', 'feast-note', t.discoverHint));
      const discover = el('button', 'feast-btn-primary', t.rerollMenu);
      discover.onclick = async () => {
        if (!alive()) return;
        const seq = ++recommendSeq;
        const snapshot = { ...state.filter };
        discover.disabled = true;
        busy(true);
        try {
          const result = await ctx.invoke('recommend', [snapshot]);
          if (!alive() || seq !== recommendSeq || state.detail || JSON.stringify(snapshot) !== JSON.stringify(state.filter)) return;
          if (result?.ok === false) throw new Error(result.message || t.sayNo);
          captureList();
          state.recommendations = (result.items ?? []).slice(0, 3);
          render(state.last);
        } catch (err) {
          if (alive() && seq === recommendSeq) report(t.failed(err?.message ?? err), true);
        } finally {
          if (alive() && seq === recommendSeq) { discover.disabled = false; busy(false); }
        }
      };
      discoverHead.appendChild(discover);
      discovery.appendChild(discoverHead);
      if (state.recommendations) {
        const picks = el('div', 'feast-menu-recommendations feast-discovery');
        if (!state.recommendations.length) {
          const summary = el('div', 'feast-note', t.discoverEmpty);
          summary.setAttribute('role', 'status');
          discovery.appendChild(summary);
        }
        for (const dish of state.recommendations) {
          const recommendation = flavorBand(el('div', 'feast-block'), dish);
          const choice = el('button', 'feast-chip', dish.name + ' · ' + dish.cuisine);
          choice.onclick = () => void openDetail(dish.id);
          recommendation.append(choice, tasteTags(dish, t), insightTags(dish, ctx.language), wishlistButton(dish), quickServe(dish));
          picks.appendChild(recommendation);
        }
        discovery.appendChild(picks);
      }
      wrap.appendChild(discovery);

      // 端过来还没吃的那道：右侧写着还剩多久，自己会走。端错了能就地收回来。
      if (state.pending) {
        const p = state.pending;
        const strip = el('div', 'feast-strip');
        strip.appendChild(el('b', null, `🍽 ${p.name ?? (p.isTable ? t.comboTable : '')}`));
        strip.appendChild(el('span', 'feast-dim', `${t.pending} · ${t.pendingHint}`));
        const left = el('span', 'feast-left', t.pendingLeft(remainMin(p)));
        const back = el('button', null, t.retract);
        back.onclick = async () => {
          if (!alive()) return;
          const name = p.name ?? '';
          back.disabled = true;
          try {
            const r = await ctx.invoke('retract', []);
            if (!alive()) return;
            if (!r?.ok) { report(r?.message ?? t.retractNone, true); return; }
            report(r.message ?? t.retracted(name));
          } catch (err) {
            report(t.failed(err?.message ?? err), true);
            return;
          } finally { if (alive()) back.disabled = false; }
          const refreshed = await load({ report: false });
          if (alive() && !refreshed) report(t.uiSavedRefreshFailed, true, () => load());
        };
        strip.appendChild(back);
        strip.appendChild(left);
        pendingBox = { el: left, p };
        wrap.appendChild(strip);
      }

      // 紧凑行首屏只画 MENU_PAGE 道：长库按需展开；详情仍保留食材、做法、标签与实吃描写。
      const total = data.items.length;
      const shown = Math.min(shownCount, total);
      wrap.appendChild(el('div', 'feast-count', data.matched < data.total
        ? t.matched(data.matched, data.total)
        : t.all(data.total)));

      if (!total) {
        wrap.appendChild(el('div', 'feast-empty', state.filter.quick === 'wishlist' ? wishes.empty : t.empty));
        loadFocus();
        restoreList(opts.focusCard);
        return;
      }

      const list = el('div', 'feast-grid feast-menu-list');
      for (const d of data.items.slice(0, shown)) {
        const entry = el('div', 'feast-menu-entry');
        const card = flavorBand(el('button', 'feast-card feast-menu-row'), d);
        card.setAttribute('data-dish-id', d.id);
        card.id = `feast-menu-dish-${d.id}`;
        card.setAttribute('aria-label', [d.name, d.cuisine, d.category, d.region, state.filter.quick === 'untried' && !d.eaten ? '' : t.eatenTimes(d.eaten)].filter(Boolean).join(' · '));
        const mark = el('span', 'feast-menu-mark');
        mark.setAttribute('aria-hidden', 'true');
        card.appendChild(mark);
        const main = el('span', 'feast-menu-main');
        main.appendChild(el('span', 'feast-card-n', d.name));
        main.appendChild(el('span', 'feast-menu-meta', `${d.cuisine} · ${d.category} · ${d.region}`));
        main.appendChild(tasteTags(d, t));
        main.appendChild(insightTags(d, ctx.language));
        card.appendChild(main);
        if (!(state.filter.quick === 'untried' && !d.eaten)) card.appendChild(el('span', 'feast-menu-eaten', t.eatenTimes(d.eaten)));
        card.onclick = () => openDetail(d.id);
        entry.append(card, wishlistButton(d), quickServe(d));
        list.appendChild(entry);
      }
      wrap.appendChild(list);

      if (shown < total) {
        const moreBox = el('div', 'feast-act');
        const more = el('button', null, t.more(Math.min(MENU_PAGE, total - shown)));
        more.setAttribute('data-menu-control', 'more');
        more.onclick = () => {
          captureList();
          shownCount = Math.min(total, shown + MENU_PAGE);
          persist();
          render(data);
        };
        moreBox.appendChild(more);
        moreBox.appendChild(el('span', 'feast-count', t.shownOf(shown, total)));
        wrap.appendChild(moreBox);
      }

      loadFocus();
      restoreList(opts.focusCard);
    }

    function quickServe(dish) {
      const button = el('button', 'feast-btn-primary feast-quick-serve', t.serve);
      button.setAttribute('aria-label', `${t.serve}: ${dish.name}`);
      button.onclick = async () => {
        if (!alive() || button.disabled) return;
        captureList();
        if (!await act('feed', [dish.id], button)) return;
        button.disabled = true;
        report(t.uiServeWaiting(dish.name));
        if (!await load({ report: false }) && alive()) report(t.uiSavedRefreshFailed, true, () => load());
        if (alive()) button.disabled = false;
      };
      return button;
    }

    async function backToList(focusCard = true) {
      if (!alive()) return;
      ++detailSeq;
      state.detail = null;
      persist();
      busy(false);
      if (state.last) render(state.last, { focusCard });
      else await load({ focusCard });
    }
    async function openDetail(id, opts = {}) {
      if (!alive()) return false;
      const previousDetail = state.detail;
      const hadVisibleContent = Boolean(view.querySelector('.feast-detail') || view.querySelector('.feast-bar'));
      if (!state.detail) {
        captureList();
        anchorDishId = id;
        const card = Array.from(view.querySelectorAll('.feast-card')).find((node) => node.getAttribute('data-dish-id') === id);
        const owner = scrollOwner();
        if (card?.getBoundingClientRect) listScroll.anchorOffset = card.getBoundingClientRect().top - (owner.getBoundingClientRect?.().top ?? 0);
      }
      const seq = ++detailSeq;
      const wishlistToken = wishlistVersion;
      ++recommendSeq;
      clearTimeout(searchTimer);
      searchTimer = null;
      state.detail = id;
      persist();
      busy(true);
      if (!view.childNodes.length) view.replaceChildren(el('div', 'feast-empty', t.loading));
      let data;
      try {
        data = await ctx.invoke('dish', [id]);
        if (!alive() || seq !== detailSeq || state.detail !== id) return false;
        if (!data?.ok || !data.dish) throw new Error(data?.message ?? t.uiDetailFailed);
      } catch (err) {
        if (!alive() || seq !== detailSeq || state.detail !== id) return false;
        if (hadVisibleContent) {
          state.detail = previousDetail;
          persist();
        } else if (state.last) {
          state.detail = null;
          persist();
          render(state.last);
        } else {
          const escape = el('button', 'feast-menu-back', t.back);
          escape.onclick = () => void backToList();
          view.replaceChildren(escape, el('div', 'feast-empty is-bad', t.uiDetailFailed));
        }
        report(`${t.uiDetailFailed} ${t.failed(err?.message ?? err)}`, true, () => openDetail(id, opts));
        return false;
      } finally {
        if (alive() && seq === detailSeq) busy(false);
      }
      state.pending = data.pending ?? null;
      if (wishlistToken === wishlistVersion && !wishlistWriting && !wishlistReadPending && Array.isArray(data.wishlist)) {
        state.wishlist = [...data.wishlist];
      }
      const d = data.dish;

      const box = el('div', 'feast-detail');
      const back = el('button', 'feast-menu-back', t.back);
      back.onclick = () => void backToList();
      box.appendChild(back);

      const head = el('div', 'feast-detail-h');
      const left = el('div');
      left.appendChild(el('h2', 'feast-detail-n', d.name));
      left.appendChild(el('div', 'feast-detail-m',
        [d.alias, `${d.cuisine} · ${d.category}`, d.region, t.eatenTimes(d.eaten)].filter(Boolean).join(' · ')));
      head.appendChild(left);
      const serve = el('button', 'feast-btn-primary', t.serve);
      serve.onclick = async () => {
        if (!alive()) return;
        const dishId = d.id;
        const dishName = d.name;
        const detailToken = detailSeq;
        serve.disabled = true;
        serve.textContent = t.serving;
        let result;
        try {
          result = await ctx.invoke('feed', [dishId]);
          if (!result?.ok) { report(result?.message ?? t.sayNo, true); return; }
        } catch (err) {
          report(t.failed(err?.message ?? err), true);
          return;
        } finally {
          if (alive()) { serve.disabled = false; serve.textContent = t.serve; }
        }
        if (!alive()) return;
        state.pending = result.pending ?? null;
        report(t.uiServeWaiting(result.dish?.name ?? dishName));
        if (detailToken === detailSeq && state.detail === dishId) await backToList();
        const refreshed = await load({ report: false });
        if (alive() && !refreshed) report(t.uiSavedRefreshFailed, true, () => load());
      };
      head.append(wishlistButton(d), serve);
      box.appendChild(head);

      if (d.serving) box.appendChild(block(t.servingLabel, d.serving));
      box.appendChild(block(t.taste, tasteRows(d.taste)));
      if (d.ingredients?.length) {
        const ing = el('div', 'feast-ing');
        for (const i of d.ingredients) ing.appendChild(el('span', null, i));
        box.appendChild(block(t.ingredients, ing));
      }
      if (d.method) box.appendChild(block(t.method, d.method));
      const senses = el('div');
      if (d.texture) senses.appendChild(line(t.texture, d.texture));
      if (d.aroma) senses.appendChild(line(t.aroma, d.aroma));
      if (d.finish) senses.appendChild(line(t.finish, d.finish));
      if (senses.childNodes.length) box.appendChild(block(`${t.texture} / ${t.aroma} / ${t.finish}`, senses));
      if (d.prose) box.appendChild(block(t.prose, d.prose));
      if (d.keywords?.length) {
        const tags = el('div', 'feast-tags');
        for (const k of d.keywords) tags.appendChild(el('span', 'feast-tag', k));
        box.appendChild(block(t.tags, tags));
      }
      if (!alive() || seq !== detailSeq || state.detail !== id) return false;
      pendingBox = null;
      searchNode = null;
      view.replaceChildren(box);
      return true;
    }

    const restoredDetail = state.detail;
    const restoreCardFocus = memory.drafts.menuVisited === true && !restoredDetail;
    memory.drafts.menuVisited = true;
    await load({ focusCard: restoreCardFocus });
    if (alive() && restoredDetail && state.detail === restoredDetail) await openDetail(restoredDetail, { restore: true });

    const ticker = alive() ? ctx.interval?.(() => {
      if (!alive()) return;
      if (pendingBox) {
        const left = remainMin(pendingBox.p);
        if (left > 0) pendingBox.el.textContent = t.pendingLeft(left);
        else {
          pendingBox.el.textContent = t.pendingGone;
          void load();
        }
      }
    }, 30_000) : null;

    return { dispose() {
      if (disposed) return;
      captureList();
      persist();
      disposed = true;
      ++listSeq;
      ++detailSeq;
      ++recommendSeq;
      clearTimeout(searchTimer);
      searchTimer = null;
      ticker?.dispose?.();
    } };
  },
};

// ---------------------------------------------------------------------------
// 历史面板
// ---------------------------------------------------------------------------

