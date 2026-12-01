export const trailSize = { width: 264, height: 320 };

export const trailStops = [
  [51, 41], [119, 41], [195, 48],
  [201, 109], [129, 109], [59, 104],
  [61, 164], [126, 157], [200, 163],
  [200, 222], [132, 227], [62, 227],
  [60, 280], [145, 280],
];

const route = [
  [0, 41], [119, 41], [119, 48], [218, 48], [218, 61], [227, 61], [227, 109],
  [129, 109], [129, 104], [39, 104], [39, 143], [48, 143], [48, 164],
  [126, 164], [126, 157], [183, 157], [183, 163], [222, 163], [222, 206],
  [214, 206], [214, 222], [132, 222], [132, 227], [40, 227], [40, 253],
  [49, 253], [49, 280],
];

const palettes = [
  { grass: '#294b40', patch: '#345848', shade: '#203d36', leaf: '#4d765b', light: '#74966b', detail: '#c3b272', water: '#255473', bank: '#59a1ad' },
  { grass: '#2c454b', patch: '#38565b', shade: '#223b43', leaf: '#467374', light: '#70a28c', detail: '#92c6c0', water: '#254c79', bank: '#5d98b7' },
  { grass: '#393f47', patch: '#474d53', shade: '#2e343d', leaf: '#607560', light: '#92a372', detail: '#d4a77e', water: '#303e69', bank: '#657ea2' },
];

function randomSource(seed) {
  return max => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  };
}

function rectangles(ctx, color, shapes, x = 0, y = 0) {
  ctx.fillStyle = color;
  for (const [left, top, width, height] of shapes) ctx.fillRect(x + left, y + top, width, height);
}

function paintPond(ctx, colors, x, y, random) {
  const shape = [
    [15, 0, 29, 5], [8, 5, 43, 6], [3, 11, 53, 7], [0, 18, 59, 14],
    [5, 32, 54, 6], [11, 38, 42, 7], [19, 45, 26, 4],
  ];
  rectangles(ctx, colors.shade, shape, x, y + 3);
  rectangles(ctx, colors.bank, shape, x, y);
  rectangles(ctx, colors.water, shape.map(([a, b, w, h]) => [a + 3, Math.floor(b * .87) + 3, w - 6, h + 1]), x, y);
  for (let i = 0; i < 17; i++) {
    rectangles(ctx, i % 4 ? colors.bank : '#9ebdce', [[random(34) + 12, random(24) + 12, random(7) + 2, 1]], x, y);
  }
}

function paintPine(ctx, colors, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  rectangles(ctx, '#172c2f', [[-10, -1, 20, 5], [-7, 4, 15, 2]]);
  rectangles(ctx, '#493e33', [[-2, -10, 4, 14]]);
  rectangles(ctx, '#806755', [[-2, -7, 2, 10]]);
  const silhouette = [[-2, -27, 4, 3], [-4, -24, 8, 4], [-6, -20, 12, 4], [-8, -16, 16, 5], [-10, -11, 20, 6]];
  rectangles(ctx, '#152e2d', silhouette);
  rectangles(ctx, colors.leaf, [[-2, -25, 3, 4], [-4, -21, 8, 4], [-6, -17, 12, 5], [-8, -12, 16, 5]]);
  rectangles(ctx, colors.light, [[-2, -24, 2, 3], [-4, -19, 5, 2], [-6, -14, 7, 2], [-7, -10, 8, 2]]);
  ctx.restore();
}

function paintStone(ctx, colors, x, y, size) {
  rectangles(ctx, colors.shade, [[-1, 1, size + 4, size / 2]], x, y);
  rectangles(ctx, '#414b54', [[1, -3, size - 1, 4], [0, -1, size + 1, 4]], x, y);
  rectangles(ctx, '#66727b', [[2, -3, size - 2, 2], [1, -1, Math.ceil(size / 2), 2]], x, y);
}

function nearRoad(points, x, y, margin) {
  // Keep carvings and tree canopies clear of the usable trail.
  return points.slice(1).some(([x2, y2], index) => {
    const [x1, y1] = points[index];
    return x > Math.min(x1, x2) - margin && x < Math.max(x1, x2) + margin &&
      y > Math.min(y1, y2) - margin && y < Math.max(y1, y2) + margin;
  });
}

function paintRoad(ctx, points, random) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.lineJoin = 'miter';
  const layers = [[32, '#182830'], [27, '#45525a'], [23, '#68757b'], [19, '#839095']];
  for (const [width, color] of layers) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  for (let i = 0; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[i + 1];
    const width = Math.abs(nextX - x);
    const height = Math.abs(nextY - y);
    for (let d = 7; d < width + height - 6; d += 6 + random(6)) {
      const dx = width ? d * Math.sign(nextX - x) : random(12) - 6;
      const dy = height ? d * Math.sign(nextY - y) : random(12) - 6;
      rectangles(ctx, random(2) ? '#6d7e83' : '#a1a9a9', [[x + dx, y + dy, 3, 1]]);
    }
  }
}

export function paintTrail(ctx, week) {
  const { width, height } = trailSize;
  const colors = palettes[Math.floor((week - 1) / 3)];
  const random = randomSource(1907 + week * 43);
  const points = [...route, [week === 9 ? 157 : 73, 280]];
  if (week === 9) points.push([157, 295], [168, 295], [168, height]);

  rectangles(ctx, colors.grass, [[0, 0, width, height]]);
  for (let i = 0; i < 1900; i++) {
    const x = random(width);
    const y = random(height);
    const color = [colors.patch, colors.shade, colors.grass][random(3)];
    rectangles(ctx, color, [[x, y, 2 + random(7), 1 + random(4)]]);
  }
  paintPond(ctx, colors, 244, 67, random);
  paintPond(ctx, colors, 169 + week % 3 * 6, 256, random);
  paintPond(ctx, colors, -12, 170, random);
  paintRoad(ctx, points, random);

  for (let i = 0; i < 138; i++) {
    const x = random(width);
    const y = random(height);
    if (nearRoad(points, x, y, 17)) continue;
    rectangles(ctx, colors.leaf, [[x, y, 1, 3], [x + 2, y + 1, 1, 2]]);
    if (i % 5 === 0) rectangles(ctx, colors.detail, [[x, y - 1, 2, 2]]);
  }

  const trees = [[15, 29], [22, 90], [246, 42], [244, 149], [19, 262], [246, 247], [210, 307]];
  for (let i = 0; i < 36; i++) {
    const x = random(width - 18) + 9;
    const y = random(height - 5) + 8;
    if (nearRoad(points, x, y - 6, 23) || trees.some(([a, b]) => Math.hypot(x - a, y - b) < 17)) continue;
    trees.push([x, y]);
  }
  for (const [x, y] of trees.sort((a, b) => a[1] - b[1])) {
    paintPine(ctx, colors, x, y, 1 + random(2) * .25);
    paintStone(ctx, colors, x + 9, y + 5, 4 + random(4));
  }

  // Small masonry walls frame the board like an illustrated trail sign.
  rectangles(ctx, '#172830', [[0, 0, width, 3], [0, height - 3, width, 3]]);
  for (let x = 0; x < width; x += 13) {
    const offset = x % 2;
    rectangles(ctx, '#53606b', [[x + 1, 0, 10, 2 + offset], [x + 1, height - 2 - offset, 10, 2 + offset]]);
  }
}
