import { AREA_HEIGHT, AREA_WIDTH, HEIGHT, ROOM, WIDTH, areaAt, areas, indoorProps, layout, pixelNoise } from './campus.js';
import { box, drawArchitecture, drawGround, drawNode, drawNpc, drawProp, drawRoom, drawTree, drawDuck } from './art.js';

const GRID = 8;
const MARGIN = 5;
const REACH = 25;
const WALK_SPEED = 105;
const POSE_TIMES = {
  drink: 2.75, sleep: 8, think: 3.5, receive: 2.25, doorway: .7, challenge: 3.25, celebrate: 1.5,
};
const keyDirections = {
  w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0],
  arrowup: [0, -1], arrowleft: [-1, 0], arrowdown: [0, 1], arrowright: [1, 0],
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function occupancy(width, height, solids, bounds = [0, 0, width, height]) {
  const cols = Math.ceil(width / GRID);
  const rows = Math.ceil(height / GRID);
  const blocked = new Uint8Array(cols * rows);
  const [left, top, right, bottom] = bounds;
  const passable = (x, y) => x >= left + MARGIN && x < right - MARGIN && y >= top + MARGIN && y < bottom - MARGIN &&
    !solids.some(rect => x > rect.x - MARGIN && x < rect.x + rect.width + MARGIN &&
      y > rect.y - MARGIN && y < rect.y + rect.height + MARGIN);
  const index = (x, y) => clamp(Math.floor(x / GRID), 0, cols - 1) + clamp(Math.floor(y / GRID), 0, rows - 1) * cols;
  const point = i => ({ x: (i % cols + .5) * GRID, y: (Math.floor(i / cols) + .5) * GRID });
  for (let i = 0; i < blocked.length; i++) {
    const { x, y } = point(i);
    blocked[i] = passable(x, y) ? 0 : 1;
  }
  return { blocked, cols, rows, passable, index, point };
}

function clearLine(from, to, grid) {
  const length = distance(from, to);
  const steps = Math.max(1, Math.ceil(length / 4));
  for (let step = 1; step <= steps; step++) {
    const fraction = step / steps;
    if (!grid.passable(from.x + (to.x - from.x) * fraction, from.y + (to.y - from.y) * fraction)) return false;
  }
  return true;
}

function nearestCell(point, grid) {
  const index = grid.index(point.x, point.y);
  if (!grid.blocked[index]) return index;
  const start = grid.point(index);
  for (let radius = 1; radius <= 10; radius++) {
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== radius) continue;
        const candidate = grid.index(start.x + x * GRID, start.y + y * GRID);
        if (!grid.blocked[candidate]) return candidate;
      }
    }
  }
  return -1;
}

function findPath(from, to, grid) {
  if (clearLine(from, to, grid)) return [to];
  const start = nearestCell(from, grid);
  const end = nearestCell(to, grid);
  if (start < 0 || end < 0) return [];
  const { blocked, cols, point } = grid;
  const queue = new Int32Array(blocked.length);
  const previous = new Int32Array(blocked.length);
  previous.fill(-1);
  queue[0] = start;
  previous[start] = start;
  let tail = 1;
  for (let head = 0; head < tail && previous[end] < 0; head++) {
    const i = queue[head];
    const candidates = [i - cols, i + cols, i % cols ? i - 1 : -1, i % cols < cols - 1 ? i + 1 : -1];
    for (const next of candidates) {
      if (next < 0 || next >= blocked.length || blocked[next] || previous[next] >= 0) continue;
      previous[next] = i;
      queue[tail++] = next;
    }
  }
  if (previous[end] < 0) return [];
  const trace = [];
  for (let current = end; current !== start; current = previous[current]) trace.push(point(current));
  trace.reverse();
  if (clearLine(trace.at(-1) ?? from, to, grid)) trace.push(to);
  const path = [];
  let last = from;
  for (let i = 0; i < trace.length; i++) {
    let next = i;
    while (next + 1 < trace.length && clearLine(last, trace[next + 1], grid)) next++;
    last = trace[next];
    path.push(last);
    i = next;
  }
  return path;
}

function landscape(zone) {
  const canvas = document.createElement('canvas');
  canvas.width = AREA_WIDTH;
  canvas.height = AREA_HEIGHT;
  drawGround(canvas.getContext('2d'), zone);
  return canvas;
}

