import { el, option, tasteRows, tasteTags, tasteRadar, block, withPlace, line, viewMemory, viewScrollTop, setViewScrollTop, replaceViewIsland, MENU_PAGE, toast } from '../shared.js';
import { insightTags } from '../insights.js';
import { INSIGHT_CSS, VISUAL_CSS } from '../styles.js';
import { flavorBand } from '../shared.js';
import { DAY_DINING_CSS } from '../day-dining-styles.js';
import { keepDishFold, mealAfterView, mealSceneView, pantryFold, portionText } from '../household.js';
export const togetherPanel = {
  async mount(ctx) {
    const t = tableFor(ctx.language);
    const wishlistText = ctx.language === 'en' ? {
      tab: (count) => `Wishlist (${count})`,
      empty: 'A little space for your next meal together. Save a dish in Menu, and it will be here when you feel like sharing.',
      unavailable: 'No longer on the menu', remove: 'Remove from wishlist',
      feed: 'Serve her', share: 'Eat together',
    } : {
      tab: (count) => `想端清单 (${count})`,
      empty: '把下次想一起尝的菜，先轻轻收在这里。去菜单收藏一道，想吃时就能在这里端给她。',
      unavailable: '已不在菜单里', remove: '移出清单', feed: '端给她', share: '一起吃',
    };
    const quickNotes = t === TABLE.zh ? ['趁热吃', '刚做好的', '尝一口这个'] : ['Warm & fresh', 'Just made', 'Try a bite'];
    const root = ctx.root;
    if (ctx.signal?.aborted) return { dispose() {} };
    let disposed = false;
    const alive = () => !disposed && !ctx.signal?.aborted;
    root.classList.add('feast');
    const style = el('style');
    style.textContent = INSIGHT_CSS + CSS + VISUAL_CSS + DAY_DINING_CSS;
    root.appendChild(style);
    const memory = await viewMemory(ctx, 'together');
    if (!alive()) return { dispose() {} };
    const status = el('div', 'feast-feedback feast-view-status');
    status.setAttribute('role', 'status');
    const wrap = el('div', 'feast-together-page');
    root.append(status, wrap);
    let data = null;
    let activeTab = 'recommend';
    let diningOptions = null;
    let filter = { ...(memory.drafts.togetherFilter ?? {}) };
    let allItems = [];
    let recommendations = null;
    let allLoaded = false;
    let request = 0;
    let msg = '';
    let msgBad = false;
    const drafts = memory.drafts;
    const english = ctx.language === 'en';
    const setup = {};
    const saveFood = payload => act('home', [payload.action === 'share' && !data.together?.active ? { ...payload, ...setup } : payload]);
    const PAGE = 24;
    let writing = false, readPending = false, loading = false, retryRead = null, savedNotice = '';
    const lock = () => { for (const button of wrap.querySelectorAll('button')) button.disabled = true; };
    function captureFocus() { const a=document.activeElement;return root.contains(a)?(a.getAttribute('aria-label')||a.textContent):null; }
    function restoreFocus(name) { if(!name)return; const target=[...wrap.querySelectorAll('button,input,select')].find(n=>(n.getAttribute('aria-label')||n.textContent)===name);(target||wrap.querySelector('h2'))?.focus?.({preventScroll:true}); }

    function showStatus(message = '', bad = false) {
      if (!alive()) return;
      status.className = 'feast-feedback feast-view-status' + (bad ? ' is-bad' : '');
      status.setAttribute('role', bad ? 'alert' : 'status');status.setAttribute('aria-live', bad ? 'assertive' : 'polite');status.replaceChildren();
      if (message) status.appendChild(el('span', null, message));
      if(retryRead){const retry=el('button',null,t.uiRetry);retry.onclick=async()=>{if(loading||retry.disabled)return;retry.disabled=true;try{await retryRead();}finally{if(alive())retry.disabled=false;}};status.appendChild(retry);}
    }
    function say(message, bad = false) { msg = message || ''; msgBad = bad === true; showStatus(msg, msgBad); }

    function noteCapsules(input, draftKey) {
      const group = el('div', 'feast-note-capsules');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', t.togetherQuickNotes);
      for (const text of quickNotes) {
        const button = el('button', null, text);
        button.type = 'button';
        button.setAttribute('aria-label', t === TABLE.zh ? `填入留言：${text}` : `Use note: ${text}`);
        button.onclick = () => {
          if (!alive() || writing || readPending || loading) return;
          input.value = text;
          drafts[draftKey] = text;
          input.focus();
        };
        group.appendChild(button);
      }
      return group;
    }

    async function load(keepMessage = false, opts = {}) {
      if (!alive()) return false;
      if (activeTab === 'recommend' && recommendations && !opts.force) { render(); return; }
      if (activeTab === 'all' && allLoaded && !opts.force && !opts.append) { render(); return; }
      const focusName = captureFocus();
      loading = true;
      const tab = activeTab;
      const current = ++request;
      // Keep the old page until its replacement has loaded successfully.
      if (!data) wrap.replaceChildren(el('div', 'feast-empty', t.loading));
      const args = tab === 'recommend'
        ? [{ count: 6, exclude: opts.exclude ?? [] }]
        : tab === 'wishlist' ? [{ limit: 1 }]
          : [{ ...filter, limit: PAGE, offset: opts.append ? allItems.length : 0 }];
      try {
        const next = await ctx.invoke(tab === 'recommend' ? 'suggest' : 'list', args);
        if (!alive() || current !== request || tab !== activeTab) return;
        if (next?.ok === false) throw new Error(next.message || t.uiRefreshFailed);
        data = next;
        if (tab === 'recommend') recommendations = Array.isArray(next.items) ? next.items : [];
        else if (tab === 'all') {
          const page = Array.isArray(next.items) ? next.items : [];
          allItems = opts.append ? [...allItems, ...page] : page;
          allLoaded = true;
        }
        if (retryRead) { msg = readPending ? savedNotice || t.uiReadUpdated : t.sayOk; msgBad = false; }
        readPending = false; retryRead = null;
        if (!keepMessage) { msg = ''; msgBad = false; }
        render();restoreFocus(focusName);return true;
      } catch {
        if (!alive() || current !== request || tab !== activeTab) return;
        if (!data) wrap.replaceChildren();
        if(opts.saved)readPending=true;
        retryRead=()=>load(true,{...opts,force:true,saved:false});
        say(!data?t.uiInitialFailed:readPending?t.uiSavedRefreshFailed:t.uiRefreshFailed,true);
        if(readPending)lock();return false;
      } finally { if(alive()&&current===request)loading=false; }
    }
    async function act(method, args = []) {
      if (!alive() || writing || readPending || loading) return;
      if (['invite', 'accept'].includes(method) && setup.scene) {
        args = [{ ...args[0], scene: setup.scene, prepared: Boolean(setup.prepared) }];
      }
      const focusName=captureFocus();writing=true;retryRead=null;savedNotice='';lock();
      try {
        const r = await ctx.invoke(method, args);
        if (!alive()) return;
        if (r?.ok === false && !r.saved && !r.stale) { say(r.message || t.uiActionFailed, true); return; }
        if (method === 'invite' && !r?.stale) drafts.inviteDraft = '';
        if ((['invite', 'accept', 'end'].includes(method) || args[0]?.action === 'share') && !r?.stale) { setup.scene = ''; setup.prepared = false; }
        if (method === 'take' && args[0]?.note && !r?.stale) drafts.noteDraft = '';
        savedNotice = r?.stale && ctx.language === 'en' ? t.togetherStale
          : r?.ok === false ? r.message : method === 'invite' ? t.uiInviteSent
            : method === 'reply' ? (args[0].ok ? t.togetherBackYes : t.togetherBackNoDone) : t.uiActionDone;
        say(savedNotice, r?.ok === false);
        // A successful write is never repeated by the read retry.
        const exclude = recommendations?.map((item) => item.id) ?? [];
        recommendations=null;allLoaded=false;
        await load(true,{force:true,exclude,reset:activeTab==='all',saved:true});
      } catch (err) {
        if (alive()) { readPending=true;retryRead=()=>load(true,{force:true});say(t.uiActionUncertain,true); }
      } finally {
        writing=false;
        if(alive()){render();if(readPending)lock();restoreFocus(focusName);}
      }
    }

    function tableDishes(pending) {
      const list = el('div', 'feast-shared-dishes');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', t.togetherOnTable(pending.remaining));
      for (const dish of pending.leftItems) {
        const row = el('div', 'feast-shared-dish');
        const title = el('strong', null, (dish.food ? portionText(dish.food, english) : '') + dish.name);
        title.appendChild(el('small', null, dish.category));
        const bite = el('button', 'feast-table-bite', t.togetherBiteThis);
        const take = el('button', 'feast-table-take', dish.food ? (english ? 'I ate this portion' : '这份我吃了') : t.togetherTakeThis);
        const source = { fromTable: true, at: pending.at, ...(dish.food ? { revision: dish.food.revision } : {}) };
        bite.setAttribute('aria-label', `${t.togetherBiteThis} · ${dish.name}`);
        bite.onclick = () => void act('bite', [dish.id, source]);
        take.setAttribute('aria-label', `${take.textContent} · ${dish.name}`);
        take.onclick = () => void act('take', [{ id: dish.id, ...(dish.food ? { portion: dish.food.revision } : {}) }, source]);
        row.append(title, bite, take);
        if (dish.food && !dish.canSplit) {
          const back = el('button', 'feast-put-back', english ? 'Put back' : '放回去');
          back.onclick = () => saveFood({ action: 'putBack', id: dish.food.id, revision: dish.food.revision });
          row.appendChild(back);
        } else if (dish.food || !data.home?.foods?.some(food => food.dish === dish.id)) {
          row.appendChild(keepDishFold(dish, english, saveFood, pending, data.together.mealId));
        }
        list.appendChild(row);
      }
      return list;
    }

    function mealNotes(together) {
      const notes = el('div', 'feast-meal-notes');
      const owner = together.ownerAte?.[0];
      const bite = together.bites?.[0];
      if (bite?.name) notes.appendChild(el('span', null, t.togetherSharedBite(bite.name, together.biteCount)));
      if (owner?.name || owner?.note) notes.appendChild(el('span', null, t.togetherYourPlate(portionText(owner, english) + (owner.name || owner.note))));
      if (notes.children.length) notes.setAttribute('aria-live', 'polite');
      return notes;
    }

    function companyButton(company, submit) {
      const button = el('button', 'feast-company-choice', t.togetherCompany[company]);
      button.type = 'button';
      button.setAttribute('data-company', company);
      button.onclick = () => submit(company);
      return button;
    }

    function render() {
      if (!alive() || !data) return;
      const tg = data.together ?? { active: false, invite: null, lastEnd: null };
      const waiting = !tg.active && data.pending?.left?.length > 0;
      const notesOpen = wrap.querySelector('.feast-quick-notes')?.open;
      const plateOpen = wrap.querySelector('.feast-own-plate')?.open;
      const sceneOpen = wrap.querySelector('.feast-scene')?.open;
      const afterOpen = wrap.querySelector('.feast-after')?.open;
      wrap.replaceChildren();
      if(ctx.language==='en')wrap.appendChild(el('p','feast-note',t.uiContentLanguage));
      const strip = el('div', 'feast-together');
      const head = el('div', 'feast-together-h');
      if (tg.active) {
        const heading = el('h2', 'feast-daily-title', `🍽 ${t.togetherNow(tg.elapsedMin, t.togetherCompanyTitle[tg.company])}`);
        heading.tabIndex = -1;
        head.appendChild(heading);
        const end = el('button', null, t.togetherEnd);
        end.onclick = () => void act('end');
        head.appendChild(end);
      } else {
        const title = tg.invite ? t.togetherHerAsk(tg.invite.leftMin)
          : waiting ? t.togetherOnTable(data.pending.remaining) : t.togetherPageIdle;
        const heading = el('h2', 'feast-daily-title', title);
        heading.tabIndex = -1;
        head.appendChild(heading);
      }
      strip.appendChild(head);
      if (waiting) {
        const dishes = el('div', 'feast-meal-waiting');
        for (const name of data.pending.left) dishes.appendChild(el('span', 'feast-card-n', name));
        strip.appendChild(dishes);
      }
      const scene = mealSceneView(tg, english, setup);
      if (scene && tg.active) strip.appendChild(scene);

      if (tg.active) {
        if (tg.empty) {
          const wait = el('div', 'feast-together-row');
          wait.appendChild(el('span', null, t.togetherPageEmpty(tg.emptyLeftMin)));
          strip.appendChild(wait);
        }
        const row = el('div', 'feast-together-row');
        if (data.pending) row.appendChild(el('span', null, t.togetherOnTable(data.pending.remaining)));
        if (data.pending?.left?.length && !data.pending.leftItems?.length) row.appendChild(el('span', 'feast-dim', data.pending.left.join('、')));
        if (row.children.length) strip.appendChild(row);
        if (data.pending?.leftItems?.length) strip.appendChild(tableDishes(data.pending));
        const notes = mealNotes(tg);
        if (notes.children.length) strip.appendChild(notes);
        if (tg.company === 'pet' && !tg.ownerAte?.length) strip.appendChild(el('p', 'feast-note', t.togetherCompanyHint));
        if (tg.backPending) {
          const reply = el('div', 'feast-together-bar feast-meal-reply');
          const ask = el('span', null, t.togetherBack(tg.backPending.name));
          const yes = el('button', 'feast-btn-primary', t.togetherBackOk);
          yes.onclick = () => void act('reply', [{ ok: true }]);
          const no = el('button', null, t.togetherBackNo);
          no.onclick = () => void act('reply', [{ ok: false }]);
          reply.append(ask, yes, no);
          strip.appendChild(reply);
        }
        const bar = el('div', 'feast-together-bar');
        const takePh = el('input', 'feast-search');
        takePh.placeholder = t.togetherTakePh;
        takePh.value = drafts.noteDraft ?? '';
        takePh.oninput = () => { drafts.noteDraft = String(takePh.value ?? ''); };
        takePh.setAttribute('aria-label', t.togetherOwnerAte);
        const take = el('button', null, t.togetherTake);
        take.onclick = () => {
          const v = takePh.value.trim();
          if (v) void act('take', [{ note: v }]);
        };
        bar.append(takePh, take);
        if (tg.company === 'owner' && !tg.ownerAte?.length) {
          const plate = el('details', 'feast-own-plate');
          plate.open = plateOpen ?? Boolean(drafts.noteDraft);
          plate.append(el('summary', null, t.togetherOwnerMore), bar);
          strip.appendChild(plate);
        } else strip.appendChild(bar);
      } else if (tg.invite) {
        strip.appendChild(el('p','feast-note',t.togetherDeclineHint));
        const bar = el('div', 'feast-together-bar feast-company-answer');
        const yes = el('button', 'feast-btn-primary', t.togetherAccept);
        const accept = company => void act('accept', [{ at: tg.invite.at, company }]);
        yes.onclick = () => accept('');
        const no = el('button', null, t.togetherDecline);
        no.onclick = () => void act('decline');
        bar.append(yes, companyButton('owner', accept), no);
        strip.appendChild(bar);
      } else {
        const bar = el('div', 'feast-together-bar');
        const note = el('input', 'feast-search feast-invite-note');
        note.placeholder = t.togetherInvitePh;note.setAttribute('aria-label',t.togetherInvitePh);
        note.value = drafts.inviteDraft ?? '';
        note.oninput = () => { drafts.inviteDraft = String(note.value ?? ''); };
        const inv = el('button', 'feast-btn-primary', t.togetherInvite);
        const invite = company => {
          const said = String(note.value ?? '').trim();
          const options = said ? { note: said } : {};
          if (company) options.company = company;
          void act('invite', [said || company ? options : undefined]);
        };
        inv.onclick = () => invite('');
        bar.append(note, inv);
        strip.appendChild(bar);
        const extras = el('div', 'feast-company-options');
        const hint = el('div', 'feast-invite-hint');
        const quick = el('details', 'feast-quick-notes');
        quick.open = Boolean(notesOpen);
        quick.append(el('summary', null, t.togetherQuickNotes), noteCapsules(note, 'inviteDraft'));
        extras.append(companyButton('owner', invite), companyButton('pet', invite));
        hint.append(el('span', 'feast-note', t.togetherIntro), quick);
        strip.append(extras, hint);
      }
      if (!tg.active) {
        scene.open = Boolean(sceneOpen);
        strip.appendChild(scene);
      }
      if (data.home?.foods?.some(food => !food.onTable)) strip.appendChild(pantryFold(data.home.foods, english, saveFood, drafts));
      if (tg.active) {
        const after = mealAfterView(english, choice => act('end', [{ after: choice }]));
        after.open = Boolean(afterOpen);
        strip.appendChild(after);
      }
      wrap.appendChild(strip);
      const diningKey = tg.active ? tg.at : waiting ? `waiting-${data.pending.at}` : null;
      if (diningKey === null) diningOptions = null;
      let choices = wrap;
      if (waiting || (tg.active && (tg.company === 'pet' || data.pending?.remaining || tg.empty || tg.ownerAte?.length || tg.biteCount))) {
        const options = el('details', 'feast-meal-options');
        options.open = diningOptions?.at === diningKey ? diningOptions.open : tg.company !== 'pet' && activeTab !== 'recommend';
        options.appendChild(el('summary', null, t.togetherMoreFood));
        options.addEventListener('toggle', () => {
          if (alive() && wrap.contains(options)) diningOptions = { at: diningKey, open: options.open };
        });
        wrap.appendChild(options);
        choices = options;
      }
      renderTabs(choices);
      if (activeTab === 'wishlist') {
        renderWishlist(tg, choices);
      } else if (!tg.active && activeTab === 'recommend') {
        if (tg.lastEnd && !waiting) choices.appendChild(el('div', 'feast-count', t.togetherLastEnd(togetherWhy(tg.lastEnd.why))));
        const preview = block(t.togetherPreview);
        const picks = el('div', 'feast-together-picks feast-together-preview');
        for (const dish of (recommendations ?? []).slice(0, 3)) {
          const card = flavorBand(el('div', 'feast-block feast-together-dish'), dish);
          card.appendChild(el('div', 'feast-card-n', dish.name));
          const meta = [dish.cuisine, dish.category].filter(Boolean).join(' · ');
          if (meta) card.appendChild(el('div', 'feast-card-m', meta));
          const tags = el('div', 'feast-preview-tags');
          tags.append(tasteTags(dish, t), insightTags(dish, ctx.language));
          card.appendChild(tags);
          const invite = el('button', 'feast-invite-dish', t.togetherSuggestDish);
          invite.setAttribute('aria-label', `${t.togetherSuggestDish} · ${dish.name}`);
          invite.disabled = Boolean(tg.invite);
          invite.onclick = () => void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
          card.appendChild(invite);
          picks.appendChild(card);
        }
        preview.appendChild(picks);
        choices.appendChild(preview);
      } else if (activeTab === 'recommend') {
        renderRecommendations(tg, choices);
      } else {
        renderMenu(data, tg, choices);
      }
      showStatus(msg, msgBad);
      if (writing || readPending) lock();
    }

    function renderTabs(choices) {
      const tabs = el('div', 'feast-together-tabs');
      const entries = [
        ['recommend', t.togetherRecommendTab],
        ['all', t.togetherAllTab(data.total ?? 0)],
        ['wishlist', wishlistText.tab(data.wishlist?.length ?? 0)],
      ];
      entries.forEach(([tab, label], index) => {
        const button = el('button', null, label);
        button.type = 'button';
        button.setAttribute('data-together-tab', tab);
        button.setAttribute('aria-pressed', String(activeTab === tab));
        button.onclick = () => switchTab(tab);
        button.onkeydown = (event) => {
          const next = event.key === 'ArrowRight' ? (index + 1) % entries.length
            : event.key === 'ArrowLeft' ? (index + entries.length - 1) % entries.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? entries.length - 1 : -1;
          if (next < 0) return;
          event.preventDefault();
          switchTab(entries[next][0]);
        };
        tabs.appendChild(button);
      });
      choices.appendChild(tabs);
    }

    function switchTab(tab) {
      if (!alive() || writing || readPending || tab === activeTab) return;
      activeTab = tab;
      ++request;
      loading = false;
      const focusTab = () => {
        if (alive() && tab === activeTab) wrap.querySelector(`[data-together-tab="${tab}"]`)?.focus();
      };
      if (tab === 'wishlist' || (tab === 'recommend' && recommendations) || (tab === 'all' && allLoaded)) {
        render();focusTab();
      } else void load().then(focusTab);
    }

    function renderWishlist(tg, choices) {
      const items = Array.isArray(data.wishlistItems) ? data.wishlistItems : [];
      const picks = el('div', 'feast-together-picks feast-together-wishlist');
      if (!items.length) picks.appendChild(el('div', 'feast-together-empty', wishlistText.empty));
      for (const dish of items) {
        const card = flavorBand(el('div', 'feast-block feast-together-dish'), dish);
        card.setAttribute('data-wishlist-id', dish.id);
        card.appendChild(el('div', 'feast-card-n', dish.name));
        if (dish.unavailable) card.appendChild(el('p', 'feast-note', wishlistText.unavailable));
        else card.appendChild(el('div', 'feast-card-m', `${dish.cuisine} · ${dish.category}`));
        const tags = tasteTags(dish, t);
        if (dish.eaten > 0) tags.appendChild(el('span', 'feast-tag', t.togetherEaten(dish.eaten)));
        card.append(tags, insightTags(dish, ctx.language));
        const actions = el('div', 'feast-together-actions');
        const feed = el('button', 'feast-btn-primary', wishlistText.feed);
        feed.setAttribute('aria-label', `${wishlistText.feed}: ${dish.name}`);
        feed.disabled = dish.unavailable === true;
        feed.onclick = () => { if (!dish.unavailable) void act('feed', [dish.id]); };
        const share = el('button', null, wishlistText.share);
        share.setAttribute('aria-label', `${wishlistText.share}: ${dish.name}`);
        share.disabled = dish.unavailable === true;
        share.onclick = () => {
          if (dish.unavailable) return;
          if (tg.active) void act('take', [{ id: dish.id }]);
          else if (tg.invite) void act('accept', [{ at: tg.invite.at }]);
          else void act('invite', [{ note: [drafts.inviteDraft, t.inviteDish(dish.name)].filter(Boolean).join(' · ') }]);
        };
        const remove = el('button', null, wishlistText.remove);
        remove.setAttribute('aria-label', `${wishlistText.remove}: ${dish.name}`);
        remove.onclick = () => void act('wishlist', [{ dishId: dish.id, wanted: false }]);
        actions.append(feed, share, remove);
        card.appendChild(actions);
        picks.appendChild(card);
      }
      choices.appendChild(picks);
    }

    function renderRecommendations(tg, choices) {
      const head = el('div', 'feast-together-h');
      head.appendChild(el('h2', 'feast-block-t', tg.empty ? t.togetherAddTitle : t.togetherRecommendTitle));
      head.appendChild(el('span', 'feast-dim', t.togetherRecommendHint));
      const refresh = el('button', null, `↻ ${t.togetherReroll}`);
      refresh.onclick = () => {
        const exclude = recommendations?.map((item) => item.id) ?? [];
        recommendations = null;
        void load(false, { force: true, exclude });
      };
      head.appendChild(refresh);
      choices.appendChild(head);
      const picks = el('div', 'feast-together-picks');
      const items = Array.isArray(recommendations) ? recommendations : [];
      if (!items.length) picks.appendChild(el('div', 'feast-together-empty', t.togetherRecommendEmpty));
      for (const d of items) {
        const card = el('div', 'feast-block feast-together-dish');
        card.appendChild(el('div', 'feast-card-n', d.name));
        card.appendChild(el('div', 'feast-card-m', `${d.cuisine} · ${d.category}`));
        const tags = tasteTags(d, t);
        if (d.eaten > 0) tags.appendChild(el('span', 'feast-tag', t.togetherEaten(d.eaten)));
        if (tags.children.length) card.appendChild(tags);
        card.appendChild(insightTags(d, ctx.language));
        const actions = el('div', 'feast-together-actions');
        const feed = el('button', 'feast-btn-primary', t.togetherFeedThis);feed.setAttribute('aria-label',`${t.togetherFeedThis}: ${d.name}`);
        feed.onclick = () => void act('feed', [d.id]);
        const bite = el('button', null, t.togetherBiteThis);bite.setAttribute('aria-label',`${t.togetherBiteThis}: ${d.name}`);
        bite.onclick = () => void act('bite', [d.id]);
        actions.append(feed, bite);
        card.appendChild(actions);
        picks.appendChild(card);
      }
      choices.appendChild(picks);
    }

    function renderMenu(snapshot, tg, choices) {
      const bar = el('div', 'feast-bar');
      const search = el('input', 'feast-search');
      search.type = 'search';
      search.placeholder = t.togetherSearchPh;search.setAttribute('aria-label',t.togetherSearchPh);
      search.value = filter.query ?? '';
      const searchBtn = el('button', 'feast-btn-primary', t.uiSearch);
      const apply = () => {
        filter.query = String(search.value ?? '').trim();
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      search.onkeydown = (e) => { if (e.key === 'Enter') apply(); };
      searchBtn.onclick = apply;
      bar.append(search);
      const cat = el('select');cat.setAttribute('aria-label',t.allCats);
      cat.appendChild(option(t.allCats, ''));
      for (const value of snapshot.categories ?? []) cat.appendChild(option(value, value));
      cat.value = filter.category ?? '';
      cat.onchange = () => {
        filter.category = cat.value;
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      bar.appendChild(cat);
      const cuisine = el('select');cuisine.setAttribute('aria-label',t.allCuisines);
      cuisine.appendChild(option(t.allCuisines, ''));
      for (const value of snapshot.cuisines ?? []) cuisine.appendChild(option(value, value));
      cuisine.value = filter.cuisine ?? '';
      cuisine.onchange = () => {
        filter.cuisine = cuisine.value;
        drafts.togetherFilter = { ...filter };
        void load(false, { force: true, reset: true });
      };
      bar.append(cuisine, searchBtn);
      choices.appendChild(bar);
      choices.appendChild(el('div', 'feast-count', t.togetherAllCount(snapshot.matched ?? 0)));
      if (!allItems.length) choices.appendChild(el('div', 'feast-empty', t.togetherNoResult));
      const grid = el('div', 'feast-together-menu');
      for (const d of allItems) {
        const row = el('div', 'feast-together-menu-item');
        row.appendChild(el('b', null, d.name));
        row.appendChild(el('span', 'feast-card-m', `${d.cuisine} · ${d.category}`));
        const feed = el('button', 'feast-btn-primary', t.togetherFeedThis);feed.setAttribute('aria-label',`${t.togetherFeedThis}: ${d.name}`);
        feed.onclick = () => void act('feed', [d.id]);
        const biteLabel = tg.active ? t.togetherBiteThis : t.togetherInvite;
        const bite = el('button', null, biteLabel);bite.setAttribute('aria-label',`${biteLabel}: ${d.name}`);
        bite.onclick = () => tg.active ? void act('bite', [d.id])
          : tg.invite ? void act('accept', [{ at: tg.invite.at }]) : void act('invite', [{ note: t.inviteDish(d.name) }]);
        row.append(feed, bite);
        grid.appendChild(row);
      }
      if (allItems.length) choices.appendChild(grid);
      if (allItems.length < (snapshot.matched ?? 0)) {
        const more = el('button', null, t.togetherMore(Math.min(PAGE, snapshot.matched - allItems.length)));
        more.onclick = () => void load(true, { force: true, append: true });
        choices.append(more, el('span', 'feast-count', t.togetherShown(allItems.length, snapshot.matched)));
      }
    }

    function togetherWhy(why) {
      return why === 'finished' ? t.togetherEndWhyFinished
        : why === 'ttl' ? t.togetherEndWhyTtl
          : why === 'her' ? t.togetherEndWhyHer : t.togetherEndWhyOwner;
    }

    await load();
    const ticker=ctx.interval?.(()=>{if(alive()&&!writing&&!loading&&!readPending&&!wrap.querySelector('.feast-keep-dish[open]'))void load(true,{force:true});},60_000);
    return { dispose() { disposed = true;request++;ticker?.dispose?.();root.replaceChildren(); } };
  },
};

