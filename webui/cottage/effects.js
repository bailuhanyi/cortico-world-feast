const COTTAGE_W = 1344, COTTAGE_H = 756, COTTAGE_WIN = { x: 276, y: 242, w: 162, h: 166 };
const COTTAGE_STARS = [[298, 268, 1.8, 0], [316, 256, 1.3, 1.4], [368, 264, 1.9, 2.6], [404, 275, 1.4, 3.9], [388, 300, 1.3, 5.1], [308, 308, 1.5, 2]];
const COTTAGE_SKY = {
  morning: [[0, '#89a5dc'], [0.5, '#f6b89e'], [0.72, '#ffdfa0'], [0.82, '#ffe8b8'], [1, '#98bfd4']],
  day: [[0, '#4ca6e8'], [0.62, '#9ddaf7'], [0.78, '#cef0fc'], [1, '#5aa5ce']],
  dusk: [[0, '#5a498a'], [0.46, '#af6c9c'], [0.74, '#f59854'], [1, '#6d4d73']],
  night: [[0, '#0c1738'], [0.66, '#1a2e5e'], [1, '#122144']],
};
const COTTAGE_GLAZE = { morning: 'rgba(255,198,166,0.24)', dusk: 'rgba(245,134,66,0.38)', night: 'rgba(18,28,78,0.62)' };
const COTTAGE_LIGHT_REF = {
  'wall-fairy-lights': [412, 91],
  'floor-lamp': [58, 158],
  nightstand: [75, 94],
  television: [102, 119],
  'game-console': [40, 28],
};
const COTTAGE_BREATH_ACTS = new Set(['sleeping', 'idle', 'watching', 'looking_outside']);

function cottageImgReady(img) { return Boolean(img && img.complete && img.naturalWidth > 0); }

function cottageGlow(ctx, cx, cy, r, c0, c1, fx = cx, fy = cy) {
  const g = ctx.createRadialGradient(fx, fy, 2, cx, cy, r);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}

function cottageStar4(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, rad = i % 2 ? r * 0.34 : r;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill();
}

export function cottageNormalizeWeather(value) {
  const v = String(value || '').toLowerCase().trim();
  if (v === 'rain' || v === 'rainy') return 'rain';
  if (v === 'snow' || v === 'snowy') return 'snow';
  return v === 'cloudy' ? 'cloudy' : 'sun';
}

export function cottagePageTurnProgress(nowSec, motion = true) {
  if (!motion || !Number.isFinite(nowSec)) return 0;
  const period = 5.4, dur = 0.65;
  const phase = ((nowSec % period) + period) % period;
  if (phase < period - dur) return 0;
  return Math.max(0, Math.min(1, (phase - (period - dur)) / dur));
}

export function cottageBreathOffset(activity, nowSec, tempo = 1, motion = true) {
  if (!motion || !COTTAGE_BREATH_ACTS.has(activity) || !Number.isFinite(nowSec)) return 0;
  const t = Number.isFinite(Number(tempo)) && Number(tempo) > 0 ? Math.max(0.5, Math.min(2, Number(tempo))) : 1;
  const speed = activity === 'sleeping' ? 1.15 : 1.55;
  return Math.sin(nowSec * speed * t) * 1.1;
}

export function cottageSunPosition(minute) {
  const fraction = Math.max(0, Math.min(1, ((Number.isFinite(minute) ? minute : 720) - 360) / 720));
  return { shift: Math.round(126 * (fraction - 0.5)), reach: Math.round(54 * Math.abs(fraction * 2 - 1)),
    intensity: 0.38 + 0.62 * Math.sin(Math.PI * fraction) };
}

