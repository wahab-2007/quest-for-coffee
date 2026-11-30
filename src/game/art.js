import { AREA_WIDTH, AREA_HEIGHT, ROOM, TILE, pixelNoise } from './campus.js';

export function box(ctx, colour, x, y, w, h) {
  ctx.fillStyle = colour;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function polygon(ctx, colour, points) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    if (i) ctx.lineTo(...point);
    else ctx.moveTo(...point);
  }
  ctx.closePath();
  ctx.fill();
}

function dots(ctx, x, y, w, h, colours, spacing, salt = 0) {
  for (let py = y; py < y + h - 2; py += spacing) {
    for (let px = x; px < x + w - 2; px += spacing) {
      const n = pixelNoise(px, py, salt);
      if (n % 5 > 2) continue;
      box(ctx, colours[n % colours.length], px + (n % 3) - 1, py + (n % 2), n % 3 + 1, 1);
    }
  }
}

function stonework(ctx, x, y, w, h, face, shadow, light) {
  box(ctx, face, x, y, w, h);
  for (let py = y + 8; py < y + h; py += 8) {
    box(ctx, shadow, x, py, w, 1);
    for (let px = x + (py % 16 === y % 16 ? 3 : 12); px < x + w - 1; px += 19) {
      box(ctx, shadow, px, py - 7, 1, 7);
      if (pixelNoise(px, py) % 5 === 0) box(ctx, light, px + 2, py - 4, 7, 1);
    }
  }
}

function glass(ctx, x, y, w, h, warm = false) {
  box(ctx, '#252e2a', x - 2, y - 2, w + 4, h + 4);
  box(ctx, warm ? '#a77943' : '#476268', x, y, w, h);
  box(ctx, warm ? '#ecb96c' : '#6e8991', x + 1, y + 1, w - 2, 2);
  box(ctx, '#9ea795', x, y + h, w, 2);
  const columns = Math.max(1, Math.round(w / 8));
  for (let i = 1; i < columns; i++) box(ctx, '#293c40', x + Math.floor(w / columns * i), y, 1, h);
  if (h > 11) box(ctx, '#293c40', x, y + Math.floor(h * .53), w, 1);
  for (let i = 0; i < w - 4; i += 11) box(ctx, warm ? '#ce9457' : '#83a19b', x + i + 2, y + 4, 2, 3);
}

function arch(ctx, x, y, w, h, warm = false, through = false) {
  const mid = x + w / 2;
  polygon(ctx, '#eee0aa', [[x - 2, y + h], [x - 2, y + 9], [mid, y - 2], [x + w + 2, y + 9], [x + w + 2, y + h]]);
  polygon(ctx, '#343c39', [[x, y + h], [x, y + 9], [mid, y + 1], [x + w, y + 9], [x + w, y + h]]);
  box(ctx, warm ? '#c79652' : through ? '#567153' : '#536367', x + 3, y + 10, w - 6, h - 11);
  if (!through) {
    box(ctx, '#2d3a37', mid, y + 5, 1, h - 5);
    box(ctx, '#2d3a37', x + 2, y + 14, w - 4, 1);
  }
}

const glyphs = {
  A:[2,5,7,5,5], B:[6,5,6,5,6], C:[3,4,4,4,3], D:[6,5,5,5,6],
  E:[7,4,6,4,7], F:[7,4,6,4,4], G:[3,4,5,5,3], H:[5,5,7,5,5],
  I:[7,2,2,2,7], J:[1,1,1,5,2], K:[5,5,6,5,5], L:[4,4,4,4,7],
  M:[5,7,7,5,5], N:[5,7,7,7,5], O:[2,5,5,5,2], P:[6,5,6,4,4],
  Q:[2,5,5,7,3], R:[6,5,6,5,5], S:[3,4,2,1,6], T:[7,2,2,2,2],
  U:[5,5,5,5,7], V:[5,5,5,5,2], W:[5,5,7,7,5], X:[5,5,2,5,5],
  Y:[5,5,2,2,2], Z:[7,1,2,4,7], '·':[0,0,2,0,0],
  0:[7,5,5,5,7], 1:[2,6,2,2,7], 2:[6,1,7,4,7], 3:[6,1,3,1,6], 4:[5,5,7,1,1],
  5:[7,4,6,1,6], 6:[3,4,7,5,7], 7:[7,1,2,2,2], 8:[7,5,7,5,7], 9:[7,5,7,1,6],
};

function label(ctx, text, x, y, colour = '#eedbb0') {
  const left = Math.round(x - (text.length * 4 - 1) / 2);
  const top = Math.round(y - 2);
  ctx.fillStyle = colour;
  [...text.toUpperCase()].forEach((char, index) => glyphs[char]?.forEach((row, dy) => {
    for (let dx = 0; dx < 3; dx++) {
      if (row & (4 >> dx)) ctx.fillRect(left + index * 4 + dx, top + dy, 1, 1);
    }
  }));
}

function lintel(ctx, text, x, y, width) {
  box(ctx, '#262c28', x - width / 2, y - 6, width, 12);
  box(ctx, '#a2875d', x - width / 2, y + 5, width, 1);
  label(ctx, text, x, y, '#fff0c6');
}

