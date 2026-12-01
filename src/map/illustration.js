import { landmarks } from './landmarks.js';

export const mapSize = { width: 1000, height: 695 };
const ink = '#514c3e';
const shadow = '#34473730';
const ivory = '#e4d8be';
const sandstone = '#c0a578';
const glass = '#557274';
const roof = '#64756b';

function shape(ctx, outline, fill, line = ink, weight = 1) {
  const path = new Path2D(outline);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (line) {
    ctx.strokeStyle = line;
    ctx.lineWidth = weight;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }
}

function block(ctx, x, y, w, h, fill, edge = false) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (edge) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = .9;
    ctx.strokeRect(x, y, w, h);
  }
}

function windows(ctx, x, y, count, stride, width, height) {
  for (let index = 0; index < count; index++) {
    const offset = x + index * stride;
    block(ctx, offset, y, width, height, '#394e51', true);
    block(ctx, offset + 1, y + 1, width - 2, height / 3, '#8fa3a0');
    if (width > 9) block(ctx, offset + width / 2, y, .8, height, '#2e4244');
  }
}

function mass(ctx, { x, y, w, h, depth = 14, face = sandstone, top = roof, side = '#9e8c6d' }) {
  shape(ctx, `M${x} ${y} l${depth} ${-depth * .60} h${w} l${-depth} ${depth * .60} Z`, top);
  shape(ctx, `M${x + w} ${y} l${depth} ${-depth * .60} v${h} l${-depth} ${depth * .60} Z`, side);
  block(ctx, x, y, w, h, face, true);
}

function arches(ctx, start, y, count, stride, width, height, colour = glass) {
  for (let i = 0; i < count; i++) {
    const x = start + i * stride;
    shape(ctx, `M${x} ${y + height} v${-height + 10} q0 -6 ${width/2} -12 q${width/2} 6 ${width/2} 12 v${height - 10} Z`, colour);
    if (colour === glass) block(ctx, x + width / 2, y + 4, .7, height - 4, '#303e40');
  }
}

function jms(ctx) {
  mass(ctx, { x: -73, y: -65, w: 25, h: 64, face: '#e9e2d1', top: '#eee8db' });
  mass(ctx, { x: 47, y: -79, w: 22, h: 77, face: '#f1ebdb', top: '#fff8e6', side: '#c2b9a7' });
  windows(ctx, -69, -55, 2, 7, 4, 43);
  windows(ctx, 60, -68, 1, 6, 4, 43);
  shape(ctx, 'M-60 -54 Q-22 -86 32 -85 L61 -59 L61 -4 Q-11 5 -61 -4 Z', '#526267');
  windows(ctx, -56, -23, 11, 10, 9, 20);
  const face = 'M-61 -54 Q-18 -82 33 -87 Q47 -82 60 -68 L60 -23 Q15 -12 -61 -23 Z';
  shape(ctx, face, '#b85940');
  ctx.save();
  ctx.clip(new Path2D(face));
  const colouring = ctx.createLinearGradient(-61, 0, 60, 0);
  for (const [stop, colour] of [[0, '#ad583f'], [.36, '#df8c69'], [.77, '#c0694f'], [.78, '#a04c39'], [1, '#a35340']]) colouring.addColorStop(stop, colour);
  block(ctx, -70, -91, 138, 80, colouring);
  for (let x = -60; x < 62; x += 3.7) {
    shape(ctx, `M${x} -93 v78`, null, '#774235', .85);
    shape(ctx, `M${x+1} -93 v78`, null, '#efab89', .5);
  }
  for (const path of ['M-62 -46 Q-16 -66 35 -73 Q53 -67 62 -57', 'M-62 -37 Q-15 -50 35 -57 Q51 -54 62 -47', 'M-62 -30 Q-17 -33 35 -40 Q50 -37 62 -35']) {
    shape(ctx, path, null, '#613e36', 1.5);
  }
  ctx.restore();
  shape(ctx, 'M-62 -54 Q-18 -82 33 -88 Q48 -83 60 -69', null, '#5a615c', 2.2);
  block(ctx, -20, -19, 40, 2.4, ivory);
}