function facade(zone, warm) {
  const canvas = document.createElement('canvas');
  canvas.width = AREA_WIDTH;
  canvas.height = AREA_HEIGHT;
  drawArchitecture(canvas.getContext('2d'), zone, warm);
  return canvas;
}

function ambient(ctx, zone, t, reduced) {
  for (let i = 0; i < 3; i++) {
    const progress = reduced ? 0 : t * (i % 2 ? -15 : 11);
    const x = ((80 + i * 187 + progress) % 520 + 520) % 520 + 60;
    drawNpc(ctx, zone.x + x, zone.y + 353 + i % 2 * 12, i + zone.week, t, !reduced);
  }
  for (let i = 0; i < 4; i++) {
    const seed = pixelNoise(i, zone.week, 25);
    const x = zone.x + 188 + seed % 266 + (reduced ? 0 : Math.round(Math.sin(t * .9 + i) * 9));
    const y = zone.y + 231 + (seed >>> 4) % 13;
    box(ctx, '#37403973', x - 2, y, 6, 2);
    box(ctx, '#7f8690', x - 2, y - 3, 6, 3);
    box(ctx, '#9daba3', x + 1, y - 4, 3, 3);
    box(ctx, '#2f423e', x + 3, y - 4, 1, 1);
  }
}

function atmosphere(ctx, width, height, t, time, nextTime, transition, weather, reduced) {
  const lighting = {
    morning: ['#ca9f60', .06],
    afternoon: ['#ecc894', .015],
    sunset: ['#ac5d3b', .18],
    night: ['#172f48', .38],
  };
  ctx.save();
  for (const [stage, fraction] of [[time, 1 - transition], [nextTime, transition]]) {
    const [colour, amount] = lighting[stage] ?? lighting.afternoon;
    ctx.globalAlpha = amount * fraction;
    box(ctx, colour, 0, 0, width, height);
  }
  ctx.restore();
  if (reduced || weather === 'off') return;
  if (weather === 'rain') {
    box(ctx, '#3049572b', 0, 0, width, height);
    for (let i = 0; i < 95; i++) {
      const n = pixelNoise(i, 91);
      const x = ((n % width - t * 69) % width + width) % width;
      const y = ((n >>> 13) + t * (130 + i % 8)) % height;
      box(ctx, '#d6dfdc61', x, y, 1, 4 + i % 3);
      box(ctx, '#d6dfdc38', x - 1, y + 3, 1, 3);
    }
    for (let i = 0; i < 7; i++) {
      const n = pixelNoise(i, 117);
      const x = n % width;
      const y = (n >>> 10) % height;
      const age = (t * 1.2 + i / 7) % 1;
      box(ctx, '#96aeb266', x - age * 4, y, 2 + Math.floor(age * 8), 1);
    }
  } else {
    for (let i = 0; i < 19; i++) {
      const n = pixelNoise(i, 127);
      const speed = weather === 'wind' ? 28 : 11;
      const x = (n % width + t * (speed + i % 4)) % width;
      const y = ((n >>> 16) + t * 7 + Math.sin(t + i) * 6) % height;
      box(ctx, ['#b89958', '#d6915f', '#cfa269'][i % 3], x, y, 2, 1);
    }
    const drift = (t * 7) % (width + 190);
    box(ctx, '#384f4126', drift - 145, height * .23, 109, 31);
    box(ctx, '#384f4126', drift - 123, height * .23 - 12, 62, 12);
    box(ctx, '#384f411e', drift - 173, height * .23 + 8, 28, 13);
  }
}

function treeImage(radius, variation) {
  const sprite = document.createElement('canvas');
  sprite.width = radius * 2 + 17;
  sprite.height = radius * 2 + 11;
  drawTree(sprite.getContext('2d'), radius + 3, radius * 2, radius, variation);
  return sprite;
}

