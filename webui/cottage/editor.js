import { el, option } from '../shared.js';

/** 鱼的家布置编辑器工具条：家具选择、缩放、层级调节、默认重置、保存/取消及方向键微调。 */

const COTTAGE_EDITOR_LINK_HINTS = {
  'tv-cabinet': { zh: '（联动电视/主机）', en: ' (moves TV + console)' },
  'coffee-table': { zh: '（联动手柄）', en: ' (moves gamepad)' },
};

const COTTAGE_EDITOR_ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const COTTAGE_EDITOR_IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

const COTTAGE_EDITOR_TEXT = {
  zh: {
    region: '布置小屋编辑器', selectAria: '选择家具',
    scaleUp: '放大', scaleDown: '缩小', layerUp: '上移一层', layerDown: '下移一层',
    reset: '恢复默认', save: '保存布置', cancel: '退出布置',
    hint: '方向键微调 1px，Shift+方向键 8px',
    empty: '选择一件家具后可拖动、缩放或微调',
  },
  en: {
    region: 'Cottage layout editor', selectAria: 'Select furniture',
    scaleUp: 'Larger', scaleDown: 'Smaller', layerUp: 'Forward', layerDown: 'Back',
    reset: 'Reset default', save: 'Save layout', cancel: 'Exit arrange',
    hint: 'Arrow keys nudge 1px, Shift+Arrow 8px',
    empty: 'Select a furniture item to move, resize, or nudge',
  },
};

export function cottageEditorItemLabel(item, lang = 'zh') {
  if (!item) return '';
  const key = lang === 'en' ? 'en' : 'zh';
  const base = key === 'en'
    ? (item.en || item.label || item.name || item.id || '')
    : (item.name || item.label || item.id || '');
  return `${base}${COTTAGE_EDITOR_LINK_HINTS[item.id]?.[key] ?? ''}`;
}

function cottageEditorMetaText(item, lang) {
  const t = COTTAGE_EDITOR_TEXT[lang];
  if (!item) return `${t.empty} · ${t.hint}`;
  const [x, y, w, h, z] = [item.x, item.y, item.width, item.height, item.zIndex].map((n) => Math.round(Number(n ?? 0)));
  const layer = lang === 'en' ? `z ${z}` : `层级 ${z}`;
  return `${cottageEditorItemLabel(item, lang)} · (${x}, ${y}) · ${w}×${h} · ${layer} · ${t.hint}`;
}

export function createCottageEditor(opts = {}) {
  const lang = opts.language === 'en' ? 'en' : 'zh';
  const t = COTTAGE_EDITOR_TEXT[lang];
  let isEditing = false;
  let isBusy = false;
  let lastOptionKey = '';

  const root = el('div', 'feast-cottage-editor');
  root.hidden = true;
  root.setAttribute('aria-label', t.region);

  const select = el('select');
  select.setAttribute('aria-label', t.selectAria);
  select.addEventListener('change', () => {
    if (!isBusy && select.value) opts.onSelect?.(select.value);
  });

  const controls = [select];
  const makeBtn = (label, cls, onClick) => {
    const btn = el('button', cls, label);
    btn.type = 'button';
    btn.onclick = () => { if (!isBusy) onClick?.(); };
    controls.push(btn);
    return btn;
  };

  const row1 = el('div', 'feast-cottage-editor-row');
  row1.append(
    select,
    makeBtn(t.scaleUp, null, () => opts.onScale?.(1)),
    makeBtn(t.scaleDown, null, () => opts.onScale?.(-1)),
    makeBtn(t.layerUp, null, () => opts.onLayer?.(1)),
    makeBtn(t.layerDown, null, () => opts.onLayer?.(-1)),
  );

  const row2 = el('div', 'feast-cottage-editor-row');
  row2.append(
    makeBtn(t.reset, null, () => opts.onReset?.()),
    makeBtn(t.save, 'feast-btn-primary', () => opts.onSave?.()),
    makeBtn(t.cancel, null, () => opts.onCancel?.()),
  );

  const meta = el('div', 'feast-cottage-editor-meta', cottageEditorMetaText(null, lang));
  root.append(row1, row2, meta);

  const onKeyDown = (event) => {
    if (!isEditing || isBusy || event.metaKey || event.ctrlKey || event.altKey) return;
    if (COTTAGE_EDITOR_IGNORED_TAGS.has(String(event.target?.tagName ?? '').toUpperCase())) return;
    const dir = COTTAGE_EDITOR_ARROWS[event.key];
    if (!dir) return;
    event.preventDefault?.();
    const step = event.shiftKey ? 8 : 1;
    opts.onNudge?.(dir[0] * step, dir[1] * step);
  };

  let windowBound = false;
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', onKeyDown);
    windowBound = true;
  }

  return {
    element: root,
    sync({ editing = false, items, selectedId, busy = false } = {}) {
      isEditing = Boolean(editing);
      isBusy = Boolean(busy);
      root.hidden = !isEditing;

      const list = Array.isArray(items) ? items : [];
      const optionKey = list.map((it) => `${it.id}:${cottageEditorItemLabel(it, lang)}`).join('|');
      if (optionKey !== lastOptionKey) {
        lastOptionKey = optionKey;
        select.replaceChildren(...list.map((it) => option(cottageEditorItemLabel(it, lang), it.id)));
      }

      const selected = list.find((it) => it.id === selectedId) ?? null;
      select.value = selected ? selected.id : (typeof selectedId === 'string' ? selectedId : '');

      for (const control of controls) control.disabled = isBusy;
      meta.textContent = cottageEditorMetaText(selected, lang);
    },
    dispose() {
      isEditing = false;
      if (windowBound && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('keydown', onKeyDown);
        windowBound = false;
      }
    },
  };
}
