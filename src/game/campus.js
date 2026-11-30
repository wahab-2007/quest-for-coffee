export const TILE = 16;
export const AREA_WIDTH = 640;
export const AREA_HEIGHT = 384;
export const WIDTH = AREA_WIDTH * 3;
export const HEIGHT = AREA_HEIGHT * 3;
export const ROOM = { width: 448, height: 270 };

const regions = [
  { id: 'jms', name: 'James McCune Smith Learning Hub', short: 'JMS Learning Hub', theme: 'study', grid: [0, 0], npc: 'mocha' },
  { id: 'boyd-orr', name: 'Boyd Orr Building', short: 'Boyd Orr Building', theme: 'lab', grid: [1, 0], npc: 'debugger' },
  { id: 'library', name: 'University Library', short: 'University Library', theme: 'library', grid: [2, 0], npc: 'librarian' },
  { id: 'quadrangles', name: 'The Quadrangles', short: 'The Quadrangles', theme: 'court', grid: [2, 1] },
  { id: 'fraser', name: 'Fraser Building', short: 'Fraser Building', theme: 'cafe', grid: [1, 1], npc: 'student' },
  { id: 'qmu', name: 'Queen Margaret Union', short: 'Queen Margaret Union', theme: 'shop', grid: [0, 1], npc: 'barista' },
  { id: 'guu', name: 'Glasgow University Union', short: 'Glasgow University Union', theme: 'union', grid: [0, 2] },
  { id: 'cloisters', name: 'The Cloisters', short: 'The Cloisters', theme: 'cloister', grid: [1, 2] },
  { id: 'gilbert-scott', name: 'Gilbert Scott Building', short: 'Gilbert Scott Building', theme: 'hall', grid: [2, 2], npc: 'compiler' },
];

export const areas = regions.map((area, index) => ({
  ...area, week: index + 1, x: area.grid[0] * AREA_WIDTH, y: area.grid[1] * AREA_HEIGHT,
}));

const walkway = [
  [57, 283], [97, 266], [139, 267], [183, 287],
  [229, 306], [275, 306], [319, 284], [363, 263],
  [409, 262], [453, 279], [497, 306], [544, 306],
];

export const landmarks = {
  jms: { body: [108, 53, 438, 172], door: [318, 226], accent: '#ab5633' },
  'boyd-orr': { body: [193, 47, 248, 178], door: [321, 227], accent: '#929582' },
  library: { body: [156, 44, 335, 181], door: [321, 227], accent: '#a5805d' },
  quadrangles: { body: [165, 85, 315, 141], door: [320, 226], accent: '#b59b69' },
  fraser: { body: [169, 93, 307, 132], door: [322, 227], accent: '#b28563' },
  qmu: { body: [176, 91, 310, 134], door: [319, 227], accent: '#99533c' },
  guu: { body: [164, 84, 316, 142], door: [322, 227], accent: '#b49661' },
  cloisters: { body: [143, 91, 355, 135], door: [319, 226], accent: '#ab9165' },
  'gilbert-scott': { body: [143, 45, 355, 180], door: [322, 227], accent: '#aa9068' },
};

const trees = [
  [40, 42, 22], [87, 45, 22], [130, 30, 21], [518, 38, 22], [554, 70, 24], [598, 39, 23],
  [52, 126, 25], [102, 104, 20], [49, 193, 21], [80, 220, 23], [112, 167, 22],
  [530, 127, 21], [573, 151, 24], [610, 111, 19], [540, 204, 24], [597, 224, 24],
];

const benches = [[105, 248], [207, 248], [418, 244], [485, 246]];
const planters = [[135, 234], [226, 232], [387, 233], [502, 236]];
const lamps = [[123, 293], [242, 279], [392, 313], [525, 272], [584, 312]];
const decor = [[118, 214, 'rack'], [466, 243, 'bin'], [565, 243, 'cone'], [571, 254, 'cone'], [147, 317, 'sign']];