function jms(ctx, warm) {
  const xs = [132, 155, 181, 210, 244, 279, 315, 353, 391, 425, 452, 478, 510];
  const tops = [124, 112, 101, 90, 77, 67, 58, 49, 55, 63, 70, 78, 91];
  const bases = [200, 201, 202, 203, 204, 205, 206, 206, 205, 203, 201, 200, 197];
  const edge = ys => xs.map((x, i) => [x, ys[i]]);
  const between = (top, bottom, colour) => polygon(ctx, colour, [...edge(top), ...edge(bottom).reverse()]);
  const profile = (x, heights) => {
    const i = xs.findIndex(value => value >= x);
    if (i <= 0) return heights[0];
    const ratio = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return Math.round(heights[i - 1] + ratio * (heights[i] - heights[i - 1]));
  };
  box(ctx, '#21372d80', 111, 220, 432, 14);
  polygon(ctx, '#797a6c', [[117, 131], [152, 111], [516, 100], [545, 112], [528, 218], [112, 220]]);
  polygon(ctx, '#efdfc8', [[107, 113], [137, 77], [160, 76], [158, 220], [107, 222]]);
  polygon(ctx, '#b7ac95', [[107, 113], [137, 77], [137, 215], [107, 222]]);
  polygon(ctx, '#e4d8c2', [[469, 78], [503, 49], [546, 61], [546, 214], [514, 224], [469, 211]]);
  polygon(ctx, '#b8ad98', [[503, 49], [546, 61], [546, 214], [523, 223], [523, 72]]);
  for (const [x, y, h] of [[122, 124, 62], [498, 76, 83], [530, 88, 64]]) {
    glass(ctx, x, y, 7, h, warm);
  }
  glass(ctx, 146, 169, 366, 49, warm);
  for (let x = 160; x <= 499; x += 28) {
    box(ctx, '#233938', x, 183, 2, 35);
    box(ctx, '#9caaa3', x + 2, 192, 1, 24);
  }
  box(ctx, '#d9cdb5', 111, 220, 419, 4);

  between(tops.map(y => y - 5), tops.map(y => y + 1), '#c3c5b4');
  between(tops, bases.map(y => y + 2), '#462d2a');
  const tone = [
    ['#ac4e38', '#c46449', '#de8565'],
    ['#ad523c', '#c76c50', '#e08a6a'],
    ['#a84f3a', '#bc6148', '#d7805f'],
    ['#914935', '#b15b42', '#cc7656'],
  ];
  for (let level = 0; level < 4; level++) {
    const floor = (x, index) => {
      const top = profile(x, tops);
      return Math.round(top + (profile(x, bases) - top) * index / 4);
    };
    for (let x = xs[0]; x < xs.at(-1); x += 3) {
      const y = floor(x, level);
      const height = floor(x, level + 1) - y;
      const face = tone[level];
      const shade = x > 375 ? 0 : x < 160 ? 1 : 2;
      box(ctx, face[shade], x, y + 1, 3, height - 3);
      if (x % 9 === xs[0] % 9) {
        box(ctx, x > 375 ? '#6f372e' : '#8d4334', x + 2, y + 1, 1, height - 3);
        box(ctx, face[Math.min(2, shade + 1)], x, y + 2, 1, height - 4);
      }
      box(ctx, '#3e302e', x, y + height - 2, 3, 2);
    }
  }
  glass(ctx, 290, 208, 57, 11, true);
  box(ctx, '#c8d2c7', 286, 205, 65, 2);
  lintel(ctx, 'JAMES MCCUNE SMITH', 318, 202, 111);
}

function boyd(ctx, warm) {
  box(ctx, '#22372e80', 207, 220, 266, 15);
  polygon(ctx, '#a5a28b', [[193, 66], [215, 46], [438, 46], [419, 65]]);
  polygon(ctx, '#696f65', [[419, 65], [438, 46], [438, 205], [419, 224]]);
  box(ctx, '#abae98', 193, 65, 226, 160);
  box(ctx, '#d1cab0', 198, 65, 4, 160);
  box(ctx, '#7a8273', 410, 65, 8, 160);
  for (let y = 73; y < 205; y += 17) {
    glass(ctx, 206, y, 199, 8, warm && y % 3 === 2);
    box(ctx, '#817e6e', 201, y + 10, 211, 2);
    box(ctx, '#d2c9ad', 200, y + 13, 212, 2);
  }
  box(ctx, '#bfb69b', 176, 200, 268, 22);
  glass(ctx, 185, 208, 246, 13, true);
  lintel(ctx, 'BOYD ORR', 321, 197, 72);
}

function library(ctx, warm) {
  box(ctx, '#24392c80', 175, 220, 326, 15);
  polygon(ctx, '#b7b2a0', [[171, 65], [191, 44], [491, 44], [466, 65]]);
  polygon(ctx, '#575e54', [[466, 65], [491, 44], [491, 202], [466, 225]]);
  box(ctx, '#ada78f', 171, 65, 295, 160);
  box(ctx, '#ccc4aa', 175, 66, 291, 7);
  for (let y = 76; y <= 193; y += 13) {
    glass(ctx, 184, y, 268, 7, warm && y % 3 !== 0);
    box(ctx, '#d0c3a7', 175, y + 9, 291, 3);
  }
  for (let x = 175; x < 465; x += 26) {
    box(ctx, '#d2c7ac', x, 67, 5, 137);
    box(ctx, '#777a6a', x + 5, 67, 2, 137);
  }
  box(ctx, '#858877', 156, 201, 314, 24);
  glass(ctx, 215, 207, 191, 14, true);
  glass(ctx, 289, 207, 63, 14, true);
  lintel(ctx, 'UNIVERSITY LIBRARY', 320, 201, 105);
}

function sandstone(ctx, { x, y, w, h, roof = '#4f5851', face = '#b9a47f', trim = '#e4cb9f', shadow = '#9b845e' }) {
  box(ctx, '#233d2f60', x + 6, y + h - 2, w + 14, 12);
  polygon(ctx, shadow, [[x + w, y + 16], [x + w + 13, y + 5], [x + w + 13, y + h - 13], [x + w, y + h]]);
  stonework(ctx, x, y + 17, w, h - 17, face, shadow, trim);
  polygon(ctx, roof, [[x - 5, y + 17], [x + 14, y], [x + w + 13, y], [x + w + 5, y + 17]]);
  box(ctx, '#61695c', x + 11, y + 4, w - 4, 3);
  box(ctx, '#333f39', x - 5, y + 17, w + 10, 4);
  box(ctx, trim, x, y + 22, w, 2);
  box(ctx, trim, x, y + h - 3, w, 3);
}

