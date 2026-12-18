const cottageEase = value => {
  const fraction = Math.max(0, Math.min(1, value));
  return fraction * fraction * (3 - 2 * fraction);
};

export function cottageBodyFrame(activity, seconds, walk, enabled) {
  const frame = { pose: activity, step: 0, lift: 0, reach: 0, blink: false, lean: 0 };
  if (!enabled) return frame;
  if (walk) {
    const rise = cottageEase(walk.elapsed / 0.27);
    const sit = cottageEase((walk.arrived || 0) / 0.34);
    const stride = Math.sin(walk.dist * 0.085);
    const weight = Math.min(1, walk.dist / 22, Math.max(0, (walk.total - walk.dist) / 26));
    frame.pose = rise < 0.55 ? walk.previous : sit > 0.32 ? activity : 'idle';
    frame.step = stride * weight;
    frame.lean = -0.045 * Math.sin(rise * Math.PI) + 0.04 * Math.sin(sit * Math.PI) + 0.026 * frame.step;
    frame.lift = Math.abs(frame.step) * 3.4 + Math.sin(rise * Math.PI) * 4 - Math.sin(sit * Math.PI) * 3;
  } else if (activity === 'idle') {
    const phase = seconds % 29;
    frame.reach = cottageEase((phase - 7) / 0.85) * (1 - cottageEase((phase - 8.8) / 1.1));
    frame.lean = -frame.reach * 0.055;
    frame.lift = frame.reach * 2.2;
    frame.blink = frame.reach > 0.86 || seconds % 5.7 < 0.16;
  } else if (activity === 'watching') {
    frame.blink = seconds % 6.8 < 0.17;
    frame.lean = Math.sin(seconds * 0.55) * 0.021;
  }
  return frame;
}

function cottageIdleArms(context, image, reach) {
  for (const side of [-1, 1]) {
    const shoulder = side < 0 ? 91 : 163;
    const elbow = side < 0 ? 48 : 204;
    const shape = () => {
      context.beginPath();
      context.moveTo(shoulder, 194);
      context.lineTo(shoulder + side * 19, 205);
      context.lineTo(elbow + side * 9, 245);
      context.lineTo(elbow + side * 5, 262);
      context.lineTo(elbow - side * 14, 268);
      context.lineTo(shoulder - side * 5, 239);
      context.closePath();
    };
    context.save();
    shape();
    const shade = context.createLinearGradient(shoulder, 196, elbow, 263);
    shade.addColorStop(0, '#344982'); shade.addColorStop(1, '#24325c');
    context.fillStyle = shade;
    context.fill();
    context.translate(shoulder, 201);
    context.rotate(-side * reach * 1.58);
    context.translate(-shoulder, -201);
    shape(); context.clip();
    context.drawImage(image, 0, 0, 266, 380);
    context.restore();
  }
}

export function cottageDrawFigure(context, image, frame, left, top, width, height, isCustom) {
  context.save();
  context.translate(left + width / 2, top + height);
  context.rotate(frame.lean);
  context.translate(-width / 2, -height);
  const idle = frame.pose === 'idle' && !isCustom;
  if (idle && frame.step) {
    const split = image.naturalHeight * 0.864;
    const middle = image.naturalWidth * 0.48;
    const factor = width / image.naturalWidth;
    for (const side of [-1, 1]) {
      const start = side < 0 ? 0 : middle;
      const segment = side < 0 ? middle : image.naturalWidth - middle;
      const foot = side * frame.step;
      const pivot = (middle + side * 17) * factor;
      context.save();
      context.translate(pivot, height * 0.86 - Math.max(0, foot) * height * 0.027);
      context.rotate(foot * 0.19);
      context.drawImage(image, start, split - 6, segment, image.naturalHeight - split + 6,
        start * factor - pivot, -5 * factor, segment * factor, height * 0.14 + 5 * factor);
      context.restore();
    }
    context.drawImage(image, 0, 0, image.naturalWidth, split, 0, 0, width, height * 0.864);
  } else context.drawImage(image, 0, 0, width, height);
  if (idle && frame.reach) {
    context.save();
    context.scale(width / 266, height / 380);
    cottageIdleArms(context, image, frame.reach);
    context.restore();
  }
  if (frame.blink && !isCustom) {
    const eyes = idle ? [[94, 143], [161, 143]] : [[109, 166], [188, 166]];
    context.scale(width / (idle ? 266 : 336), height / 380);
    for (const [center, baseline] of eyes) {
      context.fillStyle = '#fff3ef';
      context.beginPath(); context.ellipse(center, baseline, idle ? 22 : 25, 17, 0, 0, Math.PI * 2); context.fill();
      context.strokeStyle = '#2c1c32'; context.lineWidth = 4; context.lineCap = 'round';
      context.beginPath(); context.moveTo(center - 15, baseline + 4);
      context.quadraticCurveTo(center, baseline + 12, center + 15, baseline + 4); context.stroke();
    }
  }
  context.restore();
}
