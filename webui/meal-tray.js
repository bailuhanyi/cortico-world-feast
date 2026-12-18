import { el, tableFor } from './shared.js';
import { dayFlowText } from './day-flow.js';

export function createMealTray(ctx, { drafts, state, view, alive, load, report, onSaved, syncSets }) {
  const text = tableFor(ctx.language);
  const daily = dayFlowText(ctx.language);
  const copy = ctx.language === 'en' ? {
    title: 'Your table', add: 'Add', picked: 'Added', remove: 'Remove', clear: 'Clear picks',
    start: 'Suggest three', pair: 'Complete meal', serve: 'Serve', append: 'Add to table',
    count: (count) => `${count} picked`, full: 'This table is full.', waiting: 'Remove or swap the dishes already on the table.',
    left: (count) => `Room for ${count} more.`, empty: 'No more matches right now.',
    more: 'Show picks', less: 'Fold picks', save: 'Save meal', update: 'Save changes',
    name: 'Name your meal', edit: 'Editing', swap: 'Swap', missing: 'Give this meal a name first.',
    served: 'Served. She can try these when she’s ready.',
  } : {
    title: '一起挑一桌', add: '加到这桌', picked: '已选', remove: '移出这桌', clear: '清空已选',
    start: '帮我配三道', pair: '帮我配齐', serve: '端上这桌', append: '添到桌上',
    count: (count) => `已选 ${count} 道`, full: '这一桌已经选满了。', waiting: '有菜已经在桌上了，换一道或移除后就可以添菜。',
    left: (count) => `桌上还能添 ${count} 道，请先减少已选菜品。`, empty: '暂时没有合适的搭配。',
    more: '展开已选', less: '收起已选', save: '保存餐单', update: '保存修改',
    name: '给这份餐单起个名字', edit: '正在编辑', swap: '换一道', missing: '先给这份餐单起个名字吧。',
    served: '菜已上桌，等她慢慢尝。',
  };
  const tray = el('section', 'feast-tray');
  tray.setAttribute('aria-label', copy.title);
  tray.hidden = true;
  const emptyDraft = () => ({ items: [], name: '', editing: '', source: '', open: false });
  let draft = drafts.mealTray ??= emptyDraft();
  let busy = false, uncertain = false, notice = '', error = false;
  const locked = () => busy || uncertain;
  const limit = () => state.last?.maxTable ?? 12;
  const available = () => Math.max(0, limit() - (state.pending?.remaining || 0));
  const onTable = (id) => state.pending?.leftItems?.some((dish) => dish.id === id);
  const indexOf = (id) => draft.items.findIndex((item) => item.id === id);
  const conflict = (items) => items.some((item) => onTable(item.id)) ? copy.waiting
    : items.length > available() ? copy.left(available()) : '';
  const name = el('input', 'feast-search feast-tray-name');
  name.placeholder = copy.name;
  name.maxLength = 40;
  name.setAttribute('aria-label', copy.name);
  name.oninput = () => { if (!locked()) update({ name: name.value }); };
  name.onkeydown = (event) => {
    if (!event.isComposing && event.key === 'Enter') { event.preventDefault(); void save(); }
  };
  function update(patch) {
    draft = drafts.mealTray = { ...draft, ...patch };
  }
  function reset(submitted) {
    if (submitted === drafts.mealTray) update(emptyDraft());
  }
  function change(items) {
    update({ items, source: '', open: draft.open && Boolean(items.length || draft.editing || draft.name) });
    notice = '';
    error = false;
    render();
  }
  function updateButton(button) {
    const id = button.getAttribute('data-tray-id');
    const selected = indexOf(id) >= 0;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? copy.picked : copy.add;
    button.setAttribute('aria-label', `${selected ? copy.remove : copy.add} · ${button.getAttribute('data-tray-name')}`);
    button.disabled = locked() || (!selected && draft.items.length >= limit());
  }
  function toggleButton(dish) {
    const button = el('button', 'feast-tray-toggle');
    button.setAttribute('data-tray-id', dish.id);
    button.setAttribute('data-tray-name', dish.name);
    button.setAttribute('data-menu-control', `tray-${dish.id}`);
    button.onclick = () => {
      if (!alive() || locked()) return;
      if (indexOf(dish.id) >= 0) change(draft.items.filter((item) => item.id !== dish.id));
      else if (draft.items.length < limit()) change([...draft.items, { id: dish.id, name: dish.name, category: dish.category }]);
    };
    updateButton(button);
    return button;
  }
  function control(label, className, handler, disabled = false) {
    const button = el('button', className, label);
    button.disabled = locked() || disabled;
    button.onclick = () => { if (alive() && !locked() && !button.disabled) handler(); };
    return button;
  }
  function focusRow(index, selector) {
    const buttons = tray.querySelectorAll(selector);
    (buttons[index] || buttons[index - 1] || tray.querySelector('.feast-tray-fold,.feast-tray-pair'))?.focus({ preventScroll: true });
  }
  function render() {
    if (!alive() || !state.last) return;
    const items = draft.items;
    const active = Boolean(items.length || draft.editing || draft.name);
    const expanded = active && draft.open;
    const wasTyping = (ctx.root.activeElement ?? document.activeElement) === name;
    const scroll = tray.querySelector('.feast-tray-picks')?.scrollTop || 0;
    tray.hidden = false;
    tray.replaceChildren();
    tray.setAttribute('data-active', String(active));
    tray.setAttribute('aria-busy', String(busy));
    const head = el('div', 'feast-tray-head');
    if (active) {
      const fold = control(copy.count(items.length), 'feast-tray-fold', () => {
        update({ open: !draft.open });
        render();
        tray.querySelector('.feast-tray-fold')?.focus({ preventScroll: true });
      });
      fold.setAttribute('aria-controls', 'feast-tray-details');
      fold.setAttribute('aria-expanded', String(expanded));
      fold.setAttribute('aria-label', `${expanded ? copy.less : copy.more} · ${copy.count(items.length)}`);
      head.appendChild(fold);
      if (draft.name) head.appendChild(el('span', 'feast-tray-caption', draft.editing ? `${copy.edit} · ${draft.name}` : draft.name));
    } else head.appendChild(el('h2', null, copy.title));
    if (items.length < 3 && available() >= 3) {
      head.appendChild(control(items.length ? copy.pair : copy.start, 'feast-tray-pair', () => void pair()));
    }
    const problem = conflict(items);
    if (items.length) head.appendChild(control(state.pending ? copy.append : copy.serve, 'feast-btn-primary feast-tray-serve', () => void send(), Boolean(problem)));
    tray.appendChild(head);
    if (active) {
      const details = el('div', 'feast-tray-details');
      details.id = 'feast-tray-details';
      details.hidden = !expanded;
      const list = el('div', 'feast-tray-picks');
      for (const [index, dish] of items.entries()) {
        const row = el('div', `feast-tray-item${onTable(dish.id) ? ' is-duplicate' : ''}`);
        const label = el('span');
        label.appendChild(el('b', null, dish.name));
        if (dish.category) label.appendChild(el('small', null, dish.category));
        const swap = control(copy.swap, 'feast-tray-swap', () => void pair(index));
        swap.setAttribute('aria-label', `${copy.swap} · ${dish.name}`);
        const remove = control('×', 'feast-tray-remove', () => {
          change(items.filter((item) => item.id !== dish.id));
          focusRow(index, '.feast-tray-remove');
        });
        remove.setAttribute('data-combo-remove-id', dish.id);
        remove.setAttribute('aria-label', `${copy.remove} · ${dish.name}`);
        row.append(label, swap, remove);
        list.appendChild(row);
      }
      const footer = el('div', 'feast-tray-save');
      const clear = control(draft.editing ? text.sayCancel : copy.clear, 'feast-tray-clear', () => {
        reset(draft);
        notice = '';
        render();
        tray.querySelector('.feast-tray-pair')?.focus({ preventScroll: true });
      });
      if (name.value !== draft.name) name.value = draft.name;
      name.disabled = locked();
      const saveButton = control(draft.editing ? copy.update : copy.save, 'feast-tray-store', () => void save(), !items.length);
      saveButton.setAttribute('data-combo-action', 'save');
      footer.append(name, saveButton, clear);
      details.append(list, footer);
      tray.appendChild(details);
      list.scrollTop = scroll;
      if (wasTyping && expanded && !locked()) name.focus({ preventScroll: true });
    }
    const message = notice || problem || (items.length >= limit() ? copy.full : '');
    if (message) {
      const status = el('div', 'feast-tray-status');
      status.appendChild(el('span', null, message));
      status.setAttribute('role', notice && error ? 'alert' : 'status');
      if (uncertain) {
        const retry = el('button', null, text.uiRetry);
        retry.onclick = () => void reread();
        status.appendChild(retry);
      }
      tray.appendChild(status);
    }
    for (const button of view.querySelectorAll('[data-tray-id]')) updateButton(button);
    for (const button of view.querySelectorAll('.feast-quick-serve,.feast-detail-serve')) button.disabled = locked();
    syncSets();
  }
  async function pair(index = -1) {
    if (!alive() || locked() || (index < 0 && draft.items.length >= 3)) return;
    const items = draft.items.slice();
    const options = {
      dishes: items.filter((item, position) => position !== index).map((item) => item.id),
      exclude: state.pending?.leftItems?.map((dish) => dish.id) ?? [],
    };
    if (index >= 0) options.swap = items[index].id;
    busy = true;
    notice = '';
    render();
    try {
      const result = await ctx.invoke('pairMeal', [options]);
      if (!alive()) return;
      if (!result?.ok || !result.items?.length) {
        error = true;
        notice = result?.message || (index >= 0 ? daily.noMore : copy.empty);
      } else {
        if (index >= 0) items[index] = result.items[0];
        else items.push(...result.items);
        update({ items, open: true, source: '' });
      }
    } catch (failure) {
      error = true;
      notice = text.failed(failure?.message ?? failure);
    } finally {
      busy = false;
      render();
      if (alive()) focusRow(Math.max(index, 0), '.feast-tray-swap');
    }
  }
  async function save() {
    if (!alive() || locked() || !draft.items.length) return;
    if (!draft.name.trim()) {
      notice = copy.missing;
      error = true;
      render();
      name.focus();
      return;
    }
    const submitted = draft;
    const payload = { name: draft.name.trim(), dishes: draft.items.map((dish) => dish.id) };
    if (draft.editing) payload.id = draft.editing;
    busy = true;
    error = false;
    notice = text.comboSaving;
    render();
    try {
      const result = await ctx.invoke('saveSet', [payload]);
      if (!result?.ok || !result.combo) {
        notice = result?.message || text.sayNo;
        error = true;
        if (result?.stale && draft === submitted && alive()) update({ editing: '', source: '' });
        return;
      }
      reset(submitted);
      if (!alive()) return;
      notice = (payload.id ? text.comboUpdated : text.comboSaved)(result.combo.name);
      await onSaved(result.combo);
    } catch (failure) {
      error = true;
      notice = text.failed(failure?.message ?? failure);
    } finally {
      busy = false;
      render();
    }
  }
  async function reread() {
    if (!alive() || busy || !uncertain) return;
    busy = true;
    render();
    if (await load({ report: false })) {
      uncertain = false;
      error = false;
      notice = text.uiReadUpdated;
    }
    busy = false;
    render();
  }
  async function send(card = null) {
    const items = card?.dishes ?? draft.items;
    if (!alive() || locked() || !items.length) return;
    const problem = conflict(items);
    if (problem) {
      notice = `${card?.name ?? ''} ${problem}`.trim();
      error = true;
      render();
      return;
    }
    const submitted = draft;
    busy = true;
    notice = '';
    render();
    try {
      const selection = { dishes: items.map((dish) => dish.id) };
      const setId = card?.id || draft.source;
      if (setId) selection.setId = setId;
      if (state.pending) selection.appendTo = { at: state.pending.at, ids: state.pending.leftItems?.map((dish) => dish.id) ?? [] };
      const result = await ctx.invoke('serveSelection', [selection]);
      if (!card && (result?.ok || result?.saved)) reset(submitted);
      if (!alive()) return;
      error = !result?.ok;
      notice = result?.saved ? daily.saved : result?.ok ? copy.served : result?.message || text.sayNo;
      if (result?.pending) state.pending = result.pending;
      if (result?.ok || result?.saved || result?.stale) {
        if (!await load({ report: false })) report(text.uiSavedRefreshFailed, true, () => load());
      }
    } catch {
      uncertain = true;
      error = true;
      notice = text.uiActionUncertain;
    } finally {
      busy = false;
      render();
    }
  }
  return {
    tray, render, toggleButton, locked, sendSet: send,
    hasDraft: () => Boolean(draft.items.length || draft.name || draft.editing),
    useSet(card, custom) {
      update({ items: card.dishes.slice(), name: card.name, editing: custom ? card.id : '', source: card.id, open: true });
      notice = '';
      render();
    },
    forget(id) {
      if (draft.editing !== id) return;
      update({ editing: '', source: '' });
      render();
    },
  };
}