export function cottageDrawDaylight(context, environment, seconds, motion) {
  const { timeOfDay, windowWeather, minute } = environment;
  if (timeOfDay === 'night') return;
  const sunny = cottageNormalizeWeather(windowWeather) === 'sun';
  const { shift, reach, intensity } = cottageSunPosition(minute);
  context.save();
  const light = context.createLinearGradient(355, 388, 555 + shift, 531 + reach);
  light.addColorStop(0, sunny ? 'rgba(255,245,201,.04)' : 'rgba(152,188,217,.13)');
  light.addColorStop(0.58, sunny ? `rgba(255,246,191,${0.27 * intensity})` : 'rgba(152,188,217,.06)');
  light.addColorStop(1, 'rgba(255,240,205,0)');
  context.fillStyle = light;
  context.beginPath();
  context.moveTo(292, 403); context.lineTo(424, 368);
  context.lineTo(660 + shift, 505 + reach); context.lineTo(470 + shift, 599 + reach);
  context.closePath(); context.fill();
  if (sunny && motion) {
    for (let index = 0; index < 12; index++) {
      const age = (index * 0.317 + seconds / (9 + index % 5)) % 1;
      const left = 328 + index * 13 + Math.sin(seconds * 0.59 + index * 2) * 8 + shift * 0.25;
      const top = 418 + (index * 41 % 95) - 64 * age;
      context.fillStyle = `rgba(255,255,225,${0.72 * Math.sin(age * Math.PI)})`;
      context.beginPath(); context.arc(left, top, 0.85 + index % 3 * 0.32, 0, Math.PI * 2); context.fill();
    }
  }
  context.restore();
}

export function cottageDrawCurtain(context, seconds, weather) {
  const sway = Math.sin(seconds * 0.93) * 2.3 + Math.sin(seconds * 1.67) * 0.8;
  const wind = weather === 'rain' ? 0.55 : 1;
  context.save();
  for (const [left, top, length, side] of [[284, 371, 72, 1], [451, 317, 66, -1]]) {
    context.save(); context.translate(left, top);
    const hem = side * (4.8 + wind * sway);
    context.fillStyle = 'rgba(255,252,235,.40)';
    context.beginPath(); context.moveTo(0, 0);
    context.quadraticCurveTo(side * 10, length * 0.43, hem + 14 * side, length);
    context.quadraticCurveTo(hem + 7 * side, length + 5, hem - 5 * side, length);
    context.quadraticCurveTo(-side * 6, length * 0.6, 0, 0); context.fill();
    context.strokeStyle = 'rgba(255,255,249,.63)'; context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(2 * side, 6);
    context.quadraticCurveTo(3 * side, length * 0.7, hem + 5 * side, length); context.stroke();
    context.restore();
  }
  context.restore();
}