function gothic(ctx, warm, kind) {
  const isTower = kind === 'gilbert-scott';
  const isCloister = kind === 'cloisters';
  const isCourt = kind === 'quadrangles';
  const isUnion = kind === 'guu';
  const x = isCloister ? 143 : 165;
  const w = isTower ? 323 : isCloister ? 355 : 315;
  sandstone(ctx, { x, y: 99, w, h: 126, roof: isUnion ? '#58684f' : '#4b564e' });
  if (isCourt) {
    sandstone(ctx, { x: 165, y: 89, w: 64, h: 134, face: '#bfac83' });
    sandstone(ctx, { x: 418, y: 89, w: 62, h: 134, face: '#bfac83' });
    box(ctx, '#668449', 235, 160, 175, 54);
    for (let j = 0; j < 4; j++) box(ctx, '#a59870', 240 + j * 16, 179, 15, 27);
    for (let i = 0; i < 5; i++) arch(ctx, 245 + i * 33, 124, 21, 32, false, true);
    lintel(ctx, 'THE QUADRANGLES', 321, 217, 109);
    return;
  }
  for (let i = 0; i < (isCloister ? 9 : 10); i++) {
    const px = x + 10 + i * (isCloister ? 38 : 30);
    arch(ctx, px, 129, isCloister ? 24 : 18, isCloister ? 75 : 32, warm, isCloister);
    if (!isCloister) arch(ctx, px, 173, 18, 27, warm || i % 4 === 1);
    if (isCloister) {
      box(ctx, '#e2cead', px + 27, 143, 6, 61);
      box(ctx, '#8a7857', px + 33, 145, 2, 56);
    }
  }
  if (isTower || isUnion) {
    for (const wing of [x, x + w - 47]) {
      sandstone(ctx, { x: wing, y: 84, w: 45, h: 141, roof: '#45514b' });
      arch(ctx, wing + 12, 120, 20, 45, warm);
      arch(ctx, wing + 12, 178, 20, 30, warm);
      box(ctx, '#e2cc9e', wing + 2, 89, 41, 3);
    }
  }
  if (isTower) {
    sandstone(ctx, { x: 279, y: 66, w: 87, h: 159, roof: '#444d4a' });
    polygon(ctx, '#4d5b53', [[279, 67], [322, 12], [368, 67]]);
    polygon(ctx, '#6c7565', [[279, 67], [322, 12], [320, 67]]);
    box(ctx, '#beaa83', 320, 7, 4, 10);
    box(ctx, '#e6cea0', 318, 9, 8, 2);
    for (const px of [283, 356]) {
      polygon(ctx, '#5a6053', [[px - 4, 107], [px + 3, 77], [px + 10, 107]]);
      box(ctx, '#ccbc94', px, 107, 7, 17);
    }
    arch(ctx, 311, 95, 22, 36, warm);
    box(ctx, '#3d4940', 308, 136, 28, 27);
    polygon(ctx, '#ccba8e', [[313, 138], [330, 138], [334, 143], [334, 155], [330, 160], [313, 160], [309, 155], [309, 143]]);
    box(ctx, '#454942', 321, 142, 2, 8);
    box(ctx, '#454942', 321, 148, 7, 2);
  }
  arch(ctx, 307, 179, 28, 43, true);
  lintel(ctx, isTower ? 'GILBERT SCOTT' : isUnion ? 'GLASGOW UNIVERSITY UNION' : 'THE CLOISTERS', 322, 171, isUnion ? 135 : 95);
}

function unionOrFraser(ctx, id, warm) {
  const union = id === 'qmu';
  const trim = union ? '#c8a381' : '#d6c4a7';
  sandstone(ctx, { x: union ? 176 : 169, y: 93, w: 305, h: 132, roof: '#484f46', face: union ? '#986048' : '#b49c7c', trim, shadow: union ? '#794e3b' : '#8c775d' });
  for (let x = 188; x <= 450; x += 37) {
    glass(ctx, x, 128, 28, 16, warm);
    glass(ctx, x, 159, 28, 16, warm);
  }
  box(ctx, trim, 171, 184, 305, 4);
  for (let x = 188; x <= 446; x += 51) glass(ctx, x, 195, 39, 25, true);
  for (let i = 0; i < 12; i++) box(ctx, i % 2 ? '#e0bd8d' : union ? '#933f35' : '#536858', 266 + i * 9, 187, 9, 8);
  glass(ctx, 304, 199, 34, 21, true);
  lintel(ctx, union ? 'QUEEN MARGARET UNION' : 'FRASER BUILDING', 320, 178, 121);
}

function building(ctx, zone, warm) {
  if (zone.id === 'jms') jms(ctx, warm);
  else if (zone.id === 'boyd-orr') boyd(ctx, warm);
  else if (zone.id === 'library') library(ctx, warm);
  else if (zone.id === 'qmu' || zone.id === 'fraser') unionOrFraser(ctx, zone.id, warm);
  else gothic(ctx, warm, zone.id);
}

function grass(ctx, w, h, variant) {
  const colours = ['#526a42', '#566e44', '#576d45', '#5a7248', '#536d46', '#5c734a', '#5e7449'];
  for (let y = 0; y < h; y += TILE) {
    for (let x = 0; x < w; x += TILE) {
      const n = pixelNoise(x, y, variant);
      box(ctx, colours[n % colours.length], x, y, TILE, TILE);
      if (n % 4 === 1) {
        box(ctx, '#748453', x + 4, y + 9, 1, 3);
        box(ctx, '#748453', x + 5, y + 11, 3, 1);
        box(ctx, '#455b38', x + 1, y + 12, 5, 1);
      }
      if (n % 13 === 1) {
        box(ctx, '#ba9661', x + 10, y + 4, 2, 1);
        box(ctx, '#ba9661', x + 9, y + 5, 2, 1);
      }
    }
  }
  dots(ctx, 3, 3, w, h, ['#72905d', '#627e52', '#49613d', '#6b814d'], 6, variant);
}