export function layout(area, numberOfLessons = 12) {
  const { body, door, accent } = landmarks[area.id];
  const westbound = [4, 5, 6].includes(area.week);
  const route = (westbound ? [...walkway].reverse() : walkway).map(([x, y]) => [area.x + x, area.y + y]);
  const points = Array.from({ length: Math.max(0, numberOfLessons) }, (_, index) => {
    const fraction = numberOfLessons === 1 ? 0 : index * (route.length - 1) / (numberOfLessons - 1);
    const from = Math.floor(fraction);
    const to = Math.ceil(fraction);
    return route[from].map((value, axis) => Math.round(value + (route[to][axis] - value) * (fraction - from)));
  });
  const solids = [
    { x: area.x + body[0], y: area.y + body[1], width: body[2], height: body[3] - 8 },
    ...trees.map(([x, y, radius]) => ({ x: area.x + x - 6, y: area.y + y - 7, width: 12, height: 12, radius })),
    ...benches.map(([x, y]) => ({ x: area.x + x - 13, y: area.y + y - 8, width: 26, height: 6 })),
    ...planters.map(([x, y]) => ({ x: area.x + x - 10, y: area.y + y - 5, width: 20, height: 7 })),
  ];
  const lessonNodes = points.map(([x, y], i) => ({
    kind: 'lesson', id: `w${area.week}-${String(i + 1).padStart(2, '0')}`, x, y, label: i + 1, week: area.week,
  }));
  const at = (kind, id, x, y, label) => ({ kind, id, x: area.x + x, y: area.y + y, label, week: area.week });
  const objects = [
    ...lessonNodes,
    at('door', area.id, door[0], door[1] + 9, 'Enter building'),
    at('boss', `boss-${area.week}`, westbound ? 31 : 591, 298, 'Weekly challenge'),
    at('chest', `chest-${area.week}`, westbound ? 553 : 85, 192, 'Treasure chest'),
  ];
  if (area.id === 'gilbert-scott') objects.push(at('final', 'final', 543, 256, 'Final course challenge'));
  if (area.npc) objects.push(at('npc', area.npc, 270, 239, area.npc));
  const connectors = {
    1: [[[20, 288]], [[591, 306], [640, 306]]],
    2: [[[0, 306]], [[591, 306], [640, 306]]],
    3: [[[0, 306]], [[591, 306], [615, 306], [615, 384]]],
    4: [[[615, 0], [615, 306]], [[0, 284]]],
    5: [[[640, 284]], [[0, 284]]],
    6: [[[640, 284]], [[21, 284], [21, 384]]],
    7: [[[21, 0], [21, 283]], [[591, 306], [640, 306]]],
    8: [[[0, 306]], [[591, 306], [640, 306]]],
    9: [[[0, 306]], [[591, 306], [615, 305]]],
  };
  const [entrance, exit] = connectors[area.week].map(points => points.map(([x, y]) => [area.x + x, area.y + y]));
  return { ...area, body, door, accent, route: [...entrance, ...route, ...exit], solids, objects, trees, benches, planters, lamps, decor };
}

export function indoorProps(area, floor = 0) {
  const layouts = {
    study: floor ? [[125, 153], [125, 196], [321, 128], [321, 194]] : [[119, 155], [119, 200], [321, 122], [321, 181]],
    lab: [[92, 112], [159, 112], [286, 112], [353, 112], [123, 178], [324, 178]],
    library: [[131, 130], [316, 130], [131, 198], [316, 198]],
    court: [[144, 118], [304, 118]], cloister: [[123, 150], [327, 150]],
    cafe: [[112, 123], [334, 123], [149, 185], [299, 185]],
    shop: [[128, 125], [322, 125], [102, 185], [346, 185]],
    union: [[137, 144], [311, 144], [137, 198], [311, 198]],
    hall: [[134, 114], [314, 114], [134, 176], [314, 176]],
  };
  const tables = layouts[area.theme];
  const objects = [{ id: 'exit', kind: 'exit', x: 224, y: 244, label: 'Return to campus' }];
  const service = area.theme === 'shop' ? 'shop' : area.theme === 'library' ? 'library' : null;
  if (service) objects.push({ kind: service, id: area.id, x: 225, y: 101, label: service === 'shop' ? 'Coffee shop' : 'Java reference' });
  else objects.push({ kind: 'npc', id: area.npc || 'student', x: 222, y: 97, label: 'Talk' });
  if (area.theme === 'study') objects.push({
    kind: 'stairs', id: floor ? 'downstairs' : 'upstairs', x: 380, y: 106, label: floor ? 'Go downstairs' : 'Go upstairs',
  });
  return {
    floor, tables, objects,
    solids: [
      ...tables.map(([x, y]) => ({ x: x - 27, y: y - 10, width: 54, height: 18 })),
      ...(area.theme === 'study' ? [{ x: 57, y: floor ? 82 : 76, width: 132, height: 47 }] : []),
    ],
  };
}

export function areaAt(x, y) {
  return areas.find(area => x >= area.x && x < area.x + AREA_WIDTH && y >= area.y && y < area.y + AREA_HEIGHT) ?? areas[0];
}

export function pixelNoise(x, y, salt = 0) {
  let value = Math.imul((x | 0) + 8983, 374761393) ^ Math.imul((y | 0) + salt * 1487, 668265263);
  value = Math.imul(value ^ value >>> 13, 1274126177);
  return (value ^ value >>> 16) >>> 0;
}