export function cottageDrawWindowLayer(wctx, { timeOfDay = 'day', windowWeather = 'sun', sunnyImg = null, maskImg = null, nowSec = 0 } = {}) {
  const weather = cottageNormalizeWeather(windowWeather), { x, y, w, h } = COTTAGE_WIN, maskReady = cottageImgReady(maskImg);
  wctx.clearRect(0, 0, COTTAGE_W, COTTAGE_H);
  wctx.save();
  const sky = wctx.createLinearGradient(0, y, 0, y + h);
  for (const [t, c] of (COTTAGE_SKY[timeOfDay] || COTTAGE_SKY.day)) sky.addColorStop(t, c);
  wctx.fillStyle = sky; wctx.fillRect(x, y, w, h);

  if (weather === 'sun' && cottageImgReady(sunnyImg)) {
    wctx.drawImage(sunnyImg, 0, 0, COTTAGE_W, COTTAGE_H);
    if (COTTAGE_GLAZE[timeOfDay]) {
      wctx.fillStyle = COTTAGE_GLAZE[timeOfDay];
      wctx.fillRect(maskReady ? 0 : x, maskReady ? 0 : y, maskReady ? COTTAGE_W : w, maskReady ? COTTAGE_H : h);
    }
  }

  wctx.save(); wctx.beginPath(); wctx.rect(x, y, w, h); wctx.clip();
  if (timeOfDay === 'night') {
    wctx.save(); wctx.translate(332, 286); wctx.rotate(-0.28);
    cottageGlow(wctx, 0, 0, 22, 'rgba(255,246,210,0.26)', 'rgba(255,240,190,0.08)');
    wctx.fillStyle = '#fff5d6'; wctx.beginPath();
    wctx.arc(0, 0, 11, 0.72, Math.PI * 2 - 0.72, false);
    wctx.quadraticCurveTo(-14, 0, Math.cos(0.72) * 11, Math.sin(0.72) * 11);
    wctx.closePath(); wctx.fill(); wctx.restore();
    for (const [sx, sy, sr, ph] of COTTAGE_STARS) {
      wctx.fillStyle = `rgba(255,248,224,${(0.45 + 0.45 * Math.sin(nowSec * 1.9 + ph)).toFixed(3)})`;
      wctx.beginPath(); wctx.arc(sx, sy, sr, 0, Math.PI * 2); wctx.fill();
    }
  }
  if (weather === 'cloudy') {
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(52,64,98,0.42)' : 'rgba(206,214,226,0.44)'; wctx.fillRect(x, y, w, h);
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(134,150,188,0.58)' : 'rgba(248,250,255,0.88)';
    for (const [ox, cy, sc, spd] of [[10, 278, 1.0, 4.6], [76, 308, 0.84, 3.3], [136, 290, 0.74, 4.1]]) {
      const cx = x - 34 + ((ox + nowSec * spd) % (w + 68));
      wctx.beginPath(); wctx.arc(cx - 12 * sc, cy + 3 * sc, 10 * sc, 0, Math.PI * 2);
      wctx.arc(cx, cy - 3 * sc, 13 * sc, 0, Math.PI * 2); wctx.arc(cx + 13 * sc, cy + 2 * sc, 10 * sc, 0, Math.PI * 2); wctx.fill();
    }
  } else if (weather === 'rain') {
    if (timeOfDay === 'night') {
      const ng = wctx.createLinearGradient(0, y, 0, y + h);
      ng.addColorStop(0, 'rgba(18,34,74,0.54)'); ng.addColorStop(1, 'rgba(32,58,108,0.44)');
      wctx.fillStyle = ng; wctx.fillRect(x, y, w, h);
      wctx.strokeStyle = 'rgba(148,198,255,0.26)'; wctx.lineWidth = 5; wctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      wctx.strokeStyle = 'rgba(164,206,255,0.34)'; wctx.lineWidth = 0.9; wctx.lineCap = 'round'; wctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rx = x + ((((i * 29 - nowSec * 22) % w) + w) % w), ry = y - 10 + ((i * 23 + nowSec * (116 + (i % 3) * 18)) % (h + 20));
        wctx.moveTo(rx, ry); wctx.lineTo(rx - 3.2, ry + 11);
      }
      wctx.stroke();
    } else {
      wctx.fillStyle = 'rgba(114,136,174,0.46)'; wctx.fillRect(x, y, w, h);
    }
    wctx.strokeStyle = timeOfDay === 'night' ? 'rgba(198,228,255,0.70)' : 'rgba(214,232,255,0.62)';
    wctx.lineWidth = timeOfDay === 'night' ? 1.35 : 1.4; wctx.lineCap = 'round'; wctx.beginPath();
    const streakCount = timeOfDay === 'night' ? 22 : 18;
    for (let i = 0; i < streakCount; i++) {
      const rx = x + ((((i * 37 - nowSec * 28) % w) + w) % w), ry = y - 12 + ((i * 29 + nowSec * (148 + (i % 3) * 24)) % (h + 24));
      wctx.moveTo(rx, ry); wctx.lineTo(rx - 4.5, ry + 14);
    }
    wctx.stroke();
    const dropCount = timeOfDay === 'night' ? 9 : 7;
    for (let i = 0; i < dropCount; i++) {
      const dx = x + 16 + ((i * 23) % (w - 32)), dy = y + 18 + ((i * 31 + nowSec * 2.4) % (h - 32));
      wctx.fillStyle = timeOfDay === 'night' ? 'rgba(212,236,255,0.44)' : 'rgba(226,240,255,0.34)';
      wctx.beginPath(); wctx.ellipse(dx, dy, 1.8, 3, 0, 0, Math.PI * 2); wctx.fill();
      if (timeOfDay === 'night') {
        wctx.fillStyle = 'rgba(242,250,255,0.58)';
        wctx.beginPath(); wctx.arc(dx - 0.5, dy - 1, 0.7, 0, Math.PI * 2); wctx.fill();
      }
    }
    for (let index = 0; index < 17; index++) {
      const age = (nowSec / (6.5 + index % 6) + index * 0.37) % 1;
      const left = x + 4 + index * 47 % 149 + Math.sin(age * 8 + index) * 1.35;
      const top = y + 8 + index * 31 % 63 + age * age * 110;
      const size = 1.1 + index % 4 * 0.38;
      wctx.fillStyle = `rgba(214,240,255,${Math.sin(age * Math.PI) * 0.62})`;
      wctx.beginPath(); wctx.ellipse(left, top, size, size * (1 + age), 0, 0, Math.PI * 2); wctx.fill();
      wctx.fillStyle = 'rgba(255,255,255,.68)';
      wctx.fillRect(left - 0.8, top - 0.8, 1, 1);
    }
  } else if (weather === 'snow') {
    wctx.fillStyle = timeOfDay === 'night' ? 'rgba(54,74,116,0.42)' : 'rgba(182,212,240,0.36)'; wctx.fillRect(x, y, w, h);
    wctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 22; i++) {
      const fx = x + ((i * 23.7) % w) + Math.sin(nowSec * (1.1 + (i % 4) * 0.25) + i) * 7;
      const fy = y - 5 + ((i * 19.3 + nowSec * (18 + (i % 5) * 4.5)) % (h + 10));
      wctx.beginPath(); wctx.arc(fx, fy, 1.6 + (i % 3) * 0.8, 0, Math.PI * 2); wctx.fill();
    }
    const sill = wctx.createLinearGradient(0, 382, 0, 404);
    sill.addColorStop(0, 'rgba(255,255,255,0.94)'); sill.addColorStop(1, 'rgba(222,238,252,0.88)');
    wctx.fillStyle = sill; wctx.beginPath(); wctx.moveTo(x, y + h); wctx.lineTo(x, 389);
    wctx.quadraticCurveTo(x + w * 0.25, 382, x + w * 0.5, 388); wctx.quadraticCurveTo(x + w * 0.78, 383, x + w, 390);
    wctx.lineTo(x + w, y + h); wctx.closePath(); wctx.fill();
  }
  wctx.restore();
  if (maskReady) {
    wctx.globalCompositeOperation = 'destination-in';
    wctx.drawImage(maskImg, 0, 0, COTTAGE_W, COTTAGE_H);
    wctx.globalCompositeOperation = 'source-over';
  }
  wctx.restore();
}