function pavers(ctx, x, y, w, h, base, joint, grain) {
  box(ctx, base, x, y, w, h);
  for (let py = y + 4; py < y + h; py += 6) {
    box(ctx, joint, x, py, w, 1);
    for (let px = x + (py % 12 < 6 ? 3 : 9); px < x + w; px += 12) {
      box(ctx, joint, px, Math.max(py - 5, y), 1, Math.min(py - y, 5));
    }
  }
  dots(ctx, x + 2, y + 2, w - 3, h - 3, grain, 7, 1);
}

function drawRoute(ctx, route, x, y) {
  const line = (colour, width, offset = 0) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    route.forEach(([px, py], index) => {
      if (index === 0) ctx.moveTo(px - x, py - y + offset);
      else ctx.lineTo(px - x, py - y + offset);
    });
    ctx.stroke();
  };
  line('#334735', 19, 2);
  line('#847557', 17);
  line('#c6ad7c', 13);
  line('#a48d66', 8);
  ctx.save();
  ctx.setLineDash([2, 5]);
  line('#dfc28b', 2);
  ctx.restore();
}

export function drawGround(ctx, zone) {
  grass(ctx, AREA_WIDTH, AREA_HEIGHT, zone.week);
  pavers(ctx, 0, 337, AREA_WIDTH, 46, '#3d4945', '#45504a', ['#525c52', '#36463f']);
  pavers(ctx, 0, 333, AREA_WIDTH, 9, '#a39b7e', '#7e806a', ['#c5b795', '#b1aa8d']);
  pavers(ctx, 0, 376, AREA_WIDTH, 8, '#aba084', '#7e806a', ['#c5b795', '#b1aa8d']);
  box(ctx, '#ded0a2', 0, 340, AREA_WIDTH, 1);
  box(ctx, '#b9a888', 0, 375, AREA_WIDTH, 2);
  for (let x = 7; x < AREA_WIDTH; x += 26) box(ctx, '#a59d7b', x, 357, 12, 1);
  if (zone.week === 2 || zone.week === 3) lintel(ctx, 'UNIVERSITY AVE.', 448, 320, 79);
  for (let y = 345; y < 373; y += 5) box(ctx, '#d1c2a2', 307, y, 29, 2);
  pavers(ctx, 307, 228, 28, 107, '#a69778', '#84775c', ['#c1b393', '#bdab90']);
  pavers(ctx, 90, 213, 456, 42, '#a6997a', '#817958', ['#b7a785', '#b4a583', '#c8b48c']);
  pavers(ctx, 7, 0, 28, 332, '#94896c', '#6f7358', ['#b7a782', '#ad9f7a']);
  pavers(ctx, 604, 0, 29, 332, '#94896c', '#6f7358', ['#b7a782', '#ad9f7a']);
  drawRoute(ctx, zone.route, zone.x, zone.y);
  const beds = [[164, 261], [348, 310], [575, 280], [125, 308], [456, 309], [70, 65], [561, 226]];
  beds.forEach(([x, y], i) => {
    const color = i % 2 ? '#d9ab72' : '#d49377';
    for (let index = 0; index < 16; index++) {
      const n = pixelNoise(index, zone.week, i);
      const px = x + n % 19;
      const py = y + (n >>> 5) % 8;
      box(ctx, '#445e36', px, py + 1, 1, 3);
      box(ctx, color, px - 1, py, 3, 1);
      box(ctx, '#e9c783', px, py - 1, 1, 3);
    }
  });
  for (const px of [33, 94, 411, 558]) {
    const y = 319;
    box(ctx, '#617365', px, y, 16, 3);
    box(ctx, '#778877', px + 3, y - 1, 10, 5);
    box(ctx, '#97a499', px + 4, y, 5, 1);
  }
}

export function drawArchitecture(ctx, zone, warm) {
  building(ctx, zone, warm);
}

export function drawTree(ctx, x, y, radius, variation = 0) {
  const palette = variation % 7 === 0 ? ['#4f5338', '#79804a', '#9f8f52', '#b5a660'] :
    variation % 7 === 1 ? ['#553f34', '#876544', '#a57b49', '#bd9253'] :
    ['#293f32', '#395742', '#4e6c45', '#6c8651'];
  box(ctx, '#2a423288', x - radius + 5, y - 1, radius * 2, 8);
  box(ctx, '#32463780', x - radius + 9, y + 6, radius * 2 - 5, 4);
  box(ctx, '#684f3a', x - 3, y - 16, 6, 17);
  box(ctx, '#a17c52', x - 1, y - 13, 2, 11);
  const px = x - radius;
  const py = y - radius * 2;
  for (let row = 0; row < radius * 2 - 6; row += 2) {
    const distance = Math.abs(row - radius + 5) / radius;
    const half = Math.floor(radius * Math.sqrt(Math.max(0, 1 - distance ** 2)) / 2) * 2;
    box(ctx, palette[0], x - half, py + row, half * 2, 2);
    if (half > 4) box(ctx, palette[1], x - half + 2, py + row, half * 2 - (row < radius ? 4 : 9), 2);
  }
  for (let dy = 6; dy < radius * 2 - 12; dy += 4) {
    for (let dx = 5; dx < radius * 2 - 8; dx += 5) {
      const d = ((dx - radius + 1) / (radius - 3)) ** 2 + ((dy - radius + 5) / (radius - 7)) ** 2;
      if (d > 1) continue;
      const n = pixelNoise(dx, dy, variation);
      if (n % 7 >= 4) continue;
      box(ctx, palette[2], px + dx, py + dy, 3 + n % 4, 2);
      if (n % 5 === 2) box(ctx, palette[3], px + dx, py + dy, 2, 1);
    }
  }
}