function tower(ctx, library) {
  const x = library ? -55 : -49;
  const width = library ? 104 : 88;
  const count = library ? 11 : 8;
  const y = library ? -96 : -100;
  const step = library ? 7.3 : 10;
  const light = library ? '#d9cdb1' : '#d7d2c4';
  mass(ctx, { x, y, w: width, h: 94 - (100 + y), face: light, top: '#b8b5a8', side: '#8c9289', depth: 18 });
  for (let i = 0; i < count; i++) {
    const floor = y + 6 + step * i;
    windows(ctx, x + 6, floor, library ? 10 : 8, 9.4, 8.2, step - 4);
    block(ctx, x + 1, floor + step - 2, width - 2, 1, library ? '#ad997d' : '#9b998d');
  }
  if (library) for (let i = 1; i < 8; i++) block(ctx, x + i * 12, y + 3, 2, 83, '#bbae90');
  mass(ctx, { x: x - 8, y: -22, w: width + 5, h: 20, face: '#c1baa7', top: '#9a9b8e', depth: 15 });
  windows(ctx, x - 2, -16, 8, 10.5, 9, 12);
}

function modern(ctx, fraser) {
  mass(ctx, { x: -65, y: -50, w: 112, h: 48, face: fraser ? '#d8c7a6' : '#ad8066',
    top: fraser ? '#adb8a7' : '#77766a', side: '#907e68', depth: 20 });
  if (fraser) {
    block(ctx, -59, -40, 101, 15, '#647c79');
    windows(ctx, -55, -38, 10, 9.5, 8.7, 11);
    block(ctx, -59, -22, 101, 2.4, '#e8dfc7');
  } else {
    windows(ctx, -55, -40, 6, 15, 11, 12);
    shape(ctx, 'M-61 -24 H48 L41 -18 H-68 Z', '#5d6864');
  }
  windows(ctx, -54, -17, 9, 10, 8.3, 15);
  block(ctx, -13, -18, 22, 16, '#3f5959', true);
}

function quadrangle(ctx) {
  shape(ctx, 'M-68 -25 L51 -25 L75 -58 L-42 -58 Z', '#899a6c');
  shape(ctx, 'M-63 -24 L-26 -63 M17 -25 L52 -64', null, '#e3d7b6', 3);
  shape(ctx, 'M-55 -34 L61 -34 M-38 -53 L73 -53', null, '#b9bc92', 2);
  mass(ctx, { x: -58, y: -76, w: 115, h: 24, depth: 10, face: '#c5ad83' });
  arches(ctx, -50, -67, 8, 12.3, 8, 13);
  for (const [x, side] of [[-70, -1], [49, 1]]) {
    const end = x + side * 6;
    shape(ctx, `M${x} -8 l22 0 l28 -39 l-20 -5 Z`, '#596e63');
    shape(ctx, `M${x + 22} -8 l28 -39 v11 l-28 34 Z`, '#a69372');
    block(ctx, end, -8, 22, 7, '#c8b388', true);
  }
  tree(ctx, -24, -34, 6, 1);
  tree(ctx, 27, -43, 6, 0);
}

function gothic(ctx, kind) {
  const cloister = kind === 'cloisters';
  const union = kind === 'guu';
  mass(ctx, { x: -69, y: -46, w: 124, h: 45, face: sandstone,
    top: '#6b776a', side: '#98876a', depth: 18 });
  shape(ctx, 'M-73 -43 l19 -20 H50 L64 -45 Z', union ? '#555e56' : '#5f7066');
  shape(ctx, 'M-54 -63 H50 L67 -51 H-45 Z', '#879187');
  for (const y of [-29, -13]) if (!cloister) arches(ctx, -62, y, 8, 14.9, 8, 11);
  if (cloister) {
    arches(ctx, -62, -35, 7, 15.7, 11, 34, '#43574c');
    for (let x = -54; x < 50; x += 15.7) shape(ctx, `M${x} -31 q-5 -9 -11 -13 M${x} -31 q4 -9 9 -13`, null, '#e1d1ab', 1.3);
  }
  if (union) {
    mass(ctx, { x: 29, y: -60, w: 24, h: 59, face: '#b39770', depth: 7 });
    shape(ctx, 'M27 -60 L43 -83 L57 -59 Z', '#5f6965');
    arches(ctx, 35, -48, 1, 0, 11, 15);
  }
  if (kind === 'gilbert-scott') {
    mass(ctx, { x: -18, y: -83, w: 34, h: 82, face: '#cbb185', side: '#8e806a', depth: 10 });
    for (const x of [-20, 12]) {
      block(ctx, x, -82, 6, 28, '#b49c78', true);
      shape(ctx, `M${x-1} -82 l4 -13 l4 13 Z`, '#6a786b');
    }
    shape(ctx, 'M-15 -82 L2 -119 L18 -82 Z', '#53635c');
    shape(ctx, 'M2 -119 L18 -82 L3 -82 Z', '#778778');
    arches(ctx, -7, -31, 1, 0, 13, 30, '#485852');
    for (const x of [-13, -1, 11]) arches(ctx, x, -77, 1, 0, 4.5, 23, '#4d5a54');
    shape(ctx, 'M-19 -56 H17 M-19 -37 H17 M2 -123 v7', null, '#706e58', 1.4);
  }
}