export function cottageDrawInteriorLighting(sctx, { timeOfDay = 'day', windowWeather = 'sun', lampsOn = false, tvOn = false, consoleOn = false, items = [], nowSec = 0 } = {}) {
  const weather = cottageNormalizeWeather(windowWeather), rainyNight = timeOfDay === 'night' && weather === 'rain';
  sctx.save();
  if (timeOfDay === 'morning' || timeOfDay === 'dusk' || timeOfDay === 'night') {
    sctx.globalCompositeOperation = 'source-atop';
    if (timeOfDay === 'dusk') {
      const dg = sctx.createLinearGradient(260, 220, 1100, 680);
      dg.addColorStop(0, 'rgba(240,148,92,0.22)'); dg.addColorStop(1, 'rgba(98,66,128,0.16)'); sctx.fillStyle = dg;
    } else sctx.fillStyle = timeOfDay === 'morning' ? 'rgba(255,222,186,0.10)' : (rainyNight ? 'rgba(18,32,74,0.32)' : 'rgba(24,36,82,0.30)');
    sctx.fillRect(0, 0, COTTAGE_W, COTTAGE_H);
    if (rainyNight) {
      const wg = sctx.createLinearGradient(310, 320, 580, 540);
      wg.addColorStop(0, 'rgba(116,176,248,0.22)'); wg.addColorStop(0.55, 'rgba(88,148,228,0.10)'); wg.addColorStop(1, 'rgba(68,120,204,0)');
      sctx.fillStyle = wg; sctx.beginPath();
      sctx.moveTo(286, 388); sctx.lineTo(434, 342); sctx.lineTo(612, 496); sctx.lineTo(416, 564);
      sctx.closePath(); sctx.fill();
      cottageGlow(sctx, 360, 396, 128, 'rgba(122,182,255,0.16)', 'rgba(84,142,224,0.05)');
    }
    sctx.globalCompositeOperation = 'source-over';
  }
  if (lampsOn || tvOn || consoleOn) {
    const find = (id) => (Array.isArray(items) ? items.find((it) => it && it.id === id) : null);
    const box = (it) => [it.x || 0, it.y || 0, it.w ?? it.width ?? 0, it.h ?? it.height ?? 0];
    const scaleOf = (id, w, h) => {
      const ref = COTTAGE_LIGHT_REF[id];
      if (!ref || !w || !h) return 1;
      return Math.max(0.5, Math.min(1.8, ((w / ref[0]) + (h / ref[1])) * 0.5));
    };
    sctx.globalCompositeOperation = 'screen';
    if (lampsOn) {
      const fairy = find('wall-fairy-lights'), lamp = find('floor-lamp'), stand = find('nightstand');
      if (fairy) {
        const [x, y, w, h] = box(fairy), sc = scaleOf('wall-fairy-lights', w, h), warm = rainyNight ? 0.62 : 0.56;
        for (let i = 0; i < 6; i++) {
          const t = i / 5, fl = 0.84 + 0.16 * Math.sin(nowSec * 3.1 + i * 1.4);
          cottageGlow(sctx, x + w * (0.1 + t * 0.8), y + h * (0.42 + Math.sin(t * Math.PI) * 0.22), 16 * sc, `rgba(255,222,126,${(warm * fl).toFixed(3)})`, `rgba(255,192,92,${(0.20 * fl).toFixed(3)})`);
        }
      }
      if (lamp) {
        const [x, y, w, h] = box(lamp), sc = scaleOf('floor-lamp', w, h);
        cottageGlow(sctx, x + w * 0.5, y + h * 0.24, (rainyNight ? 155 : 138) * sc, rainyNight ? 'rgba(255,204,116,0.52)' : 'rgba(255,206,126,0.46)', rainyNight ? 'rgba(255,176,84,0.19)' : 'rgba(255,182,92,0.15)');
        cottageGlow(sctx, x + w * 0.5, y + h * 0.90, 74 * sc, rainyNight ? 'rgba(255,208,128,0.22)' : 'rgba(255,212,142,0.15)', 'rgba(255,184,102,0.04)');
      }
      if (stand) {
        const [x, y, w, h] = box(stand), sc = scaleOf('nightstand', w, h);
        cottageGlow(sctx, x + w * 0.5, y + h * 0.35, (rainyNight ? 86 : 76) * sc, rainyNight ? 'rgba(255,210,132,0.46)' : 'rgba(255,212,142,0.40)', rainyNight ? 'rgba(255,182,100,0.17)' : 'rgba(255,186,108,0.14)');
      }
    }
    if (tvOn) {
      const tv = find('television');
      if (tv) {
        const [x, y, w, h] = box(tv), sc = scaleOf('television', w, h), cx = x + w * 0.62, cy = y + h * 0.36, fl = 0.88 + 0.12 * Math.sin(nowSec * 6.4) * Math.cos(nowSec * 2.7);
        cottageGlow(sctx, cx + 8 * sc, cy - 8 * sc, 120 * sc, `rgba(145,232,255,${(0.44 * fl).toFixed(3)})`, `rgba(92,196,245,${(0.15 * fl).toFixed(3)})`, cx - 10 * sc, cy + 8 * sc);
      }
    }
    if (consoleOn) {
      const con = find('game-console');
      if (con) {
        const [x, y, w, h] = box(con), sc = scaleOf('game-console', w, h), cx = x + w * 0.32, cy = y + h * 0.58;
        cottageGlow(sctx, cx, cy, 11 * sc, 'rgba(112,255,222,0.44)', 'rgba(84,235,204,0.14)');
        sctx.fillStyle = 'rgba(164,255,234,0.96)'; sctx.beginPath(); sctx.arc(cx, cy, Math.max(2.5, 4.5 * sc), 0, Math.PI * 2); sctx.fill();
      }
    }
    sctx.globalCompositeOperation = 'source-over';
  }
  sctx.restore();
}

