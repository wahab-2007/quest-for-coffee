const MAX_AGE = 1050;
const MAX_POINTS = 88;
const DOT_SIZE = 5;
const LARGE_DOT = 76;
const TEXT_TARGETS = 'textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),[contenteditable=true],.cm-editor,.editor';

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function rotation(samples, sensitivity) {
  const start = samples[0];
  const end = samples.at(-1);
  const age = end.time - start.time;
  if (age < 180 || age > MAX_AGE) return false;

  const xs = samples.map(point => point.x);
  const ys = samples.map(point => point.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const width = right - left;
  const height = bottom - top;
  const diameter = (width + height) / 2;
  if (diameter < 32 || diameter > 250 || Math.min(width, height) / Math.max(width, height) < 0.66) return false;
  if (distance(start, end) > diameter * (0.52 + sensitivity * 0.24)) return false;

  const center = { x: (left + right) / 2, y: (top + bottom) / 2 };
  const radius = diameter / 2;
  let turn = 0;
  let totalAngle = 0;
  let path = 0;
  let radialError = 0;
  let previous = start;
  let heading = Math.atan2(start.y - center.y, start.x - center.x);
  for (const point of samples.slice(1)) {
    const next = Math.atan2(point.y - center.y, point.x - center.x);
    let delta = next - heading;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    if (Math.abs(delta) > 1.2) return false;
    turn += delta;
    totalAngle += Math.abs(delta);
    radialError += Math.abs(distance(point, center) - radius);
    path += distance(previous, point);
    heading = next;
    previous = point;
  }
  return Math.abs(turn) >= 5.9 - sensitivity * 0.7
    && Math.abs(turn) / totalAngle >= 0.85
    && radialError / (samples.length * radius) < 0.17 + sensitivity * 0.06
    && path >= 4.7 * radius
    && path <= Math.abs(turn) * radius * (1.17 + sensitivity * 0.04);
}

export function circularGesture(points, sensitivity = 0.5) {
  if (points.length < 12) return false;
  const value = Number.isFinite(sensitivity) ? Math.min(1, Math.max(0, sensitivity)) : 0.5;
  const recent = points.filter(sample => points.at(-1).time - sample.time <= MAX_AGE).slice(-MAX_POINTS);
  // Try later starting points in case the movement window begins with an approach.
  for (let index = 0; index <= recent.length - 12; index += 4) {
    if (rotation(recent.slice(index), value)) return true;
  }
  return false;
}

export function mountCursor(root, initialSettings = {}) {
  let settings = { cursor: true, gesture: true, sensitivity: 0.5, reducedMotion: false, ...initialSettings };
  const fine = matchMedia('(any-pointer: fine)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const doc = root.ownerDocument;
  const style = doc.createElement('style');
  style.textContent = `
    .qfc-cursor-active, .qfc-cursor-active * { cursor: none !important; }
    .qfc-rgb-dot { width: 5px; height: 5px; position: fixed; top: 0; left: 0;
      border-radius: 50%; background: #ffa4e7; z-index: 2147483647; pointer-events: none;
      transform: translate3d(-100px, -100px, 0); animation: qfc-cursor-color 3.8s linear infinite; }
    .qfc-rgb-dot[hidden] { display: none; }
    .qfc-rgb-dot[data-reduced="true"] { animation: none; }
    @keyframes qfc-cursor-color {
      0%, 100% { background: #ff93dc; } 17% { background: #ffa774; }
      34% { background: #f9e484; } 51% { background: #8ae8ab; }
      68% { background: #7bdcf4; } 85% { background: #bda7ff; }
    }
  `;
  const dot = doc.createElement('div');
  dot.className = 'qfc-rgb-dot';
  dot.hidden = true;
  dot.setAttribute('aria-hidden', 'true');
  doc.head.append(style);
  root.append(dot);

  const points = [];
  let frame = 0;
  let x = 0;
  let y = 0;
  let lastGesture = -Infinity;
  let lastCheck = -Infinity;
  let lastFrame = 0;
  let diameter = DOT_SIZE;

  const reduces = () => settings.reducedMotion || motion.matches;

  function hide() {
    dot.hidden = true;
    root.classList.remove('qfc-cursor-active');
    points.length = 0;
    lastGesture = -Infinity;
    lastFrame = 0;
    diameter = DOT_SIZE;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function paint(now) {
    frame = 0;
    if (dot.hidden) return;
    const value = !reduces() && now - lastGesture < 210 ? LARGE_DOT : DOT_SIZE;
    const delta = lastFrame ? Math.min(50, now - lastFrame) : 16;
    lastFrame = now;
    diameter += (value - diameter) * (1 - Math.exp(-delta / (value > diameter ? 110 : 180)));
    if (Math.abs(diameter - value) < 0.15) diameter = value;
    dot.style.width = `${diameter}px`;
    dot.style.height = `${diameter}px`;
    dot.style.transform = `translate3d(${x - diameter / 2}px, ${y - diameter / 2}px, 0)`;
    if (diameter !== value || value !== DOT_SIZE) frame = requestAnimationFrame(paint);
  }

  function move(event) {
    if (!settings.cursor || !fine.matches || event.pointerType !== 'mouse' || event.target.closest?.(TEXT_TARGETS)) {
      hide();
      return;
    }
    x = event.clientX;
    y = event.clientY;
    const now = performance.now();
    if (settings.gesture && !reduces()) {
      const point = { x, y, time: now };
      if (!points.length || distance(point, points.at(-1)) >= 3) points.push(point);
      while (points.length && (points.length > MAX_POINTS || now - points[0].time > MAX_AGE)) points.shift();
      if (now - lastCheck > 42) {
        lastCheck = now;
        if (circularGesture(points, settings.sensitivity)) lastGesture = now;
      }
    }
    dot.hidden = false;
    root.classList.add('qfc-cursor-active');
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function update() {
    dot.dataset.reduced = String(reduces());
    if (!settings.cursor || !fine.matches || !settings.gesture || reduces()) hide();
  }

  update();
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerleave', hide);
  root.addEventListener('pointercancel', hide);
  globalThis.addEventListener('blur', hide);
  fine.addEventListener('change', update);
  motion.addEventListener('change', update);

  return {
    configure(next) {
      settings = { ...settings, ...next };
      update();
    },
    destroy() {
      hide();
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', hide);
      root.removeEventListener('pointercancel', hide);
      globalThis.removeEventListener('blur', hide);
      fine.removeEventListener('change', update);
      motion.removeEventListener('change', update);
      style.remove();
      dot.remove();
    },
  };
}