export function drawProp(ctx, kind, x, y, lit = false) {
  if (kind === 'bench') {
    box(ctx, '#34443678', x - 14, y, 30, 3);
    box(ctx, '#352c22', x - 11, y - 2, 2, 5);
    box(ctx, '#352c22', x + 10, y - 2, 2, 5);
    box(ctx, '#503d2e', x - 13, y - 10, 26, 8);
    box(ctx, '#af855b', x - 12, y - 9, 24, 2);
    box(ctx, '#a47b50', x - 12, y - 6, 24, 2);
    box(ctx, '#c49c6c', x - 14, y - 3, 28, 2);
  } else if (kind === 'planter') {
    box(ctx, '#59493b', x - 11, y - 5, 22, 7);
    box(ctx, '#9a7456', x - 12, y - 6, 24, 2);
    for (let i = 0; i < 7; i++) {
      box(ctx, '#4c6d3e', x - 10 + i * 3, y - 10, 3, 5);
      box(ctx, i % 2 ? '#d6a071' : '#e3cba0', x - 10 + i * 3, y - 11 - i % 3, 2, 2);
    }
  } else if (kind === 'lamp') {
    box(ctx, '#343f35', x - 4, y - 2, 8, 3);
    box(ctx, '#2a3c35', x - 1, y - 20, 3, 21);
    box(ctx, '#1e302b', x - 4, y - 23, 8, 9);
    box(ctx, '#98a18c', x - 2, y - 21, 4, 5);
    if (lit) {
      box(ctx, '#c6a35c20', x - 11, y - 29, 22, 22);
      box(ctx, '#c6a35c35', x - 7, y - 25, 14, 14);
      box(ctx, '#f5c775', x - 2, y - 21, 4, 5);
    }
    box(ctx, '#4d5744', x - 5, y - 23, 10, 2);
    box(ctx, '#2a3c35', x - 2, y - 25, 4, 3);
  } else if (kind === 'cone') {
    box(ctx, '#4b392a', x - 4, y, 8, 2);
    box(ctx, '#c56a35', x - 3, y - 3, 6, 3);
    box(ctx, '#f3d6a5', x - 2, y - 5, 4, 2);
    box(ctx, '#dc8242', x - 1, y - 8, 2, 3);
  } else if (kind === 'bin') {
    box(ctx, '#373e37', x - 5, y - 9, 10, 11);
    box(ctx, '#69745e', x - 6, y - 10, 12, 3);
    box(ctx, '#a19b80', x - 3, y - 7, 4, 2);
  } else if (kind === 'sign') {
    box(ctx, '#4d3d2c', x - 1, y - 11, 2, 13);
    box(ctx, '#927757', x - 10, y - 14, 20, 8);
    box(ctx, '#cdb389', x - 9, y - 13, 18, 6);
    box(ctx, '#665748', x - 6, y - 11, 12, 1);
    box(ctx, '#665748', x - 3, y - 9, 8, 1);
  } else if (kind === 'rack') {
    for (let offset = 0; offset < 23; offset += 7) {
      box(ctx, '#4b584d', x + offset, y - 5, 2, 9);
      box(ctx, '#9aab94', x + offset + 1, y - 7, 5, 2);
      box(ctx, '#4b584d', x + offset + 4, y - 5, 2, 9);
    }
  }
}

const npcClothes = ['#8b4e43', '#353d57', '#6f7964', '#896947', '#7b6357', '#4b6f66'];

export function drawNpc(ctx, x, y, index, t = 0, moving = false) {
  const bend = moving ? Math.round(Math.sin(t * 15)) : 0;
  box(ctx, '#24382a70', x - 5, y, 11, 3);
  box(ctx, '#353e37', x - 4, y - 4 + bend, 3, 5);
  box(ctx, '#353e37', x + 1, y - 4 - bend, 3, 5);
  box(ctx, npcClothes[index % npcClothes.length], x - 5, y - 12, 10, 9);
  box(ctx, '#d7a67e', x - 3, y - 18, 7, 7);
  box(ctx, index % 3 === 1 ? '#c39263' : '#4e3c32', x - 4, y - 20, 8, 4);
  if (Math.floor(t * 4) % 23 !== 0) box(ctx, '#3e392b', x + 2, y - 15, 1, 1);
}

// Integer-grid frames with a single dark outline, a broad bill and a toy-like gloss.
const duckSide = [
  '.........................',
  '.............#####.......',
  '...........##hhhhh##.....',
  '..........#hhhBBBBBB#....',
  '..........#hBBBBBBBBB#...',
  '..........#BBBBBBEeBB#...',
  '...........#BBBBBEeBB####',
  '...##......#BBBBBBBB#ooO#',
  '..#hB##...#BBBBBBBBB#oo#.',
  '.#hBBBB###hBBBBBBBBB###..',
  '.#BBBBBBBBBBBBBBBBBB#....',
  '..#BBBBBbbbbbBBBBBBB#....',
  '...#BBBbbhhhhbbBBBB#.....',
  '...#BBbBBBBBBBBBBBb#.....',
  '....#BbbbbBBBBBBbb#......',
  '.....#bbbbbbbbbbb#.......',
  '......###########........',
];
const duckFront = [
  '.........................',
  '.........#######.........',
  '.......##hhhhhhh##.......',
  '......#hhhBBBBBhhh#......',
  '.....#hhBBBBBBBBBhh#.....',
  '.....#hBEeBBBBBeEBh#.....',
  '.....#BBEeBBBBBeEBB#.....',
  '......#BBBBBBBBBBB#......',
  '.....##BB#######BB##.....',
  '....#BB##ooOOOoo##BB#....',
  '...#BBB#ooOOOOOoo#BBB#...',
  '..#BBBBB#########BBBBB#..',
  '..#BBbbbbBBBBBBBbbbbBB#..',
  '...#bbbbBBBBBBBBBbbbb#...',
  '....#bbbbbbbbbbbbbbb#....',
  '.....##bbbbbbbbbbb##.....',
  '.......###########.......',
];
const duckBack = duckFront.map((row, index) => {
  if (index >= 8 && index <= 11) return [
    '.....##BBBBBBBBBBB##.....',
    '....#hhBBBBBBBBBBBhh#....',
    '...#BBBBBbbbbbBBBBBBB#...',
    '..#BBBBbbBBBBBbbBBBBBB#..',
  ][index - 8];
  return row.replace(/[Ee]/g, 'B');
});

