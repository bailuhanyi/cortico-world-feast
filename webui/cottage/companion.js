import { el } from '../shared.js';
import { COTTAGE_COMPANION_SCRIPTS, cottageStartRound, cottageChooseRound } from './together.js';

/**
 * 构建小屋内陪伴互动区（支持 10 种居家活动，回合切换仅局部更新 DOM，不刷新画布）。
 * 主动陪伴开启时通过 onInteractionChange 通知小屋进入最高优先级「陪伴中」，结束时自动交回。
 */
export function createCottageCompanion(opts = {}) {
  const lang = opts.language === 'en' ? 'en' : 'zh';
  const scripts = COTTAGE_COMPANION_SCRIPTS[lang];
  const box = el('section', 'feast-cottage-companion');
  box.setAttribute('aria-label', lang === 'en' ? 'Spend time with Fish' : '陪鱼一起活动');

  const head = el('div', 'feast-cottage-companion-head');
  const titleEl = el('strong');
  const modeEl = el('span', 'feast-dim');
  head.append(titleEl, modeEl);

  const lineEl = el('p', 'feast-cottage-companion-line');
  lineEl.setAttribute('role', 'status');
  lineEl.setAttribute('aria-live', 'polite');

  const actionsEl = el('div', 'feast-cottage-companion-choices');
  box.append(head, lineEl, actionsEl);

  let currentActivity = 'idle';
  let currentAway = false;
  let currentRhythmEnergy = '平稳';
  let currentRound = null;
  let followBtnCb = opts.onFollowSchedule ?? null;
  let showFollowBtn = false;
  let busy = false;

  function emitInteraction() {
    opts.onInteractionChange?.(currentRound ? { active: true, activity: currentActivity } : null);
  }

  function rhythmPrefix() {
    if (currentRhythmEnergy === '犯困') {
      return lang === 'en' ? '(A bit sleepy) ' : '（带着一点困意）';
    }
    if (currentRhythmEnergy === '有点累') {
      return lang === 'en' ? '(Taking it easy) ' : '（慢悠悠歇着）';
    }
    return '';
  }

  function renderButtons(focusFirst = false) {
    actionsEl.replaceChildren();
    if (currentAway) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const script = scripts[currentActivity] ?? scripts.idle;
    titleEl.textContent = `${script.spot} · ${opts.activityLabel?.(currentActivity) ?? currentActivity}`;
    if (currentRound) {
      modeEl.textContent = lang === 'en' ? 'Playing together' : '陪伴中（按 Esc 结束）';
    } else if (showFollowBtn) {
      modeEl.textContent = lang === 'en' ? 'Temporary activity' : '临时活动';
    } else {
      modeEl.textContent = lang === 'en' ? 'Following schedule' : '跟随日程';
    }
    lineEl.textContent = currentRound
      ? currentRound.prompt
      : `${rhythmPrefix()}${script.line}`;

    const btns = [];
    if (currentRound?.choices) {
      currentRound.choices.forEach(([label], idx) => {
        const b = el('button', 'feast-btn-primary', label);
        b.type = 'button';
        b.onclick = () => {
          currentRound = cottageChooseRound(currentActivity, currentRound, idx, lang);
          renderButtons(true);
        };
        btns.push(b);
      });
    } else {
      const joinLabel = currentRound
        ? (lang === 'en' ? 'Play again' : '再来一次')
        : script.join;
      const b = el('button', currentRound ? 'feast-btn-primary' : null, joinLabel);
      b.type = 'button';
      b.disabled = busy;
      b.onclick = () => {
        currentRound = cottageStartRound(currentActivity, lang);
        emitInteraction();
        renderButtons(true);
      };
      btns.push(b);
    }

    if (currentRound) {
      const leave = el('button', null, lang === 'en' ? 'End interaction' : '结束陪伴');
      leave.type = 'button';
      leave.onclick = () => {
        currentRound = null;
        emitInteraction();
        renderButtons(true);
      };
      btns.push(leave);
    }

    if (showFollowBtn && !currentRound && typeof followBtnCb === 'function') {
      const follow = el('button', null, lang === 'en' ? 'Return to schedule' : '恢复跟随日程');
      follow.type = 'button';
      follow.disabled = busy;
      follow.onclick = () => followBtnCb();
      btns.push(follow);
    }

    for (const b of btns) actionsEl.appendChild(b);
    if (focusFirst && btns[0]) btns[0].focus?.();
  }

  box.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && currentRound) {
      event.preventDefault();
      currentRound = null;
      emitInteraction();
      renderButtons(true);
    }
  });

  return {
    element: box,
    isActive: () => Boolean(currentRound),
    activeActivity: () => (currentRound ? currentActivity : null),
    join(activityId) {
      if (currentAway) return;
      if (activityId && activityId !== currentActivity) {
        currentActivity = activityId;
        currentRound = null;
      }
      if (!currentRound) {
        currentRound = cottageStartRound(currentActivity, lang);
        emitInteraction();
      }
      renderButtons(true);
    },
    end() {
      if (!currentRound) return;
      currentRound = null;
      emitInteraction();
      renderButtons(false);
    },
    sync({ activity, away, source, energy, isBusy }) {
      busy = Boolean(isBusy);
      currentRhythmEnergy = energy || '平稳';
      showFollowBtn = source === 'temp';
      if (away) {
        currentAway = true;
        if (currentRound) {
          currentRound = null;
          emitInteraction();
        }
        renderButtons(false);
        return;
      }
      currentAway = false;
      // 陪伴进行中时锁定当前互动活动，不因后台 60s 刷新打断当前回合。
      if (!currentRound && activity && activity !== currentActivity) {
        currentActivity = activity;
      }
      renderButtons(false);
    },
  };
}
