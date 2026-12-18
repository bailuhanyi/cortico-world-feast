import { el, tableFor, dominantTaste, flavorBand } from '../shared.js';

export function createMenuSets(ctx, { view, state, drafts, tray, alive, changePage, updateTable }) {
  const text = tableFor(ctx.language);
  const copy = ctx.language === 'en' ? {
    tabs: 'Menu sections', browse: 'Browse', presets: 'Suggested sets', custom: 'My meals',
    adjust: 'Customize', edit: 'Edit meal', remove: 'Delete', replace: 'Replace my picks?',
    intro: 'Pick a set to customize or serve it just as shown.',
    saved: 'Your saved meals', empty: 'Pick dishes, then open the bottom bar to save a meal.',
    pick: 'Browse dishes', add: 'Add to table', savedCount: (count) => `${count} saved`,
  } : {
    tabs: '菜单分区', browse: '逛菜单', presets: '推荐套餐', custom: '我的餐单',
    adjust: '调整这桌', edit: '编辑餐单', remove: '删除', replace: '确认替换已选菜品',
    intro: '可以照着这桌端，也可以先换几道。', saved: '我的餐单',
    empty: '在菜单里挑几道喜欢的菜，展开底部选菜栏就能保存。', pick: '去挑菜',
    add: '添到桌上', savedCount: (count) => `已保存 ${count} 份`,
  };
  const tabs = el('div', 'feast-menu-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', copy.tabs);
  const pageKeys = ['browse', 'presets', 'custom'];
  const pages = { browse: view, presets: el('section'), custom: el('section') };
  const buttons = [];
  const status = el('div', 'feast-sets-status');
  status.setAttribute('data-combo-status', 'true');
  let data = null;
  let loading = false;
  let writing = false;
  let confirm = '';
  let request = 0;
  let stale = false;
  const seeds = drafts.setSeeds ??= {};

  function lockActions() {
    for (const page of [pages.presets, pages.custom]) {
      page.setAttribute('aria-busy', String(loading || writing));
      for (const button of page.querySelectorAll('[data-combo-action]')) {
        button.disabled = loading || writing || tray.locked() || button.dataset.unavailable === 'true';
      }
    }
  }
  function showStatus(message = '', retry = false) {
    status.replaceChildren();
    status.setAttribute('role', retry ? 'alert' : 'status');
    if (message) status.appendChild(el('span', null, message));
    if (retry) {
      const button = el('button', null, text.uiRetry);
      button.onclick = () => void refresh();
      status.appendChild(button);
    }
  }
  function select(key, focus = false, loadIfEmpty = true) {
    if (!alive()) return;
    let restore;
    if (state.page !== key) {
      confirm = '';
      restore = changePage(key);
      drafts.menuPage = key;
      if (data) render();
    }
    for (const [index, button] of buttons.entries()) {
      const selected = pageKeys[index] === key;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      pages[pageKeys[index]].hidden = !selected;
      if (selected && focus) button.focus({ preventScroll: true });
    }
    status.hidden = key === 'browse';
    restore?.();
    if (loadIfEmpty && key !== 'browse' && !data && !loading) void refresh();
  }
  for (const key of pageKeys) {
    const tab = el('button', null, copy[key]);
    tab.id = `feast-menu-tab-${key}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('data-menu-tab', key);
    tab.setAttribute('aria-controls', `feast-menu-panel-${key}`);
    tab.onclick = () => select(key);
    tab.onkeydown = (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = pageKeys.indexOf(key);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? pageKeys.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + pageKeys.length) % pageKeys.length;
      select(pageKeys[next], true);
    };
    buttons.push(tab);
    tabs.appendChild(tab);
    pages[key].id = `feast-menu-panel-${key}`;
    pages[key].setAttribute('role', 'tabpanel');
    pages[key].setAttribute('aria-labelledby', tab.id);
  }

  function cardFor(card, custom) {
    const items = card.dishes ?? [];
    const box = el('article', 'feast-set');
    const flavor = dominantTaste(card) || card.dishes?.map(dominantTaste).find(Boolean);
    if (flavor) flavorBand(box, { flavor });
    box.setAttribute('data-set-id', card.id);
    if (state.pending?.comboId === card.id) box.classList.add('is-cur');
    const header = el('div', 'feast-set-h');
    header.append(el('h3', 'feast-set-n', card.name), el('span', 'feast-set-m', text.comboSize(items.length)));
    box.appendChild(header);
    if (card.line) box.appendChild(el('div', 'feast-set-d', card.line));
    if (card.desc) box.appendChild(el('div', 'feast-set-d', card.desc));
    const dishes = el('div', 'feast-set-dishes');
    for (const dish of items) dishes.appendChild(el('span', null, dish.name));
    box.appendChild(dishes);
    if (card.missing?.length) box.appendChild(el('div', 'feast-miss', text.comboMissing(card.missing.join('、'))));
    const actions = el('div', 'feast-set-acts');
    function action(kind, label, run, unavailable = false) {
      const key = `${kind}:${card.id}`;
      const button = el('button', kind === 'serve' ? 'feast-btn-primary' : null, label);
      button.setAttribute('aria-label', `${label} · ${card.name}`);
      button.setAttribute('data-combo-action', key);
      if (unavailable) button.setAttribute('data-unavailable', 'true');
      button.onclick = () => {
        if (!alive() || loading || writing || tray.locked() || button.disabled) return;
        const confirmed = confirm === key;
        confirm = '';
        if (!confirmed && (kind === 'remove' || (kind === 'edit' && tray.hasDraft()))) {
          confirm = key;
          render(key);
          return;
        }
        run(key);
      };
      actions.appendChild(button);
    }
    if (custom) {
      action('remove', confirm === `remove:${card.id}` ? text.comboConfirmRemove : copy.remove, () => void remove(card.id));
    } else {
      action('preview', text.comboPick, (key) => void refresh(card.id, key));
    }
    action('edit', confirm === `edit:${card.id}` ? copy.replace : custom ? copy.edit : copy.adjust, () => {
      tray.useSet(card, custom);
      select('browse', true);
    }, !items.length);
    action('serve', state.pending ? copy.add : text.comboServe, () => {
      render();
      void tray.sendSet(card);
    }, !items.length);
    box.appendChild(actions);
    return box;
  }
  function render(focusKey = '') {
    if (!data || !alive()) return;
    for (const key of ['presets', 'custom']) {
      const page = pages[key];
      const cards = data[key];
      const custom = key === 'custom';
      page.replaceChildren();
      if (!cards.length) {
        const empty = el('div', 'feast-sets-empty');
        const browse = el('button', null, copy.pick);
        browse.onclick = () => select('browse', true);
        empty.append(el('h2', null, custom ? copy.saved : copy.presets), el('p', null, custom ? copy.empty : text.comboEmpty), browse);
        page.appendChild(empty);
        continue;
      }
      const grid = el('div', 'feast-combo-grid');
      for (const card of cards) grid.appendChild(cardFor(card, custom));
      page.append(el('div', 'feast-sets-intro', custom ? copy.savedCount(cards.length) : copy.intro), grid);
    }
    lockActions();
    if (focusKey && state.page !== 'browse') {
      const target = Array.from(pages[state.page].querySelectorAll('[data-combo-action]'))
        .find((button) => button.dataset.comboAction === focusKey);
      target?.focus({ preventScroll: true });
    }
  }
  async function refresh(previewId = '', focusKey = '') {
    const token = ++request;
    const next = { ...seeds };
    if (previewId) next[previewId] = `${previewId}|${Date.now()}|${token}`;
    loading = true;
    lockActions();
    showStatus(data ? text.uiUpdating : text.loading);
    try {
      const result = await ctx.invoke('mealSets', [{ seeds: next }]);
      if (!alive() || token !== request) return;
      if (!Array.isArray(result?.custom) || !Array.isArray(result?.presets)) throw new Error(text.uiRefreshFailed);
      data = result;
      Object.assign(seeds, next);
      stale = false;
      confirm = '';
      showStatus();
      updateTable(result.pending ?? null);
    } catch {
      if (alive() && token === request) showStatus(stale ? text.uiSavedRefreshFailed : text.uiRefreshFailed, true);
    } finally {
      if (alive() && token === request) {
        loading = false;
        render(focusKey);
        lockActions();
      }
    }
  }
  async function remove(id) {
    writing = true;
    lockActions();
    try {
      const result = await ctx.invoke('removeSet', [id]);
      if (!alive()) return;
      if (!result?.ok) { showStatus(result?.message || text.sayNo, true); return; }
      tray.forget(id);
      data.custom = data.custom.filter((item) => item.id !== id);
      showStatus(text.comboDeleted);
    } catch {
      if (alive()) showStatus(text.uiActionUncertain, true);
    } finally {
      writing = false;
      render();
    }
  }
  async function saved(card) {
    if (!alive()) return;
    stale = true;
    if (data) data.custom = [card, ...data.custom.filter((item) => item.id !== card.id)];
    select('custom', true, false);
    await refresh();
  }
  return {
    tabs, status, pages, select, saved, render, lockActions,
    start: () => select(pageKeys.includes(drafts.menuPage) ? drafts.menuPage : 'browse'),
  };
}