function tree(ctx, x, y, radius, variant) {
  ctx.fillStyle = '#46594324';
  ctx.beginPath(); ctx.ellipse(x + 3, y + 3, radius * 1.05, radius * .75, -.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ['#769473', '#6a8a6d', '#8ba27a', '#a4ae82'][variant];
  ctx.beginPath(); ctx.ellipse(x, y, radius, radius * .88, -.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5676549c'; ctx.lineWidth = .65; ctx.stroke();
  shape(ctx, `M${x-radius*.45} ${y-1} Q${x} ${y-radius*.8} ${x+radius*.5} ${y-2}`, null, '#d7dfb36b', .8);
}

const trail = [
  'M218 181 C323 199 392 113 496 163',
  'M496 163 C599 191 671 114 777 166',
  'M777 166 C923 210 895 288 798 364',
  'M798 364 C715 425 665 342 503 352',
  'M503 352 C407 350 323 418 204 366',
  'M204 366 C64 392 72 560 222 589',
  'M222 589 C327 618 403 540 523 568',
  'M523 568 C645 601 700 624 802 571',
];

function terrain(ctx) {
  block(ctx, 0, 0, 1000, 695, '#e9e6d3');
  for (const [path, fill] of [
    ['M0 0 H549 Q480 64 393 64 T256 87 Q101 121 0 82 Z', '#d8e2c7'],
    ['M0 192 Q118 116 233 198 T456 222 Q418 304 336 297 T117 291 L0 351 Z', '#d3dec3'],
    ['M1000 0 H719 Q751 100 887 111 T1000 190 Z', '#d5e0c6'],
    ['M1000 274 Q887 244 858 286 T704 321 Q666 280 596 310 L533 423 Q697 458 815 440 T1000 412 Z', '#d7dec0'],
    ['M0 447 Q90 376 182 435 T364 469 Q479 471 491 554 T619 661 L696 695 H0 Z', '#ccdabb'],
    ['M1000 528 Q914 476 843 516 Q788 538 750 598 T610 695 H1000 Z', '#ccdbbd'],
  ]) shape(ctx, path, fill, null);
  for (const path of [
    'M-40 279 Q236 174 447 237 T1040 143', 'M-10 467 Q254 394 461 451 T1070 415',
    'M98 -15 Q117 113 109 293 T113 554 L139 715', 'M650 -16 Q642 120 676 243 T637 442 Q611 567 634 722',
    'M910 -11 Q936 106 916 217 T919 446 Q968 572 894 714',
  ]) {
    shape(ctx, path, null, '#ded4ba', 21);
    shape(ctx, path, null, '#f9f1df', 16);
    shape(ctx, path, null, '#c9bda4a0', .85);
  }
  for (let i = 0; i < 121; i++) {
    const x = (i * 137 + 23) % 1000;
    const y = (i * 79 + 11) % 695;
    if (landmarks.some(site => Math.abs(x - site.x) < 93 && y > site.y - 139 && y < site.y + 42)) continue;
    if (Math.sin(x * .026 + y * .041) > -.1) tree(ctx, x, y, 5 + i % 9, i % 4);
  }
}

export function paintMap(ctx, activeWeek) {
  terrain(ctx);
  for (const [index, path] of trail.entries()) {
    shape(ctx, path, null, '#fdfaf0', 8);
    ctx.setLineDash([3, 7]);
    shape(ctx, path, null, index < activeWeek - 1 ? '#975138' : '#7d8c6b', 3);
    ctx.setLineDash([]);
  }
  for (const site of landmarks) {
    ctx.save();
    ctx.translate(site.x, site.y - 19);
    ctx.fillStyle = shadow;
    ctx.beginPath(); ctx.ellipse(4, -1, 78, 17, -.07, 0, Math.PI * 2); ctx.fill();
    if (site.id === 'jms') jms(ctx);
    else if (site.id === 'boyd-orr' || site.id === 'library') tower(ctx, site.id === 'library');
    else if (site.id === 'qmu' || site.id === 'fraser') modern(ctx, site.id === 'fraser');
    else if (site.id === 'quadrangles') quadrangle(ctx);
    else gothic(ctx, site.id);
    ctx.restore();
  }
}
