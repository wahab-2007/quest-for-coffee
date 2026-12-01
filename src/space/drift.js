import { spaceShapes } from './shapes.js';

const shapeNames = Object.keys(spaceShapes);
const tau = Math.PI * 2;
const between = (random, low, high) => low + random() * (high - low);

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function object(random, x, y, radius, variation, compact = false) {
  return {
    x, y, radius,
    shape: spaceShapes[shapeNames[variation % shapeNames.length]],
    tint: random(),
    angle: between(random, -2.6, 2.6),
    phase: random() * tau,
    pace: between(random, .21, .55),
    sway: between(random, 2, compact ? 5 : 10),
    alpha: between(random, compact ? .28 : .44, compact ? .51 : .76),
  };
}

function inMargins(width, height, gutter, seed) {
  const random = randomSource(seed);
  const objects = [];
  const stars = [];
  const columns = gutter > 244 ? 3 : gutter > 155 ? 2 : 1;
  const rows = Math.max(3, Math.min(7, Math.floor(height / 112)));
  const cellWidth = (gutter - 36) / columns;
  const cellHeight = (height - 48) / rows;
  let variation = Math.floor(random() * shapeNames.length);
  for (const side of [1, -1]) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const offset = 18 + (col + between(random, .29, .71)) * cellWidth;
        const x = side === 1 ? offset : width - offset;
        const y = 24 + (row + between(random, .24, .76)) * cellHeight;
        objects.push(object(random, x, y, between(random, 9, 18), variation++));
      }
    }
    for (let i = 0; i < Math.min(38, Math.round(gutter / 6)); i++) {
      const offset = between(random, 5, gutter - 9);
      stars.push({
        x: side === 1 ? offset : width - offset,
        y: between(random, 3, height - 3),
        radius: between(random, .35, 1.12),
        alpha: between(random, .14, .39),
      });
    }
  }
  return { objects, stars };
}

function inHeader(width, height, seed) {
  const random = randomSource(seed);
  const objects = [];
  const variation = Math.floor(random() * shapeNames.length);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = width * (.57 + (col + between(random, .24, .67)) * .135);
      const y = (height - 12) * (row + between(random, .28, .74)) / 3 + 6;
      objects.push(object(random, x, y, between(random, 5, 10.5), variation + objects.length, true));
    }
  }
  return { objects, stars: [] };
}

export function mountSpace(game, palette) {
  const desktop = game.querySelector('#space-drift');
  const mobile = game.querySelector('#space-drift-mobile');
  const content = game.querySelector('.app-content');
  const header = game.querySelector('.page-intro');
  const seed = Math.floor(Math.random() * 2 ** 32);
  let surface;
  let ctx;
  let width = 0;
  let height = 0;
  let margin = 0;
  let pixelRatio = 0;
  let layout;
  let reduced = false;
  let paused = false;
  let frame = 0;
  let lastDraw = 0;
  let elapsed = 0;
  let tints = palette;

  function draw() {
    if (!ctx || !layout) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = tints[0];
    for (const star of layout.stars) {
      ctx.globalAlpha = star.alpha;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, tau);
      ctx.fill();
    }
    for (const item of layout.objects) {
      const wave = elapsed * item.pace + item.phase;
      ctx.save();
      ctx.globalAlpha = item.alpha;
      ctx.translate(item.x + Math.sin(wave) * item.sway, item.y + Math.cos(wave * .78) * item.sway);
      ctx.rotate(item.angle + Math.sin(wave * .63) * .24);
      ctx.scale(item.radius, item.radius);
      item.shape(ctx, tints[Math.floor(item.tint * tints.length)]);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (now - lastDraw >= 28) {
      elapsed += Math.min(80, now - lastDraw) / 1000;
      lastDraw = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    if (reduced || paused || document.hidden || !ctx) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      lastDraw = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function resize() {
    const gutter = content.getBoundingClientRect().left;
    const compact = gutter < 86;
    game.dataset.space = compact ? 'compact' : 'wide';
    const canvas = compact ? mobile : desktop;
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    if (surface === canvas && width === nextWidth && height === nextHeight &&
        pixelRatio === scale && (compact || margin === gutter)) return;
    surface = canvas;
    width = nextWidth;
    height = nextHeight;
    margin = gutter;
    pixelRatio = scale;
    ctx = canvas.getContext('2d');
    if (!ctx || !width || !height) return;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    layout = compact ? inHeader(width, height, seed) : inMargins(width, height, gutter, seed);
    draw();
    sync();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(content);
  observer.observe(header);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  resize();

  return {
    setPalette(palette) {
      if (tints === palette) return;
      tints = palette;
      draw();
    },
    setReducedMotion(value) {
      reduced = value;
      sync();
    },
    setPaused(value) {
      paused = value;
      sync();
    },
  };
}
