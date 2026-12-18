import { el, option } from './shared.js';

async function albumPreview(file) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8388608) throw new Error('image');
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 24000000) throw new Error('size');
    const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fffaf1';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.88, 0.72, 0.55]) {
      const preview = canvas.toDataURL('image/jpeg', quality);
      if (preview.startsWith('data:image/jpeg;base64,') && preview.length <= 524320) return preview;
    }
    throw new Error('size');
  } finally { bitmap.close(); }
}

export function createLifeAlbum({ ctx, english, alive, openDay, getDay }) {
  const word = (zh, en) => english ? en : zh;
  const button = (text, click, cls) => {
    const node = el('button', cls, text);
    node.type = 'button';
    node.onclick = click;
    return node;
  };
  const drawer = el('section', 'feast-album');
  const status = el('div', 'feast-note');
  const list = el('div', 'feast-album-grid');
  const tools = el('div', 'feast-album-tools');
  const patterns = el('div', 'feast-album-patterns');
  const more = button(word('更早的日子', 'Earlier days'), () => load(cursor));
  let cursor, sequence = 0, writing = false;
  drawer.hidden = true;
  more.hidden = true;
  status.setAttribute('role', 'status');
  drawer.append(tools, patterns, status, list, more);
  const labels = {
    joined: word('你也加入了', 'You joined in'),
    writing: word('她写下的', 'Her writing'),
    photo: word('你添的相片', 'Your photo'),
    souvenir: word('纪念品 · 她转记的', 'Souvenir · her trip note'),
  };
  const failure = word('暂时没能读到记录，请重新打开。', 'Could not read the journal. Try reopening it.');
  const close = () => {
    sequence++;
    drawer.hidden = true;
    list.replaceChildren();
    tools.replaceChildren();
    patterns.replaceChildren();
    status.textContent = '';
    more.hidden = true;
  };
  async function save(payload) {
    if (writing) return;
    const token = sequence;
    writing = true;
    try {
      const result = await ctx.invoke('albumPhoto', [payload]);
      if (!alive() || token !== sequence) return;
      if (!result?.ok) {
        status.textContent = english ? 'Could not save. Check the entry, duplicate photos or the 24-photo limit.' : result?.message || failure;
        return;
      }
      await load();
    } catch {
      if (alive() && token === sequence) status.textContent = failure;
    } finally { writing = false; }
  }
  function photoControl() {
    tools.replaceChildren();
    if (!getDay()?.actual?.length) return;
    const add = button(word('给这天添张相片', 'Add a photo to this day'), () => {
      const { date, actual } = getDay();
      if (!actual?.length) return photoControl();
      const select = el('select');
      select.setAttribute('aria-label', word('关联这天的经历', 'Link to an entry'));
      for (const entry of [...actual].reverse()) select.appendChild(option(`${entry.hm} · ${entry.text}`, entry.id));
      const picker = el('input');
      picker.type = 'file';
      picker.accept = 'image/jpeg,image/png,image/webp';
      picker.setAttribute('aria-label', word('选择相片', 'Choose photo'));
      const preview = el('img');
      preview.hidden = true;
      preview.alt = word('相片预览', 'Photo preview');
      const saveButton = button(word('收好', 'Save'), () => {
        if (!preview.hidden) void save({ action: 'add', sourceId: select.value, date, dataUrl: preview.src });
      }, 'feast-btn-primary');
      saveButton.disabled = true;
      picker.onchange = async () => {
        const file = picker.files?.[0];
        preview.hidden = saveButton.disabled = true;
        if (!file) return;
        try {
          const image = await albumPreview(file);
          if (!alive() || !tools.contains(picker) || picker.files?.[0] !== file) return;
          preview.src = image;
          preview.hidden = saveButton.disabled = false;
          status.textContent = '';
        } catch {
          if (tools.contains(picker)) status.textContent = word('请换一张 8 MB 以内的 JPG、PNG 或 WebP 图片。', 'Choose a JPG, PNG or WebP image under 8 MB.');
        }
      };
      tools.replaceChildren(el('small', null, word(`${date} · 关联一件发生过的事，仅在本地保存缩小副本。`,
        `${date} · Choose an entry. Only a resized copy is saved locally.`)), select, picker, preview,
        saveButton, button(word('取消', 'Cancel'), photoControl));
      select.focus?.();
    });
    tools.appendChild(add);
  }
  function albumCard(item) {
    const card = el('article', `feast-album-card is-${item.kind}`);
    const stamp = el('small', null, `${item.date} · ${item.hm}`);
    const label = el('small', 'feast-album-kind', labels[item.kind]);
    card.append(stamp, label);
    if (item.kind === 'photo') {
      const image = el('img');
      image.loading = 'lazy';
      image.alt = item.title || labels.photo;
      image.src = item.dataUrl;
      const zoom = button('', () => {
        const expanded = zoom.getAttribute('aria-expanded') !== 'true';
        zoom.setAttribute('aria-expanded', String(expanded));
        card.classList.toggle('is-large', expanded);
      }, 'feast-album-zoom');
      zoom.setAttribute('aria-expanded', 'false');
      zoom.appendChild(image);
      card.appendChild(zoom);
    }
    card.appendChild(el('strong', null, item.title || word('原记录已不在', 'Original entry unavailable')));
    if (item.detail) card.appendChild(el('p', null, item.detail));
    const footer = el('div', 'feast-album-links');
    if (!item.detached) footer.appendChild(button(word('回到这一天', 'View day'), () => {
      close();
      void openDay(item.date);
    }));
    if (item.kind === 'photo') {
      const remove = button(word('移除', 'Remove'), () => {
        const confirm = button(word('确认移除副本', 'Remove copy'), () => {
          void save({ action: 'remove', id: item.id, date: item.date, sourceId: item.sourceId });
        });
        const cancel = button(word('取消', 'Cancel'), () => { confirm.remove(); cancel.remove(); remove.hidden = false; });
        remove.hidden = true;
        footer.append(confirm, cancel);
      });
      footer.appendChild(remove);
    }
    card.appendChild(footer);
    return card;
  }
  async function load(before) {
    const token = ++sequence;
    more.hidden = true;
    if (!before) {
      list.replaceChildren();
      patterns.replaceChildren();
      photoControl();
    }
    status.textContent = word('翻一翻…', 'Looking back…');
    try {
      const result = await ctx.invoke('album', before ? [{ before }] : []);
      if (!alive() || token !== sequence) return;
      if (!result?.ok) throw new Error('album');
      for (const pattern of result.patterns) patterns.appendChild(el('p', null, word(
        `这两周，有 ${pattern.days} 天记下了「${pattern.title}」。`,
        `“${pattern.title}” appears on ${pattern.days} days in the last two weeks.`)));
      for (const item of result.items) list.appendChild(albumCard(item));
      cursor = result.before;
      more.hidden = !cursor;
      status.textContent = result.incomplete ? word('部分旧记录暂时读不到，原件已保留。', 'Some entries could not be read. Originals are intact.')
        : list.childElementCount || cursor ? '' : word('以后一起度过的片刻、她的短作和你添的相片，会慢慢留在这里。', 'Shared moments, writing and photos will appear here.');
    } catch {
      if (alive() && token === sequence) status.textContent = failure;
    }
  }
  return { drawer, close, open(host) { host.appendChild(drawer); drawer.hidden = false; void load(); } };
}