const cup = ['.zzzzzz.', 'zWWWWWWz', 'zWCCCzWz', 'zWCWCzz.', '.zzz....'];
const bean = ['.zzz..', 'zOOOz.', 'zOWOOz', 'zOOWOz', '.zOOz.', '..zz..'];
const trophy = ['zOOOzzzOOOz', 'zOzOOOOOzOz', '.zOOOOOOOz.', '..zOWOOOz..', '...zzOzz...', '....zOz....', '..zzOOOzz..'];
const question = ['.WW.', 'W..W', '..W.', '.W..', '....', '.W..'];
const smallZ = ['WWW', '..W', '.W.', 'WWW'];
const sparkle = ['..W..', '..W..', 'WWWWW', '..W..', '..W..'];

function stamp(ctx, sprite, palette, left, top) {
  for (const [y, row] of sprite.entries()) {
    for (const [x, pixel] of [...row].entries()) {
      if (palette[pixel]) box(ctx, palette[pixel], left + x, top + y, 1, 1);
    }
  }
}

function poseDetails(ctx, pose, t, reduced) {
  const palette = { z: '#4f3526', W: '#fff0bf', O: '#d9954c', C: '#ccb594' };
  const advance = reduced ? 0 : Math.round(Math.sin(t * 6) * 2);
  if (pose === 'drink') {
    stamp(ctx, cup, palette, 9, -12);
    box(ctx, '#b5d2b8', 12, -15 - advance, 1, 2);
    box(ctx, '#d9e1b5', 14, -18 + advance, 1, 1);
  } else if (pose === 'sleep') {
    stamp(ctx, smallZ, palette, 11, -17 - advance);
    stamp(ctx, smallZ, palette, 16, -22 - advance);
  } else if (pose === 'think') {
    box(ctx, '#45493b', 9, -34, 15, 13);
    box(ctx, '#eedbb2', 10, -33, 13, 11);
    box(ctx, '#eedbb2', 11, -21, 2, 3);
    stamp(ctx, question, { W: '#67543b' }, 14, -30);
  } else if (pose === 'receive') {
    stamp(ctx, bean, palette, -3, -32 + advance);
    stamp(ctx, sparkle, palette, -15, -24 - advance);
    stamp(ctx, sparkle, palette, 10, -28 + advance);
  } else if (pose === 'doorway') {
    for (const [x, y] of [[-14, -4], [11, -8], [-10, -20]]) {
      box(ctx, '#efbf6a', x, y - advance, 2, 2);
    }
  } else if (pose === 'challenge') {
    stamp(ctx, trophy, palette, -5, -36 + advance);
    stamp(ctx, sparkle, palette, -14, -27 - advance);
    stamp(ctx, sparkle, palette, 10, -30 + advance);
  }
}

const coneColours = {
  mint: '#68bb8e', berry: '#d96698', gold: '#f7c852', reflective: '#9fb8cc',
};

export function drawDuck(ctx, player, t, reduced, size = 1) {
  const { x, y, facing, moving, cosmetic, pose } = player;
  const action = pose?.name;
  const profile = action === 'drink' || action === 'sleep';
  const direction = profile ? (facing === 'west' ? 'west' : 'east') : facing;
  const sprite = direction === 'north' ? duckBack : direction === 'south' ? duckFront : duckSide;
  const scale = size;
  const step = moving && !reduced ? Math.round(Math.sin(t * 24)) : 0;
  const bounce = !reduced && ['celebrate', 'receive', 'challenge'].includes(action)
    ? Math.round(Math.abs(Math.sin(t * 10)) * 5) : 0;
  const blink = action === 'sleep' || (!reduced && Math.floor(t * 6) % 43 === 0);
  const palette = { '#': '#172c40', h: '#8be3f7', B: '#35a8e0', b: '#2076b8', E: '#0c2238',
    e: '#f5fffc', o: '#ed8c2e', O: '#ffd183' };
  if (blink) Object.assign(palette, { E: '#2479ad', e: '#2479ad' });
  box(ctx, '#182b285e', x - 11 * scale, y - 1, 22 * scale, 4 * scale);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - bounce - Math.max(0, step)));
  ctx.scale(direction === 'west' ? -scale : scale, scale);
  if (action === 'doorway' && !reduced) ctx.globalAlpha = Math.min(1, .58 + 1 - pose.remaining / pose.duration);
  stamp(ctx, sprite, palette, -12, -sprite.length + (profile ? 1 : 0));
  if (cosmetic !== 'classic' && coneColours[cosmetic]) {
    const front = direction === 'north' || direction === 'south';
    const hatX = front ? 0 : 5;
    stamp(ctx, ['...##...', '...#O#..', '..#OO#..', '..#WW#..', '.#OOOO#.', '########'],
      { '#': '#283243', O: coneColours[cosmetic], W: '#fff5d8' }, hatX - 4, -22);
  }
  if (action) poseDetails(ctx, action, t, reduced);
  ctx.restore();
}

