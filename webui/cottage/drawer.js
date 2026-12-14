import { el, option } from '../shared.js';

const COTTAGE_ART_SLOTS = [
  { value: 'background', zh: '房间背景', en: 'Room background' },
  { value: 'foreground', zh: '前景覆盖', en: 'Foreground overlay' },
  { value: 'painting', zh: '墙面鲸鱼画', en: 'Wall whale art' },
  { value: 'character', zh: '当前活动立绘', en: 'Current pose sprite' },
];

const cottageIsFocused = (node) => typeof document !== 'undefined' && document.activeElement === node;

function cottageDrawerBtn(label, onClick) {
  const btn = el('button', null, label);
  btn.type = 'button';
  btn.setAttribute('type', 'button');
  btn.addEventListener('click', onClick);
  return btn;
}

function cottageDrawerControl(tag, attrs = {}) {
  const node = el(tag);
  for (const [k, v] of Object.entries(attrs)) { node[k] = v; node.setAttribute(k.toLowerCase(), String(v)); }
  return node;
}

const cottageDrawerRow = (...nodes) => { const r = el('div', 'feast-cottage-drawer-row'); r.append(...nodes); return r; };
const cottageDrawerSec = (title, ...nodes) => { const s = el('div', 'feast-cottage-drawer-section'); s.append(el('p', 'feast-cottage-drawer-title', title), ...nodes); return s; };
const cottageDrawerField = (label, ctrl) => { const f = el('label', 'feast-cottage-field'); if (label) f.appendChild(el('span', null, label)); f.appendChild(ctrl); return f; };

function cottageReadFile(file, mode) {
  if (!file) return Promise.resolve('');
  if (mode === 'text' && typeof file.text === 'function') return file.text();
  if (typeof FileReader !== 'function') return Promise.resolve('');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('read_failed'));
    if (mode === 'dataUrl') reader.readAsDataURL(file);
    else reader.readAsText(file);
  });
}

const cottageReadFileAsDataUrl = (file) => cottageReadFile(file, 'dataUrl');
const cottageReadFileAsText = (file) => cottageReadFile(file, 'text');

function cottageCountCustomArt(customArt) {
  if (!customArt || typeof customArt !== 'object') return 0;
  let count = 0;
  for (const val of Object.values(customArt)) {
    if ((typeof val === 'string' && val.trim()) || val === true) count += 1;
    else if (val && typeof val === 'object') count += Object.values(val).filter((v) => typeof v === 'string' && v.trim()).length;
  }
  return count;
}