export function createWorld(canvas, {
  onInteract = () => {}, onArea = () => {}, onMove = () => {}, statusFor = () => 'available',
  canVisitWeek = () => true, lessonCounts,
} = {}) {
  const ctx = canvas.getContext('2d');
  const zones = areas.map(area => layout(area,
    typeof lessonCounts === 'function' ? lessonCounts(area.week) : lessonCounts?.[area.week]));
  const outdoorObjects = zones.flatMap(zone => zone.objects);
  const byId = new Map(outdoorObjects.map(node => [node.id, node]));
  const backgrounds = new Map();
  const buildings = new Map();
  const treeSprites = new Map();
  const outside = occupancy(WIDTH, HEIGHT, zones.flatMap(zone => zone.solids));
  let progressKey = '';
  let accessibleOutside = outside;
  const keys = new Set();
  const startNode = byId.get('w1-01') ?? { x: 57, y: 283 };
  const player = { x: startNode.x + 4, y: startNode.y + 23, facing: 'east', moving: false, cosmetic: 'classic', pose: null };
  const camera = { x: 0, y: 0 };
  let room = null;
  let mode = 'adventure';
  let active = false;
  let announce = true;
  let snapping = true;
  let running = true;
  let raf;
  let reduced = false;
  let weather = 'clear';
  let lighting = 'afternoon';
  let direction = [0, 0];
  let route = [];
  let autoTarget = null;
  let previousArea = '';
  let lastTime = 0;
  let stepClock = 0;

  function outdoorGrid() {
    const access = zones.map(zone => canVisitWeek(zone.week));
    const key = access.map(allowed => Number(allowed)).join('');
    if (progressKey === key) return accessibleOutside;
    progressKey = key;
    if (access.every(Boolean)) {
      accessibleOutside = outside;
      return outside;
    }
    const blocked = outside.blocked.slice();
    for (const zone of zones) {
      if (access[zone.week - 1]) continue;
      const minCol = zone.x / GRID;
      const maxCol = minCol + AREA_WIDTH / GRID;
      for (let row = zone.y / GRID; row < (zone.y + AREA_HEIGHT) / GRID; row++) {
        blocked.fill(1, row * outside.cols + minCol, row * outside.cols + maxCol);
      }
    }
    accessibleOutside = { ...outside, blocked, passable: (x, y) => access[areaAt(x, y).week - 1] && outside.passable(x, y) };
    return accessibleOutside;
  }

  const currentGrid = () => room?.grid || outdoorGrid();
  const currentArea = () => room?.area ?? areaAt(player.x, player.y);
  const objects = () => room?.props.objects ?? outdoorObjects;
  const currentObject = () => objects().reduce((near, node) => distance(player, node) < (near ? distance(player, near) : REACH) ? node : near, null);

  function locationChanged() {
    const area = currentArea();
    const place = room ? room.props.floor ? 'Study gallery' : 'Interior' : '';
    const id = room ? `${area.id}-${room.props.floor ? 'gallery' : 'interior'}` : area.id;
    if (id === previousArea && !announce) return;
    announce = false;
    previousArea = id;
    onArea(id, place ? `${area.name} · ${place}` : area.name, area.week);
  }

  function resetMovement() {
    direction = [0, 0];
    keys.clear();
    route = [];
    autoTarget = null;
    player.moving = false;
  }

  function pose(name, duration = POSE_TIMES[name]) {
    if (!Object.hasOwn(POSE_TIMES, name) || !Number.isFinite(duration) || duration <= 0) return false;
    player.pose = { name, duration, remaining: duration };
    return true;
  }

  function roomAt(node, floor) {
    const area = areas.find(region => region.id === node.id);
    const props = indoorProps(area, floor);
    return { area, props, door: node, grid: occupancy(ROOM.width, ROOM.height, props.solids, [42, 79, 408, 254]) };
  }

  function enter(node) {
    room = roomAt(node, 0);
    resetMovement();
    Object.assign(player, { x: 224, y: 218, facing: 'north' });
    pose('doorway');
    snapping = true;
    locationChanged();
  }

  function leave() {
    if (!room) return;
    const { door } = room;
    room = null;
    resetMovement();
    Object.assign(player, { x: door.x, y: door.y + 17, facing: 'south' });
    pose('doorway');
    snapping = true;
    locationChanged();
  }

  function changeFloor() {
    room = roomAt(room.door, room.props.floor ? 0 : 1);
    Object.assign(player, { x: 380, y: 127, facing: 'south' });
    pose('doorway');
    locationChanged();
  }

  function activate(node) {
    if (!active || !node) return;
    resetMovement();
    if (node.kind === 'door') enter(node);
    else if (node.kind === 'exit' && room.props.floor) changeFloor();
    else if (node.kind === 'exit') leave();
    else if (node.kind === 'stairs') changeFloor();
    else onInteract(node.kind, node.id, node);
  }

  function moveTo(point, target = null) {
    const grid = currentGrid();
    if (target && distance(player, target) <= REACH) {
      activate(target);
      return;
    }
    const cellIndex = nearestCell(point, grid);
    if (cellIndex < 0) return;
    const destination = grid.passable(point.x, point.y) ? point : grid.point(cellIndex);
    if (target && mode === 'adventure' && !room && target.kind === 'lesson' && target.week === currentArea().week) {
      const zone = zones[target.week - 1];
      const lessons = zone.objects.filter(object => object.kind === 'lesson');
      const from = lessons.reduce((best, node) => distance(player, node) < distance(player, best) ? node : best, lessons[0]);
      const startIndex = lessons.indexOf(from);
      const endIndex = lessons.indexOf(target);
      const segments = startIndex < endIndex ? lessons.slice(startIndex, endIndex + 1)
        : lessons.slice(endIndex, startIndex + 1).reverse();
      route = segments.flatMap((segment, index) => findPath(index ? segments[index - 1] : player, segment, grid));
    } else route = findPath(player, destination, grid);
    autoTarget = route.length ? target : null;
  }

  function placeAt(id) {
    const node = byId.get(id);
    if (!node || !canVisitWeek(node.week)) return false;
    room = null;
    resetMovement();
    const grid = outdoorGrid();
    const stand = { x: node.x + 4, y: node.y + 24 };
    const safe = grid.passable(stand.x, stand.y) ? stand : grid.point(nearestCell(node, grid));
    Object.assign(player, safe, { facing: 'east' });
    snapping = true;
    locationChanged();
    return true;
  }

  function getPosition() {
    const point = { x: player.x, y: player.y };
    if (room) Object.assign(point, { room: room.area.id, floor: room.props.floor });
    return point;
  }

  function restorePosition(point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
    let previousRoom = null;
    if (point.room !== undefined) {
      const node = byId.get(point.room);
      if (node?.kind !== 'door' || !canVisitWeek(node.week)) return false;
      const floor = point.floor ?? 0;
      if (![0, 1].includes(floor) || floor === 1 && node.id !== 'jms') return false;
      previousRoom = roomAt(node, floor);
    }
    if (!(previousRoom?.grid || outdoorGrid()).passable(point.x, point.y)) return false;
    room = previousRoom;
    resetMovement();
    Object.assign(player, { x: point.x, y: point.y, facing: 'south' });
    snapping = true;
    locationChanged();
    return true;
  }

  function navigate(id) {
    const node = byId.get(id);
    if (!node || !active) return false;
    if (room) leave();
    if ((node.kind === 'lesson' || node.kind === 'boss') && !canVisitWeek(node.week)) {
      onInteract(node.kind, node.id, node);
      return true;
    }
    moveTo(node, node);
    return true;
  }

  function update(dt) {
    if (player.pose) {
      player.pose.remaining -= dt;
      if (player.pose.remaining <= 0) player.pose = null;
    }
    if (!active) return;
    const from = { x: player.x, y: player.y };
    let [dx, dy] = direction;
    for (const key of keys) {
      const [x, y] = keyDirections[key];
      dx += x;
      dy += y;
    }
    if (dx || dy) {
      route = [];
      autoTarget = null;
      const length = Math.hypot(dx, dy);
      dx = dx / length * WALK_SPEED * dt;
      dy = dy / length * WALK_SPEED * dt;
    } else if (route.length) {
      const next = route[0];
      const length = distance(from, next);
      const speed = WALK_SPEED * 1.55 * dt;
      if (length <= speed) {
        dx = next.x - from.x;
        dy = next.y - from.y;
        route.shift();
      } else {
        dx = (next.x - from.x) / length * speed;
        dy = (next.y - from.y) / length * speed;
      }
    }
    const grid = currentGrid();
    if (dx && grid.passable(player.x + dx, player.y)) player.x += dx;
    if (dy && grid.passable(player.x, player.y + dy)) player.y += dy;
    player.moving = distance(player, from) > .1;
    if (player.moving) {
      if (['drink', 'sleep', 'think'].includes(player.pose?.name)) player.pose = null;
      if (Math.abs(dx) >= Math.abs(dy)) player.facing = dx < 0 ? 'west' : 'east';
      else player.facing = dy < 0 ? 'north' : 'south';
      stepClock -= dt;
      if (stepClock <= 0) {
        stepClock = .25;
        onMove();
      }
      locationChanged();
    }
    if (!route.length && autoTarget) {
      const target = autoTarget;
      autoTarget = null;
      if (distance(player, target) <= REACH) activate(target);
    }
  }

  let lastCssPixel;

  function resize() {
    const { clientWidth, clientHeight } = canvas.parentElement;
    const density = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.round(density * (clientWidth < 650 ? 1.65 : 2)));
    const cssPixel = scale / density;
    const width = Math.max(1, Math.ceil(clientWidth / cssPixel));
    const height = Math.max(1, Math.ceil(clientHeight / cssPixel));
    if (canvas.width !== width || canvas.height !== height || cssPixel !== lastCssPixel) {
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width * cssPixel}px`;
      canvas.style.height = `${height * cssPixel}px`;
      lastCssPixel = cssPixel;
      snapping = true;
    }
    return { width, height };
  }

  function render(t, dt) {
    const { width, height } = resize();
    const worldWidth = room ? ROOM.width : WIDTH;
    const worldHeight = room ? ROOM.height : HEIGHT;
    ctx.imageSmoothingEnabled = false;
    const isTitle = mode === 'title' && !room;
    const targetX = width > worldWidth ? (worldWidth - width) / 2 :
      clamp((isTitle ? 320 : player.x) - width / 2, 0, worldWidth - width);
    const targetY = height > worldHeight ? (worldHeight - height) / 2 :
      clamp((isTitle ? 178 : player.y - height * .17) - height / 2, 0, worldHeight - height);
    const ease = snapping || reduced ? 1 : 1 - Math.exp(-dt * 10);
    camera.x += (targetX - camera.x) * ease;
    camera.y += (targetY - camera.y) * ease;
    snapping = false;
    box(ctx, '#26382e', 0, 0, width, height);

    const stages = ['afternoon', 'sunset', 'night', 'morning'];
    const cycle = lighting === 'auto' || lighting === 'cycle';
    const period = t / 90;
    const time = cycle ? stages[Math.floor(period) % stages.length] : lighting;
    const nextTime = cycle ? stages[(Math.floor(period) + 1) % stages.length] : time;
    const transition = reduced || !cycle ? 0 : clamp(((period % 1) - .82) / .18, 0, 1);
    const sky = weather === true || weather === 'auto' && Math.floor(t / 35) % 3 === 2 ? 'rain' : weather;
    const lit = [time, ...(transition > .5 ? [nextTime] : [])].some(stage => stage === 'night' || stage === 'sunset');
    const nearby = active ? currentObject() : null;
    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
    const actors = [];
    if (room) {
      drawRoom(ctx, room.area, room.props, reduced ? 1 : t);
      for (const object of room.props.objects) {
        actors.push([object.y, () => object.kind === 'npc' || object.kind === 'shop' || object.kind === 'library'
          ? drawNpc(ctx, object.x, object.y, room.area.week, t)
          : drawNode(ctx, object, 'available', t, nearby === object)]);
      }
    } else {
      for (const zone of zones) {
        if (camera.x > zone.x + AREA_WIDTH || camera.x + width < zone.x ||
            camera.y > zone.y + AREA_HEIGHT || camera.y + height < zone.y) continue;
        if (!backgrounds.has(zone.id)) backgrounds.set(zone.id, landscape(zone));
        ctx.drawImage(backgrounds.get(zone.id), zone.x, zone.y);
        const variant = `${zone.id}-${lit}`;
        if (!buildings.has(variant)) buildings.set(variant, facade(zone, lit));
        actors.push([zone.y + 220, () => ctx.drawImage(buildings.get(variant), zone.x, zone.y)]);
        zone.trees.forEach(([x, y, radius], index) => {
          const key = `${radius}-${index + zone.week}`;
          if (!treeSprites.has(key)) treeSprites.set(key, treeImage(radius, index + zone.week));
          actors.push([zone.y + y, () => ctx.drawImage(treeSprites.get(key),
            zone.x + x - radius - 3, zone.y + y - radius * 2)]);
        });
        for (const [points, type] of [[zone.benches, 'bench'], [zone.planters, 'planter'], [zone.lamps, 'lamp'], [zone.decor, '']]) {
          points.forEach(([x, y, kind]) =>
            actors.push([zone.y + y, () => drawProp(ctx, kind ?? type, zone.x + x, zone.y + y, lit)]));
        }
        ambient(ctx, zone, t, reduced);
        for (const object of zone.objects) {
          actors.push([object.y, () => object.kind === 'npc'
            ? drawNpc(ctx, object.x, object.y, zone.week - 1, t)
            : drawNode(ctx, object, statusFor(object.id), reduced ? 0 : t, nearby === object || autoTarget === object)]);
        }
      }
    }
    const renderedPlayer = isTitle ? { ...player, x: width < 400 ? 381 : 434, y: 299, facing: 'east', moving: false, pose: null } : player;
    actors.push([renderedPlayer.y + .2, () => drawDuck(ctx, renderedPlayer, t, reduced, isTitle ? 2 : 1)]);
    actors.sort(([a], [b]) => a - b).forEach(([, draw]) => draw());
    if (nearby && ['door', 'exit', 'npc', 'shop', 'library', 'stairs'].includes(nearby.kind)) {
      const hintY = Math.min(nearby.y - 39, player.y - 34);
      box(ctx, '#3e4030', nearby.x - 7, hintY, 15, 12);
      box(ctx, '#c5a46a', nearby.x - 6, hintY + 1, 13, 10);
      box(ctx, '#2b362c', nearby.x - 2, hintY + 3, 1, 6);
      box(ctx, '#2b362c', nearby.x - 1, hintY + 3, 4, 1);
      box(ctx, '#2b362c', nearby.x - 1, hintY + 5, 3, 1);
      box(ctx, '#2b362c', nearby.x - 1, hintY + 8, 4, 1);
    }
    ctx.restore();
    if (!room) atmosphere(ctx, width, height, t, time, nextTime, transition, sky, reduced);
  }

  function frame(now) {
    if (!running) return;
    const dt = lastTime ? Math.min(1 / 24, (now - lastTime) / 1000) : 0;
    lastTime = now;
    update(dt);
    render(now / 1000, dt);
    raf = requestAnimationFrame(frame);
  }

  function keydown(event) {
    if (!active || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const key = event.key.toLowerCase();
    if (keyDirections[key]) {
      event.preventDefault();
      keys.add(key);
    } else if (key === 'e' && !event.repeat) {
      event.preventDefault();
      activate(currentObject());
    }
  }
  const keyup = event => keys.delete(event.key.toLowerCase());
  const blur = () => { keys.clear(); direction = [0, 0]; };
  function click(event) {
    if (!active) return;
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: Math.round(camera.x) + (event.clientX - rect.left) * canvas.width / rect.width,
      y: Math.round(camera.y) + (event.clientY - rect.top) * canvas.height / rect.height,
    };
    let target = null;
    let radius = 21;
    for (const object of objects()) {
      const centre = object.kind === 'door' ? { x: object.x, y: object.y - 12 } : object;
      const gap = distance(point, centre);
      if (gap >= radius) continue;
      target = object;
      radius = gap;
    }
    moveTo(target ?? point, target);
  }

  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);
  canvas.addEventListener('click', click);
  canvas.style.imageRendering = 'pixelated';
  raf = requestAnimationFrame(frame);

  return {
    start(nextMode) {
      if (nextMode) mode = nextMode;
      active = mode !== 'title';
      if (!active) {
        if (room) leave();
        resetMovement();
      } else if (!canVisitWeek(currentArea().week)) {
        const open = zones.findLast(zone => canVisitWeek(zone.week));
        if (open) placeAt(`w${open.week}-01`);
      }
      locationChanged();
    },
    stop() { active = false; resetMovement(); },
    navigate,
    interact: () => activate(currentObject()),
    setDirection(dx, dy) { if (active) direction = [dx, dy]; },
    setWeather(value) { weather = value; },
    setLighting(value) { lighting = value; },
    setMotion(value) { reduced = value; },
    setCosmetic(value) { player.cosmetic = value; },
    getArea: currentArea,
    getPosition,
    restorePosition,
    placeAt,
    pose,
    celebrate() { pose('celebrate'); },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      canvas.removeEventListener('click', click);
    },
  };
}