export function drawNode(ctx, object, status, t, target = false) {
  const { x, y, kind } = object;
  const complete = ['complete', 'completed', 'opened', 'mastered', 'perfect', 'review'].includes(status);
  const available = target || complete || ['available', 'unlocked', 'active', 'current', 'next', 'revision'].includes(status);
  if (kind === 'lesson') {
    const tint = complete ? '#6d9b62' : available ? '#e8bd72' : '#8a826c';
    if (available && !complete) {
      const bob = Math.floor(Math.sin(t * 3) * 2);
      box(ctx, '#e3b97545', x - 11, y - 10 - bob, 23, 20 + bob * 2);
      box(ctx, '#eacc8270', x - 8, y - 11, 17, 22);
    }
    box(ctx, '#35423c', x - 8, y - 5, 17, 13);
    box(ctx, '#35423c', x - 6, y - 8, 13, 19);
    box(ctx, '#5e5948', x - 6, y - 5, 13, 12);
    box(ctx, tint, x - 6, y - 6, 13, 11);
    box(ctx, complete ? '#bce098' : available ? '#fff1b2' : '#b2aa92', x - 5, y - 6, 11, 2);
    if (complete) {
      box(ctx, '#274831', x - 3, y, 2, 2);
      box(ctx, '#274831', x - 1, y + 2, 2, 2);
      box(ctx, '#274831', x + 1, y - 2, 2, 4);
    } else label(ctx, String(object.label).padStart(2, '0'), x + .5, y + .8, available ? '#402f22' : '#27291f');
  } else if (kind === 'chest') {
    const opened = complete;
    box(ctx, '#372b24', x - 10, y - 9, 20, 11);
    box(ctx, '#8c643e', x - 9, y - 6, 18, 7);
    box(ctx, '#9e7347', x - 8, y - (opened ? 14 : 12), 16, opened ? 3 : 6);
    box(ctx, '#d7a951', x - 7, y - 10, 2, 10);
    box(ctx, '#d7a951', x + 5, y - 10, 2, 10);
    box(ctx, '#f0cc73', x - 2, y - 7, 4, 5);
    if (!opened) box(ctx, '#fae4a2', x - 5, y - 11, 11, 1);
  } else if (kind === 'boss' || kind === 'final') {
    box(ctx, '#4e3a2c', x - 13, y - 1, 26, 7);
    box(ctx, '#768475', x - 11, y - 5, 22, 7);
    box(ctx, complete ? '#9cc27a' : available ? '#dda866' : '#857964', x - 9, y - 21, 18, 20);
    box(ctx, '#353a2d', x - 7, y - 19, 14, 14);
    box(ctx, available ? '#dfaf67' : '#928465', x - 2, y - 16, 4, 6);
    box(ctx, available ? '#f5d588' : '#928465', x - 1, y - 10, 2, 2);
    label(ctx, kind === 'final' ? 'FINALE' : 'BOSS', x, y + 9, '#f0dab2');
  } else if (kind === 'door' || kind === 'exit' || kind === 'shop' || kind === 'library' || kind === 'stairs') {
    if (target || kind !== 'door') {
      box(ctx, '#475145', x - 8, y - 3, 16, 7);
      box(ctx, '#e4c889', x - 6, y - 2, 12, 2);
    }
  }
}

function indoorCounter(ctx, theme) {
  const x = 78, y = 50;
  if (theme === 'library') {
    for (let px = x; px < 376; px += 48) {
      box(ctx, '#634638', px, y, 42, 32);
      for (let j = 0; j < 10; j++) {
        const colours = ['#d8ad68', '#678b69', '#98584c', '#789899', '#c2ad90'];
        box(ctx, colours[(j + px) % 5], px + 2 + j * 4, y + 4, 3, 10 + (j % 2));
        box(ctx, colours[(j + 2) % 5], px + 2 + j * 4, y + 18, 3, 10);
      }
      box(ctx, '#b68f6b', px, y + 15, 42, 2);
      box(ctx, '#4d392c', px, y + 29, 42, 3);
    }
  } else if (theme === 'lab') {
    for (let px = x; px < 369; px += 42) {
      box(ctx, '#8b856e', px, y + 23, 35, 9);
      box(ctx, '#333c40', px + 7, y + 6, 22, 16);
      box(ctx, '#6e9f89', px + 9, y + 8, 18, 11);
      box(ctx, '#b0cf95', px + 11, y + 10, 8, 1);
      box(ctx, '#b0cf95', px + 11, y + 13, 12, 1);
    }
  } else {
    box(ctx, '#4c352b', 114, y + 9, 220, 22);
    box(ctx, '#a97c55', 110, y + 6, 228, 11);
    box(ctx, '#c09566', 112, y + 6, 224, 3);
    for (let px = 144; px <= 300; px += 35) {
      box(ctx, '#47534b', px, y + 1, 10, 8);
      box(ctx, '#dec6a1', px + 2, y + 2, 7, 5);
      box(ctx, '#785343', px + 3, y + 2, 5, 1);
    }
    box(ctx, '#594338', 210, y - 6, 20, 14);
    box(ctx, '#a3a28b', 213, y - 4, 13, 7);
    box(ctx, '#d8b278', 222, y - 1, 3, 3);
  }
}

const roomStyles = {
  study:    { floor: '#a6aba4', seam: '#8f9892', glint: '#c9cec0', wall: '#e3dfca', side: '#a9afa1', metal: '#414d48', seat: '#b46647', table: '#dfba81' },
  lab:      { floor: '#677c80', seam: '#52646b', glint: '#859495', wall: '#b7b7a8', side: '#8a9290', metal: '#576060', seat: '#4e6883', table: '#b4b5a4' },
  library:  { floor: '#65766b', seam: '#4f6258', glint: '#819389', wall: '#e0cfaa', side: '#9f896c', metal: '#38433d', seat: '#97684a', table: '#d2ac77' },
  court:    { floor: '#8a9a67', seam: '#717c4d', glint: '#a9ad79', wall: '#bbac85', side: '#8f886b', metal: '#525a46', seat: '#826646', table: '#b99164' },
  cloister: { floor: '#a4a08e', seam: '#807e6a', glint: '#bbb2a0', wall: '#cbbea1', side: '#948c76', metal: '#45493d', seat: '#796249', table: '#af916b' },
  cafe:     { floor: '#b29b7b', seam: '#988266', glint: '#d1bfa0', wall: '#d6d8c0', side: '#89968a', metal: '#4f6d67', seat: '#44685d', table: '#e1c497' },
  shop:     { floor: '#755f54', seam: '#5c4e46', glint: '#988376', wall: '#ae775e', side: '#70483c', metal: '#482f35', seat: '#823c50', table: '#c28d64' },
  union:    { floor: '#957653', seam: '#735338', glint: '#ac8a60', wall: '#bcac83', side: '#7e6350', metal: '#513c35', seat: '#5b7457', table: '#b5885f' },
  hall:     { floor: '#b0a18a', seam: '#8f846b', glint: '#c9bda2', wall: '#ceb891', side: '#928269', metal: '#4d4238', seat: '#8e4f44', table: '#a58261' },
};