export function createCottageDrawer(opts = {}) {
  const en = opts.language === 'en';
  const lang = en ? 'en' : 'zh';
  const t = (zh, enText) => (en ? enText : zh);
  let disposed = false, noteDirty = false, wishDirty = false, lastNote = null, lastWish = null, artCount = 0, activityText = '';

  const root = el('details', 'feast-cottage-drawer');
  root.appendChild(el('summary', null, t('小屋备注、自定义素材与迁移', 'Notes, custom art & migration')));
  const body = el('div', 'feast-cottage-drawer-body');

  const noteInput = cottageDrawerControl('input', { type: 'text', maxLength: 120 });
  const wishInput = cottageDrawerControl('input', { type: 'text', maxLength: 40 });
  noteInput.addEventListener('input', () => { noteDirty = noteInput.value !== (lastNote ?? ''); });
  wishInput.addEventListener('input', () => { wishDirty = wishInput.value !== (lastWish ?? ''); });
  const metaGrid = el('div', 'feast-cottage-meta-grid');
  metaGrid.append(cottageDrawerField(t('房间备注', 'Room note'), noteInput), cottageDrawerField(t('小心愿', 'Little wish'), wishInput));
  const saveMetaBtn = cottageDrawerBtn(t('保存备注与心愿', 'Save note & wish'), () => {
    noteDirty = false;
    wishDirty = false;
    opts.onSaveMeta?.({ note: noteInput.value, wish: wishInput.value });
  });
  const metaSec = cottageDrawerSec(t('备注与小心愿', 'Notes & wishes'), metaGrid, cottageDrawerRow(saveMetaBtn));

  const slotSel = el('select');
  for (const s of COTTAGE_ART_SLOTS) slotSel.appendChild(option(s[lang], s.value));
  slotSel.value = COTTAGE_ART_SLOTS[0].value;
  const artFile = cottageDrawerControl('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif' });
  const clearArtBtn = cottageDrawerBtn(t('恢复默认素材', 'Reset slot to default'), () => opts.onClearArt?.({ slot: slotSel.value }));
  const artHint = el('p', 'feast-cottage-status');
  const renderArtHint = (err = '') => {
    if (err) { artHint.textContent = err; artHint.classList.add('is-bad'); return; }
    artHint.classList.remove('is-bad');
    const pose = slotSel.value === 'character' ? activityText : '';
    artHint.textContent = en
      ? `${artCount} custom art slot${artCount === 1 ? '' : 's'} set${pose ? ` · Current pose: ${pose}` : ''}`
      : `已自定义 ${artCount} 处素材${pose ? ` · 当前活动：${pose}` : ''}`;
  };
  slotSel.addEventListener('change', () => renderArtHint());
  artFile.addEventListener('change', async () => {
    const file = artFile.files?.[0];
    if (!file || artFile.disabled) return;
    const slot = slotSel.value;
    try {
      const dataUrl = await cottageReadFileAsDataUrl(file);
      if (!disposed && dataUrl) opts.onUploadArt?.({ slot, dataUrl });
      else if (!disposed) renderArtHint(t('素材读取失败，请重新选择图片。', 'Could not read that image file.'));
    } catch { if (!disposed) renderArtHint(t('素材读取失败，请重新选择图片。', 'Could not read that image file.')); }
    finally { artFile.value = ''; }
  });
  const artSec = cottageDrawerSec(t('自定义素材', 'Custom art'), cottageDrawerRow(slotSel, artFile, clearArtBtn), artHint);
  renderArtHint();

  const exportBtn = cottageDrawerBtn(t('导出小屋备份', 'Export backup'), () => opts.onExport?.());
  const importFile = cottageDrawerControl('input', { type: 'file', accept: 'application/json,.json' });
  const importArea = cottageDrawerControl('textarea', {
    rows: 3,
    placeholder: t('粘贴「鱼的家」备份 JSON 或旧版大冒险房间导出 JSON', 'Paste cottage backup or legacy fun-world room JSON'),
  });
  const replaceChk = cottageDrawerControl('input', { type: 'checkbox' });
  replaceChk.checked = false;
  const replaceLabel = el('label', 'feast-cottage-check');
  replaceLabel.append(replaceChk, el('span', null, t('覆盖当前未留空的备注与心愿', 'Overwrite existing note & wish')));
  const importStatus = el('p', 'feast-cottage-status');
  const setImportResult = (text, bad = false) => {
    importStatus.textContent = text ? String(text) : '';
    if (bad) importStatus.classList.add('is-bad');
    else importStatus.classList.remove('is-bad');
  };
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    if (!file || importFile.disabled) return;
    try {
      const text = await cottageReadFileAsText(file);
      if (!disposed) { importArea.value = text; setImportResult(t('已载入 JSON 文件，点击「导入 / 迁移」继续。', 'JSON file loaded. Click "Import / Migrate" to apply.'), false); }
    } catch { if (!disposed) setImportResult(t('备份文件读取失败，请重试。', 'Could not read that JSON file.'), true); }
    finally { importFile.value = ''; }
  });
  const importBtn = cottageDrawerBtn(t('导入 / 迁移', 'Import / Migrate'), () => {
    const raw = importArea.value.trim();
    if (!raw) { setImportResult(t('请先粘贴或选择备份 JSON 内容。', 'Paste or choose a backup JSON file first.'), true); return; }
    let parsed;
    try {
      parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw 0;
    } catch { setImportResult(t('JSON 格式无效，请检查内容是否完整。', 'Invalid JSON format. Please check the pasted content.'), true); return; }
    setImportResult('', false);
    opts.onImport?.({ data: parsed, replace: Boolean(replaceChk.checked) });
  });
  const migSec = cottageDrawerSec(
    t('备份与旧版迁移', 'Backup & legacy migration'),
    cottageDrawerRow(exportBtn, importFile),
    cottageDrawerField('', importArea),
    cottageDrawerRow(replaceLabel, importBtn),
    importStatus,
  );

  body.append(metaSec, artSec, migSec);
  root.appendChild(body);
  const writeControls = [saveMetaBtn, clearArtBtn, importBtn, artFile, importFile];

  const sync = ({ note, wish, customArt, activityLabel, busy, damaged } = {}) => {
    const nextNote = typeof note === 'string' ? note : '';
    const nextWish = typeof wish === 'string' ? wish : '';
    if (!cottageIsFocused(noteInput) && (!noteDirty || nextNote !== lastNote)) { noteInput.value = nextNote; noteDirty = false; }
    if (!cottageIsFocused(wishInput) && (!wishDirty || nextWish !== lastWish)) { wishInput.value = nextWish; wishDirty = false; }
    lastNote = nextNote;
    lastWish = nextWish;
    artCount = cottageCountCustomArt(customArt);
    activityText = typeof activityLabel === 'string' ? activityLabel : '';
    renderArtHint();
    const writeDisabled = Boolean(busy || damaged);
    for (const ctrl of writeControls) ctrl.disabled = writeDisabled;
    exportBtn.disabled = Boolean(busy);
  };

  return { element: root, sync, setImportResult, dispose: () => { disposed = true; } };
}