export function cottageDrawMicroCue(sctx, { cue = 'none', fishX = 672, fishTopY = 380, nowSec = 0 } = {}) {
  if (!cue || cue === 'none') return;
  sctx.save();
  if (cue === 'sleepy') {
    sctx.textAlign = 'center'; sctx.lineWidth = 2.6; sctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const p = (nowSec * 0.45 + i * 0.5) % 1, a = Math.sin(p * Math.PI) * 0.92;
      const lx = fishX + 20 + i * 11 + Math.sin(p * Math.PI * 2) * 4, ly = fishTopY - 8 - p * 28;
      sctx.font = `bold ${i ? 17 : 13}px "Trebuchet MS", sans-serif`;
      sctx.strokeStyle = `rgba(74,78,136,${(a * 0.85).toFixed(3)})`; sctx.fillStyle = `rgba(246,242,255,${a.toFixed(3)})`;
      sctx.strokeText(i ? 'Z' : 'z', lx, ly); sctx.fillText(i ? 'Z' : 'z', lx, ly);
    }
  } else if (cue === 'steam') {
    sctx.lineWidth = 2.4; sctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const p = (nowSec * 0.55 + i * 0.33) % 1, bx = fishX - 14 + i * 14, by = fishTopY - 6 - p * 22, sw = Math.sin(nowSec * 2.8 + i * 1.3) * 3.5;
      sctx.strokeStyle = `rgba(255,246,232,${(Math.sin(p * Math.PI) * 0.68).toFixed(3)})`;
      sctx.beginPath(); sctx.moveTo(bx, by); sctx.bezierCurveTo(bx - 5 + sw, by - 6, bx + 5 - sw, by - 12, bx + sw * 0.6, by - 18); sctx.stroke();
    }
  } else if (cue === 'sparkle') {
    for (const [dx, dy, r, col, ph] of [[-24, -14, 7.2, '#ffe27a', 0], [22, -20, 6.2, '#ffb8d4', 1.8], [4, -30, 5.2, '#fff0a8', 3.4]]) {
      const s = 0.65 + 0.35 * Math.sin(nowSec * 3.4 + ph);
      sctx.globalAlpha = s; sctx.fillStyle = col; cottageStar4(sctx, fishX + dx, fishTopY + dy, r * s);
    }
  } else if (cue === 'tired') {
    const cx = fishX + 26, cy = fishTopY - 14 + Math.sin(nowSec * 2.2) * 3.5;
    sctx.fillStyle = 'rgba(232,236,248,0.88)'; sctx.strokeStyle = 'rgba(138,150,180,0.68)'; sctx.lineWidth = 1.6;
    sctx.beginPath(); sctx.arc(cx - 8, cy + 2, 7.5, Math.PI * 0.5, Math.PI * 1.5);
    sctx.arc(cx, cy - 3, 9, Math.PI * 1.05, Math.PI * 1.95); sctx.arc(cx + 9, cy + 2, 7, Math.PI * 1.5, Math.PI * 0.5);
    sctx.closePath(); sctx.fill(); sctx.stroke();
  }
  sctx.restore();
}