function roomBackdrop(ctx, theme, style, floor) {
  const gothic = ['court', 'cloister', 'hall', 'union'].includes(theme);
  if (gothic) {
    stonework(ctx, 34, 32, 380, 51, style.wall, style.side, style.glint);
    for (let x = 53; x <= 380; x += 48) {
      arch(ctx, x, 41, 32, 39, theme === 'hall' || theme === 'union', theme === 'court' || theme === 'cloister');
      box(ctx, style.glint, x - 8, 32, 3, 51);
    }
    if (theme === 'hall' || theme === 'union') {
      box(ctx, theme === 'hall' ? '#754944' : '#455647', 191, 88, 66, 152);
      for (const x of [194, 250]) box(ctx, '#b29b67', x, 89, 3, 148);
    } else {
      box(ctx, style.glint, 195, 86, 58, 155);
      pavers(ctx, 197, 87, 54, 152, style.floor, style.seam, [style.glint]);
    }
    return;
  }
  box(ctx, style.wall, 34, 30, 380, 43);
  const windows = theme === 'study' || theme === 'cafe' ? 8 : 5;
  for (let i = 0; i < windows; i++) {
    const gap = Math.floor(352 / windows);
    const x = 48 + i * gap;
    glass(ctx, x, 40, gap - 7, theme === 'study' ? 29 : 24, theme === 'shop');
    if (theme === 'study') {
      box(ctx, '#a64e35', x + 1, 40, 2, 28);
      box(ctx, '#d18261', x + 3, 40, 2, 28);
    }
  }
  if (theme === 'study') {
    // Open circulation runs between the tiered timber seats and the window benches.
    const y = floor ? 83 : 77;
    box(ctx, '#344549', 58, y, 131, 46);
    for (let i = 0; i < 4; i++) {
      box(ctx, '#ac774e', 58 + i * 5, y + i * 10, 130 - i * 10, 10);
      box(ctx, '#dfaf7a', 58 + i * 5, y + i * 10, 130 - i * 10, 3);
      box(ctx, '#704b37', 58 + i * 5, y + i * 10 + 9, 130 - i * 10, 1);
    }
    box(ctx, '#42716b', 273, 81, 82, 12);
    box(ctx, '#99bca7', 273, 80, 82, 2);
    box(ctx, '#f1dec2', 195, 81, 60, 155);
    for (const x of [195, 254]) box(ctx, '#b7a487', x, 81, 2, 155);
  } else if (theme === 'cafe' || theme === 'shop') {
    box(ctx, style.metal, 64, 76, 119, 13);
    box(ctx, style.table, 64, 76, 119, 4);
    for (let x = 82; x < 178; x += 21) box(ctx, style.seat, x, 94, 8, 6);
  }
}

export function drawRoom(ctx, area, props, t) {
  const theme = area.theme;
  const style = roomStyles[theme];
  box(ctx, '#1c2c28', 0, 0, ROOM.width, ROOM.height);
  pavers(ctx, 35, 32, 378, 211, style.floor, style.seam, [style.glint]);
  roomBackdrop(ctx, theme, style, props.floor);
  box(ctx, style.side, 31, 40, 12, 204);
  box(ctx, style.metal, 406, 40, 11, 204);
  box(ctx, style.wall, 41, 73, 2, 167);
  box(ctx, style.metal, 36, 241, 166, 8);
  box(ctx, style.metal, 246, 241, 167, 8);
  box(ctx, style.side, 203, 240, 42, 12);
  if (['lab', 'library', 'shop', 'cafe'].includes(theme)) indoorCounter(ctx, theme);
  for (const [x, y] of props.tables) {
    box(ctx, '#573f34', x - 22, y - 7, 44, 17);
    box(ctx, style.table, x - 26, y - 12, 52, 15);
    box(ctx, '#d1a77a', x - 24, y - 11, 48, 2);
    box(ctx, '#765944', x - 22, y + 5, 3, 6);
    box(ctx, '#765944', x + 20, y + 5, 3, 6);
    box(ctx, '#644b3b', x - 8, y + 10, 16, 10);
    box(ctx, style.seat, x - 7, y + 11, 14, 6);
    box(ctx, '#644b3b', x - 8, y - 20, 16, 9);
    if (area.theme === 'lab') {
      box(ctx, '#283c39', x + 1, y - 19, 19, 13);
      box(ctx, '#7ca88e', x + 3, y - 17, 15, 9);
      box(ctx, '#d4d6a6', x + 4, y - 14, 7, 1);
      box(ctx, '#565f4f', x + 8, y - 6, 8, 3);
    } else {
      box(ctx, '#e6ca9d', x + 10, y - 8, 5, 5);
      box(ctx, '#785743', x + 11, y - 8, 3, 2);
      if (Math.floor(t * 3) % 4 < 3) box(ctx, '#e7d7b977', x + 12, y - 12 - Math.round(t % 1 * 3), 1, 4);
    }
    box(ctx, '#6b795d', x - 15, y - 7, 9, 5);
    box(ctx, '#c7b08a', x - 12, y - 6, 5, 1);
  }
  if (area.theme === 'study') {
    box(ctx, '#544537', 367, 68, 24, 35);
    for (let i = 0; i < 6; i++) {
      box(ctx, '#9a8167', 369, 71 + i * 5, 20, 3);
      box(ctx, '#c9af8a', 369, 71 + i * 5, 20, 1);
    }
  }
  const title = props.floor ? `${area.short} · Study gallery` : area.short;
  lintel(ctx, title.toUpperCase(), 224, 25, Math.min(235, title.length * 5 + 18));
}
